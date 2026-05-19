import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  async getBalance(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    return { starSandBalance: user.starSandBalance };
  }

  async getLedger(userId: string) {
    return this.prisma.starSandLedger.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  }

  async recharge(userId: string, amount: number) {
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { starSandBalance: { increment: amount } },
      }),
      this.prisma.starSandLedger.create({
        data: {
          userId,
          delta: amount,
          reason: "模拟充值",
          refType: "recharge",
        },
      }),
    ]);
    return this.getBalance(userId);
  }
}
