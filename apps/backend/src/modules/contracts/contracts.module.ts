import { Module } from "@nestjs/common";
import { ContractsController } from "./contracts.controller";
import { ContractsService } from "./contracts.service";
import { AiNegotiationMockProvider } from "./providers/ai-negotiation-mock.provider";
import { PaymentMockProvider } from "./providers/payment-mock.provider";

@Module({
  controllers: [ContractsController],
  providers: [ContractsService, AiNegotiationMockProvider, PaymentMockProvider],
})
export class ContractsModule {}
