import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class ZonesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string) {
    const zones = await this.prisma.zone.findMany({
      orderBy: [{ type: "asc" }, { name: "asc" }],
    });
    const memberships = await this.prisma.userZone.findMany({ where: { userId } });
    const joinedSet = new Set(memberships.map((m) => m.zoneId));
    return zones.map((z) => ({ ...z, joined: joinedSet.has(z.id) }));
  }

  async join(userId: string, zoneCode: string) {
    const zone = await this.prisma.zone.findUnique({ where: { code: zoneCode } });
    if (!zone) {
      throw new NotFoundException("Zone not found");
    }

    const existing = await this.prisma.userZone.findUnique({
      where: { userId_zoneId: { userId, zoneId: zone.id } },
    });
    if (existing) {
      return { success: true, zone, alreadyJoined: true, charged: 0 };
    }

    const pledgeAmount = zone.requiresJoin ? zone.pledgeAmount : 0;
    if (pledgeAmount > 0) {
      const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
      if (user.starSandBalance < pledgeAmount) {
        throw new BadRequestException("Insufficient star sand");
      }
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.userZone.create({
        data: { userId, zoneId: zone.id },
      });

      if (pledgeAmount > 0) {
        await tx.user.update({
          where: { id: userId },
          data: { starSandBalance: { decrement: pledgeAmount } },
        });
        await tx.starSandLedger.create({
          data: {
            userId,
            delta: -pledgeAmount,
            reason: `zone_join_pledge:${zone.code}`,
            refType: "zone_join",
            refId: zone.id,
          },
        });
      }
    });

    return { success: true, zone, alreadyJoined: false, charged: pledgeAmount };
  }
}
