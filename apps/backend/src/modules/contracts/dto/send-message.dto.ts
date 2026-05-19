import { IsString, Length } from "class-validator";
import type { SendMessageRequest } from "@spark/idl";

export class SendMessageDto implements SendMessageRequest {
  @IsString()
  @Length(1, 1000)
  content!: string;
}
