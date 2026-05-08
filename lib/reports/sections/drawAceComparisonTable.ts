import "server-only";
import { ACE_DOMAINS } from "@/lib/ace/aspects";
import { GAINS_META, isGainsLetter, type GainsLetter } from "@/lib/ace/gains";
import type { Evaluation } from "@/lib/ace/types";

const ASPECT_COL_WIDTH = 200;
const CELL_WIDTH = 60;
const CELL_GAP = 8;
const ROW_HEIGHT = 18;
const PILL_HEIGHT = 14;

const drawScorePill = (
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  letter: GainsLetter | null,
): void => {
  if (!letter) {
    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#94A3B8")
      .text("\u2014", x, y + 2, { width: CELL_WIDTH, align: "center" });
    return;
  }
  const meta = GAINS_META[letter];
  const textColor = meta.textOnColor === "light" ? "#FFFFFF" : "#1F2937";
  doc.save();
  doc
    .roundedRect(x, y, CELL_WIDTH, PILL_HEIGHT, 3)
    .fillColor(meta.hexColor)
    .fill();
  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor(textColor)
    .text(`${meta.letter} (${meta.score})`, x, y + 2, {
      width: CELL_WIDTH,
      align: "center",
    });
  doc.restore();
};

const readAspectLetter = (
  evaluation: Evaluation | null,
  airtableField: string,
): GainsLetter | null => {
  if (!evaluation) return null;
  const value = evaluation.scores[airtableField];
  return isGainsLetter(value) ? (value as GainsLetter) : null;
};

const drawHeaderRow = (
  doc: PDFKit.PDFDocument,
  hasPrevious: boolean,
  rowY: number,
  left: number,
  previousX: number,
  currentX: number,
): void => {
  doc.font("Helvetica-Bold").fontSize(8).fillColor("#475569");
  doc.text("ASPECT", left, rowY, { width: ASPECT_COL_WIDTH });
  if (hasPrevious) {
    doc.text("PREVIOUS", previousX, rowY, {
      width: CELL_WIDTH,
      align: "center",
    });
  }
  doc.text("CURRENT", currentX, rowY, { width: CELL_WIDTH, align: "center" });
};

export const drawAceComparisonTable = (
  doc: PDFKit.PDFDocument,
  current: Evaluation,
  previous: Evaluation | null,
): void => {
  const hasPrevious = previous !== null;
  const left = doc.page.margins.left;
  const pageInnerRight = doc.page.width - doc.page.margins.right;

  const previousX = left + ASPECT_COL_WIDTH;
  const currentXWithPrior = previousX + CELL_WIDTH + CELL_GAP;
  const currentXSolo = pageInnerRight - CELL_WIDTH;

  doc
    .fillColor("#0F172A")
    .font("Helvetica-Bold")
    .fontSize(13)
    .text("ACE Aspect Comparison", left, doc.y);
  doc.moveDown(0.3);

  let rowY = doc.y;
  drawHeaderRow(
    doc,
    hasPrevious,
    rowY,
    left,
    previousX,
    hasPrevious ? currentXWithPrior : currentXSolo,
  );
  rowY += 14;

  const currentColumnX = hasPrevious ? currentXWithPrior : currentXSolo;

  for (const domain of ACE_DOMAINS) {
    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor("#0EA5E9")
      .text(domain.label.toUpperCase(), left, rowY);
    rowY += 14;

    for (const aspect of domain.aspects) {
      const currentLetter = readAspectLetter(current, aspect.airtableField);
      const previousLetter = readAspectLetter(previous, aspect.airtableField);

      doc
        .font("Helvetica")
        .fontSize(10)
        .fillColor("#1F2937")
        .text(aspect.label, left, rowY + 1, { width: ASPECT_COL_WIDTH });

      if (hasPrevious) {
        drawScorePill(doc, previousX, rowY, previousLetter);
      }
      drawScorePill(doc, currentColumnX, rowY, currentLetter);
      rowY += ROW_HEIGHT;
    }
    rowY += 4;
  }

  doc.y = rowY;
  doc.x = left;
};
