# Design: App re-validation

## Decisions

### Decision: Re-use the existing review engine
The cron calls the same `reviewRepo` used at submission. No second
rubric.

**Why:** One codepath, one set of tests, single source of truth for
"what makes a valid listing."

### Decision: Two-layer staleness
- `staleSince`: ISO timestamp of first failed re-check
- `staleConsecutiveFailures`: count, reset on any successful re-check

Apps unlist after `staleConsecutiveFailures >= 3`.

**Why:** Single failures may be transient (GitHub blip). Three weeks
of failures is durable signal that the repo is gone or the rubric no
longer fits.

### Decision: Re-validation runs concurrently with bounded parallelism
Use `p-limit(5)` to avoid stampeding GitHub.

## File changes

- `site/src/lib/types.ts` — add `staleSince`, `staleConsecutiveFailures`
- `site/src/lib/revalidation.ts` — orchestrator
- `site/scripts/revalidate.mjs` — cron entrypoint
- `site/src/app/admin/actions.ts` — `revalidateApp(slug)` action
- `site/src/app/apps/[slug]/page.tsx` — render warning banner if stale
