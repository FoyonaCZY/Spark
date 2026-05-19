import { IsInt, Min } from "class-validator";
import type { NegotiateRequest } from "@spark/idl";

export class NegotiateDto implements NegotiateRequest {
  @IsInt()
  @Min(1)
  maxPayRmb!: number;

  @IsInt()
  @Min(1)
  minAcceptRmb!: number;
}
