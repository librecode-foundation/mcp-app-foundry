import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { listApps } from "@/lib/storage";
import { formatDate } from "@/lib/utils";
import { siteConfig } from "@/lib/site-config";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Apps",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminAppsPage() {
  const apps = (await listApps()).sort(
    (a, b) => Date.parse(b.approvedAt) - Date.parse(a.approvedAt),
  );

  const categoryLabel = (id: string) =>
    siteConfig.categories.find((c) => c.id === id)?.label ?? id;

  return (
    <Container size="wide" className="py-10">
      <h1 className="text-3xl font-bold tracking-tight">Apps</h1>
      <p className="mt-2 text-[var(--muted-foreground)]">
        {apps.length} listed
      </p>

      <div className="mt-6 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--card)]">
        <table className="w-full text-sm">
          <thead className="bg-[var(--muted)]/40 text-left text-xs uppercase tracking-wider text-[var(--muted-foreground)]">
            <tr>
              <th className="px-4 py-2">App</th>
              <th className="px-4 py-2">Category</th>
              <th className="px-4 py-2">Type</th>
              <th className="px-4 py-2">Stars</th>
              <th className="px-4 py-2">Listed</th>
              <th className="px-4 py-2">Featured</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {apps.map((a) => (
              <tr key={a.slug}>
                <td className="px-4 py-3">
                  <p className="font-medium">{a.name}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {a.author.name}
                  </p>
                </td>
                <td className="px-4 py-3 text-[var(--muted-foreground)]">
                  {categoryLabel(a.category)}
                </td>
                <td className="px-4 py-3 text-[var(--muted-foreground)]">
                  {a.serverType}
                </td>
                <td className="px-4 py-3 text-[var(--muted-foreground)]">
                  {a.stars.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-[var(--muted-foreground)]">
                  {formatDate(a.approvedAt)}
                </td>
                <td className="px-4 py-3">
                  {a.featured ? <Badge variant="primary">★</Badge> : null}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/apps/${a.slug}`}
                    className="text-[var(--primary)] hover:underline"
                  >
                    View →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Container>
  );
}
