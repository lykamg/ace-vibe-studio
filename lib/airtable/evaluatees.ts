import "server-only";
import { airtableRequest } from "@/lib/airtable/client";
import {
  type AirtableRecord,
  mapEvaluateeRecord,
} from "@/lib/airtable/mappers";
import type { CreateEvaluateeInput, Evaluatee } from "@/lib/ace/types";
import { serverEnv } from "@/lib/env";

type EvaluateeFields = {
  Name?: string;
  Role?: string;
  "Avatar URL"?: string;
  Email?: string;
  Password?: string;
};

const escapeFormulaString = (value: string): string =>
  value.replace(/"/g, '\\"');

const matchesEvaluateeCredentials = (
  record: AirtableRecord<EvaluateeFields>,
  emailLower: string,
  password: string,
): boolean => {
  const storedEmail = record.fields.Email?.trim().toLowerCase() ?? "";
  const storedPassword = record.fields.Password ?? "";
  if (storedEmail !== emailLower) return false;
  if (storedPassword.length === 0) return false;
  return storedPassword === password;
};

export const readEvaluateeByCredentials = async (
  email: string,
  password: string,
): Promise<Evaluatee | null> => {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail.length === 0 || password.length === 0) return null;
  const tableName = serverEnv.evaluateesTable();

  const response = await airtableRequest<EvaluateeListResponse>(tableName, {
    method: "GET",
    query: {
      maxRecords: 1,
      filterByFormula: `LOWER({Email})="${escapeFormulaString(normalizedEmail)}"`,
    },
  });
  const candidate = response.records[0];
  if (!candidate) return null;
  if (!matchesEvaluateeCredentials(candidate, normalizedEmail, password)) {
    return null;
  }
  return mapEvaluateeRecord(candidate);
};

type EvaluateeListResponse = {
  records: AirtableRecord<EvaluateeFields>[];
  offset?: string;
};

export const readEvaluatees = async (): Promise<Evaluatee[]> => {
  const tableName = serverEnv.evaluateesTable();
  const response = await airtableRequest<EvaluateeListResponse>(tableName, {
    method: "GET",
    query: {
      pageSize: 50,
    },
  });
  return response.records.map(mapEvaluateeRecord);
};

export const readEvaluateeById = async (
  evaluateeIdentifier: string,
): Promise<Evaluatee | null> => {
  if (!evaluateeIdentifier) return null;
  const tableName = serverEnv.evaluateesTable();
  try {
    const record = await airtableRequest<AirtableRecord<EvaluateeFields>>(
      `${tableName}/${evaluateeIdentifier}`,
    );
    return mapEvaluateeRecord(record);
  } catch (error) {
    const status = (error as { status?: number }).status;
    if (status === 404) return null;
    throw error;
  }
};

export const createEvaluatee = async (
  input: CreateEvaluateeInput,
): Promise<Evaluatee> => {
  const tableName = serverEnv.evaluateesTable();
  const fields: Record<string, unknown> = {
    Name: input.name,
    Role: input.role,
  };
  if (input.avatarUrl && input.avatarUrl.length > 0) {
    fields["Avatar URL"] = input.avatarUrl;
  }
  const created = await airtableRequest<AirtableRecord<EvaluateeFields>>(
    tableName,
    {
      method: "POST",
      body: { fields, typecast: true },
    },
  );
  return mapEvaluateeRecord(created);
};

export const updateEvaluatee = async (
  evaluateeIdentifier: string,
  patchFields: Record<string, unknown>,
): Promise<void> => {
  const tableName = serverEnv.evaluateesTable();
  await airtableRequest(`${tableName}/${evaluateeIdentifier}`, {
    method: "PATCH",
    body: {
      fields: patchFields,
      typecast: true,
    },
  });
};

export const updateEvaluateeLastEvaluatedAt = async (
  evaluateeIdentifier: string,
): Promise<void> => {
  const fieldName = serverEnv.evaluateeLastEvaluatedAtField();
  const isoDate = new Date().toISOString().slice(0, 10);
  await updateEvaluatee(evaluateeIdentifier, {
    [fieldName]: isoDate,
  });
};
