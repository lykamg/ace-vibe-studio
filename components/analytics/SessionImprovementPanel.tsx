import type { Evaluation } from "@/lib/ace/types";

type Props = {
  evaluations: Evaluation[];
};

const formatSessionDate = (isoDate: string): string => {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const splitLines = (raw: string): string[] => {
  if (!raw) return [];
  return raw
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*\u2022]\s*/, "").trim())
    .filter((line) => line.length > 0);
};

export const SessionImprovementPanel = ({ evaluations }: Props) => {
  if (evaluations.length === 0) return null;

  const chronological = [...evaluations].sort((left, right) =>
    left.createdAt.localeCompare(right.createdAt),
  );

  return (
    <section className="mt-5 flex flex-col gap-3">
      <header>
        <h4 className="text-xs font-semibold uppercase tracking-wide text-ace-muted">
          Improvement timeline
        </h4>
        <p className="text-[11px] text-ace-muted">
          Session-by-session: items the supervisor set vs. what the employee
          delivered by the next cycle.
        </p>
      </header>
      <ol className="flex flex-col gap-3">
        {chronological.map((evaluation) => {
          const issued = splitLines(evaluation.nextStepsText);
          const accomplished = splitLines(evaluation.accomplishedStepsText);
          return (
            <li
              key={evaluation.id}
              className="rounded-lg border border-ace-border bg-white p-3"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ace-primary">
                {formatSessionDate(evaluation.createdAt)}
              </p>
              <div className="mt-2 grid gap-3 md:grid-cols-2">
                <div>
                  <p className="text-[11px] font-semibold text-emerald-700">
                    Accomplished from prior cycle
                  </p>
                  {accomplished.length > 0 ? (
                    <ul className="mt-1 flex flex-col gap-1">
                      {accomplished.map((line, index) => (
                        <li
                          key={`done-${evaluation.id}-${index}`}
                          className="flex items-start gap-2 rounded bg-emerald-50 px-2 py-1 text-[11px] text-emerald-900"
                        >
                          <span aria-hidden="true">&#10003;</span>
                          <span className="min-w-0">{line}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-[11px] italic text-ace-muted">
                      Nothing recorded.
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-ace-ink">
                    Actionable next steps issued
                  </p>
                  {issued.length > 0 ? (
                    <ul className="mt-1 flex flex-col gap-1">
                      {issued.map((line, index) => (
                        <li
                          key={`issued-${evaluation.id}-${index}`}
                          className="flex items-start gap-2 rounded bg-ace-surface-low px-2 py-1 text-[11px] text-ace-ink"
                        >
                          <span aria-hidden="true">&#9679;</span>
                          <span className="min-w-0">{line}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-[11px] italic text-ace-muted">
                      None set.
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
