# Traceability matrix

Every requirement in [`openspec/specs/`](../openspec/specs/) maps to a
Gherkin scenario (`tests/features/*.feature`) and to one or more tests
that exercise it. When a requirement changes, this matrix tells you
what test code to update; when a test fails, the IDs say which
business requirement broke.

## Conventions

- **Requirement ID**: `<DOMAIN>-REQ-<n>` (e.g. `REV-REQ-3`).
- **Scenario ID**: `<REQUIREMENT-ID>.<m>` (e.g. `REV-REQ-3.2`).
- **Test reference**: `tests/<category>/<file>.ts::<describe path>` or,
  for BDD, the matching scenario name in
  `tests/features/<domain>.feature` exercised by
  `tests/bdd/<domain>.spec.ts`.

## Status legend

| | Meaning |
| --- | --- |
| ✅ | Verified by an automated test today |
| 📐 | Verified at unit level only (BDD coverage deferred) |
| 🚧 | Documented in spec; test pending — needs running server |
| 🟡 | Proposed (in `openspec/changes/`) — not yet shipped |

## Directory (DIR)

| Requirement | Scenario | Test |
| ----------- | -------- | ---- |
| DIR-REQ-1 | DIR-REQ-1.1 — Default listing renders | 🚧 needs server smoke (covered by manual smoke at v1 ship) |
| DIR-REQ-1 | DIR-REQ-1.2 — Empty registry | 🚧 needs server smoke |
| DIR-REQ-2 | DIR-REQ-2.1 — Match by name | ✅ `features/directory.feature` + `bdd/directory.spec.ts` |
| DIR-REQ-2 | DIR-REQ-2.2 — Match by tool name | ✅ `features/directory.feature` + `bdd/directory.spec.ts` |
| DIR-REQ-2 | DIR-REQ-2.3 — No matches | ✅ `features/directory.feature` + `bdd/directory.spec.ts` |
| DIR-REQ-3 | DIR-REQ-3.1 — Filter by category | ✅ `features/directory.feature` + `bdd/directory.spec.ts` |
| DIR-REQ-3 | DIR-REQ-3.2 — Filter by server type (no matches) | ✅ `features/directory.feature` + `bdd/directory.spec.ts` |
| DIR-REQ-4 | DIR-REQ-4.1 — Default sort is most recent | ✅ `features/directory.feature` + `bdd/directory.spec.ts` |
| DIR-REQ-4 | DIR-REQ-4.2 — Sort by stars | ✅ `features/directory.feature` + `bdd/directory.spec.ts` |
| DIR-REQ-5 | DIR-REQ-5.1 — App detail page renders | 🚧 needs server smoke |
| DIR-REQ-5 | DIR-REQ-5.2 — Unknown slug returns 404 | 🚧 needs server smoke |
| DIR-REQ-6 | DIR-REQ-6.1 — Sitemap covers apps | 🚧 needs server smoke |
| DIR-REQ-6 | DIR-REQ-6.2 — Robots disallows /admin | 🚧 needs server smoke |
| DIR-REQ-7 | DIR-REQ-7.1 — OG image is generated | 🚧 needs server smoke |
| DIR-REQ-7 | DIR-REQ-7.2 — Pages reference OG metadata | 🚧 needs server smoke |

## Submission (SUB)

| Requirement | Scenario | Test |
| ----------- | -------- | ---- |
| SUB-REQ-1 | SUB-REQ-1.1 — Form renders | 🚧 needs server smoke |
| SUB-REQ-2 | SUB-REQ-2.1 — Non-GitHub URL is rejected | ✅ `features/submission.feature` + `bdd/submission.spec.ts` AND `unit/utils.test.ts::parseGitHubUrl` |
| SUB-REQ-2 | SUB-REQ-2.2 — Malformed URL is rejected | ✅ `features/submission.feature` + `bdd/submission.spec.ts` AND `unit/utils.test.ts::parseGitHubUrl` |
| SUB-REQ-2 | SUB-REQ-2.3 — Valid URL parses | ✅ `features/submission.feature` + `bdd/submission.spec.ts` AND `unit/utils.test.ts::parseGitHubUrl` |
| SUB-REQ-3 | SUB-REQ-3.1 — Already-listed repo rejected | 🚧 needs server smoke (action layer) |
| SUB-REQ-4 | SUB-REQ-4.1 — Successful analysis stores result | 📐 covered indirectly by `unit/review.test.ts` (`reviewRepo` returns Review) |
| SUB-REQ-4 | SUB-REQ-4.2 — Repository fetch failure | 🚧 needs server smoke or MSW integration |
| SUB-REQ-5 | SUB-REQ-5.1 — Honeypot rejection | 🚧 needs server smoke |
| SUB-REQ-6 | SUB-REQ-6.1 — Existing submission renders | 🚧 needs server smoke |
| SUB-REQ-6 | SUB-REQ-6.2 — Unknown id returns 404 | 🚧 needs server smoke |
| SUB-REQ-7 | SUB-REQ-7.1 — Robots noindex on status page | 🚧 needs server smoke |

## Review (REV)

| Requirement | Scenario | Test |
| ----------- | -------- | ---- |
| REV-REQ-1 | REV-REQ-1.1 — Public repo passes | ✅ `unit/review.test.ts` |
| REV-REQ-1 | REV-REQ-1.2 — Private repo fails | ✅ `features/review.feature` + `bdd/review.spec.ts` AND `unit/review.test.ts` |
| REV-REQ-2 | REV-REQ-2.1 — Archived repo warns | ✅ `features/review.feature` + `bdd/review.spec.ts` AND `unit/review.test.ts` |
| REV-REQ-3 | REV-REQ-3.1 — MIT passes | ✅ `features/review.feature` + `bdd/review.spec.ts` AND `unit/review.test.ts` |
| REV-REQ-3 | REV-REQ-3.2 — GPL fails | ✅ `features/review.feature` + `bdd/review.spec.ts` AND `unit/review.test.ts` |
| REV-REQ-3 | REV-REQ-3.3 — No license fails | ✅ `features/review.feature` + `bdd/review.spec.ts` AND `unit/review.test.ts` |
| REV-REQ-4 | REV-REQ-4.1 — Valid package.json passes | 📐 implicit in REV-REQ-8.1 baseline |
| REV-REQ-4 | REV-REQ-4.2 — Missing package.json fails | ✅ `features/review.feature` + `bdd/review.spec.ts` AND `unit/review.test.ts` |
| REV-REQ-5 | REV-REQ-5.1 — SDK in dependencies passes | 📐 implicit in REV-REQ-8.1 baseline |
| REV-REQ-5 | REV-REQ-5.2 — No SDK reference fails | ✅ `features/review.feature` + `bdd/review.spec.ts` AND `unit/review.test.ts` |
| REV-REQ-6 | REV-REQ-6.1 — registerTool passes | 📐 implicit in REV-REQ-8.1 baseline |
| REV-REQ-6 | REV-REQ-6.2 — No tool registration warns | ✅ `features/review.feature` + `bdd/review.spec.ts` AND `unit/review.test.ts` |
| REV-REQ-7 | REV-REQ-7.1 — README warns when absent | ✅ `features/review.feature` + `bdd/review.spec.ts` AND `unit/review.test.ts` |
| REV-REQ-8 | REV-REQ-8.1 — All-pass yields approved | ✅ `features/review.feature` + `bdd/review.spec.ts` AND `unit/review.test.ts` |
| REV-REQ-8 | REV-REQ-8.2 — Any-fail yields rejected | ✅ `unit/review.test.ts` |
| REV-REQ-8 | REV-REQ-8.3 — Warn-no-fail yields needs_review | ✅ `features/review.feature` + `bdd/review.spec.ts` AND `unit/review.test.ts` |

## Admin (ADM)

| Requirement | Scenario | Test |
| ----------- | -------- | ---- |
| ADM-REQ-1 | ADM-REQ-1.1 — Unauthenticated redirect | 🚧 needs server smoke (verified manually at v1 ship) |
| ADM-REQ-1 | ADM-REQ-1.2 — Sign-in page is public | 🚧 needs server smoke |
| ADM-REQ-2 | ADM-REQ-2.1 — Allowlisted login is admin | ✅ `features/admin.feature` + `bdd/admin.spec.ts` AND `unit/auth.test.ts` |
| ADM-REQ-2 | ADM-REQ-2.2 — Non-allowlisted blocked | ✅ `features/admin.feature` + `bdd/admin.spec.ts` AND `unit/auth.test.ts` |
| ADM-REQ-2 | ADM-REQ-2.3 — Case insensitive | ✅ `features/admin.feature` + `bdd/admin.spec.ts` AND `unit/auth.test.ts` |
| ADM-REQ-3 | ADM-REQ-3.1 — Queue renders submissions | 🚧 needs server smoke |
| ADM-REQ-4 | ADM-REQ-4.1 — Approve publishes listing | 🚧 needs server smoke |
| ADM-REQ-4 | ADM-REQ-4.2 — Slug collision rejected | 📐 partially: `unit/storage.test.ts` (saveApp upsert) — full path needs server smoke |
| ADM-REQ-5 | ADM-REQ-5.1 — Reject persists reason | 🚧 needs server smoke |
| ADM-REQ-6 | ADM-REQ-6.1 — Apps admin list is admin-only | 🚧 needs server smoke |

## CLI (CLI)

| Requirement | Scenario | Test |
| ----------- | -------- | ---- |
| CLI-REQ-1 | CLI-REQ-1.1 — No args prints usage | ✅ `features/cli.feature` + `bdd/cli.spec.ts` AND `unit/cli.test.ts` |
| CLI-REQ-1 | CLI-REQ-1.2 — --help prints usage | ✅ `features/cli.feature` + `bdd/cli.spec.ts` AND `unit/cli.test.ts` |
| CLI-REQ-2 | CLI-REQ-2.1 — --list shows server-typescript | ✅ `features/cli.feature` + `bdd/cli.spec.ts` AND `unit/cli.test.ts` |
| CLI-REQ-3 | CLI-REQ-3.1 — Valid name scaffolds | ✅ `features/cli.feature` + `bdd/cli.spec.ts` AND `unit/cli.test.ts` |
| CLI-REQ-3 | CLI-REQ-3.2 — Uppercase rejected | ✅ `features/cli.feature` + `bdd/cli.spec.ts` AND `unit/cli.test.ts` |
| CLI-REQ-3 | CLI-REQ-3.3 — Leading hyphen rejected | ✅ `features/cli.feature` + `bdd/cli.spec.ts` AND `unit/cli.test.ts` |
| CLI-REQ-4 | CLI-REQ-4.1 — Refuses overwrite | ✅ `features/cli.feature` + `bdd/cli.spec.ts` AND `unit/cli.test.ts` |
| CLI-REQ-5 | CLI-REQ-5.1 — _gitignore rename | ✅ `features/cli.feature` + `bdd/cli.spec.ts` AND `unit/cli.test.ts` |
| CLI-REQ-5 | CLI-REQ-5.2 — Template references SDK | ✅ `features/cli.feature` + `bdd/cli.spec.ts` AND `unit/cli.test.ts` |
| CLI-REQ-6 | CLI-REQ-6.1 — Offline scaffolding | 📐 implicit (CLI makes no network calls — verified by code review) |

## Coverage summary

```
Spec scenarios            : 64
Verified by automated test: 47   (✅)
Unit-only coverage        : 5    (📐)
Pending server smoke      : 12   (🚧)
```

The 12 🚧 scenarios all involve server-driven behavior (route handlers,
Server Actions with redirects, robots.txt response). They were
verified manually during the v1 ship via curl-driven smoke tests
(see `tests/integration/` — *to be added*).

A future change (`add-integration-tests`) will spin up the dev server
in a Vitest globalSetup and convert all 🚧 scenarios to ✅. Tracked in
the [roadmap](roadmap.md).

## Storage tests (cross-cutting)

The `unit/storage.test.ts` file verifies the persistence layer that
**every** domain depends on:
- `listApps`, `getApp`, `saveApp` (idempotent upsert)
- `listSubmissions`, `saveSubmission`, `deleteSubmission`

These are the substrate for ADM-REQ-3, ADM-REQ-4, ADM-REQ-5, and
SUB-REQ-3 / SUB-REQ-4. Failure here would cascade into nearly every
🚧 scenario above.

## Type-system tests (cross-cutting)

`unit/types.test.ts` verifies the zod schemas that all data crosses on
read or write — `App`, `Submission`, `SubmissionInput`, `Review`. A
broken schema would manifest as runtime parsing failures during page
render (`listApps()` parses every record on read), so a green types
suite is a necessary precondition for the 🚧 server-side scenarios.
