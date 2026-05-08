"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { submitNewEvaluatee } from "@/app/actions/evaluatees";

type Props = {
  onSuccess: () => void;
};

export const AddEvaluateeForm = ({ onSuccess }: Props) => {
  const router = useRouter();
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const result = await submitNewEvaluatee({ name, role, avatarUrl });
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }
      setName("");
      setRole("");
      setAvatarUrl("");
      onSuccess();
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-ace-muted">
          Full name<span className="text-ace-danger"> *</span>
        </span>
        <input
          type="text"
          autoFocus
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Alex Reyes"
          className="ace-input"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-ace-muted">
          Role<span className="text-ace-danger"> *</span>
        </span>
        <input
          type="text"
          required
          value={role}
          onChange={(event) => setRole(event.target.value)}
          placeholder="e.g. Senior Product Designer"
          className="ace-input"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-ace-muted">
          Avatar URL <span className="text-ace-subtle">(optional)</span>
        </span>
        <input
          type="url"
          value={avatarUrl}
          onChange={(event) => setAvatarUrl(event.target.value)}
          placeholder="https://..."
          className="ace-input"
        />
      </label>

      {errorMessage ? (
        <p className="text-xs font-semibold text-ace-danger">{errorMessage}</p>
      ) : null}

      <div className="mt-2 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onSuccess}
          className="ace-button-ghost"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="ace-button-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Saving\u2026" : "Add Evaluatee"}
        </button>
      </div>
    </form>
  );
};
