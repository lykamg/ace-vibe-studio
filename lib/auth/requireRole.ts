import "server-only";
import { redirect } from "next/navigation";
import { readSession } from "@/lib/auth/session";
import type { SessionUser, UserRole } from "@/lib/auth/types";

const buildLoginRedirect = (role: UserRole): string => {
  if (role === "supervisor") return "/login/supervisor";
  return "/login/evaluatee";
};

export const requireRole = async (role: UserRole): Promise<SessionUser> => {
  const session = await readSession();
  if (!session) redirect(buildLoginRedirect(role));
  if (session.role !== role) {
    if (session.role === "supervisor") redirect("/");
    redirect("/my-evaluations");
  }
  return session;
};
