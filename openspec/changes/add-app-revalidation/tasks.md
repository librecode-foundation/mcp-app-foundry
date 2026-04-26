# Tasks

## 1. Schema
- [ ] 1.1 Add `staleSince` and `staleConsecutiveFailures` to `App`

## 2. Orchestrator
- [ ] 2.1 `lib/revalidation.ts::revalidateAll()` — concurrent map with `p-limit(5)`
- [ ] 2.2 `lib/revalidation.ts::revalidateOne(slug)` — single-app retry path

## 3. Script + scheduling
- [ ] 3.1 `scripts/revalidate.mjs` invoked by Azure Timer trigger weekly
- [ ] 3.2 Pretty progress + final summary written to stdout for the job log

## 4. UI
- [ ] 4.1 `revalidateApp` server action (manual re-check) in `/admin/apps`
- [ ] 4.2 Stale banner on `/apps/[slug]`
- [ ] 4.3 Auto-unlist UI in `/admin/apps` (separate "Unlisted" tab)

## 5. Tests
- [ ] 5.1 BDD: failed re-check flips `staleSince`
- [ ] 5.2 BDD: 3rd consecutive failure unlists
