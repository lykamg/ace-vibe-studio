import Link from "next/link";
import { redirect } from "next/navigation";
import { signInEvaluatee } from "@/app/actions/auth";
import { LoginForm } from "@/components/auth/LoginForm";
import { readSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const EvaluateeLoginPage = async () => {
  const session = await readSession();
  if (session?.role === "evaluatee") redirect("/my-evaluations");

  return (
    <section className="mx-auto flex max-w-md flex-col gap-6 px-4 py-12 md:px-6 md:py-16">
      <header className="flex flex-col gap-2">
        <Link
          href="/login"
          className="text-xs font-semibold text-ace-primary"
        >
          &larr; Switch role
        </Link>
        <h1 className="font-display text-3xl font-extrabold text-ace-ink">
          Evaluatee sign in
        </h1>
        <p className="text-sm text-ace-muted">
          Sign in to view the evaluations your supervisor has shared with you,
          including the next steps you&apos;ve been working on.
        </p>
      </header>

      <article className="ace-card p-6">
        <LoginForm
          action={signInEvaluatee}
          emailLabel="Your work email"
          emailPlaceholder="you@medgrocer.com"
          submitLabel="View my evaluations"
          pendingLabel="Signing in"
        />
      </article>

      <p className="text-xs text-ace-muted">
        First time signing in? Ask your supervisor to populate your Email and
        Password fields in the Airtable Evaluatees table.
      </p>
    </section>
  );
};

export default EvaluateeLoginPage;
