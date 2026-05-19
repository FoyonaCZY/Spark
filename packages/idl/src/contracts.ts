export type ConversationListItem = {
  id: string;
  peer: string;
  latestMessage: string;
  updatedAt: string | Date;
};

export type ConversationMessage = {
  id: string;
  content: string;
  senderType: string;
  senderId?: string | null;
  createdAt?: string | Date;
};

export type SendMessageRequest = {
  content: string;
};

export type SendMessageResponse = {
  id: string;
  content: string;
};

export type NegotiateRequest = {
  maxPayRmb: number;
  minAcceptRmb: number;
};

export type NegotiateResponse = {
  scenario: "A" | "B" | "C";
  resultPrice: number | null;
};

export type CreateDraftRequest = {
  conversationId: string;
  taskId: string;
  amountRmb: number;
  deadline?: string;
  location?: string;
};

export type CreateDraftResponse = {
  id: string;
  amountRmb: number;
  status: string;
};

export type ConfirmContractResponse = {
  contractId: string;
  escrowStatus: string;
};

export type ContractListItem = {
  id: string;
  amountRmb: number;
  status: string;
  task: {
    title: string;
  };
};
