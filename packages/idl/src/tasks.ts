export type TaskRewriteRequest = {
  text: string;
};

export type TaskRewriteResponse = {
  rewritten: string;
};

export type TaskPublishRequest = {
  title: string;
  description: string;
  aiRewritten?: string;
  budgetRmb: number;
  deadline: string;
  location: string;
  zoneCodes: string[];
};

export type TaskPublishResponse = {
  taskId: string;
  starsCost: number;
};

export type TaskAcceptResponse = {
  taskId: string;
  conversationId: string;
  status: "MATCHED" | "IN_CONTRACT" | "COMPLETED" | "CANCELLED";
};

export type TaskRecommendation = {
  id: string;
  title: string;
  desc: string;
  reward: number;
  deadline: string;
  location: string;
  islandId: string;
  tags: string[];
  aiScore: number;
  aiReason: string;
  aiSection: string;
  poster: {
    name: string;
    credit: string;
  };
};
