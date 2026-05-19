import { Injectable } from "@nestjs/common";
import type { NegotiateResponse } from "@spark/idl";

@Injectable()
export class AiNegotiationMockProvider {
  classify(maxPay: number, minAccept: number): NegotiateResponse {
    if (maxPay >= minAccept) {
      return { scenario: "A", resultPrice: Math.round((maxPay + minAccept) / 2) };
    }
    const gapRate = (minAccept - maxPay) / Math.max(1, minAccept);
    if (gapRate <= 0.2) {
      return { scenario: "B", resultPrice: null };
    }
    return { scenario: "C", resultPrice: null };
  }
}
