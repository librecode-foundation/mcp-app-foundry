# Design: Bootstrap directory

## Technical approach

Next.js 16 App Router with TypeScript. All listing/filtering logic
runs server-side; the client gets static HTML plus Tailwind for layout.
The registry is a JSON file in the repo, loaded via a thin storage
abstraction (`lib/storage.ts`) so we can swap the backing store later
without touching pages.

## Architecture decisions

### Decision: JSON registry instead of a database (for v1)
Registry is `site/src/data/apps.json`.

**Why:** The dataset starts at 0. Going through a database in v1 is
infrastructure for infrastructure's sake. JSON is diffable in PRs (each
approval becomes a commit), free to host, and trivial to migrate later.

**Trade-offs:** No concurrent writes (fine — only the admin writes, one
at a time). No fan-out to many readers (fine — the page reads the file
on each request, file is small, OS page cache makes it free). Will not
scale past O(10k) entries.

### Decision: In-memory search instead of Meilisearch
The `/apps` page filters the loaded array.

**Why:** The full registry fits in memory and substring matching across
~6 entries is microseconds. Meilisearch adds a service to operate; not
worth it until we have thousands of apps.

**Trade-offs:** No relevance ranking, no typo tolerance, no facet
counts. All deferred to `add-meilisearch`.

### Decision: Server components for filtering, no client state
The filter UI is a `<form action="/apps" method="get">` that submits to
the same URL with query strings. No JS required to filter.

**Why:** Cheaper, more accessible, fully indexable by crawlers (each
filter combination is a real URL). Avoids hydration churn on the most
heavily-trafficked page.

**Trade-offs:** Brief reload on every filter change. Acceptable for
this scale.

### Decision: typedRoutes on
We turn on Next 16's experimental `typedRoutes` so dead `<Link>`
references break the build.

**Why:** A directory site lives or dies by working links. Catching
these at compile time is far cheaper than catching them in production.

**Trade-offs:** Requires `Route` casts for runtime-built URLs (e.g.
filter href builders pass `{ pathname, query }` UrlObjects).

## Data flow

```
Visitor → /apps?q=foo&cat=data
  → page.tsx server component
    → listApps()  # reads src/data/apps.json
    → filter in-memory by q, cat, type
    → render <AppCard>[]
  → HTML response (also indexed, also cached at the CDN)
```

## File changes (all new)

- `site/src/app/layout.tsx`, `site/src/app/page.tsx` (landing)
- `site/src/app/apps/page.tsx` (index)
- `site/src/app/apps/[slug]/page.tsx` (detail)
- `site/src/app/sitemap.ts`, `site/src/app/robots.ts`,
  `site/src/app/opengraph-image.tsx`
- `site/src/components/{layout,app,ui}/*`
- `site/src/lib/{storage,site-config,types,utils}.ts`
- `site/src/data/apps.json`
- `site/next.config.ts`, `site/src/app/globals.css`
