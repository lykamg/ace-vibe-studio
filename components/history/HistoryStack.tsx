import { HistoryItem } from "@/components/history/HistoryItem";
import type { Evaluation } from "@/lib/ace/types";

type Props = {
  evaluations: Evaluation[];
};

export const HistoryStack = ({ evaluations }: Props) => {
  if (evaluations.length === 0) {
    return (
      <div className="ace-soft-card flex flex-col items-center gap-2 p-8 text-center">
        <h3 className="font-display text-lg font-bold text-ace-ink">
          No prior evaluations yet
        </h3>
        <p className="max-w-md text-sm text-ace-muted">
          The first ACE cycle for this evaluatee will appear here once you push
          to Airtable. Each entry will be expandable to drill into per-aspect
          scores.
        </p>
      </div>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <header>
        <h2 className="ace-section-title">Historical Feed</h2>
        <p className="text-sm text-ace-muted">
          Reviewing the journey through previous cycles, most recent first.
        </p>
      </header>
      <div className="flex flex-col gap-3">
        {evaluations.map((evaluation) => (
          <HistoryItem key={evaluation.id} evaluation={evaluation} />
        ))}
      </div>
    </section>
  );
};
