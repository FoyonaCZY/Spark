import { Injectable } from "@nestjs/common";

@Injectable()
export class PaymentMockProvider {
  createEscrow(contractId: string, amountRmb: number) {
    return {
      contractId,
      amountRmb,
      escrowStatus: "HELD",
      provider: "mock-wechat-alipay",
      paymentNo: `mock_${Date.now()}`,
    };
  }
}
