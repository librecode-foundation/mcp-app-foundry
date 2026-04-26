"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/lib/site-config";
import { submitApp, type SubmitFormState } from "@/app/submit/actions";

const initialState: SubmitFormState = {};

export function SubmissionForm() {
  const [state, action, pending] = useActionState(submitApp, initialState);

  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="repoUrl" className="mb-1.5 block text-sm font-medium">
          GitHub repository URL <span className="text-[var(--primary)]">*</span>
        </label>
        <input
          id="repoUrl"
          name="repoUrl"
          type="url"
          required
          placeholder="https://github.com/owner/repo"
          className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 text-sm placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />
        {state.fieldErrors?.repoUrl && (
          <p className="mt-1 text-sm text-red-600">{state.fieldErrors.repoUrl}</p>
        )}
      </div>

      <div>
        <label htmlFor="category" className="mb-1.5 block text-sm font-medium">
          Category
        </label>
        <select
          id="category"
          name="category"
          defaultValue=""
          className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        >
          <option value="">Auto-detect</option>
          {siteConfig.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="notes" className="mb-1.5 block text-sm font-medium">
          Notes for the reviewer (optional)
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          maxLength={1000}
          className="w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          placeholder="Anything we should know? Links to docs, demo, etc."
        />
      </div>

      {/* Honeypot */}
      <div className="hidden" aria-hidden>
        <label htmlFor="company">Company</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      {state.error && (
        <div
          role="alert"
          className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-400"
        >
          {state.error}
        </div>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Analyzing repo…" : "Submit for review"}
        </Button>
        <p className="text-xs text-[var(--muted-foreground)]">
          We&apos;ll fetch metadata from GitHub and run automated checks.
        </p>
      </div>
    </form>
  );
}
