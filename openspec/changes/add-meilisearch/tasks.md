# Tasks

## 1. Interface + memory engine
- [ ] 1.1 `lib/search/interface.ts` SearchEngine type
- [ ] 1.2 `lib/search/memory.ts` extracted from `apps/page.tsx`
- [ ] 1.3 `lib/search/meilisearch.ts` using `meilisearch` npm client
- [ ] 1.4 Engine selector keyed off `SEARCH_PROVIDER` env

## 2. Wire-up
- [ ] 2.1 Replace inline filter in `apps/page.tsx`
- [ ] 2.2 Add `indexApp` call to `approveSubmission`
- [ ] 2.3 Bulk re-index on app boot via `instrumentation.ts`

## 3. Ops
- [ ] 3.1 docker-compose.yml for local Meilisearch
- [ ] 3.2 Health-check endpoint that reports search engine status

## 4. Tests
- [ ] 4.1 Unit tests for both engine implementations against the same contract
- [ ] 4.2 BDD: search facet counts update after approval
