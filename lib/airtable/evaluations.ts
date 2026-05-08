import "server-only";
import { airtableRequest } from "@/lib/airtable/client";
import {
  type AirtableRecord,
  mapEvaluationRecord,
} from "@/lib/airtable/mappers";
import type {
  CreateEvaluationInput,
  Evaluation,
} from "@/lib/ace/types";
import { serverEnv } from "@/lib/env";

type EvaluationListResponse = {
  records: AirtableRecord[];
  offset?: string;
};

const matchesEvaluateeLink = (
  record: AirtableRecord,
  linkFieldName: string,
  evaluateeIdentifier: string,
): boolean => {
  const linkedValue = record.fields[linkFieldName];
  if (!Array.isArray(linkedValue)) return false;
  return linkedValue.some(
    (entry) =>
      typeof entry === "string" && entry === evaluateeIdentifier,
  );
};

const readAllEvaluationRecords = async (): Promise<AirtableRecord[]> => {
  const tableName = serverEnv.evaluationsTable();
  const collected: AirtableRecord[] = [];
  let offset: string | undefined;

  do {
    const query: Record<string, string | number | undefined> = {
      pageSize: 100,
    };
    if (offset) query.offset = offset;

    const response = await airtableRequest<EvaluationListResponse>(tableName, {
      method: "GET",
      query,
    });
    collected.push(...response.records);
    offset = response.offset;
  } while (offset);

  return collected;
};

export type EvaluateeHistoryDiagnostics = {
  linkFieldName: string;
  rowsScanned: number;
  rowsMatched: number;
};

export const readEvaluationsForEvaluatee = async (
  evaluateeIdentifier: string,
): Promise<Evaluation[]> => {
  if (!evaluateeIdentifier) return [];
  const linkFieldName = serverEnv.evaluateeLinkField();
  const allRecords = await readAllEvaluationRecords();

  return allRecords
    .filter((record) =>
      matchesEvaluateeLink(record, linkFieldName, evaluateeIdentifier),
    )
    .map(mapEvaluationRecord)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
};

export const readEvaluateeHistoryDiagnostics = async (
  evaluateeIdentifier: string,
): Promise<EvaluateeHistoryDiagnostics> => {
  const linkFieldName = serverEnv.evaluateeLinkField();
  if (!evaluateeIdentifier) {
    return { linkFieldName, rowsScanned: 0, rowsMatched: 0 };
  }
  const allRecords = await readAllEvaluationRecords();
  const rowsMatched = allRecords.filter((record) =>
    matchesEvaluateeLink(record, linkFieldName, evaluateeIdentifier),
  ).length;

  return {
    linkFieldName,
    rowsScanned: allRecords.length,
    rowsMatched,
  };
};

export const readLatestEvaluation = async (
  evaluateeIdentifier: string,
): Promise<Evaluation | null> => {
  const evaluations = await readEvaluationsForEvaluatee(evaluateeIdentifier);
  return evaluations.length > 0 ? evaluations[0] : null;
};

export const readEvaluationById = async (
  evaluationId: string,
): Promise<Evaluation | null> => {
  if (!evaluationId) return null;
  const tableName = serverEnv.evaluationsTable();
  try {
    const record = await airtableRequest<AirtableRecord>(
      `${tableName}/${evaluationId}`,
    );
    return mapEvaluationRecord(record);
  } catch (error) {
    const status = (error as Error & { status?: number }).status;
    if (status === 404) return null;
    throw error;
  }
};

export const readPreviousEvaluation = async (
  evaluateeIdentifier: string,
  currentEvaluationId: string,
): Promise<Evaluation | null> => {
  const evaluations = await readEvaluationsForEvaluatee(evaluateeIdentifier);
  const currentIndex = evaluations.findIndex(
    (entry) => entry.id === currentEvaluationId,
  );
  if (currentIndex < 0) return null;
  const nextIndex = currentIndex + 1;
  return nextIndex < evaluations.length ? evaluations[nextIndex] : null;
};

export const readLatestNextSteps = async (
  evaluateeIdentifier: string,
): Promise<string> => {
  const latest = await readLatestEvaluation(evaluateeIdentifier);
  return latest?.nextStepsText ?? "";
};

const buildAspectFields = (
  scores: CreateEvaluationInput["scores"],
): Record<string, string> => {
  const aspectFields: Record<string, string> = {};
  for (const [aspectKey, letter] of Object.entries(scores)) {
    if (letter) aspectFields[aspectKey] = letter;
  }
  return aspectFields;
};

export const createEvaluation = async (
  input: CreateEvaluationInput,
): Promise<Evaluation> => {
  const tableName = serverEnv.evaluationsTable();
  const evaluateeLinkFieldName = serverEnv.evaluateeLinkField();
  const fields: Record<string, unknown> = {
    ...buildAspectFields(input.scores),
    Next_Steps_Text: input.nextStepsText,
    Accomplished_Steps_Text: input.accomplishedStepsText ?? "",
    [evaluateeLinkFieldName]: [input.evaluateeIdentifier],
  };
  if (input.supervisorIdentifier) {
    fields[serverEnv.supervisorLinkField()] = [input.supervisorIdentifier];
  }

  const created = await airtableRequest<AirtableRecord>(tableName, {
    method: "POST",
    body: { fields, typecast: true },
  });
  return mapEvaluationRecord(created);
};
