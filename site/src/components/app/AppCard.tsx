import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { App } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { siteConfig } from "@/lib/site-config";

const categoryLabel = (id: string) =>
  siteConfig.categories.find((c) => c.id === id)?.label ?? id;

export function AppCard({ app }: { app: App }) {
  return (
    <Link
      href={`/apps/${app.slug}`}
      className="group flex flex-col gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-5 transition-colors hover:border-[var(--primary)]/40 hover:bg-[var(--accent)]/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {app.author.avatarUrl ? (
            <Image
              src={app.author.avatarUrl}
              alt={app.author.name}
              width={32}
              height={32}
              className="size-8 rounded-full bg-[var(--muted)]"
            />
          ) : (
            <span className="size-8 rounded-full bg-[var(--muted)]" />
          )}
          <div>
            <h3 className="font-semibold leading-tight transition-colors group-hover:text-[var(--primary)]">
              {app.name}
            </h3>
            <p className="text-xs text-[var(--muted-foreground)]">
              {app.author.name}
            </p>
          </div>
        </div>
        {app.stars > 0 && (
          <span className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
            <Star className="size-3" />
            {formatCount(app.stars)}
          </span>
        )}
      </div>
      <p className="line-clamp-2 text-sm text-[var(--muted-foreground)]">
        {app.tagline}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-1.5">
        <Badge variant="primary">{categoryLabel(app.category)}</Badge>
        <Badge variant="outline">{app.serverType}</Badge>
        {app.license && <Badge variant="outline">{app.license}</Badge>}
      </div>
    </Link>
  );
}

function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return n.toString();
}
