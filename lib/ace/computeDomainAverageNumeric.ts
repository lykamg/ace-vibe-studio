import { ACE_DOMAINS, type AceDomainKey } from "@/lib/ace/aspects";
import { GAINS_META, isGainsLetter } from "@/lib/ace/gains";
import type { Evaluation } from "@/lib/ace/types";

export const computeDomainAverageNumeric = (
  evaluation: Evaluation,
  domainKey: AceDomainKey,
): number | null => {
  const domain = ACE_DOMAINS.find((entry) => entry.key === domainKey);
  if (!domain) return null;
  const numericScores: number[] = [];
  for (const aspect of domain.aspects) {
    const letter = evaluation.scores[aspect.airtableField];
    if (isGainsLetter(letter)) {
      numericScores.push(GAINS_META[letter].score);
    }
  }
  if (numericScores.length === 0) return null;
  const sum = numericScores.reduce((total, value) => total + value, 0);
  return Number((sum / numericScores.length).toFixed(3));
};
