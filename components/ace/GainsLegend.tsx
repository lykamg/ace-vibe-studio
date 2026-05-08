import { GAINS_LETTERS, GAINS_META } from "@/lib/ace/gains";

export const GainsLegend = () => {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-ace-border bg-white px-4 py-2 text-xs text-ace-muted">
      <span className="font-semibold uppercase tracking-wider text-ace-ink">
        GAINS scale
      </span>
      {GAINS_LETTERS.map((letter) => {
        const meta = GAINS_META[letter];
        const textColor = meta.textOnColor === "light" ? "#ffffff" : "#1e1b18";
        return (
          <span key={letter} className="inline-flex items-center gap-1.5">
            <span
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold"
              style={{ backgroundColor: meta.hexColor, color: textColor }}
              aria-hidden="true"
            >
              {meta.letter}
            </span>
            <span>{meta.description}</span>
          </span>
        );
      })}
    </div>
  );
};
