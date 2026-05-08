export type ChecklistItem = {
  id: number;
  label: string;
};

export const parseChecklistItems = (rawText: string): ChecklistItem[] => {
  if (!rawText) return [];
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*\u2022]\s*/, "").trim())
    .filter((line) => line.length > 0);
  return lines.map((label, index) => ({ id: index, label }));
};

export const buildAccomplishedStepsText = (
  items: ReadonlyArray<ChecklistItem>,
  checkedIds: ReadonlySet<number>,
): string => {
  return items
    .filter((item) => checkedIds.has(item.id))
    .map((item) => item.label)
    .join("\n");
};
