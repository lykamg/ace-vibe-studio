import "server-only";
import { ACE_ASPECT_KEYS } from "@/lib/ace/aspects";
import { isGainsLetter } from "@/lib/ace/gains";
import {
  averageScoreToLetter,
  buildEmptyAspectScores,
  computeAverageScore,
} from "@/lib/ace/scoring";
import type { Evaluatee, Evaluation } from "@/lib/ace/types";
import { serverEnv } from "@/lib/env";

export type AirtableRecord<TFields = Record<string, unknown>> = {
  id: string;
  createdTime: string;
  fields: TFields;
};

const readString = (
  fields: Record<string, unknown>,
  candidates: ReadonlyArray<string>,
): string => {
  for (const key of candidates) {
    const value = fields[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }
  return "";
};

const readLinkedId = (
  fields: Record<string, unknown>,
  candidates: ReadonlyArray<string>,
): string | null => {
  for (const key of candidates) {
    const value = fields[key];
    if (Array.isArray(value) && typeof value[0] === "string") {
      return value[0];
    }
  }
  return null;
};

export const mapEvaluateeRecord = (
  record: AirtableRecord,
): Evaluatee => {
  const fields = record.fields ?? {};
  const name = readString(fields, ["Name", "Full Name", "Evaluatee", "name"]);
  const role = readString(fields, ["Role", "Title", "Designation", "role"]);
  const avatarUrl = readString(fields, ["Avatar URL", "AvatarURL", "avatar"]);
  const lastEvaluatedAt = readString(fields, [
    "Last Evaluated At",
    "Last Evaluation",
    "lastEvaluatedAt",
  ]);

  return {
    id: record.id,
    name: name.length > 0 ? name : "Unnamed Evaluatee",
    role,
    avatarUrl: avatarUrl.length > 0 ? avatarUrl : null,
    lastEvaluatedAt: lastEvaluatedAt.length > 0 ? lastEvaluatedAt : null,
  };
};

export const mapEvaluationRecord = (
  record: AirtableRecord,
): Evaluation => {
  const fields = record.fields ?? {};
  const evaluateeLinkFieldName = serverEnv.evaluateeLinkField();
  const scores = buildEmptyAspectScores();
  for (const aspectKey of ACE_ASPECT_KEYS) {
    const raw = fields[aspectKey];
    scores[aspectKey] = isGainsLetter(raw) ? raw : null;
  }
  const averageScore = computeAverageScore(scores);

  return {
    id: record.id,
    evaluateeId: readLinkedId(fields, [
      evaluateeLinkFieldName,
      "Evaluatee_Link",
      "Evaluatee",
    ]),
    supervisorId: readLinkedId(fields, [
      serverEnv.supervisorLinkField(),
      "Supervisor_Link",
      "Supervisor",
    ]),
    createdAt: record.createdTime,
    scores,
    nextStepsText: readString(fields, ["Next_Steps_Text", "NextSteps", "Next Steps"]),
    accomplishedStepsText: readString(fields, [
      "Accomplished_Steps_Text",
      "AccomplishedSteps",
      "Accomplished Steps",
    ]),
    averageScore,
    averageLetter: averageScoreToLetter(averageScore),
  };
};
