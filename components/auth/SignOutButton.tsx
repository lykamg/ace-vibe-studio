"use client";

import { useFormStatus } from "react-dom";
import { signOut } from "@/app/actions/auth";
import { Spinner } from "@/components/ui/Spinner";

const SignOutSubmit = () => {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center gap-1.5 rounded-full border border-ace-border bg-white px-3 py-1.5 text-xs font-semibold text-ace-muted transition hover:border-ace-primary hover:text-ace-primary disabled:cursor-not-allowed disabled:opacity-50"
    >
      {pending ? <Spinner label="Signing out" /> : null}
      <span>{pending ? "Signing out" : "Sign out"}</span>
    </button>
  );
};

export const SignOutButton = () => {
  return (
    <form action={signOut}>
      <SignOutSubmit />
    </form>
  );
};
