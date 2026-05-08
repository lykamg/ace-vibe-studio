"use server";

import { revalidatePath } from "next/cache";
import type { CreateEvaluateeInput, Evaluatee } from "@/lib/ace/types";
import { createEvaluatee } from "@/lib/airtable/evaluatees";
import { readSession } from "@/lib/auth/session";
import { assertAllowedOrigin } from "@/lib/domainLock";
import { logger } from "@/lib/logger";

export type SubmitNewEvaluateeResult =
  | { ok: true; evaluatee: Evaluatee }
  | { ok: false; message: string };

const validateInput = (
  input: CreateEvaluateeInput,
): { ok: true } | { ok: false; message: string } => {
  if (input.name.length === 0) {
    return { ok: false, message: "Name is required." };
  }
  if (input.role.length === 0) {
    return { ok: false, message: "Role is required." };
  }
  if (input.avatarUrl && !/^https?:\/\//i.test(input.avatarUrl)) {
    return {
      ok: false,
      message: "Avatar URL must start with http:// or https://.",
    };
  }
  return { ok: true };
};

const sanitizeInput = (raw: CreateEvaluateeInput): CreateEvaluateeInput => ({
  name: raw.name.trim(),
  role: raw.role.trim(),
  avatarUrl: raw.avatarUrl?.trim() || undefined,
});

export const submitNewEvaluatee = async (
  rawInput: CreateEvaluateeInput,
): Promise<SubmitNewEvaluateeResult> => {
  try {
    await assertAllowedOrigin();
    const session = await readSession();
    if (!session || session.role !== "supervisor") {
      return {
        ok: false,
        message: "Only signed-in supervisors can create evaluatees.",
      };
    }
    const sanitized = sanitizeInput(rawInput);
    const validation = validateInput(sanitized);
    if (!validation.ok) return validation;

    const evaluatee = await createEvaluatee(sanitized);
    revalidatePath("/");
    return { ok: true, evaluatee };
  } catch (error) {
    logger.error("submitNewEvaluatee failed", {
      message: error instanceof Error ? error.message : String(error),
    });
    return {
      ok: false,
      message: "We couldn't create this evaluatee. Please retry in a moment.",
    };
  }
};
