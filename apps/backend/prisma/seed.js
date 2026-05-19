"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var client_1 = require("@prisma/client");
var prisma = new client_1.PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function () {
        var zones, _i, zones_1, zone, user, seller, allZones, _a, allZones_1, zone, geoZone, openZone, task, conversation;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    zones = [
                        { code: "all", name: "公海", type: client_1.ZoneType.GLOBAL, requiresJoin: false, pledgeAmount: 0 },
                        { code: "geo", name: "附近3km", type: client_1.ZoneType.LBS, requiresJoin: false, pledgeAmount: 0 },
                        { code: "school", name: "复旦结界", type: client_1.ZoneType.IDENTITY, requiresJoin: true, pledgeAmount: 5 },
                        { code: "interest", name: "兴趣群岛", type: client_1.ZoneType.INTEREST, requiresJoin: true, pledgeAmount: 5 },
                        { code: "cat", name: "猫咪岛", type: client_1.ZoneType.INTEREST, requiresJoin: false, pledgeAmount: 0 },
                        { code: "mbti", name: "MBTI岛", type: client_1.ZoneType.INTEREST, requiresJoin: false, pledgeAmount: 0 },
                        { code: "photo", name: "摄影岛", type: client_1.ZoneType.INTEREST, requiresJoin: false, pledgeAmount: 0 },
                        { code: "open", name: "公海分流", type: client_1.ZoneType.GLOBAL, requiresJoin: false, pledgeAmount: 0 },
                    ];
                    _i = 0, zones_1 = zones;
                    _b.label = 1;
                case 1:
                    if (!(_i < zones_1.length)) return [3 /*break*/, 4];
                    zone = zones_1[_i];
                    return [4 /*yield*/, prisma.zone.upsert({
                            where: { code: zone.code },
                            update: zone,
                            create: zone,
                        })];
                case 2:
                    _b.sent();
                    _b.label = 3;
                case 3:
                    _i++;
                    return [3 /*break*/, 1];
                case 4: return [4 /*yield*/, prisma.user.upsert({
                        where: { phone: "13800000000" },
                        update: {},
                        create: {
                            phone: "13800000000",
                            name: "星火漫游者",
                            starSandBalance: 150,
                            creditRating: client_1.CreditRating.S,
                            auras: {
                                create: [
                                    { domain: "代购跑腿", level: 4, completedCount: 128 },
                                    { domain: "代码代写", level: 0, completedCount: 0 },
                                    { domain: "摄影跟拍", level: 2, completedCount: 15 },
                                ],
                            },
                        },
                    })];
                case 5:
                    user = _b.sent();
                    return [4 /*yield*/, prisma.user.upsert({
                            where: { phone: "13800000001" },
                            update: {},
                            create: {
                                phone: "13800000001",
                                name: "阿杰",
                                starSandBalance: 180,
                                creditRating: client_1.CreditRating.A,
                                auras: {
                                    create: [{ domain: "跑腿", level: 3, completedCount: 52 }],
                                },
                            },
                        })];
                case 6:
                    seller = _b.sent();
                    return [4 /*yield*/, prisma.zone.findMany()];
                case 7:
                    allZones = _b.sent();
                    _a = 0, allZones_1 = allZones;
                    _b.label = 8;
                case 8:
                    if (!(_a < allZones_1.length)) return [3 /*break*/, 11];
                    zone = allZones_1[_a];
                    return [4 /*yield*/, prisma.userZone.upsert({
                            where: { userId_zoneId: { userId: user.id, zoneId: zone.id } },
                            update: {},
                            create: { userId: user.id, zoneId: zone.id },
                        })];
                case 9:
                    _b.sent();
                    _b.label = 10;
                case 10:
                    _a++;
                    return [3 /*break*/, 8];
                case 11:
                    geoZone = allZones.find(function (z) { return z.code === "geo"; });
                    openZone = allZones.find(function (z) { return z.code === "open"; });
                    if (!geoZone || !openZone) {
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, prisma.task.upsert({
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
                        })];
                case 12:
                    task = _b.sent();
                    return [4 /*yield*/, prisma.conversation.upsert({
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
                        })];
                case 13:
                    conversation = _b.sent();
                    return [4 /*yield*/, prisma.contract.upsert({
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
                                status: client_1.ContractStatus.PENDING_SIGN,
                            },
                        })];
                case 14:
                    _b.sent();
                    return [2 /*return*/];
            }
        });
    });
}
main()
    .then(function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, prisma.$disconnect()];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); })
    .catch(function (e) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                console.error(e);
                return [4 /*yield*/, prisma.$disconnect()];
            case 1:
                _a.sent();
                process.exit(1);
                return [2 /*return*/];
        }
    });
}); });
