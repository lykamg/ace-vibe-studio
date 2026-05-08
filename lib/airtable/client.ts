import "server-only";
import dns from "node:dns";
import { fetch as undiciFetch } from "undici";
import { serverEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { RetryableError, withRetry } from "@/lib/retry";

// Node 20+ resolves IPv6 first by default. On many Linux/Wi-Fi setups, IPv6
// reaches to api.airtable.com hang or fail before falling back, surfacing as
// a generic "fetch failed" with no body. Forcing IPv4-first avoids this.
dns.setDefaultResultOrder("ipv4first");

const AIRTABLE_BASE_URL = "https://api.airtable.com/v0";

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  query?: Record<string, string | number | undefined>;
  body?: unknown;
};

const buildQueryString = (
  query: RequestOptions["query"] = {},
): string => {
  const usp = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "") continue;
    usp.set(key, String(value));
  }
  const serialized = usp.toString();
  return serialized.length > 0 ? `?${serialized}` : "";
};

const isRetryableStatus = (status: number): boolean =>
  status === 408 || status === 425 || status === 429 || status >= 500;

const encodePathSegments = (rawPath: string): string =>
  rawPath
    .split("/")
    .filter((segment) => segment.length > 0)
    .map((segment) => encodeURIComponent(segment))
    .join("/");

const performAirtableRequest = async <TResponse>(
  tablePath: string,
  options: RequestOptions,
): Promise<TResponse> => {
  const baseId = serverEnv.airtableBaseId();
  const pat = serverEnv.airtablePat();
  const queryString = buildQueryString(options.query);
  const encodedPath = encodePathSegments(tablePath);
  const url = `${AIRTABLE_BASE_URL}/${baseId}/${encodedPath}${queryString}`;

  const response = await undiciFetch(url, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Bearer ${pat}`,
      "Content-Type": "application/json",
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "<unreadable body>");
    const message = `Airtable ${options.method ?? "GET"} ${tablePath} failed: ${response.status} ${response.statusText}`;
    logger.error(message, { body: errorBody.slice(0, 500) });
    if (isRetryableStatus(response.status)) {
      throw new RetryableError(message, response.status);
    }
    const error = new Error(message);
    (error as Error & { status?: number }).status = response.status;
    throw error;
  }

  return (await response.json()) as TResponse;
};

const isTransientNetworkFailure = (error: unknown): boolean => {
  if (error instanceof RetryableError) return true;
  if (error instanceof TypeError) return true;
  if (error instanceof AggregateError) return true;
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    return (
      message.includes("fetch failed") ||
      message.includes("econnreset") ||
      message.includes("etimedout") ||
      message.includes("enotfound") ||
      message.includes("socket")
    );
  }
  return false;
};

const airtableRetryOptions = {
  maxAttempts: 6,
  baseDelayMs: 400,
  maxDelayMs: 12_000,
  isRetryable: isTransientNetworkFailure,
};

export const airtableRequest = async <TResponse>(
  tablePath: string,
  options: RequestOptions = {},
): Promise<TResponse> => {
  return withRetry(
    () => performAirtableRequest<TResponse>(tablePath, options),
    airtableRetryOptions,
  );
};
