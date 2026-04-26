# Domain model — mcpappsfoundry

This is the **domain-driven design** view of the system: the bounded
contexts, the aggregates inside each, the ubiquitous language used to
talk about them, and the invariants that hold across the model.

The OpenSpec **specs** under [`../openspec/specs/`](../openspec/specs/)
describe behavior; this document describes the **shape**.

## Ubiquitous language

Words used in code, specs, UI, and conversation. Use these consistently.

| Term | Definition |
| ---- | ---------- |
| **App** | A published Model Context Protocol (MCP) app — server, client, or full-stack — with a stable slug and a public detail page |
| **Listing** | The public-facing presentation of an App. The App is the entity; the Listing is what visitors see |
| **Submission** | An intent to add an App, before approval. Has its own lifecycle (`pending → approved/rejected`) |
| **Submitter** | The person (anonymous-ish, identified by GitHub login) who created a Submission |
| **Review** | The result of running automated checks against a repository. A value object attached to a Submission |
| **Check** | A single rule applied during Review (`license`, `manifest`, `mcp-sdk`, etc.). Result is `pass | warn | fail | skip` |
| **Admin** | The operator. There is exactly one role, gated by GitHub login allowlist |
| **Slug** | The url-safe identifier of an App, derived from `owner-repo`, used in `/apps/<slug>` |
| **Tool** | A single capability exposed by an MCP App (e.g. `read_file`). An App has many Tools |
| **Transport** | How an MCP server speaks to a client: `stdio | http | sse | websocket` |
| **Server type** | What kind of MCP component this is: `server | client | full-stack` |
| **Category** | A coarse classification (`developer-tools`, `data`, `ai`, ...). Curated. Not free-tag |
| **Featured** | An App admin-flagged for prominent placement on the landing page |
| **Stale** | A listed App whose most-recent re-validation failed (proposed in `add-app-revalidation`) |
| **Claimed** | A listing whose ownership has been verified via GitHub repo permissions (proposed in `add-author-claim`) |
| **Collection** | A user-curated, public list of Apps (proposed in `add-app-collections`) |

When the codebase strays from this language, the doc and the code both
need to come back together.

## Bounded contexts

The system has five bounded contexts, each with its own model and
responsibilities. They communicate through well-defined contracts —
function calls today; over an API or message bus tomorrow.

```
                ┌─────────────────────┐
                │      Directory      │  reads only
                │  (public listings,  │
                │   search, detail,   │
                │   SEO, sitemap)     │
                └──────────▲──────────┘
                           │  reads
       ┌───────────────────┴───────────────────┐
       │                                       │
       │             registry                  │
       │           (apps.json)                 │
       │                                       │
       └───────────────────▲───────────────────┘
                           │  writes (admin only)
                ┌──────────┴──────────┐
                │       Admin         │
                │ (queue, approve,    │
                │  reject, edit)      │
                └──────────▲──────────┘
                           │  reads
                ┌──────────┴──────────┐
                │     Submission      │  reads + writes its own
                │  (form, intake,     │  records (submissions.json)
                │   status pages)     │
                └──────────▲──────────┘
                           │  calls
                ┌──────────┴──────────┐
                │       Review        │  pure (no persistent state)
                │ (rubric of checks   │
                │  against a repo)    │
                └─────────────────────┘

                ┌─────────────────────┐
                │         CLI         │  separate process,
                │ (mcpappfoundry new) │  no in-process coupling
                └─────────────────────┘
```

### 1. Directory (read model)

Public, read-only. Owns presentation and SEO.

- **Aggregates**: none of its own — it reads `App` records from the
  shared registry.
- **Responsibilities**: render `/`, `/apps`, `/apps/<slug>`, `/docs`,
  `sitemap.xml`, `robots.txt`, OG images.
- **Invariants** (read-side):
  - The set of slugs reachable via `/apps/<slug>` is exactly the set
    of slugs in `apps.json` whose `App.staleConsecutiveFailures < 3`
    (today: just the set of slugs, since revalidation isn't shipped).
  - Sitemap entries match listed slugs 1:1.

### 2. Submission

Public, write-only (write to itself only). Owns intake.

- **Aggregate root**: `Submission`. Owns its own `Review` value
  object.
- **Identifier**: random UUID generated at creation time.
- **Responsibilities**: validate input, run synchronous review, persist
  submission with status, render the status page.
- **Invariants**:
  - A Submission's `repoUrl` MUST parse to a valid `(owner, repo)`.
  - A Submission MUST NOT be created if its derived slug already
    exists in the registry as an `App`.
  - A Submission MUST carry exactly one `Review` after creation
    succeeds.
  - The `status` field on a Submission is derived from the Review's
    status; admin actions can transition it later.
- **Lifecycle**:

  ```
              ┌──────────┐
              │   draft  │   (transient — form not yet submitted)
              └────┬─────┘
                   │ submit
                   ▼
              ┌──────────┐  reviewRepo()
              │  pending │ ────────────────┐
              └────┬─────┘                 │
                   │ analyzed              │
                   ▼                       ▼
        ┌──────────────────┐       ┌─────────────┐
        │   needs_review   │       │  rejected   │
        └────┬─────────────┘       └─────────────┘
             │ admin: approve              ▲
             │                             │ admin: reject
             ▼                             │
        ┌──────────────────┐               │
        │    approved      │ ──────────────┘
        └──────────────────┘
        (App also created
        in registry)
  ```

### 3. Review

Internal, stateless, pure. Owns the rubric.

- **Aggregate root**: none. Returns a `Review` value object.
- **Inputs**: `(owner, repo)` GitHub coordinates.
- **Output**: `Review { status, checks, errors, warnings, analyzedAt }`
  + an `AnalysisSnapshot` of repo metadata.
- **Invariants**:
  - The set of check ids is fixed and stable (`repo-public`,
    `repo-active`, `license`, `manifest`, `mcp-sdk`, `tools`,
    `readme`).
  - `status === "rejected"` iff any check is `fail`.
  - `status === "needs_review"` iff no check is `fail` but at least
    one is `warn`.
  - `status === "approved"` iff every check is `pass`.

### 4. Admin

Operator, write-many. Owns the moderation flow.

- **Aggregates**: `App` (created via approval), `Submission` (mutates
  on approve/reject).
- **Identity**: GitHub OAuth login, gated by `ADMIN_GITHUB_LOGINS`
  env-var allowlist.
- **Responsibilities**: render the queue, render per-submission
  review, approve (creates App + flips submission), reject (flips
  submission), edit App metadata (proposed: claimer can do a subset).
- **Invariants**:
  - Approving a Submission MUST create exactly one App with a unique
    slug.
  - Rejecting a Submission MUST NOT create or modify any App.
  - The submission's `approvedSlug` field, if set, MUST point to an
    existing App.

### 5. CLI

Standalone tool. No coupling to the running service.

- **Aggregates**: none. Stateless.
- **Responsibilities**: scaffold a new MCP app from a bundled
  template into a target directory.
- **Invariants**:
  - MUST NOT make network calls during scaffolding.
  - MUST NOT overwrite an existing target directory.

## Aggregates

Aggregates are clusters of objects treated as a single unit for changes.

### App (Directory + Admin)

The published listing.

```ts
interface App {
  slug: string                    // unique; url-safe; from owner-repo
  name: string
  tagline: string
  description: string
  category: AppCategory
  serverType: 'server' | 'client' | 'full-stack'
  transports: Transport[]
  tools: Tool[]
  repoUrl: string                 // GitHub URL
  homepage?: string
  license: string                 // SPDX
  language?: string
  author: { name, githubLogin?, avatarUrl? }
  stars: number
  installCommand?: string
  packageName?: string
  featured: boolean
  approvedAt: string              // ISO
  updatedAt: string               // ISO

  // Proposed (add-app-revalidation):
  staleSince?: string
  staleConsecutiveFailures?: number

  // Proposed (add-author-claim):
  claimedBy?: { githubLogin, claimedAt }
}
```

**Invariants**:
- `slug` matches `^[a-z0-9][a-z0-9-]*$`.
- `repoUrl` must parse to a valid `(owner, repo)` GitHub URL.
- `license` is in the OSI-approved allowlist.

### Submission (Submission)

The pre-publication record of an intent to list.

```ts
interface Submission {
  id: string                      // UUID
  repoUrl: string
  submittedBy: { githubLogin, name?, email? }
  submittedAt: string             // ISO
  proposedCategory?: AppCategory
  notes?: string
  review?: Review                 // populated synchronously on creation
  status: 'pending' | 'approved' | 'needs_review' | 'rejected'
  approvedSlug?: string           // populated on approval
  rejectionReason?: string        // populated on reject
}
```

**Invariants**:
- `id` is unique.
- `status === 'approved'` ⇒ `approvedSlug` is set AND an `App` with
  that slug exists.
- `status === 'rejected'` ⇒ `approvedSlug` is unset; no `App`
  references this submission.

### Review (Submission's value object)

Not an entity — owned wholly by Submission. Replaced atomically.

```ts
interface Review {
  status: 'pending' | 'approved' | 'needs_review' | 'rejected'
  checks: ReviewCheck[]
  errors: string[]
  warnings: string[]
  analyzedAt: string              // ISO
}

interface ReviewCheck {
  id: string                      // 'repo-public', 'license', etc.
  label: string                   // human-readable
  result: 'pass' | 'warn' | 'fail' | 'skip'
  detail?: string
}
```

## Cross-context invariants

These hold across context boundaries. They're enforced today by the
fact that approve runs in a single Server Action, but they'd need
explicit transactions if storage moves to a multi-doc store.

1. **Approve atomicity**: an `App` is never persisted without the
   matching submission also flipping to `approved`. The current code
   writes both in one Server Action but isn't transactional. With
   CosmosDB (proposed) this becomes a per-document write pair — there
   IS a small window where one write succeeds and the other fails.
   Mitigation: re-run the approve action; both writes are idempotent
   when keyed by the slug.

2. **Slug uniqueness**: the `App.slug` is the global identifier.
   Submission's `approvedSlug` is a foreign key to it. We enforce by
   reading the registry before write; race conditions between two
   admin sessions are not a concern for v1.

3. **Repo URL stability**: GitHub repos can be renamed. We currently
   freeze the `repoUrl` at approval time. A renamed repo will
   eventually fail re-validation (proposed: `add-app-revalidation`)
   and either get auto-followed (the GitHub API resolves redirects)
   or unlisted.

## Relationship to OpenSpec

DDD describes the **structure**. OpenSpec describes the **behavior**.
They share the language defined here. When a new bounded context or
aggregate is introduced, this document gets a section first; specs
catch up next.
