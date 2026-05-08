type Props = {
  className?: string;
  label?: string;
};

export const Spinner = ({ className, label = "Loading" }: Props) => {
  return (
    <span
      role="status"
      aria-live="polite"
      aria-label={label}
      className={`inline-flex h-4 w-4 ${className ?? ""}`}
    >
      <svg
        className="h-full w-full animate-spin"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="3"
          strokeOpacity="0.25"
        />
        <path
          d="M22 12a10 10 0 0 1-10 10"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
};
