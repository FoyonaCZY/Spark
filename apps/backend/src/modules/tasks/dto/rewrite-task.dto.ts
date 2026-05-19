import { IsString, Length } from "class-validator";
import type { TaskRewriteRequest } from "@spark/idl";

export class RewriteTaskDto implements TaskRewriteRequest {
  @IsString()
  @Length(3, 500)
  text!: string;
}
