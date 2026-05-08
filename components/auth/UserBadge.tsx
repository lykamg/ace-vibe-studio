import type { SessionUser } from "@/lib/auth/types";

type Props = {
  user: SessionUser;
};

const buildInitials = (name: string): string => {
  const segments = name
    .split(/\s+/)
    .filter((segment) => segment.length > 0)
    .slice(0, 2);
  if (segments.length === 0) return "?";
  return segments
    .map((segment) => segment.charAt(0).toUpperCase())
    .join("");
};

const formatRoleLabel = (role: SessionUser["role"]): string =>
  role === "supervisor" ? "Supervisor" : "Evaluatee";

export const UserBadge = ({ user }: Props) => {
  const initials = buildInitials(user.name);
  return (
    <div className="hidden items-center gap-2 rounded-full border border-ace-border bg-white px-3 py-1.5 md:inline-flex">
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-ace-surface-mid text-xs font-semibold text-ace-primary">
        {initials}
      </span>
      <div className="flex flex-col leading-tight">
        <span className="text-xs font-semibold text-ace-ink">{user.name}</span>
        <span className="text-[10px] uppercase tracking-wide text-ace-muted">
          {formatRoleLabel(user.role)}
        </span>
      </div>
    </div>
  );
};
