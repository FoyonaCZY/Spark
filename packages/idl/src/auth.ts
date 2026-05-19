export type AuthLoginRequest = {
  phone: string;
  name?: string;
};

export type AuthUser = {
  id: string;
  phone: string;
  name: string;
  starSandBalance: number;
  creditRating?: string;
};

export type AuthLoginResponse = {
  token: string;
  user: AuthUser;
};

export type AuthMeResponse = AuthUser & {
  auras?: Array<{
    domain: string;
    level: number;
    completedCount: number;
  }>;
};
