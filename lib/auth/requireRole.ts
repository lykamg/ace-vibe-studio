import "server-only";
import { redirect } from "next/navigation";
import { readSession } from "@/lib/auth/session";
import type { SessionUser, UserRole } from "@/lib/auth/types";

export const requireRole = async (role: UserRole): Promise<SessionUser> => {
  const session = await readSession();
  if (!session) redirect("/login");
  if (session.role !== role) {
    if (session.role === "supervisor") redirect("/");
    redirect("/my-evaluations");
  }
  return session;
};
