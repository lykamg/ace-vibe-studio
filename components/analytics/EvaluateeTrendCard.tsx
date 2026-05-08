import Link from "next/link";
import { SessionImprovementPanel } from "@/components/analytics/SessionImprovementPanel";
import type { Evaluatee, Evaluation } from "@/lib/ace/types";
import { computeDomainAverageNumeric } from "@/lib/ace/computeDomainAverageNumeric";

type Props = {
  evaluatee: Evaluatee;
  evaluations: Evaluation[];
};

const barHeightPercent = (averageNumeric: number | null): number => {
  if (averageNumeric === null) return 0;
  return Math.round((averageNumeric / 5) * 100);
};

export const EvaluateeTrendCard = ({ evaluatee, evaluations }: Props) => {
  const chronological = [...evaluations].sort((left, right) =>
    left.createdAt.localeCompare(right.createdAt),
  );

  return (
    <article className="ace-card p-5">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-bold text-ace-ink">
            {evaluatee.name}
          </h3>
          <p className="text-xs text-ace-muted">{evaluatee.role || "Team member"}</p>
        </div>
        <Link
          href={`/evaluations/${evaluatee.id}`}
          className="text-xs font-semibold text-ace-primary"
        >
          Open workspace &rarr;
        </Link>
      </header>

      {chronological.length === 0 ? (
        <p className="text-sm text-ace-muted">No submitted evaluations yet.</p>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ace-muted">
            Overall ACE average by session (chronological)
          </p>
          <div className="flex h-24 items-end gap-2 border-b border-ace-border pb-1">
            {chronological.map((evaluation) => {
              const height = barHeightPercent(evaluation.averageScore);
              const barPx = Math.max(4, Math.round((height / 100) * 88));
              const label = new Date(evaluation.createdAt).toLocaleDateString(
                undefined,
                { month: "short", day: "numeric" },
              );
              return (
                <div
                  key={evaluation.id}
                  className="flex min-w-0 flex-1 flex-col items-center gap-1"
                >
                  <div
                    className="w-full max-w-[40px] rounded-t-md bg-ace-primary/80 transition-colors"
                    style={{ height: `${barPx}px` }}
                    title={
                      evaluation.averageScore !== null
                        ? `${label}: ${evaluation.averageScore.toFixed(2)} / 5`
                        : label
                    }
                  />
                  <span className="text-[10px] text-ace-muted">{label}</span>
                </div>
              );
            })}
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {(["aptitude", "character", "effectiveness"] as const).map((domainKey) => (
              <div key={domainKey} className="rounded-lg bg-ace-surface-low p-3">
                <p className="text-[11px] font-semibold capitalize text-ace-muted">
                  {domainKey}
                </p>
                <ul className="mt-2 flex flex-col gap-1 text-[11px] text-ace-ink">
                  {chronological.map((evaluation) => {
                    const domainAvg = computeDomainAverageNumeric(
                      evaluation,
                      domainKey,
                    );
                    const sessionLabel = new Date(
                      evaluation.createdAt,
                    ).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    });
                    return (
                      <li
                        key={`${evaluation.id}-${domainKey}`}
                        className="flex justify-between gap-2"
                      >
                        <span className="text-ace-muted">{sessionLabel}</span>
                        <span>
                          {domainAvg !== null ? domainAvg.toFixed(2) : "—"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <SessionImprovementPanel evaluations={chronological} />
        </div>
      )}
    </article>
  );
};
