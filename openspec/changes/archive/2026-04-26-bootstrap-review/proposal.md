# Proposal: Bootstrap automated review engine

## Intent

The directory's value depends on the listings being *real* — public
repos, OSI-approved licenses, and actual MCP code. Hand-reviewing every
submission doesn't scale and can't be done at all without a rubric.

The review engine encodes the rubric: a fixed list of checks that run
synchronously on every submission and produce a status of `approved`,
`needs_review`, or `rejected`.

## Scope

**In scope**
- Repo metadata fetch via `@octokit/rest`
- Strict checks: public, license SPDX in approved set, package.json
  exists and parses, MCP SDK import detected, README present
- Soft checks: archived → warn, no tool registration found → warn
- Status derivation rules (any-fail → rejected; any-warn → needs_review;
  all-pass → approved)
- Snapshot of analyzed metadata (description, language, stars, owner,
  license, etc.) to seed the eventual `App` record

**Out of scope**
- Schema validation of tool inputs (future)
- Static-analysis security scanning (future)
- Periodic re-validation (future: add-app-revalidation)
- Sandboxed dynamic execution / live tool list

## Approach

`lib/github.ts` wraps Octokit and returns an `AnalysisSnapshot` with
typed fields. `lib/review.ts` consumes the snapshot and emits a
`Review` with the check list and status. The submission flow calls
`reviewRepo(owner, repo)` synchronously.

## Status

archived (shipped 2026-04-26)
