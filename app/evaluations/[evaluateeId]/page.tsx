import Link from "next/link";
import { notFound } from "next/navigation";
import { EvaluationForm } from "@/components/workspace/EvaluationForm";
import { HistoryStack } from "@/components/history/HistoryStack";
import { WorkspaceLinkDiagnostics } from "@/components/workspace/WorkspaceLinkDiagnostics";
import { readEvaluateeById } from "@/lib/airtable/evaluatees";
import {
  readEvaluateeHistoryDiagnostics,
  readEvaluationsForEvaluatee,
} from "@/lib/airtable/evaluations";
import { requireRole } from "@/lib/auth/requireRole";
import { serverEnv } from "@/lib/env";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ evaluateeId: string }>;
};

const describeReason = (reason: unknown): string =>
  reason instanceof Error ? reason.message : String(reason);

const loadWorkspaceData = async (evaluateeIdentifier: string) => {
  let evaluatee: Awaited<ReturnType<typeof readEvaluateeById>> = null;
  let evaluateeLoadFailed = false;
  try {
    evaluatee = await readEvaluateeById(evaluateeIdentifier);
  } catch (reason) {
    evaluateeLoadFailed = true;
    logger.error("readEvaluateeById failed", {
      evaluateeIdentifier,
      message: describeReason(reason),
    });
  }

  let evaluations: Awaited<ReturnType<typeof readEvaluationsForEvaluatee>> = [];
  let evaluationsLoadFailed = false;
  try {
    evaluations = await readEvaluationsForEvaluatee(evaluateeIdentifier);
  } catch (reason) {
    evaluationsLoadFailed = true;
    logger.error("readEvaluationsForEvaluatee failed", {
      evaluateeIdentifier,
      message: describeReason(reason),
    });
  }

  const latestNextSteps = evaluations[0]?.nextStepsText ?? "";

  const failedSources: string[] = [];
  if (evaluateeLoadFailed) failedSources.push("evaluatee profile");
  if (evaluationsLoadFailed) failedSources.push("evaluation history");

  const errorMessage =
    failedSources.length > 0
      ? `Some data couldn't be loaded (${failedSources.join(", ")}). Refresh to retry.`
      : null;

  return { evaluatee, evaluations, latestNextSteps, errorMessage };
};

const WorkspacePage = async ({ params }: PageProps) => {
  await requireRole("supervisor");
  const { evaluateeId } = await params;
  const { evaluatee, evaluations, latestNextSteps, errorMessage } =
    await loadWorkspaceData(evaluateeId);

  const diagnostics = serverEnv.showEvalDiagnostics()
    ? await readEvaluateeHistoryDiagnostics(evaluateeId).catch(() => null)
    : null;

  if (!evaluatee && !errorMessage) {
    notFound();
  }

  return (
    <section className="mx-auto max-w-[96rem] px-4 py-8 md:px-6 md:py-10">
      <nav className="mb-6 text-xs font-semibold text-ace-primary">
        <Link href="/">&larr; Back to dashboard</Link>
      </nav>

      <header className="mb-8 flex flex-col gap-2">
        <h1 className="font-display text-3xl font-extrabold text-ace-ink">
          {evaluatee
            ? `Let's grow together, ${evaluatee.name.split(" ")[0]}.`
            : "Evaluation Workspace"}
        </h1>
        <p className="max-w-2xl text-sm text-ace-muted">
          Focusing on development through the ACE framework. Remember, this is a
          dialogue designed for long-term career growth.
        </p>
      </header>

      {errorMessage ? (
        <div className="ace-card mb-6 border-ace-danger/40 bg-red-50 p-4 text-sm text-ace-danger">
          {errorMessage}
        </div>
      ) : null}

      {diagnostics ? (
        <WorkspaceLinkDiagnostics
          evaluateeIdentifier={evaluateeId}
          linkFieldName={diagnostics.linkFieldName}
          rowsScanned={diagnostics.rowsScanned}
          rowsMatched={diagnostics.rowsMatched}
        />
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr),360px] lg:gap-8 xl:grid-cols-[minmax(0,1fr),400px]">
        <div className="flex flex-col gap-6">
          {evaluatee ? (
            <EvaluationForm
              evaluateeIdentifier={evaluatee.id}
              evaluateeName={evaluatee.name}
              latestNextStepsText={latestNextSteps}
            />
          ) : null}
        </div>
        <aside className="flex flex-col gap-6">
          <HistoryStack evaluations={evaluations} />
        </aside>
      </div>
    </section>
  );
};

export default WorkspacePage;
