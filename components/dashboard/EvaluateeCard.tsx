import Link from "next/link";
import type { Evaluatee } from "@/lib/ace/types";

type Props = {
  evaluatee: Evaluatee;
  status?: string;
  averageScore?: number | null;
};

const formatLastEvaluation = (isoDate: string | null): string => {
  if (!isoDate) return "N/A";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "N/A";
  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

const formatAverage = (averageScore: number | null | undefined): string => {
  if (typeof averageScore !== "number") return "Pending";
  const percentValue = Math.round((averageScore / 5) * 100);
  return `${percentValue}%`;
};

const buildBarStyle = (averageScore: number | null | undefined) => {
  if (typeof averageScore !== "number") return { width: "0%" };
  const percent = Math.round((averageScore / 5) * 100);
  return { width: `${Math.min(100, Math.max(0, percent))}%` };
};

export const EvaluateeCard = ({ evaluatee, status, averageScore }: Props) => {
  const initials = evaluatee.name
    .split(" ")
    .map((segment) => segment.charAt(0))
    .filter(Boolean)
    .slice(0, 2)
    .join("");

  return (
    <article className="ace-card flex flex-col gap-5 p-6">
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-ace-surface-mid font-semibold text-ace-primary">
            {initials || "?"}
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-ace-ink">
              {evaluatee.name}
            </h3>
            <p className="text-xs text-ace-muted">{evaluatee.role || "Team Member"}</p>
          </div>
        </div>
        {status ? (
          <span className="ace-pill bg-ace-primary-soft text-ace-primary">
            {status}
          </span>
        ) : null}
      </header>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-ace-muted">
          <span>Last Evaluation</span>
          <span className="text-ace-ink">
            {formatLastEvaluation(evaluatee.lastEvaluatedAt)}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs text-ace-muted">
          <span>ACE Summary</span>
          <span className="text-ace-ink">{formatAverage(averageScore)}</span>
        </div>
        <div className="h-2 w-full rounded-full bg-ace-surface-mid">
          <div
            className="h-full rounded-full bg-ace-primary"
            style={buildBarStyle(averageScore)}
          />
        </div>
      </div>
      <Link
        href={`/evaluations/${evaluatee.id}`}
        className="text-sm font-semibold text-ace-primary"
      >
        View details &rarr;
      </Link>
    </article>
  );
};
