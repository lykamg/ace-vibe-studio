"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { generateEvaluationReport } from "@/app/actions/reports";
import { downloadBase64File } from "@/lib/client/downloadBase64File";

type Props = {
  isOpen: boolean;
  evaluateeName?: string;
  evaluationId: string | null;
};

type DownloadStatus =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "success"; attached: boolean }
  | { state: "error"; message: string };

export const EvaluationSubmittedModal = ({
  isOpen,
  evaluateeName,
  evaluationId,
}: Props) => {
  const router = useRouter();
  const [status, setStatus] = useState<DownloadStatus>({ state: "idle" });

  const handleConfirm = () => {
    router.push("/");
    router.refresh();
  };

  const handleDownloadReport = async () => {
    if (!evaluationId || status.state === "loading") return;
    setStatus({ state: "loading" });
    const result = await generateEvaluationReport(evaluationId);
    if (!result.ok) {
      setStatus({ state: "error", message: result.message });
      return;
    }
    downloadBase64File(result.base64, result.filename, result.contentType);
    setStatus({ state: "success", attached: result.attached });
  };

  const downloadDisabled = !evaluationId || status.state === "loading";

  return (
    <Modal isOpen={isOpen} onClose={handleConfirm} title="Evaluation submitted">
      <div className="flex flex-col gap-4 text-sm text-ace-muted">
        <p>
          The evaluation
          {evaluateeName ? (
            <>
              {" "}for <span className="font-semibold text-ace-ink">{evaluateeName}</span>
            </>
          ) : null}{" "}
          has been pushed to Airtable.
        </p>
        <ul className="flex flex-col gap-1.5 text-xs text-ace-ink">
          <li>&bull; The 12 GAINS aspects were saved.</li>
          <li>&bull; Actionable Next Steps will appear in the next session.</li>
          <li>&bull; The evaluatee&apos;s &quot;Last Evaluated At&quot; was updated.</li>
        </ul>

        <div className="rounded-xl border border-ace-border bg-ace-surface-low p-3">
          <p className="text-xs font-semibold text-ace-ink">
            Generate a PDF report
          </p>
          <p className="mt-1 text-[11px] text-ace-muted">
            Download a printable summary you can keep or upload to Airtable.
            {status.state === "success" && status.attached ? (
              <> The PDF was also auto-attached to this evaluation record.</>
            ) : null}
          </p>
          {status.state === "error" ? (
            <p className="mt-1 text-[11px] font-semibold text-ace-danger">
              {status.message}
            </p>
          ) : null}
          <button
            type="button"
            disabled={downloadDisabled}
            onClick={() => {
              void handleDownloadReport();
            }}
            className={`ace-button-ghost mt-3 ${
              downloadDisabled ? "opacity-50" : "opacity-100"
            }`}
          >
            {status.state === "loading"
              ? "Generating PDF\u2026"
              : status.state === "success"
                ? "Download again"
                : "Download report"}
          </button>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-end">
        <button
          type="button"
          onClick={handleConfirm}
          className="ace-button-primary"
        >
          Confirm &amp; back to dashboard
        </button>
      </div>
    </Modal>
  );
};
