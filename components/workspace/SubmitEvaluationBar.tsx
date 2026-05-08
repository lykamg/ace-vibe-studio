"use client";

import { useState } from "react";
import { ComplianceInline } from "@/components/compliance/ComplianceInline";
import { GainsBadge } from "@/components/ace/GainsBadge";
import { EvaluationSubmittedModal } from "@/components/workspace/EvaluationSubmittedModal";
import { useEvaluationForm } from "@/components/workspace/EvaluationFormContext";
import { averageScoreToLetter } from "@/lib/ace/scoring";
import { submitEvaluation } from "@/app/actions/evaluations";

type Props = {
  evaluateeIdentifier: string;
  evaluateeName?: string;
};

export const SubmitEvaluationBar = ({
  evaluateeIdentifier,
  evaluateeName,
}: Props) => {
  const {
    scores,
    nextStepsText,
    isSubmittable,
    completedCount,
    totalCount,
    averageScore,
    resetForm,
    serializeAccomplishedSteps,
  } = useEvaluationForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [submittedEvaluationId, setSubmittedEvaluationId] = useState<string | null>(
    null,
  );

  const handleSubmit = async () => {
    if (!isSubmittable || isSubmitting) return;
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const result = await submitEvaluation({
        evaluateeIdentifier,
        scores,
        nextStepsText,
        accomplishedStepsText: serializeAccomplishedSteps(),
      });
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }
      setSubmittedEvaluationId(result.evaluation.id);
      resetForm();
      setIsConfirmationOpen(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitDisabled = !isSubmittable || isSubmitting;
  const submitOpacity = submitDisabled ? "opacity-50" : "opacity-100";

  return (
    <>
      <div className="ace-card sticky bottom-4 mt-6 flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <GainsBadge letter={averageScoreToLetter(averageScore)} />
          <div className="text-xs text-ace-muted">
            <p className="font-semibold text-ace-ink">
              {completedCount}/{totalCount} aspects scored
            </p>
            <ComplianceInline className="mt-0.5" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          {errorMessage ? (
            <p className="text-xs font-semibold text-ace-danger">{errorMessage}</p>
          ) : null}
          <button
            type="button"
            disabled={submitDisabled}
            onClick={() => {
              void handleSubmit();
            }}
            className={`ace-button-primary ${submitOpacity}`}
          >
            {isSubmitting ? "Submitting\u2026" : "Submit"}
          </button>
        </div>
      </div>
      <EvaluationSubmittedModal
        isOpen={isConfirmationOpen}
        evaluateeName={evaluateeName}
        evaluationId={submittedEvaluationId}
      />
    </>
  );
};
