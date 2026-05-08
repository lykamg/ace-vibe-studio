export type RetryConfig = {
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
  isRetryable: (error: unknown) => boolean;
};

export const defaultRetryConfig: RetryConfig = {
  maxAttempts: 3,
  baseDelayMs: 400,
  maxDelayMs: 4_000,
  isRetryable: (error) => {
    if (error instanceof RetryableError) return true;
    if (error instanceof TypeError) return true;
    return false;
  },
};

export class RetryableError extends Error {
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "RetryableError";
    this.status = status;
  }
}

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

const computeBackoffDelay = (
  attemptNumber: number,
  config: RetryConfig,
): number => {
  const exponential = config.baseDelayMs * Math.pow(2, attemptNumber - 1);
  const capped = Math.min(exponential, config.maxDelayMs);
  const jitter = Math.random() * 0.25 * capped;
  return Math.round(capped + jitter);
};

export const withRetry = async <T>(
  operation: () => Promise<T>,
  overrides: Partial<RetryConfig> = {},
): Promise<T> => {
  const config: RetryConfig = { ...defaultRetryConfig, ...overrides };
  let lastError: unknown;

  for (let attempt = 1; attempt <= config.maxAttempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      const canRetry =
        attempt < config.maxAttempts && config.isRetryable(error);
      if (!canRetry) break;
      const delay = computeBackoffDelay(attempt, config);
      await sleep(delay);
    }
  }

  throw lastError;
};
