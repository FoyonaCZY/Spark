import { PrismaClient, ZoneType, CreditRating, ContractStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const zones = [
    { code: "all", name: "公海", type: ZoneType.GLOBAL, requiresJoin: false, pledgeAmount: 0 },
    { code: "geo", name: "附近3km", type: ZoneType.LBS, requiresJoin: false, pledgeAmount: 0 },
    { code: "school", name: "复旦结界", type: ZoneType.IDENTITY, requiresJoin: true, pledgeAmount: 5 },
    { code: "interest", name: "兴趣群岛", type: ZoneType.INTEREST, requiresJoin: true, pledgeAmount: 5 },
    { code: "cat", name: "猫咪岛", type: ZoneType.INTEREST, requiresJoin: false, pledgeAmount: 0 },
    { code: "mbti", name: "MBTI岛", type: ZoneType.INTEREST, requiresJoin: false, pledgeAmount: 0 },
    { code: "photo", name: "摄影岛", type: ZoneType.INTEREST, requiresJoin: false, pledgeAmount: 0 },
    { code: "open", name: "公海分流", type: ZoneType.GLOBAL, requiresJoin: false, pledgeAmount: 0 },
  ];

  for (const zone of zones) {
    await prisma.zone.upsert({
      where: { code: zone.code },
      update: zone,
      create: zone,
    });
  }

  const user = await prisma.user.upsert({
    where: { phone: "13800000000" },
    update: {},
    create: {
      phone: "13800000000",
      name: "星火漫游者",
      starSandBalance: 150,
      creditRating: CreditRating.S,
      auras: {
        create: [
          { domain: "代购跑腿", level: 4, completedCount: 128 },
          { domain: "代码代写", level: 0, completedCount: 0 },
          { domain: "摄影跟拍", level: 2, completedCount: 15 },
        ],
      },
    },
  });

  const seller = await prisma.user.upsert({
    where: { phone: "13800000001" },
    update: {},
    create: {
      phone: "13800000001",
      name: "阿杰",
      starSandBalance: 180,
      creditRating: CreditRating.A,
      auras: {
        create: [{ domain: "跑腿", level: 3, completedCount: 52 }],
      },
    },
  });

  const allZones = await prisma.zone.findMany();
  for (const zone of allZones) {
    await prisma.userZone.upsert({
      where: { userId_zoneId: { userId: user.id, zoneId: zone.id } },
      update: {},
      create: { userId: user.id, zoneId: zone.id },
    });
  }

  const geoZone = allZones.find((z) => z.code === "geo");
  const openZone = allZones.find((z) => z.code === "open");
  if (!geoZone || !openZone) {
    return;
  }

  const task = await prisma.task.upsert({
    where: { id: "seed-task-1" },
    update: {},
    create: {
      id: "seed-task-1",
      creatorId: seller.id,
      title: "帮我在西门排队买奶茶",
      description: "茶颜悦色大杯，送到图书馆3楼。",
      budgetRmb: 30,
      deadline: "今天17:00",
      location: "学校西门",
      status: "PUBLISHED",
      broadcasts: {
        create: [
          { zoneId: geoZone.id, extraCost: 0 },
          { zoneId: openZone.id, extraCost: 5 },
        ],
      },
      matches: {
        create: [
          {
            userId: user.id,
            score: 92,
            reason: "距你500m · 代购光环 Lv4 · 信用评级S",
            section: "强烈推荐",
          },
        ],
      },
    },
  });

  const conversation = await prisma.conversation.upsert({
    where: { id: "seed-chat-1" },
    update: {},
    create: {
      id: "seed-chat-1",
      taskId: task.id,
      buyerId: user.id,
      sellerId: seller.id,
      messages: {
        create: [
          { senderType: "USER", senderId: seller.id, content: "我在附近，15元可以跑腿送到。" },
          { senderType: "USER", senderId: user.id, content: "可以，30分钟内送达就行。" },
        ],
      },
    },
  });

  await prisma.contract.upsert({
    where: { id: "seed-contract-1" },
    update: {},
    create: {
      id: "seed-contract-1",
      conversationId: conversation.id,
      taskId: task.id,
      buyerId: user.id,
      sellerId: seller.id,
      amountRmb: 15,
      deadline: "30分钟内",
      location: "图书馆3楼",
      status: ContractStatus.PENDING_SIGN,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
