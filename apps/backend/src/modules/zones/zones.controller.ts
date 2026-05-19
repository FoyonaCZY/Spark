import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { ZonesService } from "./zones.service";
import { AuthGuard } from "../../common/auth.guard";
import { CurrentUser } from "../../common/current-user";
import { IsString } from "class-validator";

class JoinZoneDto {
  @IsString()
  code!: string;
}

@Controller("zones")
@UseGuards(AuthGuard)
export class ZonesController {
  constructor(private readonly zonesService: ZonesService) {}

  @Get()
  async list(@CurrentUser() user: { id: string }) {
    return this.zonesService.list(user.id);
  }

  @Post("join")
  async join(@CurrentUser() user: { id: string }, @Body() dto: JoinZoneDto) {
    return this.zonesService.join(user.id, dto.code);
  }
}
