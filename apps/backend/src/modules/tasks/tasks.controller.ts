import { BadRequestException, Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { TasksService } from "./tasks.service";
import { AuthGuard } from "../../common/auth.guard";
import { CurrentUser } from "../../common/current-user";
import { RewriteTaskDto } from "./dto/rewrite-task.dto";
import { PublishTaskDto } from "./dto/publish-task.dto";
import type { TaskAcceptResponse, TaskPublishResponse, TaskRecommendation, TaskRewriteResponse } from "@spark/idl";

@Controller("tasks")
@UseGuards(AuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post("rewrite")
  rewrite(@Body() dto: RewriteTaskDto): TaskRewriteResponse {
    return this.tasksService.rewrite(dto.text);
  }

  @Post("publish")
  async publish(@CurrentUser() user: { id: string }, @Body() dto: PublishTaskDto): Promise<TaskPublishResponse> {
    try {
      return await this.tasksService.publish(user.id, dto);
    } catch (error) {
      if (error instanceof Error && error.message === "INSUFFICIENT_STARS") {
        throw new BadRequestException("鏄熺爞涓嶈冻");
      }
      throw error;
    }
  }

  @Post(":id/accept")
  accept(@CurrentUser() user: { id: string }, @Param("id") id: string): Promise<TaskAcceptResponse> {
    return this.tasksService.accept(user.id, id);
  }

  @Get("recommendations")
  recommendations(
    @CurrentUser() user: { id: string },
    @Query("zoneCode") zoneCode = "all",
  ): Promise<TaskRecommendation[]> {
    return this.tasksService.recommendations(user.id, zoneCode);
  }
}
