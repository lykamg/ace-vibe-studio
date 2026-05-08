import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { SessionUser } from "@/lib/auth/types";

const COOKIE_DELIMITER = ".";

const toBase64Url = (input: string): string =>
  Buffer.from(input, "utf8").toString("base64url");

const fromBase64Url = (input: string): string =>
  Buffer.from(input, "base64url").toString("utf8");

const sign = (payload: string, secret: string): string =>
  createHmac("sha256", secret).update(payload).digest("base64url");

const isSignatureValid = (
  payload: string,
  signature: string,
  secret: string,
): boolean => {
  const expected = sign(payload, secret);
  const expectedBuffer = Buffer.from(expected);
  const providedBuffer = Buffer.from(signature);
  if (expectedBuffer.length !== providedBuffer.length) return false;
  return timingSafeEqual(expectedBuffer, providedBuffer);
};

export const encodeSessionCookie = (
  user: SessionUser,
  secret: string,
): string => {
  const payload = toBase64Url(JSON.stringify(user));
  const signature = sign(payload, secret);
  return `${payload}${COOKIE_DELIMITER}${signature}`;
};

export const decodeSessionCookie = (
  cookieValue: string | undefined,
  secret: string,
): SessionUser | null => {
  if (!cookieValue) return null;
  const parts = cookieValue.split(COOKIE_DELIMITER);
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  if (!isSignatureValid(payload, signature, secret)) return null;
  try {
    const parsed = JSON.parse(fromBase64Url(payload)) as SessionUser;
    if (typeof parsed.expiresAt !== "number") return null;
    if (parsed.expiresAt < Date.now()) return null;
    if (parsed.role !== "supervisor" && parsed.role !== "evaluatee") return null;
    return parsed;
  } catch {
    return null;
  }
};
