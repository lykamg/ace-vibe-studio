import { ACE_ASPECT_KEYS } from "@/lib/ace/aspects";
import {
  type GainsLetter,
  GAINS_META,
  isGainsLetter,
  SCORE_TO_LETTER,
} from "@/lib/ace/gains";
import type { AspectScores } from "@/lib/ace/types";

export const buildEmptyAspectScores = (): AspectScores => {
  const scores: AspectScores = {};
  for (const aspectKey of ACE_ASPECT_KEYS) {
    scores[aspectKey] = null;
  }
  return scores;
};

export const countCompletedAspects = (scores: AspectScores): number => {
  return ACE_ASPECT_KEYS.reduce((total, aspectKey) => {
    return total + (isGainsLetter(scores[aspectKey]) ? 1 : 0);
  }, 0);
};

export const isFullyScored = (scores: AspectScores): boolean =>
  countCompletedAspects(scores) === ACE_ASPECT_KEYS.length;

export const computeAverageScore = (scores: AspectScores): number | null => {
  const numericValues = ACE_ASPECT_KEYS
    .map((aspectKey) => scores[aspectKey])
    .filter(isGainsLetter)
    .map((letter) => GAINS_META[letter].score);

  if (numericValues.length === 0) return null;
  const sum = numericValues.reduce((total, value) => total + value, 0);
  return Number((sum / numericValues.length).toFixed(2));
};

export const averageScoreToLetter = (
  averageScore: number | null,
): GainsLetter | null => {
  if (averageScore === null) return null;
  const rounded = Math.round(averageScore);
  const clamped = Math.min(5, Math.max(1, rounded)) as 1 | 2 | 3 | 4 | 5;
  return SCORE_TO_LETTER[clamped];
};
