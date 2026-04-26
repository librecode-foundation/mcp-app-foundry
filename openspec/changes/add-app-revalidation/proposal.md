# Proposal: Weekly re-validation of listed apps

## Intent

Listings rot. Repos get archived, deleted, transferred to new owners,
have their licenses changed. The directory promises that what's
listed is real and accessible — and right now we only check that at
submission time.

A weekly cron re-runs the review checks on every listed app. Apps
that fail get a `stale` flag in the registry; their detail pages
display a warning, and the index page de-emphasizes them. Three
consecutive failures unlist the app entirely.

## Scope

**In scope**
- Cron runner (separate process, executed by App Service's WebJobs or
  Azure Functions Timer trigger)
- `revalidate-apps` script that walks the registry and re-runs review
- `App.staleSince` and `App.staleConsecutiveFailures` fields
- Detail page banner: "This listing failed re-validation"
- Auto-unlist after N consecutive failures (default 3)
- Manual "re-check now" button in `/admin/apps`

**Out of scope**
- Per-app SLA targets
- Webhooks from GitHub for instant invalidation (later, since GitHub
  webhooks require us to verify HMAC and store endpoints)
- Notify the original submitter of staleness (couples to
  add-email-notifications)

## Approach

A standalone `cli/scripts/revalidate.mjs` script, runnable via
`bun run revalidate` or as a scheduled task. Reads the registry,
re-runs `reviewRepo` against each, updates the `App` record, and
writes back to the registry. Idempotent.

## Status

proposed
