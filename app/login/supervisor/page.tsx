import Link from "next/link";
import { redirect } from "next/navigation";
import { signInSupervisor } from "@/app/actions/auth";
import { LoginForm } from "@/components/auth/LoginForm";
import { readSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const SupervisorLoginPage = async () => {
  const session = await readSession();
  if (session?.role === "supervisor") redirect("/");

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
          Supervisor sign in
        </h1>
        <p className="text-sm text-ace-muted">
          Use the credentials stored in the Airtable Supervisors table to
          continue.
        </p>
      </header>

      <article className="ace-card p-6">
        <LoginForm
          action={signInSupervisor}
          emailLabel="Work email"
          emailPlaceholder="you@medgrocer.com"
          submitLabel="Sign in to dashboard"
          pendingLabel="Signing in"
        />
      </article>

      <p className="text-xs text-ace-muted">
        Need access? Ask your System Admin to create your record in the
        Supervisors table with a Name, Email, and Password field.
      </p>
    </section>
  );
};

export default SupervisorLoginPage;
