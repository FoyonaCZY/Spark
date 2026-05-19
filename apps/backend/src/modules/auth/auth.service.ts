import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { signToken } from "../../common/jwt";
import type { AuthLoginResponse, AuthMeResponse } from "@spark/idl";

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async login(phone: string, name?: string): Promise<AuthLoginResponse> {
    const user = await this.prisma.user.upsert({
      where: { phone },
      update: name ? { name } : {},
      create: {
        phone,
        name: name ?? `宀涙皯${phone.slice(-4)}`,
      },
    });

    const token = signToken({ sub: user.id, phone: user.phone });
    return { token, user };
  }

  async me(userId: string): Promise<AuthMeResponse> {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { auras: true },
    });
  }
}
