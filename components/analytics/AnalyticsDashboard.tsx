import { EvaluateeTrendCard } from "@/components/analytics/EvaluateeTrendCard";
import type { Evaluatee, Evaluation } from "@/lib/ace/types";

type Row = {
  evaluatee: Evaluatee;
  evaluations: Evaluation[];
};

type Props = {
  rows: Row[];
};

export const AnalyticsDashboard = ({ rows }: Props) => {
  const totalSessions = rows.reduce(
    (sum, row) => sum + row.evaluations.length,
    0,
  );

  return (
    <div className="flex flex-col gap-8">
      <section className="grid gap-4 md:grid-cols-3">
        <div className="ace-soft-card p-5">
          <p className="text-xs font-semibold uppercase text-ace-muted">
            Evaluatees
          </p>
          <p className="mt-1 font-display text-3xl font-bold text-ace-ink">
            {rows.length}
          </p>
        </div>
        <div className="ace-soft-card p-5">
          <p className="text-xs font-semibold uppercase text-ace-muted">
            Evaluation sessions
          </p>
          <p className="mt-1 font-display text-3xl font-bold text-ace-ink">
            {totalSessions}
          </p>
        </div>
        <div className="ace-soft-card p-5">
          <p className="text-xs font-semibold uppercase text-ace-muted">
            View
          </p>
          <p className="mt-2 text-sm text-ace-muted">
            Compare GAINS trends session-over-session. Bars show overall ACE
            average; tables break down Aptitude, Character, and Effectiveness.
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-5">
        <header>
          <h2 className="font-display text-2xl font-bold text-ace-ink">
            Historical comparison by evaluatee
          </h2>
          <p className="mt-1 text-sm text-ace-muted">
            Sessions are ordered oldest to newest within each card so you can read
            left-to-right growth.
          </p>
        </header>
        <div className="grid gap-6 lg:grid-cols-2">
          {rows.map((row) => (
            <EvaluateeTrendCard
              key={row.evaluatee.id}
              evaluatee={row.evaluatee}
              evaluations={row.evaluations}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
