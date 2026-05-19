import { Controller, Get, UseGuards } from "@nestjs/common";
import { ProfileService } from "./profile.service";
import { AuthGuard } from "../../common/auth.guard";
import { CurrentUser } from "../../common/current-user";

@Controller("profile")
@UseGuards(AuthGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get("summary")
  async summary(@CurrentUser() user: { id: string }) {
    return this.profileService.summary(user.id);
  }
}
