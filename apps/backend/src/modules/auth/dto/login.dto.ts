import { IsOptional, IsString, Length } from "class-validator";
import type { AuthLoginRequest } from "@spark/idl";

export class LoginDto implements AuthLoginRequest {
  @IsString()
  @Length(6, 20)
  phone!: string;

  @IsOptional()
  @IsString()
  @Length(1, 30)
  name?: string;
}
