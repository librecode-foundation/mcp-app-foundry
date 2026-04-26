import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, X, AlertTriangle, Loader2 } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getSubmission } from "@/lib/storage";
import { CheckResult, ReviewStatus } from "@/lib/types";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Submission status",
  robots: { index: false, follow: false },
};

const STATUS_LABEL: Record<ReviewStatus, string> = {
  pending: "Pending analysis",
  approved: "Approved — pending publish",
  needs_review: "Needs manual review",
  rejected: "Rejected",
};

const STATUS_VARIANT: Record<ReviewStatus, "success" | "warn" | "danger" | "default"> = {
  pending: "default",
  approved: "success",
  needs_review: "warn",
  rejected: "danger",
};

export default async function SubmissionStatusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sub = await getSubmission(id);
  if (!sub) notFound();

  return (
    <Container size="narrow" className="py-12">
      <Link
        href="/submit"
        className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
      >
        ← Submit another
      </Link>

      <header className="mt-4 space-y-3">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight">Submission</h1>
          <Badge variant={STATUS_VARIANT[sub.status]}>
            {STATUS_LABEL[sub.status]}
          </Badge>
        </div>
        <p className="text-[var(--muted-foreground)]">
          <a
            href={sub.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="text-[var(--primary)] hover:underline"
          >
            {sub.repoUrl}
          </a>
        </p>
      </header>

      <StatusBanner status={sub.status} />

      {sub.review && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-semibold">Automated checks</h2>
          <ul className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)] bg-[var(--card)]">
            {sub.review.checks.map((c) => (
              <li
                key={c.id}
                className="flex items-start gap-3 px-4 py-3 text-sm"
              >
                <CheckIcon result={c.result} />
                <div className="flex-1">
                  <p className="font-medium">{c.label}</p>
                  {c.detail && (
                    <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                      {c.detail}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {sub.review.errors.length > 0 && (
            <Notes
              tone="danger"
              title="Issues to address"
              items={sub.review.errors}
            />
          )}
          {sub.review.warnings.length > 0 && (
            <Notes
              tone="warn"
              title="Warnings"
              items={sub.review.warnings}
            />
          )}
        </section>
      )}

      <div className="mt-10">
        <Button asChild variant="outline">
          <Link href="/submit">Submit another app</Link>
        </Button>
      </div>
    </Container>
  );
}

function StatusBanner({ status }: { status: ReviewStatus }) {
  if (status === "approved") {
    return (
      <div className="mt-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm">
        <p className="font-semibold text-emerald-700 dark:text-emerald-400">
          All checks passed.
        </p>
        <p className="mt-1 text-[var(--muted-foreground)]">
          Your submission is in the review queue and will be published shortly.
        </p>
      </div>
    );
  }
  if (status === "needs_review") {
    return (
      <div className="mt-6 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
        <p className="font-semibold text-amber-700 dark:text-amber-400">
          Manual review needed.
        </p>
        <p className="mt-1 text-[var(--muted-foreground)]">
          Your repo passed the strict checks but raised warnings. A maintainer
          will review it manually.
        </p>
      </div>
    );
  }
  if (status === "rejected") {
    return (
      <div className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm">
        <p className="font-semibold text-red-700 dark:text-red-400">
          Listing rejected.
        </p>
        <p className="mt-1 text-[var(--muted-foreground)]">
          Address the issues below and re-submit. We don&apos;t store rejected
          submissions long-term.
        </p>
      </div>
    );
  }
  return null;
}

function CheckIcon({ result }: { result: CheckResult }) {
  if (result === "pass")
    return <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />;
  if (result === "fail")
    return <X className="mt-0.5 size-4 shrink-0 text-red-600" />;
  if (result === "warn")
    return <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />;
  return (
    <Loader2 className="mt-0.5 size-4 shrink-0 animate-spin text-[var(--muted-foreground)]" />
  );
}

function Notes({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: "warn" | "danger";
}) {
  const cls =
    tone === "danger"
      ? "border-red-500/30 bg-red-500/5"
      : "border-amber-500/30 bg-amber-500/5";
  return (
    <div className={`mt-4 rounded-lg border p-4 text-sm ${cls}`}>
      <p className="mb-2 font-semibold">{title}</p>
      <ul className="list-disc space-y-1 pl-5 text-[var(--muted-foreground)]">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
