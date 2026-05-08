import "server-only";
import { headers } from "next/headers";
import { serverEnv } from "@/lib/env";
import { logger } from "@/lib/logger";

const matchesAllowList = (
  candidateOrigin: string,
  allowList: ReadonlyArray<string>,
): boolean => {
  if (!candidateOrigin) return false;
  return allowList.some((allowedOrigin) => {
    if (allowedOrigin === candidateOrigin) return true;
    try {
      const candidateHost = new URL(candidateOrigin).hostname;
      const allowedHost = new URL(allowedOrigin).hostname;
      return candidateHost === allowedHost;
    } catch {
      return false;
    }
  });
};

export class DomainLockError extends Error {
  readonly status = 403;
  constructor(message = "Origin not permitted") {
    super(message);
    this.name = "DomainLockError";
  }
}

export const assertAllowedOrigin = async (): Promise<void> => {
  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin") ?? requestHeaders.get("referer") ?? "";
  const allowList = serverEnv.allowedOrigins();

  if (process.env.NODE_ENV !== "production" && origin === "") {
    return;
  }

  if (!matchesAllowList(origin, allowList)) {
    logger.warn("Blocked request from disallowed origin", {
      origin,
      allowList,
    });
    throw new DomainLockError();
  }
};
