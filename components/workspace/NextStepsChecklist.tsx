"use client";

import { useEvaluationForm } from "@/components/workspace/EvaluationFormContext";

export const NextStepsChecklist = () => {
  const {
    priorChecklistItems,
    accomplishedItemIds,
    toggleAccomplishedItem,
  } = useEvaluationForm();

  if (priorChecklistItems.length === 0) {
    return (
      <div className="ace-soft-card p-5">
        <h3 className="font-display text-lg font-bold text-ace-ink">
          Next Steps from last cycle
        </h3>
        <p className="mt-2 text-sm text-ace-muted">
          No prior actionable next steps were captured for this evaluatee. This
          will be the first cycle on record.
        </p>
      </div>
    );
  }

  return (
    <section className="ace-soft-card p-5">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg font-bold text-ace-ink">
            Review of Last Session
          </h3>
          <p className="text-xs text-ace-muted">
            Mark which actionable next steps were completed. Checked items are
            saved to this session as proof of improvement.
          </p>
        </div>
        <span className="ace-pill bg-ace-primary-soft text-ace-primary">
          {accomplishedItemIds.size}/{priorChecklistItems.length} completed
        </span>
      </header>
      <ul className="flex flex-col gap-2">
        {priorChecklistItems.map((item) => {
          const isDone = accomplishedItemIds.has(item.id);
          const itemClassName = isDone
            ? "border-ace-primary/30 bg-ace-primary-soft/40 line-through text-ace-muted"
            : "border-ace-border bg-white text-ace-ink";
          return (
            <li key={item.id}>
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${itemClassName}`}
              >
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 rounded border-ace-border text-ace-primary focus:ring-ace-primary/30"
                  checked={isDone}
                  onChange={() => toggleAccomplishedItem(item.id)}
                />
                <span className="text-sm font-medium">{item.label}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
