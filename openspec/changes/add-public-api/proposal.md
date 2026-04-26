# Proposal: Public read-only REST API

## Intent

Other tools want to consume our directory: AI clients listing
available servers, security scanners enumerating MCP code, dashboard
widgets, alternative front-ends. Today they'd have to scrape HTML.

Expose a stable, documented JSON API so the directory becomes a
machine-readable resource.

## Scope

**In scope**
- `GET /api/v1/apps` (paginated, filterable, returns `App[]`)
- `GET /api/v1/apps/<slug>` (single app)
- `GET /api/v1/categories` (list)
- `GET /api/v1/health`
- OpenAPI 3.1 schema served at `/api/v1/openapi.json`
- Documentation page in `/docs/api`
- CORS allowing all origins for GET routes
- Per-IP rate limiting

**Out of scope**
- Mutations (POST/PATCH/DELETE) — admin-only domain
- Auth (read-only public)
- GraphQL (REST is enough for now)
- API keys / quotas (later)

## Approach

Add Next.js Route Handlers under `app/api/v1/`. Reuse the existing
`listApps` / `getApp`. Generate the OpenAPI document from zod schemas
via `zod-to-openapi`.

## Design notes

- **Versioning**: `/api/v1` URL prefix. `v2` will live next to it; we
  never break v1.
- **Pagination**: cursor-based (opaque cursor) instead of offset.
  Smaller surface for misuse and consistent across providers.
- **Rate limiting**: in-memory token bucket per IP for v1 (good
  enough); migrate to a shared store when we have one.

## Tasks

- [ ] 1. Define API zod schemas (in addition to existing types)
- [ ] 2. Route handlers under `app/api/v1/`
- [ ] 3. OpenAPI generation
- [ ] 4. `/docs/api` page (with code samples in curl, JS, Python)
- [ ] 5. Rate limiter middleware
- [ ] 6. Contract tests (BDD, hitting real routes)

## Status

proposed
