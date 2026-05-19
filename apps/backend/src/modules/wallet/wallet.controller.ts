import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { WalletService } from "./wallet.service";
import { AuthGuard } from "../../common/auth.guard";
import { CurrentUser } from "../../common/current-user";
import { IsInt, Min } from "class-validator";

class RechargeDto {
  @IsInt()
  @Min(1)
  amount!: number;
}

@Controller("wallet")
@UseGuards(AuthGuard)
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get("balance")
  async balance(@CurrentUser() user: { id: string }) {
    return this.walletService.getBalance(user.id);
  }

  @Get("ledger")
  async ledger(@CurrentUser() user: { id: string }) {
    return this.walletService.getLedger(user.id);
  }

  @Post("recharge")
  async recharge(@CurrentUser() user: { id: string }, @Body() dto: RechargeDto) {
    return this.walletService.recharge(user.id, dto.amount);
  }
}
