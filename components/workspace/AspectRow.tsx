"use client";

import { ScoreSelector } from "@/components/ace/ScoreSelector";
import type { AceAspect } from "@/lib/ace/aspects";
import { useEvaluationForm } from "@/components/workspace/EvaluationFormContext";

type Props = {
  aspect: AceAspect;
};

export const AspectRow = ({ aspect }: Props) => {
  const { scores, setAspectScore } = useEvaluationForm();
  const currentLetter = scores[aspect.airtableField] ?? null;

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-ace-border bg-white p-3 xl:flex-row xl:items-center xl:justify-between xl:gap-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ace-ink">{aspect.label}</p>
        <p className="text-xs text-ace-muted">{aspect.hint}</p>
      </div>
      <div className="flex justify-start xl:flex-shrink-0 xl:justify-end">
        <ScoreSelector
          value={currentLetter}
          onChange={(letter) => setAspectScore(aspect.airtableField, letter)}
          ariaLabel={`Score for ${aspect.label}`}
        />
      </div>
    </div>
  );
};
