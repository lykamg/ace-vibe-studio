import Link from "next/link";
import { AnalyticsDashboard } from "@/components/analytics/AnalyticsDashboard";
import { readEvaluatees } from "@/lib/airtable/evaluatees";
import { readEvaluationsForEvaluatee } from "@/lib/airtable/evaluations";
import { requireRole } from "@/lib/auth/requireRole";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

const loadAnalyticsRows = async () => {
  try {
    const evaluatees = await readEvaluatees();
    const rows = [];
    for (const evaluatee of evaluatees) {
      const evaluations = await readEvaluationsForEvaluatee(evaluatee.id);
      rows.push({ evaluatee, evaluations });
    }
    return { rows, errorMessage: null as string | null };
  } catch (error) {
    logger.error("Analytics load failed", {
      message: error instanceof Error ? error.message : String(error),
    });
    return {
      rows: [],
      errorMessage:
        "Could not load analytics from Airtable. Check your connection and retry.",
    };
  }
};

const AnalyticsPage = async () => {
  await requireRole("supervisor");
  const { rows, errorMessage } = await loadAnalyticsRows();

  return (
    <section className="mx-auto max-w-[96rem] px-4 py-8 md:px-6 md:py-10">
      <nav className="mb-6 text-xs font-semibold text-ace-primary">
        <Link href="/">&larr; Back to dashboard</Link>
      </nav>

      <header className="mb-8 flex flex-col gap-2">
        <h1 className="font-display text-3xl font-extrabold text-ace-ink">
          Analytics
        </h1>
        <p className="max-w-2xl text-sm text-ace-muted">
          Compare evaluation sessions over time: overall ACE momentum and
          domain-level averages for Aptitude, Character, and Effectiveness.
        </p>
      </header>

      {errorMessage ? (
        <div className="ace-card mb-6 border-ace-danger/40 bg-red-50 p-4 text-sm text-ace-danger">
          {errorMessage}
        </div>
      ) : null}

      <AnalyticsDashboard rows={rows} />
    </section>
  );
};

export default AnalyticsPage;
