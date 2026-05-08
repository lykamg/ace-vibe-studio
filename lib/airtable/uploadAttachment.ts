import "server-only";
import { fetch as undiciFetch } from "undici";
import { serverEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { RetryableError, withRetry } from "@/lib/retry";

const CONTENT_BASE_URL = "https://content.airtable.com/v0";

type UploadInput = {
  recordId: string;
  fieldNameOrId: string;
  filename: string;
  contentType: string;
  fileBase64: string;
};

const isRetryableStatus = (status: number): boolean =>
  status === 408 || status === 425 || status === 429 || status >= 500;

const performUpload = async (input: UploadInput): Promise<unknown> => {
  const baseId = serverEnv.airtableBaseId();
  const pat = serverEnv.airtablePat();
  const url = `${CONTENT_BASE_URL}/${encodeURIComponent(
    baseId,
  )}/${encodeURIComponent(input.recordId)}/${encodeURIComponent(
    input.fieldNameOrId,
  )}/uploadAttachment`;

  const response = await undiciFetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${pat}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contentType: input.contentType,
      filename: input.filename,
      file: input.fileBase64,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "<unreadable body>");
    const message = `Airtable uploadAttachment failed: ${response.status} ${response.statusText}`;
    logger.error(message, { body: errorBody.slice(0, 500) });
    if (isRetryableStatus(response.status)) {
      throw new RetryableError(message, response.status);
    }
    const error = new Error(message);
    (error as Error & { status?: number }).status = response.status;
    throw error;
  }

  return await response.json().catch(() => null);
};

const isTransient = (error: unknown): boolean => {
  if (error instanceof RetryableError) return true;
  if (error instanceof TypeError) return true;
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

export const uploadEvaluationAttachment = (
  input: UploadInput,
): Promise<unknown> =>
  withRetry(() => performUpload(input), {
    maxAttempts: 4,
    baseDelayMs: 600,
    maxDelayMs: 8_000,
    isRetryable: isTransient,
  });
