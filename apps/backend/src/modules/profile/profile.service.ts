import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: {
        auras: true,
      },
    });
    const contracts = await this.prisma.contract.count({
      where: {
        OR: [{ buyerId: userId }, { sellerId: userId }],
      },
    });

    return {
      id: user.id,
      phone: user.phone,
      name: user.name,
      creditRating: user.creditRating,
      starSandBalance: user.starSandBalance,
      joinedDays: Math.max(1, Math.floor((Date.now() - user.createdAt.getTime()) / 86400000)),
      auras: user.auras,
      contracts,
    };
  }
}
