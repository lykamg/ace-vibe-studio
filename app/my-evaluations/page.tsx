import { HistoryStack } from "@/components/history/HistoryStack";
import { readEvaluateeById } from "@/lib/airtable/evaluatees";
import { readEvaluationsForEvaluatee } from "@/lib/airtable/evaluations";
import { readSupervisorById } from "@/lib/airtable/supervisors";
import { requireRole } from "@/lib/auth/requireRole";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

const describeReason = (reason: unknown): string =>
  reason instanceof Error ? reason.message : String(reason);

const loadEvaluateeData = async (evaluateeIdentifier: string) => {
  let evaluatee: Awaited<ReturnType<typeof readEvaluateeById>> = null;
  try {
    evaluatee = await readEvaluateeById(evaluateeIdentifier);
  } catch (reason) {
    logger.error("readEvaluateeById failed (my-evaluations)", {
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
    logger.error("readEvaluationsForEvaluatee failed (my-evaluations)", {
      evaluateeIdentifier,
      message: describeReason(reason),
    });
  }

  const supervisorIds = Array.from(
    new Set(
      evaluations
        .map((entry) => entry.supervisorId)
        .filter((id): id is string => Boolean(id)),
    ),
  );

  const supervisorMap = new Map<string, string>();
  for (const supervisorId of supervisorIds) {
    try {
      const supervisor = await readSupervisorById(supervisorId);
      if (supervisor) supervisorMap.set(supervisorId, supervisor.name);
    } catch (reason) {
      logger.warn("readSupervisorById failed (my-evaluations)", {
        supervisorId,
        message: describeReason(reason),
      });
    }
  }

  return {
    evaluatee,
    evaluations,
    supervisorMap,
    errorMessage: evaluationsLoadFailed
      ? "We couldn't reach Airtable for your history right now. Try again shortly."
      : null,
  };
};

const formatLatestSupervisor = (supervisorMap: Map<string, string>): string => {
  if (supervisorMap.size === 0) return "your supervisor";
  const names = Array.from(supervisorMap.values());
  return names.join(", ");
};

const MyEvaluationsPage = async () => {
  const session = await requireRole("evaluatee");
  const { evaluatee, evaluations, supervisorMap, errorMessage } =
    await loadEvaluateeData(session.userIdentifier);

  const displayName = evaluatee?.name ?? session.name;
  const firstName = displayName.split(" ")[0] || "there";
  const supervisorLabel = formatLatestSupervisor(supervisorMap);

  return (
    <section className="mx-auto max-w-3xl px-4 py-8 md:px-6 md:py-10">
      <header className="mb-8 flex flex-col gap-2">
        <span className="ace-pill bg-ace-primary-soft text-ace-primary">
          Evaluatee portal
        </span>
        <h1 className="font-display text-3xl font-extrabold text-ace-ink">
          Hi {firstName}, here&apos;s what {supervisorLabel} has shared with you
        </h1>
        <p className="max-w-2xl text-sm text-ace-muted">
          Each entry below is a previous evaluation from a one-on-one. Tap any
          card to see the GAINS scores per ACE aspect, the steps you
          accomplished, and what to work on next.
        </p>
      </header>

      {errorMessage ? (
        <div className="ace-card mb-6 border-ace-danger/40 bg-red-50 p-4 text-sm text-ace-danger">
          {errorMessage}
        </div>
      ) : null}

      <HistoryStack evaluations={evaluations} />
    </section>
  );
};

export default MyEvaluationsPage;
