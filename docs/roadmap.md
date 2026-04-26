# Roadmap

What's shipped, what's on deck, what's "someday." Each entry references
the OpenSpec change folder where the spec, design, and tasks live.

## Status legend

| | Meaning |
| --- | --- |
| ✅ | Shipped (archived in `openspec/changes/archive/`) |
| 🟡 | Proposed (in `openspec/changes/`) — has a spec, not yet built |
| 💭 | Concept — not yet a proposal |

## v1 (shipped — 2026-04-26)

| | Change | Summary |
| - | ------ | ------- |
| ✅ | [bootstrap-directory](../openspec/changes/archive/2026-04-26-bootstrap-directory/proposal.md) | Landing, `/apps`, `/apps/[slug]`, sitemap, robots, OG image |
| ✅ | [bootstrap-submission](../openspec/changes/archive/2026-04-26-bootstrap-submission/proposal.md) | `/submit` form + Server Action + status page |
| ✅ | [bootstrap-review](../openspec/changes/archive/2026-04-26-bootstrap-review/proposal.md) | Synchronous repo analysis with strict rubric |
| ✅ | [bootstrap-admin](../openspec/changes/archive/2026-04-26-bootstrap-admin/proposal.md) | GitHub OAuth + allowlist, queue, approve/reject |
| ✅ | [bootstrap-cli](../openspec/changes/archive/2026-04-26-bootstrap-cli/proposal.md) | `mcpappfoundry new` with TypeScript template |

## v1.1 — Trust and reach (next 30 days)

The smallest set of additions that move the site from "demo" to
"directory people actually rely on."

| | Change | Why now |
| - | ------ | ------- |
| 🟡 | [add-anti-spam](../openspec/changes/add-anti-spam/proposal.md) | Honeypot won't survive the first wave of real traffic |
| 🟡 | [add-email-notifications](../openspec/changes/add-email-notifications/proposal.md) | Closes the loop for submitters who don't bookmark the status page |
| 🟡 | [add-rss-feed](../openspec/changes/add-rss-feed/proposal.md) | Free distribution; the lowest-effort/highest-value reach win |

## v1.2 — Programmable directory (months 2–3)

When alternative front-ends and tooling want to consume us, this is
the layer they need.

| | Change | Why |
| - | ------ | --- |
| 🟡 | [add-public-api](../openspec/changes/add-public-api/proposal.md) | Stop forcing scrapers to read HTML |
| 🟡 | [add-app-revalidation](../openspec/changes/add-app-revalidation/proposal.md) | Listings rot. Catch it before users do |

## v1.3 — Author tooling (months 3–4)

Move from "we list your work" to "you can edit your listing."

| | Change | Why |
| - | ------ | --- |
| 🟡 | [add-author-claim](../openspec/changes/add-author-claim/proposal.md) | Authors can update tagline, category, etc. without admin involvement |

## v2 — Curation and scale (months 4–6)

Curation features that make the directory more useful than alphabetical
lists. Storage migration when registry size starts to hurt.

| | Change | Why |
| - | ------ | --- |
| 🟡 | [add-app-collections](../openspec/changes/add-app-collections/proposal.md) | Hand-curated lists are the highest-signal way to discover good apps |
| 🟡 | [add-meilisearch](../openspec/changes/add-meilisearch/proposal.md) | When in-memory search starts to slow page loads or miss typos |
| 🟡 | [add-cosmosdb-storage](../openspec/changes/add-cosmosdb-storage/proposal.md) | When JSON-in-repo starts merge-conflicting on busy days |

## v2.5 — Reach beyond English (months 6–9)

| | Change | Why |
| - | ------ | --- |
| 🟡 | [add-i18n](../openspec/changes/add-i18n/proposal.md) | The MCP audience is global; the chrome should be too |

## Concepts (not yet proposals)

Ideas worth tracking but not yet committed enough to write specs for.
Each one becomes a proposal when the answer to "should we" stops being
"maybe."

| | Concept | Sketch |
| - | ------- | ------ |
| 💭 | App ratings | Star + review per signed-in user. High abuse risk; needs moderation |
| 💭 | Per-app changelogs | Pull from GitHub releases / commits, render on detail page |
| 💭 | Install verification | Run `npx <package>` against the install command in a sandbox; fail review if it doesn't start |
| 💭 | Webhooks | POST on app approval / unlist — for downstream integrations |
| 💭 | Author profile pages | `/u/<login>` (initially just a list of their listings) |
| 💭 | Dependency graph | Show which apps depend on which others |
| 💭 | Tool playground | Run a tool from the listing in a sandboxed runner |
| 💭 | CLI: more templates | Python MCP server, Rust MCP server, full-stack starters |
| 💭 | Mobile / PWA | Offline-friendly directory app |
| 💭 | Multi-tenancy | Private registries for organizations |

## Capacity discipline

Not everything in this roadmap will ship. Each promotion from 💭 to 🟡
to ✅ requires deciding what *not* to do. The cost of an unshipped
proposal is small (a few markdown files); the cost of a shipped feature
is forever (it has to be maintained, tested, and migrated). Better to
have ten written proposals than one prematurely-built feature we
regret.
