"use client";

import { useState } from "react";
import type { FormType } from "@/lib/submissions";

/** Sends a public form to the server; only resolves true once it is saved. */
export function useSubmission(type: FormType) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(form: HTMLFormElement, extra: Record<string, string> = {}) {
    if (pending) return false;
    const data = new FormData(form);
    // Store what the visitor saw ("Contract Staffing"), not the option's code.
    for (const select of form.querySelectorAll("select")) {
      const option = select.selectedOptions[0];
      if (select.name && select.value && option) data.set(select.name, option.text);
    }
    data.set("type", type);
    for (const [key, value] of Object.entries(extra)) data.set(key, value);

    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/submissions", { method: "POST", body: data });
      if (res.ok) return true;
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("Couldn't connect. Please check your internet and try again.");
    } finally {
      setPending(false);
    }
    return false;
  }

  return { submit, pending, error };
}

/** Error message plus the hidden spam trap. Place inside the form. */
export function FormStatus({ error, dark }: { error: string | null; dark?: boolean }) {
  return (
    <>
      <div className="hidden" aria-hidden="true">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {error && (
        <p role="alert" className={`text-xs font-semibold ${dark ? "text-red-200" : "text-red-600"}`}>
          {error}
        </p>
      )}
    </>
  );
}
