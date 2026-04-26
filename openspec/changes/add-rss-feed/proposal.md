# Proposal: RSS / Atom feed of new apps

## Intent

Distribution. People still consume feeds. A directory is the kind of
thing where readers want to be notified about *new* listings without
checking the homepage. Free, low-effort, big upside.

## Scope

**In scope**
- `/feed.xml` (Atom 1.0) covering the most recent 50 approved apps
- Per-entry: title, summary (tagline), link, published, updated,
  author
- `/feed.json` (JSON Feed 1.1) — same content, modern reader friendly
- Auto-discovery `<link rel="alternate" type="application/atom+xml">`
  in the site head
- Cache headers: `s-maxage=3600, stale-while-revalidate=86400`

**Out of scope**
- Per-category feeds (later, if there's demand)
- Email digest (couples to add-email-notifications)

## Approach

Two route handlers (`app/feed.xml/route.ts`, `app/feed.json/route.ts`)
that read `listApps()`, sort by `approvedAt`, take 50, render the
respective format. Add the `<link>` to root layout.

## Tasks

- [ ] 1. `app/feed.xml/route.ts` Atom output
- [ ] 2. `app/feed.json/route.ts` JSON Feed output
- [ ] 3. Auto-discovery `<link>` in `app/layout.tsx`
- [ ] 4. Validate Atom against `feedvalidator.org`
- [ ] 5. BDD: feeds are valid + include all expected fields

## Status

proposed
