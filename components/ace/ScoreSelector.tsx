"use client";

import { GAINS_LETTERS, GAINS_META, type GainsLetter } from "@/lib/ace/gains";

type Props = {
  value: GainsLetter | null;
  onChange: (letter: GainsLetter) => void;
  disabled?: boolean;
  ariaLabel: string;
};

export const ScoreSelector = ({ value, onChange, disabled, ariaLabel }: Props) => {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-0.5 rounded-full border border-ace-border bg-white p-0.5"
    >
      {GAINS_LETTERS.map((letter) => {
        const meta = GAINS_META[letter];
        const isActive = value === letter;
        const textColor =
          isActive && meta.textOnColor === "dark" ? "#1e1b18" : undefined;
        return (
          <button
            key={letter}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={disabled}
            onClick={() => onChange(letter)}
            title={`${meta.letter} \u00b7 ${meta.description}`}
            aria-label={`${meta.letter} - ${meta.description}`}
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-ace-primary/30 ${
              isActive
                ? "text-white"
                : "text-ace-muted hover:bg-ace-surface-low"
            }`}
            style={
              isActive
                ? { backgroundColor: meta.hexColor, color: textColor ?? "#fff" }
                : undefined
            }
          >
            {meta.letter}
          </button>
        );
      })}
    </div>
  );
};
