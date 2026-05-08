export const GAINS_LETTERS = ["G", "A", "I", "N", "S"] as const;
export type GainsLetter = (typeof GAINS_LETTERS)[number];

export type GainsScore = 1 | 2 | 3 | 4 | 5;

type GainsMeta = {
  letter: GainsLetter;
  score: GainsScore;
  label: string;
  description: string;
  hexColor: string;
  textOnColor: "light" | "dark";
};

export const GAINS_META: Record<GainsLetter, GainsMeta> = {
  G: {
    letter: "G",
    score: 5,
    label: "Greatly exceeds",
    description: "Greatly exceeds expectations",
    hexColor: "#1D8102",
    textOnColor: "light",
  },
  A: {
    letter: "A",
    score: 4,
    label: "Ahead",
    description: "Ahead of expectations",
    hexColor: "#70AD47",
    textOnColor: "light",
  },
  I: {
    letter: "I",
    score: 3,
    label: "In line",
    description: "In line with expectations",
    hexColor: "#FFC000",
    textOnColor: "dark",
  },
  N: {
    letter: "N",
    score: 2,
    label: "Not meeting",
    description: "Not meeting expectations",
    hexColor: "#ED7D31",
    textOnColor: "light",
  },
  S: {
    letter: "S",
    score: 1,
    label: "Severely under",
    description: "Severely underdelivering",
    hexColor: "#C00000",
    textOnColor: "light",
  },
};

export const SCORE_TO_LETTER: Record<GainsScore, GainsLetter> = {
  5: "G",
  4: "A",
  3: "I",
  2: "N",
  1: "S",
};

export const isGainsLetter = (value: unknown): value is GainsLetter =>
  typeof value === "string" && (GAINS_LETTERS as ReadonlyArray<string>).includes(value);
