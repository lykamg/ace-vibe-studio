const sanitizeForFilename = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

export const buildEvaluationReportFilename = (
  evaluateeName: string,
  isoCreatedAt: string,
): string => {
  const safeName = sanitizeForFilename(evaluateeName) || "evaluation";
  const datePart = isoCreatedAt.slice(0, 10);
  return `ace-evaluation-${safeName}-${datePart}.pdf`;
};
