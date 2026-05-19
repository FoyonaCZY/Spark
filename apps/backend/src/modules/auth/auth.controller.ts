import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { AuthGuard } from "../../common/auth.guard";
import { CurrentUser } from "../../common/current-user";
import type { AuthLoginResponse, AuthMeResponse } from "@spark/idl";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  async login(@Body() dto: LoginDto): Promise<AuthLoginResponse> {
    return this.authService.login(dto.phone, dto.name);
  }

  @Get("me")
  @UseGuards(AuthGuard)
  async me(@CurrentUser() user: { id: string }): Promise<AuthMeResponse> {
    return this.authService.me(user.id);
  }
}
