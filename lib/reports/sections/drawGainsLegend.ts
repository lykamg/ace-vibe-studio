import "server-only";
import { GAINS_LETTERS, GAINS_META } from "@/lib/ace/gains";

export const drawGainsLegend = (doc: PDFKit.PDFDocument): void => {
  const left = doc.page.margins.left;
  const totalWidth =
    doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const cellWidth = totalWidth / GAINS_LETTERS.length;
  const swatchSize = 14;

  doc
    .fillColor("#0F172A")
    .font("Helvetica-Bold")
    .fontSize(11)
    .text("GAINS Scale", left, doc.y);
  doc.moveDown(0.25);

  const rowY = doc.y;

  GAINS_LETTERS.forEach((letter, index) => {
    const meta = GAINS_META[letter];
    const cellX = left + index * cellWidth;
    const labelX = cellX + swatchSize + 6;
    const labelWidth = cellWidth - swatchSize - 12;
    const textColor = meta.textOnColor === "light" ? "#FFFFFF" : "#1F2937";

    doc.save();
    doc
      .roundedRect(cellX, rowY, swatchSize, swatchSize, 3)
      .fillColor(meta.hexColor)
      .fill();
    doc
      .font("Helvetica-Bold")
      .fontSize(8)
      .fillColor(textColor)
      .text(meta.letter, cellX, rowY + 3, {
        width: swatchSize,
        align: "center",
      });
    doc.restore();

    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#1F2937")
      .text(meta.description, labelX, rowY + 3, {
        width: labelWidth,
      });
  });

  doc.y = rowY + swatchSize + 10;
  doc.x = left;
};
