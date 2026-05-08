"use server";

import { revalidatePath } from "next/cache";
import { ACE_ASPECT_KEYS } from "@/lib/ace/aspects";
import { isGainsLetter } from "@/lib/ace/gains";
import type { AspectScores, CreateEvaluationInput, Evaluation } from "@/lib/ace/types";
import { isFullyScored } from "@/lib/ace/scoring";
import { createEvaluation as createEvaluationRecord } from "@/lib/airtable/evaluations";
import { updateEvaluateeLastEvaluatedAt } from "@/lib/airtable/evaluatees";
import { readSession } from "@/lib/auth/session";
import { assertAllowedOrigin } from "@/lib/domainLock";
import { logger } from "@/lib/logger";
import { serverEnv } from "@/lib/env";

export type SubmitEvaluationResult =
  | { ok: true; evaluation: Evaluation }
  | { ok: false; message: string };

const sanitizeScores = (rawScores: Record<string, unknown>): AspectScores => {
  const sanitized: AspectScores = {};
  for (const aspectKey of ACE_ASPECT_KEYS) {
    const candidate = rawScores[aspectKey];
    sanitized[aspectKey] = isGainsLetter(candidate) ? candidate : null;
  }
  return sanitized;
};

const validateInput = (
  input: CreateEvaluationInput,
): { ok: true } | { ok: false; message: string } => {
  if (!input.evaluateeIdentifier) {
    return { ok: false, message: "Missing evaluatee identifier." };
  }
  if (!isFullyScored(input.scores)) {
    return {
      ok: false,
      message: "All 12 ACE aspects must be scored before submission.",
    };
  }
  if (input.nextStepsText.trim().length === 0) {
    return {
      ok: false,
      message: "Actionable Next Steps cannot be empty.",
    };
  }
  return { ok: true };
};

export const submitEvaluation = async (
  rawInput: CreateEvaluationInput,
): Promise<SubmitEvaluationResult> => {
  try {
    await assertAllowedOrigin();

    const session = await readSession();
    if (!session || session.role !== "supervisor") {
      return {
        ok: false,
        message: "Only signed-in supervisors can submit evaluations.",
      };
    }

    const sanitized: CreateEvaluationInput = {
      evaluateeIdentifier: rawInput.evaluateeIdentifier,
      supervisorIdentifier: rawInput.supervisorIdentifier,
      scores: sanitizeScores(rawInput.scores),
      nextStepsText: rawInput.nextStepsText.trim(),
      accomplishedStepsText: (rawInput.accomplishedStepsText ?? "").trim(),
    };
    const validation = validateInput(sanitized);
    if (!validation.ok) return validation;

    const mergedInput: CreateEvaluationInput = {
      ...sanitized,
      supervisorIdentifier:
        session.userIdentifier ??
        sanitized.supervisorIdentifier ??
        serverEnv.supervisorRecordIdOptional(),
    };

    const evaluation = await createEvaluationRecord(mergedInput);

    try {
      await updateEvaluateeLastEvaluatedAt(sanitized.evaluateeIdentifier);
    } catch (patchError) {
      logger.warn("Could not update evaluatee Last Evaluated At", {
        evaluateeIdentifier: sanitized.evaluateeIdentifier,
        message:
          patchError instanceof Error ? patchError.message : String(patchError),
      });
    }

    revalidatePath(`/evaluations/${sanitized.evaluateeIdentifier}`);
    revalidatePath("/");
    revalidatePath("/analytics");
    return { ok: true, evaluation };
  } catch (error) {
    logger.error("submitEvaluation failed", {
      message: error instanceof Error ? error.message : String(error),
    });
    return {
      ok: false,
      message: "We couldn't save this evaluation. Please retry in a moment.",
    };
  }
};
