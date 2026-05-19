import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { AiMockProvider } from "./providers/ai-mock.provider";
import { LbsMockProvider } from "./providers/lbs-mock.provider";
import { PublishTaskDto } from "./dto/publish-task.dto";
import type {
  TaskAcceptResponse,
  TaskPublishResponse,
  TaskRecommendation,
  TaskRewriteResponse,
} from "@spark/idl";

@Injectable()
export class TasksService {
  private readonly baseCost = 5;
  private readonly extraZoneCost = 5;

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiMock: AiMockProvider,
    private readonly lbsMock: LbsMockProvider,
  ) {}

  rewrite(text: string): TaskRewriteResponse {
    return { rewritten: this.aiMock.rewriteRequest(text) };
  }

  private calcCost(zoneCount: number) {
    return this.baseCost + Math.max(0, zoneCount - 1) * this.extraZoneCost;
  }

  async publish(userId: string, dto: PublishTaskDto): Promise<TaskPublishResponse> {
    const zones = await this.prisma.zone.findMany({
      where: { code: { in: dto.zoneCodes } },
    });
    if (!zones.length) {
      throw new NotFoundException("No valid zones");
    }

    const cost = this.calcCost(zones.length);
    const task = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      if (user.starSandBalance < cost) {
        throw new Error("INSUFFICIENT_STARS");
      }
      const created = await tx.task.create({
        data: {
          creatorId: userId,
          title: dto.title,
          description: dto.description,
          aiRewritten: dto.aiRewritten,
          budgetRmb: dto.budgetRmb,
          deadline: dto.deadline,
          location: dto.location,
          status: "PUBLISHED",
        },
      });

      await tx.taskBroadcast.createMany({
        data: zones.map((z, idx) => ({
          taskId: created.id,
          zoneId: z.id,
          extraCost: idx === 0 ? 0 : this.extraZoneCost,
        })),
      });

      await tx.user.update({
        where: { id: userId },
        data: { starSandBalance: { decrement: cost } },
      });

      await tx.starSandLedger.create({
        data: {
          userId,
          delta: -cost,
          reason: `鍙戝竷浠诲姟骞挎挱(${zones.length}娴峰煙)`,
          refType: "task_publish",
          refId: created.id,
        },
      });

      return created;
    });

    return { taskId: task.id, starsCost: cost };
  }

  async accept(userId: string, taskId: string): Promise<TaskAcceptResponse> {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      select: {
        id: true,
        creatorId: true,
        status: true,
        title: true,
      },
    });
    if (!task) {
      throw new NotFoundException("Task not found");
    }
    if (task.creatorId === userId) {
      throw new BadRequestException("Cannot accept your own task");
    }

    const conversation = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.conversation.findFirst({
        where: {
          taskId,
          buyerId: task.creatorId,
          sellerId: userId,
        },
      });
      if (existing) {
        return existing;
      }
      if (task.status !== "PUBLISHED" && task.status !== "MATCHED") {
        throw new BadRequestException("Task is not open for acceptance");
      }

      await tx.task.update({
        where: { id: taskId },
        data: { status: "MATCHED" },
      });

      const created = await tx.conversation.create({
        data: {
          taskId,
          buyerId: task.creatorId,
          sellerId: userId,
          messages: {
            create: {
              senderType: "SYSTEM",
              content: `Task accepted: ${task.title}`,
            },
          },
        },
      });

      const existingMatch = await tx.taskMatch.findFirst({
        where: { taskId, userId },
      });
      if (!existingMatch) {
        await tx.taskMatch.create({
          data: {
            taskId,
            userId,
            score: 80,
            reason: "accepted_by_user",
            section: "accepted",
          },
        });
      }

      return created;
    });

    return {
      taskId,
      conversationId: conversation.id,
      status: "MATCHED",
    };
  }

  async recommendations(userId: string, zoneCode: string): Promise<TaskRecommendation[]> {
    const matches = await this.prisma.taskMatch.findMany({
      where: {
        userId,
        task: zoneCode === "all"
          ? undefined
          : {
              broadcasts: {
                some: { zone: { code: zoneCode } },
              },
            },
      },
      include: {
        task: {
          include: {
            creator: true,
            broadcasts: { include: { zone: true } },
          },
        },
      },
      orderBy: { score: "desc" },
      take: 50,
    });

    if (!matches.length) {
      const fallbackTasks = await this.prisma.task.findMany({
        where: {
          status: "PUBLISHED",
          broadcasts: zoneCode === "all" ? undefined : { some: { zone: { code: zoneCode } } },
        },
        include: { creator: true, broadcasts: { include: { zone: true } } },
        orderBy: { createdAt: "desc" },
        take: 20,
      });
      return fallbackTasks.map((t) => this.toRecommendationFromTask(t));
    }

    return matches.map((m) => this.toRecommendation(m));
  }

  private toRecommendation(match: {
    score: number;
    reason: string;
    section: string;
    task: {
      id: string;
      title: string;
      description: string;
      budgetRmb: number;
      deadline: string;
      location: string;
      creator: { name: string; creditRating: string };
      broadcasts: Array<{ zone: { code: string; name: string } }>;
    };
  }): TaskRecommendation {
    const task = match.task;
    return {
      id: task.id,
      title: task.title,
      desc: task.description,
      reward: task.budgetRmb,
      deadline: task.deadline,
      location: task.location,
      islandId: task.broadcasts[0]?.zone.code ?? "all",
      tags: task.broadcasts.map((b) => b.zone.name).slice(0, 3),
      aiScore: match.score,
      aiReason: `${this.lbsMock.getDistanceLabel()} 路 ${match.reason}`,
      aiSection: match.section,
      poster: {
        name: task.creator.name,
        credit: task.creator.creditRating,
      },
    };
  }

  private toRecommendationFromTask(task: {
    id: string;
    title: string;
    description: string;
    budgetRmb: number;
    deadline: string;
    location: string;
    creator: { name: string; creditRating: string };
    broadcasts: Array<{ zone: { code: string; name: string } }>;
  }): TaskRecommendation {
    return {
      id: task.id,
      title: task.title,
      desc: task.description,
      reward: task.budgetRmb,
      deadline: task.deadline,
      location: task.location,
      islandId: task.broadcasts[0]?.zone.code ?? "all",
      tags: task.broadcasts.map((b) => b.zone.name).slice(0, 3),
      aiScore: 75,
      aiReason: `${this.lbsMock.getDistanceLabel()} 路 瑙勫垯鎺ㄨ崘`,
      aiSection: "闄勮繎浠诲姟",
      poster: {
        name: task.creator.name,
        credit: task.creator.creditRating,
      },
    };
  }
}
