# OpenSpec — mcpappsfoundry

Specs for what the system does today, change proposals for what it should
do next, and archived history of what shipped.

- 👤 **Authoring guide**: [`AGENTS.md`](./AGENTS.md)
- 🧭 **Domain model & ubiquitous language**: [`../docs/domain.md`](../docs/domain.md)
- 🗺️ **Roadmap**: [`../docs/roadmap.md`](../docs/roadmap.md)
- 🔗 **Traceability matrix**: [`../docs/traceability.md`](../docs/traceability.md)

## Domains

| Domain | Spec | Summary |
| ------ | ---- | ------- |
| Directory | [specs/directory/spec.md](specs/directory/spec.md) | Browsing, searching, and viewing apps |
| Submission | [specs/submission/spec.md](specs/submission/spec.md) | Public form and intake of new apps |
| Review | [specs/review/spec.md](specs/review/spec.md) | Automated repo analysis + checks |
| Admin | [specs/admin/spec.md](specs/admin/spec.md) | Approval queue, publishing, allowlist |
| CLI | [specs/cli/spec.md](specs/cli/spec.md) | `mcpappfoundry new` scaffolding |

## Open changes

| Change | Status | Summary |
| ------ | ------ | ------- |
| [add-meilisearch](changes/add-meilisearch/proposal.md) | proposed | Replace in-memory search with Meilisearch behind the existing query API |
| [add-app-revalidation](changes/add-app-revalidation/proposal.md) | proposed | Weekly cron re-fetches each listed app's repo to catch deletes/archives |
| [add-email-notifications](changes/add-email-notifications/proposal.md) | proposed | Email submitter on approve/reject |
| [add-public-api](changes/add-public-api/proposal.md) | proposed | Public REST API (`GET /api/v1/apps`) + per-app pages |
| [add-author-claim](changes/add-author-claim/proposal.md) | proposed | GitHub-verified ownership of listings |
| [add-rss-feed](changes/add-rss-feed/proposal.md) | proposed | `/feed.xml` of newly published apps |
| [add-cosmosdb-storage](changes/add-cosmosdb-storage/proposal.md) | proposed | Move JSON registry to CosmosDB once we exceed ~5k apps |
| [add-anti-spam](changes/add-anti-spam/proposal.md) | proposed | Cloudflare Turnstile on the submission form |
| [add-app-collections](changes/add-app-collections/proposal.md) | proposed | User-curated lists of apps |
| [add-i18n](changes/add-i18n/proposal.md) | proposed | English/Japanese/Spanish translations |

## Archived (shipped)

| Date | Change | Summary |
| ---- | ------ | ------- |
| 2026-04-26 | [bootstrap-directory](changes/archive/2026-04-26-bootstrap-directory/proposal.md) | Initial directory + listing pages |
| 2026-04-26 | [bootstrap-submission](changes/archive/2026-04-26-bootstrap-submission/proposal.md) | Submission form + auto-analysis |
| 2026-04-26 | [bootstrap-review](changes/archive/2026-04-26-bootstrap-review/proposal.md) | Review engine + check rubric |
| 2026-04-26 | [bootstrap-admin](changes/archive/2026-04-26-bootstrap-admin/proposal.md) | Admin queue + GitHub OAuth + allowlist |
| 2026-04-26 | [bootstrap-cli](changes/archive/2026-04-26-bootstrap-cli/proposal.md) | `mcpappfoundry new` CLI |
