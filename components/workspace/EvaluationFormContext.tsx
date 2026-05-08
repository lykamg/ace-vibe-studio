"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { ACE_ASPECT_KEYS } from "@/lib/ace/aspects";
import {
  buildAccomplishedStepsText,
  parseChecklistItems,
  type ChecklistItem,
} from "@/lib/ace/checklist";
import type { GainsLetter } from "@/lib/ace/gains";
import {
  buildEmptyAspectScores,
  computeAverageScore,
  countCompletedAspects,
  isFullyScored,
} from "@/lib/ace/scoring";
import type { AspectScores } from "@/lib/ace/types";

type FormState = {
  scores: AspectScores;
  nextStepsText: string;
  setAspectScore: (aspectKey: string, letter: GainsLetter) => void;
  setNextStepsText: (value: string) => void;
  resetForm: () => void;
  completedCount: number;
  totalCount: number;
  averageScore: number | null;
  isSubmittable: boolean;
  priorChecklistItems: ChecklistItem[];
  accomplishedItemIds: Set<number>;
  toggleAccomplishedItem: (itemId: number) => void;
  serializeAccomplishedSteps: () => string;
};

const FormContext = createContext<FormState | null>(null);

type ProviderProps = {
  children: React.ReactNode;
  latestNextStepsText?: string;
};

export const EvaluationFormProvider = ({
  children,
  latestNextStepsText = "",
}: ProviderProps) => {
  const [scores, setScores] = useState<AspectScores>(buildEmptyAspectScores);
  const [nextStepsText, setNextStepsText] = useState<string>("");
  const [accomplishedItemIds, setAccomplishedItemIds] = useState<Set<number>>(
    () => new Set(),
  );

  const priorChecklistItems = useMemo(
    () => parseChecklistItems(latestNextStepsText),
    [latestNextStepsText],
  );

  const setAspectScore = useCallback(
    (aspectKey: string, letter: GainsLetter) => {
      setScores((prev) => ({ ...prev, [aspectKey]: letter }));
    },
    [],
  );

  const toggleAccomplishedItem = useCallback((itemId: number) => {
    setAccomplishedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  }, []);

  const resetForm = useCallback(() => {
    setScores(buildEmptyAspectScores());
    setNextStepsText("");
    setAccomplishedItemIds(new Set());
  }, []);

  const serializeAccomplishedSteps = useCallback(
    () => buildAccomplishedStepsText(priorChecklistItems, accomplishedItemIds),
    [priorChecklistItems, accomplishedItemIds],
  );

  const completedCount = useMemo(() => countCompletedAspects(scores), [scores]);
  const averageScore = useMemo(() => computeAverageScore(scores), [scores]);
  const isSubmittable = useMemo(
    () => isFullyScored(scores) && nextStepsText.trim().length > 0,
    [scores, nextStepsText],
  );

  const value: FormState = {
    scores,
    nextStepsText,
    setAspectScore,
    setNextStepsText,
    resetForm,
    completedCount,
    totalCount: ACE_ASPECT_KEYS.length,
    averageScore,
    isSubmittable,
    priorChecklistItems,
    accomplishedItemIds,
    toggleAccomplishedItem,
    serializeAccomplishedSteps,
  };

  return <FormContext.Provider value={value}>{children}</FormContext.Provider>;
};

export const useEvaluationForm = (): FormState => {
  const ctx = useContext(FormContext);
  if (!ctx) {
    throw new Error("useEvaluationForm must be used inside EvaluationFormProvider");
  }
  return ctx;
};
