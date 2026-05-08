type LogContext = Record<string, unknown>;

const formatPayload = (
  level: "info" | "warn" | "error",
  message: string,
  context?: LogContext,
): string => {
  const payload = {
    ts: new Date().toISOString(),
    level,
    message,
    ...(context ?? {}),
  };
  return JSON.stringify(payload);
};

export const logger = {
  info: (message: string, context?: LogContext): void => {
    // eslint-disable-next-line no-console
    console.log(formatPayload("info", message, context));
  },
  warn: (message: string, context?: LogContext): void => {
    // eslint-disable-next-line no-console
    console.warn(formatPayload("warn", message, context));
  },
  error: (message: string, context?: LogContext): void => {
    // eslint-disable-next-line no-console
    console.error(formatPayload("error", message, context));
  },
};
