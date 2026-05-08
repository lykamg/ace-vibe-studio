import "server-only";
import { airtableRequest } from "@/lib/airtable/client";
import type { AirtableRecord } from "@/lib/airtable/mappers";
import { serverEnv } from "@/lib/env";
import { logger } from "@/lib/logger";

export type Supervisor = {
  id: string;
  name: string;
  email: string;
};

type SupervisorFields = {
  Name?: string;
  Email?: string;
  Password?: string;
};

type SupervisorListResponse = {
  records: AirtableRecord<SupervisorFields>[];
  offset?: string;
};

const escapeFormulaString = (value: string): string =>
  value.replace(/"/g, '\\"');

const mapSupervisor = (
  record: AirtableRecord<SupervisorFields>,
): Supervisor => ({
  id: record.id,
  name: record.fields.Name?.trim() ?? "",
  email: record.fields.Email?.trim().toLowerCase() ?? "",
});

const isCredentialMatch = (
  record: AirtableRecord<SupervisorFields>,
  emailLower: string,
  password: string,
): boolean => {
  const storedEmail = record.fields.Email?.trim().toLowerCase() ?? "";
  const storedPassword = record.fields.Password ?? "";
  if (storedEmail !== emailLower) return false;
  if (storedPassword.length === 0) return false;
  return storedPassword === password;
};

export const readSupervisorById = async (
  supervisorIdentifier: string,
): Promise<Supervisor | null> => {
  if (!supervisorIdentifier) return null;
  const tableName = serverEnv.supervisorsTable();
  try {
    const record = await airtableRequest<AirtableRecord<SupervisorFields>>(
      `${tableName}/${supervisorIdentifier}`,
    );
    return mapSupervisor(record);
  } catch (error) {
    const status = (error as { status?: number }).status;
    if (status === 404) return null;
    logger.error("readSupervisorById failed", {
      supervisorIdentifier,
      message: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
};

export const readSupervisorByCredentials = async (
  email: string,
  password: string,
): Promise<Supervisor | null> => {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail.length === 0 || password.length === 0) return null;

  const tableName = serverEnv.supervisorsTable();
  try {
    const response = await airtableRequest<SupervisorListResponse>(tableName, {
      method: "GET",
      query: {
        maxRecords: 1,
        filterByFormula: `LOWER({Email})="${escapeFormulaString(normalizedEmail)}"`,
      },
    });
    const candidate = response.records[0];
    if (!candidate) return null;
    if (!isCredentialMatch(candidate, normalizedEmail, password)) return null;
    return mapSupervisor(candidate);
  } catch (error) {
    logger.error("readSupervisorByCredentials failed", {
      message: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
};
