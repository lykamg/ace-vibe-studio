import "server-only";
import PDFDocument from "pdfkit";
import { GAINS_META } from "@/lib/ace/gains";
import type { Evaluatee, Evaluation } from "@/lib/ace/types";
import { COMPLIANCE_NOTICE } from "@/lib/compliance";
import { drawAceComparisonTable } from "@/lib/reports/sections/drawAceComparisonTable";
import { drawGainsLegend } from "@/lib/reports/sections/drawGainsLegend";

type ReportInput = {
  evaluatee: Evaluatee;
  evaluation: Evaluation;
  previousEvaluation?: Evaluation | null;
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

const splitNonEmptyLines = (raw: string): string[] => {
  if (!raw) return [];
  return raw
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*\u2022]\s*/, "").trim())
    .filter((line) => line.length > 0);
};

const drawHeader = (doc: PDFKit.PDFDocument, evaluatee: Evaluatee): void => {
  doc
    .fillColor("#0F172A")
    .font("Helvetica-Bold")
    .fontSize(20)
    .text("ACE Evaluation Report", { align: "left" });
  doc
    .moveDown(0.2)
    .font("Helvetica")
    .fontSize(11)
    .fillColor("#475569")
    .text(`Evaluatee: ${evaluatee.name}`)
    .text(`Role: ${evaluatee.role || "\u2014"}`);
  doc.moveDown(0.5);
};

const buildAverageDescriptor = (evaluation: Evaluation): string => {
  if (!evaluation.averageLetter || evaluation.averageScore === null) {
    return "Pending";
  }
  const meta = GAINS_META[evaluation.averageLetter];
  return `${meta.letter} (${evaluation.averageScore.toFixed(2)} \u2014 ${meta.label})`;
};

const drawSummary = (
  doc: PDFKit.PDFDocument,
  current: Evaluation,
  previous: Evaluation | null,
): void => {
  doc
    .fillColor("#0F172A")
    .font("Helvetica-Bold")
    .fontSize(13)
    .text("Session Summary");
  doc
    .moveDown(0.2)
    .font("Helvetica")
    .fontSize(11)
    .fillColor("#1F2937")
    .text(`Submitted: ${formatLongDate(current.createdAt)}`)
    .text(`Current overall: ${buildAverageDescriptor(current)}`);

  if (previous) {
    doc
      .text(`Previous session: ${formatLongDate(previous.createdAt)}`)
      .text(`Previous overall: ${buildAverageDescriptor(previous)}`);
  } else {
    doc.text("Previous session: \u2014 (first evaluation on record)");
  }
  doc.moveDown(0.6);
};

const drawListSection = (
  doc: PDFKit.PDFDocument,
  title: string,
  rawText: string,
  emptyMessage: string,
  bulletColor: string,
): void => {
  doc
    .fillColor("#0F172A")
    .font("Helvetica-Bold")
    .fontSize(13)
    .text(title);
  doc.moveDown(0.2);

  const lines = splitNonEmptyLines(rawText);
  if (lines.length === 0) {
    doc
      .font("Helvetica-Oblique")
      .fontSize(10)
      .fillColor("#94A3B8")
      .text(emptyMessage);
    doc.moveDown(0.6);
    return;
  }

  for (const line of lines) {
    doc
      .font("Helvetica")
      .fontSize(11)
      .fillColor(bulletColor)
      .text("\u2022 ", { continued: true })
      .fillColor("#1F2937")
      .text(line);
  }
  doc.moveDown(0.6);
};

const drawComplianceFooter = (doc: PDFKit.PDFDocument): void => {
  const bottomMargin = doc.page.margins.bottom;
  const targetY = doc.page.height - bottomMargin - 24;
  doc
    .font("Helvetica-Oblique")
    .fontSize(9)
    .fillColor("#B45309")
    .text(COMPLIANCE_NOTICE, doc.page.margins.left, targetY, {
      width: doc.page.width - doc.page.margins.left - doc.page.margins.right,
      align: "center",
    });
};

export const buildEvaluationReportPdf = ({
  evaluatee,
  evaluation,
  previousEvaluation = null,
}: ReportInput): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "LETTER", margin: 56 });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      drawHeader(doc, evaluatee);
      drawGainsLegend(doc);
      drawSummary(doc, evaluation, previousEvaluation);
      drawAceComparisonTable(doc, evaluation, previousEvaluation);
      if (previousEvaluation) {
        drawListSection(
          doc,
          "Prior session next steps (for reference)",
          previousEvaluation.nextStepsText,
          "Prior session had no recorded next steps.",
          "#94A3B8",
        );
      }
      drawListSection(
        doc,
        "Accomplished from prior cycle",
        evaluation.accomplishedStepsText,
        "No prior items were marked accomplished in this session.",
        "#16A34A",
      );
      drawListSection(
        doc,
        "Actionable Next Steps (this cycle)",
        evaluation.nextStepsText,
        "No actionable next steps were captured.",
        "#0EA5E9",
      );
      drawComplianceFooter(doc);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};
