# Proposal: Bootstrap directory and listing pages

## Intent

The product has no value without a directory the public can browse. The
first feature shipped is the read-only side of the site: a landing page
that frames what MCPAppsFoundry is, an `/apps` index that lists every
listed app, and a per-app detail page deep enough to install from.

Until this exists, no other domain (submission, review, admin) has a
visible payoff.

## Scope

**In scope**
- Landing page with hero, featured apps, "how it works", CTA
- `/apps` index with search, category filter, type filter, sort
- `/apps/[slug]` detail page with description, tools, install command,
  JSON-LD structured data
- `sitemap.xml`, `robots.txt`, dynamic Open Graph image
- Seed registry with ~6 example apps
- Header, footer, dark-mode-by-default theme

**Out of scope**
- Submission flow (separate change: bootstrap-submission)
- Search beyond in-memory substring filtering (future:
  add-meilisearch)
- Per-app OG images (future)
- App collections / favorites / user profiles

## Approach

Ship a Next.js 16 App Router app under `site/` that reads from a JSON
registry at `src/data/apps.json`. Server components render every page;
no client-side state needed for filtering — the form posts to the same
URL with query strings and the server filters the registry.

## Status

archived (shipped 2026-04-26)
