import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./modules/auth/auth.module";
import { ZonesModule } from "./modules/zones/zones.module";
import { TasksModule } from "./modules/tasks/tasks.module";
import { ContractsModule } from "./modules/contracts/contracts.module";
import { WalletModule } from "./modules/wallet/wallet.module";
import { ProfileModule } from "./modules/profile/profile.module";
import { HealthController } from "./health.controller";

@Module({
  controllers: [HealthController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    ZonesModule,
    TasksModule,
    ContractsModule,
    WalletModule,
    ProfileModule,
  ],
})
export class AppModule {}
