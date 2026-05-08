export type UserRole = "supervisor" | "evaluatee";

export type SessionUser = {
  role: UserRole;
  userIdentifier: string;
  name: string;
  email: string;
  expiresAt: number;
};
