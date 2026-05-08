"use client";

import { GainsLegend } from "@/components/ace/GainsLegend";
import { AspectDomainCard } from "@/components/workspace/AspectDomainCard";
import { EvaluationFormProvider } from "@/components/workspace/EvaluationFormContext";
import { NextStepsChecklist } from "@/components/workspace/NextStepsChecklist";
import { NextStepsTextarea } from "@/components/workspace/NextStepsTextarea";
import { SubmitEvaluationBar } from "@/components/workspace/SubmitEvaluationBar";
import { ACE_DOMAINS } from "@/lib/ace/aspects";

type Props = {
  evaluateeIdentifier: string;
  evaluateeName?: string;
  latestNextStepsText: string;
};

export const EvaluationForm = ({
  evaluateeIdentifier,
  evaluateeName,
  latestNextStepsText,
}: Props) => {
  return (
    <EvaluationFormProvider latestNextStepsText={latestNextStepsText}>
      <div className="flex flex-col gap-5">
        <NextStepsChecklist />
        <header>
          <h2 className="ace-section-title">Capture Current Cycle</h2>
          <p className="text-sm text-ace-muted">
            Score each of the 12 ACE aspects on the GAINS scale
            (G &middot; A &middot; I &middot; N &middot; S). The submit button
            unlocks once all 12 aspects are scored and the actionable next
            steps are written.
          </p>
        </header>
        <GainsLegend />
        <div className="grid gap-5 md:grid-cols-3">
          {ACE_DOMAINS.map((domain) => (
            <AspectDomainCard key={domain.key} domain={domain} />
          ))}
        </div>
        <NextStepsTextarea />
        <SubmitEvaluationBar
          evaluateeIdentifier={evaluateeIdentifier}
          evaluateeName={evaluateeName}
        />
      </div>
    </EvaluationFormProvider>
  );
};
