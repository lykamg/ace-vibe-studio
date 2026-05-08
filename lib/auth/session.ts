import "server-only";
import { cookies } from "next/headers";
import {
  decodeSessionCookie,
  encodeSessionCookie,
} from "@/lib/auth/cookieEncoding";
import type { SessionUser, UserRole } from "@/lib/auth/types";
import { serverEnv } from "@/lib/env";
import { logger } from "@/lib/logger";

type CookieAttributes = {
  name: string;
  value: string;
  httpOnly: boolean;
  sameSite: "lax";
  secure: boolean;
  path: string;
  maxAge: number;
};

const buildCookieOptions = (value: string): CookieAttributes => ({
  name: serverEnv.sessionCookieName(),
  value,
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: serverEnv.sessionMaxAgeSeconds(),
});

type SessionInput = {
  role: UserRole;
  userIdentifier: string;
  name: string;
  email: string;
};

export const createSession = async (input: SessionInput): Promise<void> => {
  const secret = serverEnv.sessionSecret();
  const expiresAt = Date.now() + serverEnv.sessionMaxAgeSeconds() * 1000;
  const sessionUser: SessionUser = { ...input, expiresAt };
  const cookieValue = encodeSessionCookie(sessionUser, secret);
  const store = await cookies();
  store.set(buildCookieOptions(cookieValue));
};

export const readSession = async (): Promise<SessionUser | null> => {
  try {
    const store = await cookies();
    const cookie = store.get(serverEnv.sessionCookieName());
    const secret = serverEnv.sessionSecret();
    return decodeSessionCookie(cookie?.value, secret);
  } catch (error) {
    logger.warn("readSession failed", {
      message: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
};

export const deleteSession = async (): Promise<void> => {
  const store = await cookies();
  store.delete(serverEnv.sessionCookieName());
};
