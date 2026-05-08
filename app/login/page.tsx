import Link from "next/link";
import { redirect } from "next/navigation";
import { readSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const ROLE_CARDS = [
  {
    href: "/login/supervisor",
    title: "I'm a Supervisor",
    description:
      "Sign in to deliver structured ACE evaluations and review historical feedback.",
    accent: "from-ace-primary/10 to-ace-primary/0",
    badge: "Supervisor portal",
  },
  {
    href: "/login/evaluatee",
    title: "I'm an Evaluatee",
    description:
      "View the previous evaluations your supervisor has shared with you and your next steps.",
    accent: "from-amber-200/40 to-amber-200/0",
    badge: "Evaluatee portal",
  },
];

const LoginPickerPage = async () => {
  const session = await readSession();
  if (session?.role === "supervisor") redirect("/");
  if (session?.role === "evaluatee") redirect("/my-evaluations");

  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center gap-8 px-4 py-12 md:px-6 md:py-16">
      <header className="flex flex-col items-center gap-3 text-center">
        <span className="ace-pill bg-ace-primary-soft text-ace-primary">
          Welcome to ACE Vibe Studio
        </span>
        <h1 className="font-display text-3xl font-extrabold text-ace-ink md:text-4xl">
          Choose how you&apos;d like to sign in
        </h1>
        <p className="max-w-xl text-sm text-ace-muted">
          Supervisors deliver ACE evaluations using the GAINS framework.
          Evaluatees can view what their supervisor has shared back with them.
        </p>
      </header>
      <div className="grid w-full gap-4 md:grid-cols-2">
        {ROLE_CARDS.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className={`ace-card group flex flex-col gap-3 bg-gradient-to-br ${card.accent} p-6 transition hover:-translate-y-0.5 hover:shadow-md`}
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-ace-primary">
              {card.badge}
            </span>
            <h2 className="font-display text-xl font-bold text-ace-ink">
              {card.title}
            </h2>
            <p className="text-sm text-ace-muted">{card.description}</p>
            <span className="mt-2 text-xs font-semibold text-ace-primary group-hover:underline">
              Continue &rarr;
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default LoginPickerPage;
