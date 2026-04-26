import Link from "next/link";
import { Search } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { AppCard } from "@/components/app/AppCard";
import { Badge } from "@/components/ui/Badge";
import { listApps } from "@/lib/storage";
import { searchApps } from "@/lib/search";
import { siteConfig } from "@/lib/site-config";
import { App, AppCategory, ServerType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Apps",
  description:
    "Browse the directory of Model Context Protocol apps — servers, clients, and tools.",
};

type SearchParams = {
  q?: string;
  cat?: string;
  type?: string;
  sort?: string;
};

export default async function AppsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().toLowerCase();
  const category = AppCategory.safeParse(params.cat).success
    ? (params.cat as AppCategory)
    : undefined;
  const serverType = ServerType.safeParse(params.type).success
    ? (params.type as ServerType)
    : undefined;
  const sort = params.sort === "stars" ? "stars" : "recent";

  const all = await listApps();
  const filtered = searchApps(all, { q: query, category, serverType, sort });

  return (
    <Container className="py-12">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          MCP app directory
        </h1>
        <p className="max-w-2xl text-[var(--muted-foreground)]">
          {all.length} apps across {siteConfig.categories.length} categories.
          Search, filter, and find the right MCP app for your stack.
        </p>
      </header>

      <SearchBar defaults={params} />

      <div className="mt-8 grid gap-8 lg:grid-cols-[200px_1fr]">
        <Filters
          activeCategory={category}
          activeType={serverType}
          activeSort={sort}
          query={query}
          counts={countByCategory(all)}
        />

        <section>
          <div className="mb-4 flex items-center justify-between text-sm text-[var(--muted-foreground)]">
            <span>
              {filtered.length} {filtered.length === 1 ? "app" : "apps"}
              {query ? ` matching "${query}"` : ""}
            </span>
          </div>
          {filtered.length === 0 ? (
            <EmptyState query={query} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map((app) => (
                <AppCard key={app.slug} app={app} />
              ))}
            </div>
          )}
        </section>
      </div>
    </Container>
  );
}

function countByCategory(apps: App[]) {
  const counts: Record<string, number> = {};
  for (const a of apps) counts[a.category] = (counts[a.category] ?? 0) + 1;
  return counts;
}

function SearchBar({ defaults }: { defaults: SearchParams }) {
  return (
    <form action="/apps" method="get" className="mt-6 flex gap-2">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
        <input
          type="search"
          name="q"
          defaultValue={defaults.q ?? ""}
          placeholder="Search apps, tools, or descriptions"
          className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--card)] pl-9 pr-3 text-sm placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />
      </div>
      {defaults.cat && <input type="hidden" name="cat" value={defaults.cat} />}
      {defaults.type && <input type="hidden" name="type" value={defaults.type} />}
      {defaults.sort && <input type="hidden" name="sort" value={defaults.sort} />}
      <button
        type="submit"
        className="h-10 rounded-md bg-[var(--primary)] px-4 text-sm font-medium text-[var(--primary-foreground)] hover:opacity-90"
      >
        Search
      </button>
    </form>
  );
}

function Filters({
  activeCategory,
  activeType,
  activeSort,
  query,
  counts,
}: {
  activeCategory?: AppCategory;
  activeType?: ServerType;
  activeSort: string;
  query: string;
  counts: Record<string, number>;
}) {
  const buildHref = (overrides: Partial<SearchParams>) => {
    const merged: SearchParams = {
      cat: activeCategory,
      type: activeType,
      sort: activeSort === "recent" ? undefined : activeSort,
      ...overrides,
    };
    const queryObj: Record<string, string> = {};
    if (query) queryObj.q = query;
    if (merged.cat) queryObj.cat = merged.cat;
    if (merged.type) queryObj.type = merged.type;
    if (merged.sort) queryObj.sort = merged.sort;
    return { pathname: "/apps" as const, query: queryObj };
  };

  return (
    <aside className="space-y-6 text-sm">
      <FilterGroup label="Category">
        <FilterLink href={buildHref({ cat: undefined })} active={!activeCategory}>
          All
        </FilterLink>
        {siteConfig.categories.map((c) => (
          <FilterLink
            key={c.id}
            href={buildHref({ cat: c.id as AppCategory })}
            active={activeCategory === c.id}
          >
            <span>{c.label}</span>
            <span className="text-xs text-[var(--muted-foreground)]">
              {counts[c.id] ?? 0}
            </span>
          </FilterLink>
        ))}
      </FilterGroup>

      <FilterGroup label="Type">
        {(["server", "client", "full-stack"] as const).map((t) => (
          <FilterLink
            key={t}
            href={buildHref({ type: activeType === t ? undefined : t })}
            active={activeType === t}
          >
            <span className="capitalize">{t}</span>
          </FilterLink>
        ))}
      </FilterGroup>

      <FilterGroup label="Sort">
        <FilterLink
          href={buildHref({ sort: undefined })}
          active={activeSort === "recent"}
        >
          Recently added
        </FilterLink>
        <FilterLink
          href={buildHref({ sort: "stars" })}
          active={activeSort === "stars"}
        >
          Most stars
        </FilterLink>
      </FilterGroup>
    </aside>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
        {label}
      </p>
      <ul className="flex flex-col gap-0.5">{children}</ul>
    </div>
  );
}

function FilterLink({
  href,
  active,
  children,
}: {
  href: { pathname: "/apps"; query: Record<string, string> };
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className={cn(
          "flex items-center justify-between rounded-md px-2 py-1.5 transition-colors",
          active
            ? "bg-[var(--primary)]/10 font-medium text-[var(--primary)]"
            : "hover:bg-[var(--accent)]",
        )}
      >
        {children}
      </Link>
    </li>
  );
}

function EmptyState({ query }: { query: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-[var(--border)] py-16 text-center">
      <Badge variant="outline">No matches</Badge>
      <h3 className="font-semibold">
        {query ? `No apps match "${query}"` : "No apps in this view"}
      </h3>
      <p className="max-w-sm text-sm text-[var(--muted-foreground)]">
        Try a broader search, or{" "}
        <Link href="/submit" className="text-[var(--primary)] underline">
          submit the app
        </Link>{" "}
        you were looking for.
      </p>
    </div>
  );
}
