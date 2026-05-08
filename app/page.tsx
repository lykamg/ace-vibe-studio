import { AddEvaluateeButton } from "@/components/dashboard/AddEvaluateeButton";
import { DashboardEmpty } from "@/components/dashboard/DashboardEmpty";
import { EvaluateeCard } from "@/components/dashboard/EvaluateeCard";
import { readEvaluatees } from "@/lib/airtable/evaluatees";
import { readLatestEvaluation } from "@/lib/airtable/evaluations";
import { requireRole } from "@/lib/auth/requireRole";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

type DashboardEntry = {
  evaluatee: Awaited<ReturnType<typeof readEvaluatees>>[number];
  averageScore: number | null;
};

const loadDashboardEntries = async (): Promise<{
  entries: DashboardEntry[];
  errorMessage: string | null;
}> => {
  try {
    const evaluatees = await readEvaluatees();
    const enriched = await Promise.all(
      evaluatees.map(async (evaluatee) => {
        try {
          const latest = await readLatestEvaluation(evaluatee.id);
          return { evaluatee, averageScore: latest?.averageScore ?? null };
        } catch (error) {
          logger.warn("Failed to load latest evaluation", {
            evaluateeId: evaluatee.id,
            message: error instanceof Error ? error.message : String(error),
          });
          return { evaluatee, averageScore: null };
        }
      }),
    );
    return { entries: enriched, errorMessage: null };
  } catch (error) {
    logger.error("Dashboard load failed", {
      message: error instanceof Error ? error.message : String(error),
    });
    return {
      entries: [],
      errorMessage:
        "We couldn't reach Airtable right now. Confirm your environment configuration and retry.",
    };
  }
};

const DashboardPage = async () => {
  const session = await requireRole("supervisor");
  const { entries, errorMessage } = await loadDashboardEntries();
  const firstName = session.name.split(" ")[0] || "Supervisor";

  return (
    <section className="mx-auto max-w-[96rem] px-4 py-8 md:px-6 md:py-10">
      <header className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-4xl font-extrabold text-ace-ink">
            Welcome back, {firstName}
          </h1>
          <p className="max-w-2xl text-ace-muted">
            You have{" "}
            <span className="font-semibold text-ace-primary">
              {entries.length} active evaluatee{entries.length === 1 ? "" : "s"}
            </span>{" "}
            this cycle. Let&apos;s nurture growth through meaningful, evidence-based dialogue.
          </p>
        </div>
        <AddEvaluateeButton />
      </header>

      {errorMessage ? (
        <div className="ace-card mb-6 border-ace-danger/40 bg-red-50 p-4 text-sm text-ace-danger">
          {errorMessage}
        </div>
      ) : null}

      {entries.length === 0 ? (
        <DashboardEmpty />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {entries.map(({ evaluatee, averageScore }) => (
            <EvaluateeCard
              key={evaluatee.id}
              evaluatee={evaluatee}
              averageScore={averageScore}
              status={averageScore === null ? "New" : undefined}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default DashboardPage;
