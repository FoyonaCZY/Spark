import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ContractsService } from "./contracts.service";
import { AuthGuard } from "../../common/auth.guard";
import { CurrentUser } from "../../common/current-user";
import { SendMessageDto } from "./dto/send-message.dto";
import { NegotiateDto } from "./dto/negotiate.dto";
import { CreateDraftDto } from "./dto/create-draft.dto";
import type {
  ConfirmContractResponse,
  ContractListItem,
  ConversationListItem,
  ConversationMessage,
  CreateDraftResponse,
  NegotiateResponse,
  SendMessageResponse,
} from "@spark/idl";

@Controller("contracts")
@UseGuards(AuthGuard)
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Get("conversations")
  conversations(@CurrentUser() user: { id: string }): Promise<ConversationListItem[]> {
    return this.contractsService.listConversations(user.id);
  }

  @Get("conversations/:id/messages")
  messages(@CurrentUser() user: { id: string }, @Param("id") id: string): Promise<ConversationMessage[]> {
    return this.contractsService.getMessages(user.id, id);
  }

  @Post("conversations/:id/messages")
  sendMessage(
    @CurrentUser() user: { id: string },
    @Param("id") id: string,
    @Body() dto: SendMessageDto,
  ): Promise<SendMessageResponse> {
    return this.contractsService.sendMessage(user.id, id, dto);
  }

  @Post("negotiate")
  negotiate(@CurrentUser() user: { id: string }, @Body() dto: NegotiateDto): Promise<NegotiateResponse> {
    return this.contractsService.negotiate(user.id, dto.maxPayRmb, dto.minAcceptRmb);
  }

  @Post("draft")
  draft(@CurrentUser() user: { id: string }, @Body() dto: CreateDraftDto): Promise<CreateDraftResponse> {
    return this.contractsService.createDraft(user.id, dto);
  }

  @Post(":id/confirm")
  confirm(@CurrentUser() user: { id: string }, @Param("id") id: string): Promise<ConfirmContractResponse> {
    return this.contractsService.confirmContract(user.id, id);
  }

  @Get()
  list(@CurrentUser() user: { id: string }): Promise<ContractListItem[]> {
    return this.contractsService.listContracts(user.id);
  }
}
