import { ArrayMinSize, IsArray, IsInt, IsOptional, IsString, Length, Min } from "class-validator";
import type { TaskPublishRequest } from "@spark/idl";

export class PublishTaskDto implements TaskPublishRequest {
  @IsString()
  @Length(3, 80)
  title!: string;

  @IsString()
  @Length(3, 500)
  description!: string;

  @IsOptional()
  @IsString()
  aiRewritten?: string;

  @IsInt()
  @Min(1)
  budgetRmb!: number;

  @IsString()
  @Length(1, 40)
  deadline!: string;

  @IsString()
  @Length(1, 80)
  location!: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  zoneCodes!: string[];
}
