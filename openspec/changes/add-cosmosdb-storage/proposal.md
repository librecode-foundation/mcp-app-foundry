# Proposal: Move registry from JSON to CosmosDB

## Intent

The JSON-in-repo approach is great until it isn't. Two scaling cliffs:

1. **Write contention**: when a CI job approves and the operator is
   making a manual edit, we get a merge conflict on `apps.json`.
2. **Read latency**: the JSON file is loaded on every request. Past a
   few thousand entries, parsing it on cold start gets slow.

This change introduces a CosmosDB-backed `Storage` implementation. The
existing JSON implementation stays as the dev/test default; production
flips an env var.

## Scope

**In scope**
- `lib/storage/cosmosdb.ts` implementing the same `Storage` interface
- Auto-migration script: read JSON, upsert into CosmosDB
- Switch via `STORAGE_PROVIDER=cosmosdb|json`
- Connection pooling + retry logic

**Out of scope**
- Migrate to PostgreSQL or another store — CosmosDB chosen because
  it's already in the Azure infrastructure plan
- Multi-region replication
- Online schema migrations (we'll do downtime ones for v1)

## Approach

Promote `lib/storage.ts` from a flat module to a folder with
`json.ts`, `cosmosdb.ts`, and an `index.ts` selector. Both
implementations satisfy the same `Storage` interface (already in code
implicitly — formalize it). Production uses CosmosDB with the
`mcpapps-{env}` database and `apps` / `submissions` containers.

## Design notes

- **Schema**: containers store the same shape as the JSON (zod-parsed
  on read).
- **Transactions**: CosmosDB SQL API doesn't have multi-doc
  transactions; the existing flow is single-doc-write so we don't lose
  anything.
- **Cost**: CosmosDB pricing scales with RU/s. Provisioned RU/s of 400
  (the floor) covers our expected load.

## Tasks

- [ ] 1. Extract `Storage` interface from current `storage.ts`
- [ ] 2. `lib/storage/json.ts` — current implementation, unchanged
- [ ] 3. `lib/storage/cosmosdb.ts` — using `@azure/cosmos` client
- [ ] 4. `lib/storage/index.ts` — env-keyed selector
- [ ] 5. Migration script `scripts/migrate-to-cosmos.mjs`
- [ ] 6. Update Bicep / IaC to provision the database
- [ ] 7. Update ops docs

## Status

proposed
