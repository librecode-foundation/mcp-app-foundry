import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { listSubmissions } from "@/lib/storage";
import { formatDate } from "@/lib/utils";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Submissions queue",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const STATUS_VARIANT: Record<
  string,
  "success" | "warn" | "danger" | "default"
> = {
  approved: "success",
  needs_review: "warn",
  rejected: "danger",
  pending: "default",
};

export default async function SubmissionsQueuePage({
  searchParams,
}: {
  searchParams: Promise<{ approved?: string }>;
}) {
  const params = await searchParams;
  const submissions = (await listSubmissions()).sort(
    (a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt),
  );

  const open = submissions.filter((s) => s.status !== "rejected");
  const closed = submissions.filter((s) => s.status === "rejected");

  return (
    <Container size="wide" className="py-10">
      <h1 className="text-3xl font-bold tracking-tight">Submissions</h1>
      <p className="mt-2 text-[var(--muted-foreground)]">
        {open.length} open, {closed.length} closed
      </p>

      {params.approved && (
        <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
          Published <code>/apps/{params.approved}</code>.{" "}
          <Link
            href={`/apps/${params.approved}`}
            className="text-[var(--primary)] underline"
          >
            View listing
          </Link>
        </div>
      )}

      <SubmissionsTable
        title="Open"
        rows={open}
        emptyMessage="No open submissions."
      />
      {closed.length > 0 && (
        <SubmissionsTable title="Rejected" rows={closed} emptyMessage="" />
      )}
    </Container>
  );
}

function SubmissionsTable({
  title,
  rows,
  emptyMessage,
}: {
  title: string;
  rows: Awaited<ReturnType<typeof listSubmissions>>;
  emptyMessage: string;
}) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {rows.length === 0 ? (
        emptyMessage ? (
          <p className="rounded-lg border border-dashed border-[var(--border)] p-6 text-sm text-[var(--muted-foreground)]">
            {emptyMessage}
          </p>
        ) : null
      ) : (
        <div className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--card)]">
          <table className="w-full text-sm">
            <thead className="bg-[var(--muted)]/40 text-left text-xs uppercase tracking-wider text-[var(--muted-foreground)]">
              <tr>
                <th className="px-4 py-2">Repository</th>
                <th className="px-4 py-2">Submitter</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2">Submitted</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {rows.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-medium">
                    {s.repoUrl.replace("https://github.com/", "")}
                  </td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">
                    {s.submittedBy.githubLogin}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_VARIANT[s.status] ?? "default"}>
                      {s.status.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">
                    {formatDate(s.submittedAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/submissions/${s.id}`}
                      className="text-[var(--primary)] hover:underline"
                    >
                      Review →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
