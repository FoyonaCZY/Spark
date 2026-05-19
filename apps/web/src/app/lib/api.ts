import type {
  AuthLoginResponse,
  AuthMeResponse,
  ConfirmContractResponse,
  ContractListItem,
  ConversationListItem,
  ConversationMessage,
  CreateDraftRequest,
  CreateDraftResponse,
  NegotiateResponse,
  SendMessageResponse,
  TaskAcceptResponse,
  TaskPublishRequest,
  TaskPublishResponse,
  TaskRecommendation,
  TaskRewriteResponse,
} from "@spark/idl";

export type ApiTask = TaskRecommendation;

export type ApiProfileSummary = {
  id: string;
  phone: string;
  name: string;
  creditRating: string;
  starSandBalance: number;
  joinedDays: number;
  auras: Array<{
    domain: string;
    level: number;
    completedCount: number;
  }>;
  contracts: number;
};

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3001";
const TOKEN_KEY = "spark_token";

function getToken() {
  return localStorage.getItem(TOKEN_KEY) ?? "";
}

function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return (await res.json()) as T;
}

export async function apiLogin(phone = "13800000000", name = "星火漫游者") {
  const data = await request<AuthLoginResponse>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ phone, name }),
    },
  );
  setToken(data.token);
  return data;
}

export async function apiMe() {
  return request<AuthMeResponse>("/auth/me");
}

export async function apiZones() {
  return request<Array<{ id: string; code: string; name: string; joined: boolean; requiresJoin: boolean; pledgeAmount: number }>>(
    "/zones",
  );
}

export async function apiJoinZone(code: string) {
  return request<{ success: boolean }>("/zones/join", {
    method: "POST",
    body: JSON.stringify({ code }),
  });
}

export async function apiRewriteTask(text: string) {
  return request<TaskRewriteResponse>("/tasks/rewrite", {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

export async function apiPublishTask(payload: TaskPublishRequest) {
  return request<TaskPublishResponse>("/tasks/publish", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiRecommendations(zoneCode = "all") {
  return request<TaskRecommendation[]>(`/tasks/recommendations?zoneCode=${encodeURIComponent(zoneCode)}`);
}

export async function apiAcceptTask(taskId: string) {
  return request<TaskAcceptResponse>(`/tasks/${taskId}/accept`, {
    method: "POST",
  });
}

export async function apiConversations() {
  return request<ConversationListItem[]>("/contracts/conversations");
}

export async function apiMessages(conversationId: string) {
  return request<ConversationMessage[]>(
    `/contracts/conversations/${conversationId}/messages`,
  );
}

export async function apiSendMessage(conversationId: string, content: string) {
  return request<SendMessageResponse>(`/contracts/conversations/${conversationId}/messages`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export async function apiNegotiate(maxPayRmb: number, minAcceptRmb: number) {
  return request<NegotiateResponse>("/contracts/negotiate", {
    method: "POST",
    body: JSON.stringify({ maxPayRmb, minAcceptRmb }),
  });
}

export async function apiCreateDraft(payload: CreateDraftRequest) {
  return request<CreateDraftResponse>("/contracts/draft", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiConfirmContract(contractId: string) {
  return request<ConfirmContractResponse>(`/contracts/${contractId}/confirm`, {
    method: "POST",
  });
}

export async function apiContracts() {
  return request<ContractListItem[]>("/contracts");
}

export async function apiWalletBalance() {
  return request<{ starSandBalance: number }>("/wallet/balance");
}

export async function apiWalletLedger() {
  return request<Array<{ id: string; reason: string; delta: number; createdAt: string }>>("/wallet/ledger");
}

export async function apiRecharge(amount: number) {
  return request<{ starSandBalance: number }>("/wallet/recharge", {
    method: "POST",
    body: JSON.stringify({ amount }),
  });
}

export async function apiProfileSummary() {
  return request<ApiProfileSummary>("/profile/summary");
}
