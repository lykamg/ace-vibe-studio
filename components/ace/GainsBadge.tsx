import { GAINS_META, type GainsLetter } from "@/lib/ace/gains";

type Props = {
  letter: GainsLetter | null;
  size?: "sm" | "md";
};

const sizeClasses: Record<"sm" | "md", string> = {
  sm: "h-7 w-7 text-xs",
  md: "h-9 w-9 text-sm",
};

export const GainsBadge = ({ letter, size = "md" }: Props) => {
  if (!letter) {
    return (
      <span
        className={`inline-flex ${sizeClasses[size]} items-center justify-center rounded-full border border-dashed border-ace-border text-ace-subtle`}
        aria-label="Not scored"
      >
        &mdash;
      </span>
    );
  }

  const meta = GAINS_META[letter];
  const textColor = meta.textOnColor === "light" ? "#ffffff" : "#1e1b18";

  return (
    <span
      className={`inline-flex ${sizeClasses[size]} items-center justify-center rounded-full font-bold`}
      style={{ backgroundColor: meta.hexColor, color: textColor }}
      title={meta.description}
      aria-label={meta.description}
    >
      {meta.letter}
    </span>
  );
};
