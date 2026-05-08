import type { GainsLetter } from "@/lib/ace/gains";

export type AspectScores = Record<string, GainsLetter | null>;

export type Evaluatee = {
  id: string;
  name: string;
  role: string;
  avatarUrl: string | null;
  lastEvaluatedAt: string | null;
};

export type Evaluation = {
  id: string;
  evaluateeId: string | null;
  supervisorId: string | null;
  createdAt: string;
  scores: AspectScores;
  nextStepsText: string;
  accomplishedStepsText: string;
  averageScore: number | null;
  averageLetter: GainsLetter | null;
};

export type CreateEvaluationInput = {
  evaluateeIdentifier: string;
  supervisorIdentifier?: string;
  scores: AspectScores;
  nextStepsText: string;
  accomplishedStepsText?: string;
};

export type CreateEvaluateeInput = {
  name: string;
  role: string;
  avatarUrl?: string;
};
