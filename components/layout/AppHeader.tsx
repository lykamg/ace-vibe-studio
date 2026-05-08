import Link from "next/link";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { UserBadge } from "@/components/auth/UserBadge";
import { readSession } from "@/lib/auth/session";
import type { SessionUser } from "@/lib/auth/types";

const SUPERVISOR_LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/analytics", label: "Analytics" },
];

const EVALUATEE_LINKS = [{ href: "/my-evaluations", label: "My Evaluations" }];

const buildNavLinks = (
  user: SessionUser | null,
): Array<{ href: string; label: string }> => {
  if (!user) return [];
  if (user.role === "supervisor") return SUPERVISOR_LINKS;
  return EVALUATEE_LINKS;
};

export const AppHeader = async () => {
  const user = await readSession();
  const navLinks = buildNavLinks(user);

  return (
    <header className="border-b border-ace-border bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-[96rem] items-center justify-between gap-6 px-4 py-4 md:px-6">
        <Link href={user ? "/" : "/login"} className="flex items-center gap-2">
          <span className="font-display text-xl font-extrabold tracking-tight text-ace-primary">
            ACE Vibe Studio
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-semibold text-ace-muted md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="transition hover:text-ace-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <UserBadge user={user} />
              <SignOutButton />
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-full border border-ace-primary bg-ace-primary px-4 py-1.5 text-xs font-semibold text-white shadow-card transition hover:bg-ace-primary-hover"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
