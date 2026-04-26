import Link from "next/link";
import type { Route } from "next";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { listApps, listSubmissions } from "@/lib/storage";
import { formatDate } from "@/lib/utils";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [apps, submissions] = await Promise.all([
    listApps(),
    listSubmissions(),
  ]);

  const pending = submissions.filter(
    (s) => s.status === "approved" || s.status === "needs_review",
  );
  const rejected = submissions.filter((s) => s.status === "rejected");

  return (
    <Container size="wide" className="py-10">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Listed apps" value={apps.length} href="/admin/apps" />
        <Stat
          label="Pending review"
          value={pending.length}
          href="/admin/submissions"
        />
        <Stat label="Rejected" value={rejected.length} />
      </div>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold">Recent submissions</h2>
        {submissions.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[var(--border)] p-6 text-sm text-[var(--muted-foreground)]">
            No submissions yet.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)] bg-[var(--card)]">
            {submissions
              .slice()
              .sort(
                (a, b) =>
                  Date.parse(b.submittedAt) - Date.parse(a.submittedAt),
              )
              .slice(0, 8)
              .map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/submissions/${s.id}`}
                      className="truncate font-medium hover:text-[var(--primary)]"
                    >
                      {s.repoUrl.replace("https://github.com/", "")}
                    </Link>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Submitted {formatDate(s.submittedAt)} by{" "}
                      {s.submittedBy.githubLogin}
                    </p>
                  </div>
                  <StatusBadge status={s.status} />
                </li>
              ))}
          </ul>
        )}
      </section>
    </Container>
  );
}

function Stat({
  label,
  value,
  href,
}: {
  label: string;
  value: number;
  href?: Route;
}) {
  const Outer = href
    ? ({ children }: { children: React.ReactNode }) => (
        <Link
          href={href}
          className="block rounded-lg border border-[var(--border)] bg-[var(--card)] p-5 transition-colors hover:border-[var(--primary)]/40"
        >
          {children}
        </Link>
      )
    : ({ children }: { children: React.ReactNode }) => (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-5">
          {children}
        </div>
      );
  return (
    <Outer>
      <p className="text-xs uppercase tracking-wider text-[var(--muted-foreground)]">
        {label}
      </p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </Outer>
  );
}

function StatusBadge({ status }: { status: string }) {
  const variant: Record<string, "success" | "warn" | "danger" | "default"> = {
    approved: "success",
    needs_review: "warn",
    rejected: "danger",
    pending: "default",
  };
  return (
    <Badge variant={variant[status] ?? "default"}>
      {status.replace("_", " ")}
    </Badge>
  );
}
