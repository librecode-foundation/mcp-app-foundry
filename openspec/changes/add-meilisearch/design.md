# Design: Meilisearch integration

## Decisions

### Decision: Two implementations behind one interface
`SearchEngine.indexApp / removeApp / searchApps / getStats`. Pick by
env (`SEARCH_PROVIDER=meilisearch|memory`).

**Why:** Lets us run dev/CI/test on the in-memory engine without a
container, and gives us a no-incident fallback in production if
Meilisearch goes down.

### Decision: Synchronous indexing on approval, no separate worker
`approveSubmission` awaits `searchEngine.indexApp(app)` after
`saveApp`.

**Why:** v1 traffic is single-admin. A queue + worker is over-
engineering until indexing actually becomes a hot path.

### Decision: No bg cron sync
We don't periodically reconcile the index against the JSON registry.
We instead re-index from scratch on app boot.

**Why:** The dataset is small enough to bulk-index in seconds.
Reconciliation logic is bug-prone; throwing away and rebuilding is
simpler.

## File changes

- `site/src/lib/search/interface.ts` (new)
- `site/src/lib/search/meilisearch.ts` (new)
- `site/src/lib/search/memory.ts` (new — extracted from `apps/page.tsx`)
- `site/src/app/apps/page.tsx` — call `searchEngine.searchApps`
- `site/src/app/admin/actions.ts` — index on approve
- `site/instrumentation.ts` (new) — bulk re-index on startup
