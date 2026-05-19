import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { AiNegotiationMockProvider } from "./providers/ai-negotiation-mock.provider";
import { PaymentMockProvider } from "./providers/payment-mock.provider";
import { SendMessageDto } from "./dto/send-message.dto";
import { CreateDraftDto } from "./dto/create-draft.dto";
import type {
  ConfirmContractResponse,
  ContractListItem,
  ConversationListItem,
  ConversationMessage,
  CreateDraftResponse,
  NegotiateResponse,
  SendMessageResponse,
} from "@spark/idl";

@Injectable()
export class ContractsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiNegotiation: AiNegotiationMockProvider,
    private readonly paymentMock: PaymentMockProvider,
  ) {}

  async listConversations(userId: string): Promise<ConversationListItem[]> {
    const list = await this.prisma.conversation.findMany({
      where: {
        OR: [{ buyerId: userId }, { sellerId: userId }],
      },
      include: {
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
        buyer: true,
        seller: true,
      },
      orderBy: { updatedAt: "desc" },
    });
    return list.map((c) => ({
      id: c.id,
      peer: c.buyerId === userId ? c.seller.name : c.buyer.name,
      latestMessage: c.messages[c.messages.length - 1]?.content ?? "",
      updatedAt: c.updatedAt,
    }));
  }

  async getMessages(userId: string, conversationId: string): Promise<ConversationMessage[]> {
    const conv = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
    if (!conv) throw new NotFoundException("Conversation not found");
    if (conv.buyerId !== userId && conv.sellerId !== userId) throw new ForbiddenException();
    return conv.messages;
  }

  async sendMessage(userId: string, conversationId: string, dto: SendMessageDto): Promise<SendMessageResponse> {
    const conv = await this.prisma.conversation.findUnique({ where: { id: conversationId } });
    if (!conv) throw new NotFoundException("Conversation not found");
    if (conv.buyerId !== userId && conv.sellerId !== userId) throw new ForbiddenException();
    return this.prisma.message.create({
      data: {
        conversationId,
        senderType: "USER",
        senderId: userId,
        content: dto.content,
      },
    });
  }

  async negotiate(userId: string, maxPayRmb: number, minAcceptRmb: number): Promise<NegotiateResponse> {
    const result = this.aiNegotiation.classify(maxPayRmb, minAcceptRmb);
    if (result.scenario === "A") {
      await this.prisma.starSandLedger.create({
        data: {
          userId,
          delta: -1,
          reason: "AI瑙勫垯鍓嶇疆鎾悎",
          refType: "negotiate",
        },
      });
      await this.prisma.user.update({
        where: { id: userId },
        data: { starSandBalance: { decrement: 1 } },
      });
    }
    return result;
  }

  async createDraft(userId: string, dto: CreateDraftDto): Promise<CreateDraftResponse> {
    const conv = await this.prisma.conversation.findUnique({
      where: { id: dto.conversationId },
    });
    if (!conv) throw new NotFoundException("Conversation not found");
    if (conv.buyerId !== userId && conv.sellerId !== userId) throw new ForbiddenException();
    const task = await this.prisma.task.findUnique({ where: { id: dto.taskId } });
    if (!task) throw new NotFoundException("Task not found");

    const contract = await this.prisma.contract.create({
      data: {
        conversationId: dto.conversationId,
        taskId: dto.taskId,
        buyerId: conv.buyerId,
        sellerId: conv.sellerId,
        amountRmb: dto.amountRmb,
        deadline: dto.deadline ?? task.deadline,
        location: dto.location ?? task.location,
        status: "PENDING_SIGN",
      },
    });
    return contract;
  }

  async confirmContract(userId: string, contractId: string): Promise<ConfirmContractResponse> {
    const contract = await this.prisma.contract.findUnique({ where: { id: contractId } });
    if (!contract) throw new NotFoundException("Contract not found");
    if (contract.buyerId !== userId && contract.sellerId !== userId) throw new ForbiddenException();

    await this.prisma.contract.update({
      where: { id: contractId },
      data: { status: "ACTIVE" },
    });
    await this.prisma.task.update({
      where: { id: contract.taskId },
      data: { status: "IN_CONTRACT" },
    });

    return this.paymentMock.createEscrow(contractId, contract.amountRmb);
  }

  async listContracts(userId: string): Promise<ContractListItem[]> {
    const list = await this.prisma.contract.findMany({
      where: {
        OR: [{ buyerId: userId }, { sellerId: userId }],
      },
      orderBy: { createdAt: "desc" },
      include: { task: true },
    });
    return list.map((item) => ({
      id: item.id,
      amountRmb: item.amountRmb,
      status: item.status,
      task: { title: item.task.title },
    }));
  }
}
