import { Module } from "@nestjs/common";
import { TasksController } from "./tasks.controller";
import { TasksService } from "./tasks.service";
import { AiMockProvider } from "./providers/ai-mock.provider";
import { LbsMockProvider } from "./providers/lbs-mock.provider";

@Module({
  controllers: [TasksController],
  providers: [TasksService, AiMockProvider, LbsMockProvider],
})
export class TasksModule {}
