"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/Spinner";
import type { SignInResult } from "@/app/actions/auth";

type LoginAction = (
  previousState: SignInResult | null,
  formData: FormData,
) => Promise<SignInResult>;

type Props = {
  action: LoginAction;
  emailLabel: string;
  emailPlaceholder: string;
  submitLabel: string;
  pendingLabel: string;
};

const initialState: SignInResult | null = null;

export const LoginForm = ({
  action,
  emailLabel,
  emailPlaceholder,
  submitLabel,
  pendingLabel,
}: Props) => {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState<
    SignInResult | null,
    FormData
  >(action, initialState);

  useEffect(() => {
    if (state?.ok) {
      router.replace(state.redirectTo);
      router.refresh();
    }
  }, [state, router]);

  const errorMessage = state && !state.ok ? state.message : null;

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-ace-muted">
          {emailLabel}
          <span className="text-ace-danger"> *</span>
        </span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          placeholder={emailPlaceholder}
          className="ace-input"
          disabled={isPending}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-ace-muted">
          Password<span className="text-ace-danger"> *</span>
        </span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          minLength={1}
          placeholder="Enter your password"
          className="ace-input"
          disabled={isPending}
        />
      </label>

      {errorMessage ? (
        <p
          role="alert"
          className="rounded-xl border border-ace-danger/40 bg-red-50 px-3 py-2 text-xs font-semibold text-ace-danger"
        >
          {errorMessage}
        </p>
      ) : null}

      <button
        type="submit"
        className="ace-button-primary mt-2"
        disabled={isPending}
      >
        {isPending ? (
          <>
            <Spinner label={pendingLabel} />
            <span>{pendingLabel}</span>
          </>
        ) : (
          submitLabel
        )}
      </button>
    </form>
  );
};
