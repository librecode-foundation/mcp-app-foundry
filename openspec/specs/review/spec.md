# Review spec

## Purpose

The review domain decides whether a submitted repository qualifies for
listing. It runs a fixed checklist against the repo and emits a
`Review` object with a status of `approved`, `needs_review`, or
`rejected`. The rubric is intentionally strict: `approved` means
everything passed; `needs_review` means strict checks passed but
warnings exist; `rejected` means a hard requirement failed.

## Requirements

### Requirement: REV-REQ-1 — Repository accessibility check

The system SHALL fail the review if the repository is private, deleted,
or otherwise inaccessible via the GitHub API.

#### Scenario: REV-REQ-1.1 — Public repo passes
- GIVEN a public GitHub repository
- WHEN the review runs
- THEN the `repo-public` check is `pass`

#### Scenario: REV-REQ-1.2 — Private repo fails
- GIVEN a private GitHub repository
- WHEN the review runs
- THEN the `repo-public` check is `fail`
- AND the review status is `rejected`

### Requirement: REV-REQ-2 — Archived repo warning

The system SHOULD warn (not reject) when the repository is archived.

#### Scenario: REV-REQ-2.1 — Archived repo warns
- GIVEN a public, archived repository
- WHEN the review runs
- THEN the `repo-active` check is `warn`
- AND the review status is at least `needs_review`

### Requirement: REV-REQ-3 — License check

The system SHALL accept only OSI-approved licenses with SPDX identifiers
in the set { MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, MPL-2.0,
0BSD, Unlicense }. Any other license, or no license, fails the review.

#### Scenario: REV-REQ-3.1 — MIT passes
- GIVEN a repository with `LICENSE` containing the MIT license
- WHEN the review runs
- THEN the `license` check is `pass`

#### Scenario: REV-REQ-3.2 — GPL fails
- GIVEN a repository with the GPL-3.0 license
- WHEN the review runs
- THEN the `license` check is `fail`
- AND the review status is `rejected`

#### Scenario: REV-REQ-3.3 — No license fails
- GIVEN a repository with no license file
- WHEN the review runs
- THEN the `license` check is `fail`

### Requirement: REV-REQ-4 — Manifest check

The system SHALL fail the review if `package.json` does not exist or
cannot be parsed as JSON at the repository root.

#### Scenario: REV-REQ-4.1 — Valid package.json passes
- GIVEN a repository with a parseable `package.json` at the root
- WHEN the review runs
- THEN the `manifest` check is `pass`

#### Scenario: REV-REQ-4.2 — Missing package.json fails
- GIVEN a repository without a `package.json` at the root
- WHEN the review runs
- THEN the `manifest` check is `fail`
- AND the review status is `rejected`

### Requirement: REV-REQ-5 — MCP SDK import check

The system SHALL fail the review if the repository does not import from
`@modelcontextprotocol/sdk` (detected by package.json text or by GitHub
code search).

#### Scenario: REV-REQ-5.1 — SDK in dependencies
- GIVEN a repository whose `package.json` lists
  `@modelcontextprotocol/sdk` in `dependencies`
- WHEN the review runs
- THEN the `mcp-sdk` check is `pass`

#### Scenario: REV-REQ-5.2 — No SDK reference
- GIVEN a repository with no reference to `@modelcontextprotocol/sdk`
- WHEN the review runs
- THEN the `mcp-sdk` check is `fail`
- AND the review status is `rejected`

### Requirement: REV-REQ-6 — Tool registration check

The system SHALL warn if no tool registration call (`registerTool` or
`server.tool`) is detected. This is a heuristic and is NOT a hard
failure — manual review confirms.

#### Scenario: REV-REQ-6.1 — registerTool present
- GIVEN a repository that calls `registerTool`
- WHEN the review runs
- THEN the `tools` check is `pass`

#### Scenario: REV-REQ-6.2 — No tool registration found
- GIVEN a repository where neither `registerTool` nor `server.tool`
  appears in code
- WHEN the review runs
- THEN the `tools` check is `warn`
- AND the review status is at least `needs_review`

### Requirement: REV-REQ-7 — README check

The system SHOULD warn when no `README.md` is present at the repo root.

#### Scenario: REV-REQ-7.1 — README warns when absent
- GIVEN a repository with no README.md
- WHEN the review runs
- THEN the `readme` check is `warn`

### Requirement: REV-REQ-8 — Status derivation

The system SHALL set the review status to `rejected` if any check is
`fail`, to `needs_review` if any check is `warn` (and none `fail`), and
to `approved` only if every check is `pass`.

#### Scenario: REV-REQ-8.1 — All-pass yields approved
- GIVEN every check returns `pass`
- WHEN the status is computed
- THEN status is `approved`

#### Scenario: REV-REQ-8.2 — Any-fail yields rejected
- GIVEN one check returns `fail` and the rest return `pass`
- WHEN the status is computed
- THEN status is `rejected`

#### Scenario: REV-REQ-8.3 — Warn without fail yields needs_review
- GIVEN one check returns `warn` and the rest return `pass`
- WHEN the status is computed
- THEN status is `needs_review`
