import { IsInt, IsOptional, IsString, Min } from "class-validator";
import type { CreateDraftRequest } from "@spark/idl";

export class CreateDraftDto implements CreateDraftRequest {
  @IsString()
  conversationId!: string;

  @IsString()
  taskId!: string;

  @IsInt()
  @Min(1)
  amountRmb!: number;

  @IsOptional()
  @IsString()
  deadline?: string;

  @IsOptional()
  @IsString()
  location?: string;
}
