import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, X, AlertTriangle } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getSubmission } from "@/lib/storage";
import { formatDate, parseGitHubUrl, slugify } from "@/lib/utils";
import { siteConfig } from "@/lib/site-config";
import { CheckResult } from "@/lib/types";
import { approveSubmission, rejectSubmission } from "../../actions";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Review submission",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function SubmissionReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sub = await getSubmission(id);
  if (!sub) notFound();

  const parsed = parseGitHubUrl(sub.repoUrl);
  const defaultSlug = parsed
    ? slugify(`${parsed.owner}-${parsed.repo}`)
    : "";

  return (
    <Container size="default" className="py-10">
      <Link
        href="/admin/submissions"
        className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
      >
        ← Back to queue
      </Link>

      <header className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {sub.repoUrl.replace("https://github.com/", "")}
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Submitted {formatDate(sub.submittedAt)} by{" "}
            {sub.submittedBy.githubLogin}
          </p>
        </div>
        <Badge
          variant={
            sub.status === "approved"
              ? "success"
              : sub.status === "rejected"
                ? "danger"
                : sub.status === "needs_review"
                  ? "warn"
                  : "default"
          }
        >
          {sub.status.replace("_", " ")}
        </Badge>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {sub.review && (
            <section>
              <h2 className="mb-3 text-lg font-semibold">Automated checks</h2>
              <ul className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)] bg-[var(--card)]">
                {sub.review.checks.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-start gap-3 px-4 py-3 text-sm"
                  >
                    <CheckIcon result={c.result} />
                    <div>
                      <p className="font-medium">{c.label}</p>
                      {c.detail && (
                        <p className="text-xs text-[var(--muted-foreground)]">
                          {c.detail}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              {(sub.review.errors.length > 0 ||
                sub.review.warnings.length > 0) && (
                <div className="mt-4 space-y-2 text-sm">
                  {sub.review.errors.map((e, i) => (
                    <p key={`e${i}`} className="text-red-600 dark:text-red-400">
                      • {e}
                    </p>
                  ))}
                  {sub.review.warnings.map((w, i) => (
                    <p
                      key={`w${i}`}
                      className="text-amber-700 dark:text-amber-400"
                    >
                      • {w}
                    </p>
                  ))}
                </div>
              )}
            </section>
          )}

          {sub.notes && (
            <section>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                Submitter notes
              </h2>
              <p className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/40 p-3 text-sm">
                {sub.notes}
              </p>
            </section>
          )}
        </div>

        <aside className="space-y-4">
          {sub.status !== "rejected" && !sub.approvedSlug ? (
            <ApproveCard
              id={sub.id}
              defaultSlug={defaultSlug}
              defaultCategory={sub.proposedCategory}
            />
          ) : (
            <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 text-sm">
              {sub.status === "approved" && sub.approvedSlug && (
                <p>
                  Published at{" "}
                  <Link
                    href={`/apps/${sub.approvedSlug}`}
                    className="text-[var(--primary)] underline"
                  >
                    /apps/{sub.approvedSlug}
                  </Link>
                </p>
              )}
              {sub.status === "rejected" && (
                <>
                  <p className="font-semibold text-red-700 dark:text-red-400">
                    Rejected
                  </p>
                  {sub.rejectionReason && (
                    <p className="mt-1 text-[var(--muted-foreground)]">
                      {sub.rejectionReason}
                    </p>
                  )}
                </>
              )}
            </div>
          )}

          {sub.status !== "rejected" && (
            <RejectCard id={sub.id} />
          )}
        </aside>
      </div>
    </Container>
  );
}

function ApproveCard({
  id,
  defaultSlug,
  defaultCategory,
}: {
  id: string;
  defaultSlug: string;
  defaultCategory?: string;
}) {
  return (
    <form
      action={approveSubmission}
      className="space-y-3 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4"
    >
      <input type="hidden" name="id" value={id} />
      <h3 className="font-semibold">Approve and publish</h3>
      <Field label="Slug" name="slug" defaultValue={defaultSlug} required />
      <Field label="Tagline" name="tagline" placeholder="Auto from repo description" />
      <FieldTextarea
        label="Description"
        name="description"
        placeholder="Markdown supported"
      />
      <SelectField
        label="Category"
        name="category"
        defaultValue={defaultCategory ?? "developer-tools"}
        options={siteConfig.categories.map((c) => ({
          value: c.id,
          label: c.label,
        }))}
      />
      <SelectField
        label="Server type"
        name="serverType"
        defaultValue="server"
        options={[
          { value: "server", label: "Server" },
          { value: "client", label: "Client" },
          { value: "full-stack", label: "Full-stack" },
        ]}
      />
      <Field
        label="Transports (comma-separated)"
        name="transports"
        defaultValue="stdio"
      />
      <Field label="Install command" name="installCommand" placeholder="npx -y ..." />
      <Field label="Package name" name="packageName" placeholder="@scope/name" />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="featured" /> Feature on homepage
      </label>
      <Button type="submit" className="w-full">
        Approve and publish
      </Button>
    </form>
  );
}

function RejectCard({ id }: { id: string }) {
  return (
    <form
      action={rejectSubmission}
      className="space-y-3 rounded-lg border border-red-500/30 bg-red-500/5 p-4"
    >
      <input type="hidden" name="id" value={id} />
      <h3 className="font-semibold">Reject</h3>
      <FieldTextarea
        label="Reason"
        name="reason"
        placeholder="Visible to submitter (optional)"
      />
      <Button type="submit" variant="destructive" className="w-full">
        Reject submission
      </Button>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  placeholder,
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
        {label}
      </label>
      <input
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
        className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
      />
    </div>
  );
}

function FieldTextarea({
  label,
  name,
  defaultValue,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
        {label}
      </label>
      <textarea
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        rows={3}
        className="w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
      />
    </div>
  );
}

function SelectField({
  label,
  name,
  defaultValue,
  options,
}: {
  label: string;
  name: string;
  defaultValue: string;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
        {label}
      </label>
      <select
        name={name}
        defaultValue={defaultValue}
        className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function CheckIcon({ result }: { result: CheckResult }) {
  if (result === "pass")
    return <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />;
  if (result === "fail")
    return <X className="mt-0.5 size-4 shrink-0 text-red-600" />;
  if (result === "warn")
    return <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />;
  return null;
}
