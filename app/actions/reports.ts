"use server";

import { revalidatePath } from "next/cache";
import { readEvaluateeById } from "@/lib/airtable/evaluatees";
import {
  readEvaluationById,
  readPreviousEvaluation,
} from "@/lib/airtable/evaluations";
import { uploadEvaluationAttachment } from "@/lib/airtable/uploadAttachment";
import { readSession } from "@/lib/auth/session";
import { assertAllowedOrigin } from "@/lib/domainLock";
import { buildEvaluationReportPdf } from "@/lib/reports/buildEvaluationReportPdf";
import { buildEvaluationReportFilename } from "@/lib/reports/reportFilename";
import { serverEnv } from "@/lib/env";
import { logger } from "@/lib/logger";

export type GenerateReportResult =
  | {
      ok: true;
      filename: string;
      contentType: "application/pdf";
      base64: string;
      attached: boolean;
    }
  | { ok: false; message: string };

const tryAttachToEvaluation = async (
  evaluationId: string,
  filename: string,
  base64: string,
): Promise<boolean> => {
  const fieldName = serverEnv.reportAttachmentFieldOptional();
  if (!fieldName) return false;
  try {
    await uploadEvaluationAttachment({
      recordId: evaluationId,
      fieldNameOrId: fieldName,
      filename,
      contentType: "application/pdf",
      fileBase64: base64,
    });
    return true;
  } catch (error) {
    logger.warn("Auto-attach of report PDF failed", {
      evaluationId,
      message: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
};

export const generateEvaluationReport = async (
  evaluationId: string,
): Promise<GenerateReportResult> => {
  try {
    await assertAllowedOrigin();
    if (!evaluationId) {
      return { ok: false, message: "Missing evaluation identifier." };
    }

    const session = await readSession();
    if (!session) {
      return { ok: false, message: "Please sign in to download this report." };
    }

    const evaluation = await readEvaluationById(evaluationId);
    if (!evaluation) {
      return { ok: false, message: "Evaluation not found." };
    }
    if (!evaluation.evaluateeId) {
      return { ok: false, message: "Evaluation is missing its evaluatee link." };
    }

    const isUnauthorizedEvaluatee =
      session.role === "evaluatee" &&
      evaluation.evaluateeId !== session.userIdentifier;
    if (isUnauthorizedEvaluatee) {
      logger.warn("Evaluatee attempted to access another evaluation", {
        evaluationId,
        sessionUserId: session.userIdentifier,
      });
      return {
        ok: false,
        message: "You can only download your own evaluation reports.",
      };
    }

    const evaluatee = await readEvaluateeById(evaluation.evaluateeId);
    if (!evaluatee) {
      return { ok: false, message: "Evaluatee not found for this evaluation." };
    }

    const previousEvaluation = await readPreviousEvaluation(
      evaluation.evaluateeId,
      evaluation.id,
    ).catch((reason) => {
      logger.warn("Could not load previous evaluation for report", {
        evaluationId: evaluation.id,
        message: reason instanceof Error ? reason.message : String(reason),
      });
      return null;
    });

    const pdfBuffer = await buildEvaluationReportPdf({
      evaluatee,
      evaluation,
      previousEvaluation,
    });
    const base64 = pdfBuffer.toString("base64");
    const filename = buildEvaluationReportFilename(
      evaluatee.name,
      evaluation.createdAt,
    );

    const attached = await tryAttachToEvaluation(
      evaluation.id,
      filename,
      base64,
    );

    if (attached) {
      revalidatePath(`/evaluations/${evaluatee.id}`);
      revalidatePath("/analytics");
    }

    return {
      ok: true,
      filename,
      contentType: "application/pdf",
      base64,
      attached,
    };
  } catch (error) {
    logger.error("generateEvaluationReport failed", {
      evaluationId,
      message: error instanceof Error ? error.message : String(error),
    });
    return {
      ok: false,
      message: "We couldn't generate the report PDF. Please retry in a moment.",
    };
  }
};
