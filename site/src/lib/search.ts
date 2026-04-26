import { App, AppCategory, ServerType } from "./types";

export type SearchOptions = {
  q?: string;
  category?: AppCategory;
  serverType?: ServerType;
  sort?: "recent" | "stars";
};

export function searchApps(apps: App[], opts: SearchOptions = {}): App[] {
  const q = (opts.q ?? "").trim().toLowerCase();
  const sort = opts.sort ?? "recent";

  const filtered = apps.filter((a) => {
    if (opts.category && a.category !== opts.category) return false;
    if (opts.serverType && a.serverType !== opts.serverType) return false;
    if (q) {
      const haystack =
        `${a.name} ${a.tagline} ${a.description} ${a.tools.map((t) => t.name).join(" ")}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  return filtered.sort((a, b) =>
    sort === "stars"
      ? b.stars - a.stars
      : Date.parse(b.approvedAt) - Date.parse(a.approvedAt),
  );
}
