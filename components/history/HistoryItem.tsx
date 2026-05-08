"use client";

import { useState } from "react";
import { GainsBadge } from "@/components/ace/GainsBadge";
import { HistoryReportDownloadButton } from "@/components/history/HistoryReportDownloadButton";
import { ACE_DOMAINS } from "@/lib/ace/aspects";
import type { Evaluation } from "@/lib/ace/types";

type Props = {
  evaluation: Evaluation;
};

const formatLongDate = (isoDate: string): string => {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString(undefined, {
    month: "long",
    day: "2-digit",
    year: "numeric",
  });
};

export const HistoryItem = ({ evaluation }: Props) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <article className="ace-card overflow-hidden">
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-4 p-5 text-left"
      >
        <div className="flex items-center gap-4">
          <GainsBadge letter={evaluation.averageLetter} />
          <div>
            <p className="font-display text-base font-bold text-ace-ink">
              {formatLongDate(evaluation.createdAt)}
            </p>
            <p className="text-xs text-ace-muted">
              Average GAINS:{" "}
              {evaluation.averageLetter ?? "Pending"}
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-ace-primary">
          {isExpanded ? "Hide details" : "View details"}
        </span>
      </button>

      {isExpanded ? (
        <div className="border-t border-ace-border bg-ace-surface-low p-5">
          {evaluation.accomplishedStepsText.length > 0 ? (
            <section className="mb-5">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Accomplished from prior cycle
              </h4>
              <ul className="mt-2 flex flex-col gap-1.5">
                {evaluation.accomplishedStepsText
                  .split(/\r?\n/)
                  .filter((line) => line.trim().length > 0)
                  .map((line, index) => (
                    <li
                      key={`accomplished-${index}`}
                      className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-900"
                    >
                      <span aria-hidden="true">&#10003;</span>
                      <span className="min-w-0">{line}</span>
                    </li>
                  ))}
              </ul>
            </section>
          ) : null}

          {evaluation.nextStepsText.length > 0 ? (
            <section>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-ace-muted">
                Actionable Next Steps
              </h4>
              <p className="mt-2 whitespace-pre-line text-sm text-ace-ink">
                {evaluation.nextStepsText}
              </p>
            </section>
          ) : null}

          <section className="mt-5 flex flex-col gap-4">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-ace-muted">
              ACE aspect scores
            </h4>
            <div className="flex flex-col gap-4">
              {ACE_DOMAINS.map((domain) => (
                <div key={domain.key} className="flex flex-col gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-ace-primary">
                    {domain.label}
                  </p>
                  <ul className="flex flex-col gap-1.5">
                    {domain.aspects.map((aspect) => {
                      const letter = evaluation.scores[aspect.airtableField] ?? null;
                      return (
                        <li
                          key={aspect.key}
                          className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2"
                        >
                          <div className="flex min-w-0 flex-col">
                            <span className="text-xs font-semibold text-ace-ink">
                              {aspect.label}
                            </span>
                            <span className="text-[10px] text-ace-muted">
                              {aspect.hint}
                            </span>
                          </div>
                          <GainsBadge letter={letter} size="sm" />
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <HistoryReportDownloadButton evaluationId={evaluation.id} />
        </div>
      ) : null}
    </article>
  );
};
