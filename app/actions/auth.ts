"use server";

import { redirect } from "next/navigation";
import { readEvaluateeByCredentials } from "@/lib/airtable/evaluatees";
import { readSupervisorByCredentials } from "@/lib/airtable/supervisors";
import {
  createSession,
  deleteSession,
} from "@/lib/auth/session";
import { assertAllowedOrigin } from "@/lib/domainLock";
import { logger } from "@/lib/logger";

export type SignInResult =
  | { ok: true; redirectTo: string }
  | { ok: false; message: string };

const INVALID_CREDENTIALS_MESSAGE =
  "We couldn't find a matching account. Double-check your email and password.";

const GENERIC_ERROR_MESSAGE =
  "Something went wrong while signing you in. Please retry in a moment.";

const readCredentials = (
  formData: FormData,
): { email: string; password: string } | null => {
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");
  if (typeof rawEmail !== "string" || typeof rawPassword !== "string") {
    return null;
  }
  const email = rawEmail.trim();
  const password = rawPassword;
  if (email.length === 0 || password.length === 0) return null;
  return { email, password };
};

export const signInSupervisor = async (
  _previousState: SignInResult | null,
  formData: FormData,
): Promise<SignInResult> => {
  try {
    await assertAllowedOrigin();
    const credentials = readCredentials(formData);
    if (!credentials) {
      return {
        ok: false,
        message: "Please enter both your email and your password.",
      };
    }
    const supervisor = await readSupervisorByCredentials(
      credentials.email,
      credentials.password,
    );
    if (!supervisor) {
      return { ok: false, message: INVALID_CREDENTIALS_MESSAGE };
    }
    await createSession({
      role: "supervisor",
      userIdentifier: supervisor.id,
      name: supervisor.name,
      email: supervisor.email,
    });
    return { ok: true, redirectTo: "/" };
  } catch (error) {
    logger.error("signInSupervisor failed", {
      message: error instanceof Error ? error.message : String(error),
    });
    return { ok: false, message: GENERIC_ERROR_MESSAGE };
  }
};

export const signInEvaluatee = async (
  _previousState: SignInResult | null,
  formData: FormData,
): Promise<SignInResult> => {
  try {
    await assertAllowedOrigin();
    const credentials = readCredentials(formData);
    if (!credentials) {
      return {
        ok: false,
        message: "Please enter both your email and your password.",
      };
    }
    const evaluatee = await readEvaluateeByCredentials(
      credentials.email,
      credentials.password,
    );
    if (!evaluatee) {
      return { ok: false, message: INVALID_CREDENTIALS_MESSAGE };
    }
    await createSession({
      role: "evaluatee",
      userIdentifier: evaluatee.id,
      name: evaluatee.name,
      email: credentials.email.toLowerCase(),
    });
    return { ok: true, redirectTo: "/my-evaluations" };
  } catch (error) {
    logger.error("signInEvaluatee failed", {
      message: error instanceof Error ? error.message : String(error),
    });
    return { ok: false, message: GENERIC_ERROR_MESSAGE };
  }
};

export const signOut = async (): Promise<void> => {
  try {
    await deleteSession();
  } catch (error) {
    logger.error("signOut failed", {
      message: error instanceof Error ? error.message : String(error),
    });
  }
  redirect("/login");
};
