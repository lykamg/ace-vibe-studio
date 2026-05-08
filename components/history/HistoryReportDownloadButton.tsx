"use client";

import { useState } from "react";
import { generateEvaluationReport } from "@/app/actions/reports";
import { downloadBase64File } from "@/lib/client/downloadBase64File";

type Props = {
  evaluationId: string;
};

type Status =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "error"; message: string };

export const HistoryReportDownloadButton = ({ evaluationId }: Props) => {
  const [status, setStatus] = useState<Status>({ state: "idle" });

  const handleClick = async () => {
    if (status.state === "loading") return;
    setStatus({ state: "loading" });
    const result = await generateEvaluationReport(evaluationId);
    if (!result.ok) {
      setStatus({ state: "error", message: result.message });
      return;
    }
    downloadBase64File(result.base64, result.filename, result.contentType);
    setStatus({ state: "idle" });
  };

  return (
    <div className="mt-4 flex items-center justify-end gap-2">
      {status.state === "error" ? (
        <p className="text-[11px] font-semibold text-ace-danger">
          {status.message}
        </p>
      ) : null}
      <button
        type="button"
        onClick={() => {
          void handleClick();
        }}
        disabled={status.state === "loading"}
        className={`text-xs font-semibold text-ace-primary underline-offset-2 hover:underline ${
          status.state === "loading" ? "opacity-50" : "opacity-100"
        }`}
      >
        {status.state === "loading"
          ? "Generating PDF\u2026"
          : "Download report PDF"}
      </button>
    </div>
  );
};
