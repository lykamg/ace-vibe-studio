"use client";

import { useEvaluationForm } from "@/components/workspace/EvaluationFormContext";

export const NextStepsTextarea = () => {
  const { nextStepsText, setNextStepsText } = useEvaluationForm();

  return (
    <section className="ace-card p-5">
      <header className="mb-3 flex flex-col gap-1">
        <h3 className="font-display text-lg font-bold text-ace-ink">
          Actionable Next Steps
        </h3>
        <p className="text-xs text-ace-muted">
          One actionable step per line. These will be presented as a checklist at
          the start of the next session.
        </p>
      </header>
      <textarea
        rows={5}
        value={nextStepsText}
        onChange={(event) => setNextStepsText(event.target.value)}
        placeholder={[
          "e.g. Lead the next culture-building initiative.",
          "Audit internal documentation for clarity.",
          "Enroll in Python for Data Analysis.",
        ].join("\n")}
        className="ace-input min-h-[140px] resize-y"
      />
    </section>
  );
};
