import "server-only";

const requireEnv = (key: string): string => {
  const value = process.env[key];
  if (!value || value.trim().length === 0) {
    throw new Error(
      `Missing required environment variable: ${key}. ` +
        `Add it to .env (see .env.example). Never hardcode secrets.`,
    );
  }
  return value.trim();
};

const optionalEnv = (key: string, fallback: string): string => {
  const value = process.env[key];
  return value && value.trim().length > 0 ? value.trim() : fallback;
};

const optionalEnvOrUndefined = (key: string): string | undefined => {
  const value = process.env[key];
  return value && value.trim().length > 0 ? value.trim() : undefined;
};

export const serverEnv = {
  airtablePat: () => requireEnv("AIRTABLE_PAT"),
  airtableBaseId: () => requireEnv("AIRTABLE_BASE_ID"),
  evaluationsTable: () => optionalEnv("AIRTABLE_EVALUATIONS_TABLE", "Evaluations"),
  evaluateesTable: () => optionalEnv("AIRTABLE_EVALUATEES_TABLE", "Evaluatees"),
  supervisorsTable: () =>
    optionalEnv("AIRTABLE_SUPERVISORS_TABLE", "Supervisors"),
  evaluateeLinkField: () =>
    optionalEnv("AIRTABLE_EVALUATEE_LINK_FIELD", "Evaluatee_Link"),
  supervisorLinkField: () =>
    optionalEnv("AIRTABLE_SUPERVISOR_LINK_FIELD", "Supervisor_Link"),
  supervisorRecordIdOptional: () =>
    optionalEnvOrUndefined("AIRTABLE_SUPERVISOR_RECORD_ID"),
  evaluateeLastEvaluatedAtField: () =>
    optionalEnv("AIRTABLE_EVALUATEE_LAST_EVAL_FIELD", "Last Evaluated At"),
  reportAttachmentFieldOptional: () =>
    optionalEnvOrUndefined("AIRTABLE_REPORT_ATTACHMENT_FIELD"),
  showEvalDiagnostics: () =>
    optionalEnvOrUndefined("SHOW_EVAL_DIAGNOSTICS") === "true",
  sessionCookieName: () =>
    optionalEnv("SESSION_COOKIE_NAME", "ace_session"),
  sessionSecret: () => requireEnv("SESSION_SECRET"),
  sessionMaxAgeSeconds: () =>
    Number(optionalEnv("SESSION_MAX_AGE_SECONDS", "28800")),
  allowedOrigins: () => {
    const configured = optionalEnv(
      "ALLOWED_ORIGINS",
      "https://www.medgrocer.com,https://medgrocer.com,http://localhost:3000",
    )
      .split(",")
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0);

    const vercelHosts = [
      optionalEnvOrUndefined("VERCEL_URL"),
      optionalEnvOrUndefined("VERCEL_BRANCH_URL"),
      optionalEnvOrUndefined("VERCEL_PROJECT_PRODUCTION_URL"),
    ]
      .filter((host): host is string => Boolean(host))
      .map((host) => `https://${host}`);

    return Array.from(new Set([...configured, ...vercelHosts]));
  },
};
