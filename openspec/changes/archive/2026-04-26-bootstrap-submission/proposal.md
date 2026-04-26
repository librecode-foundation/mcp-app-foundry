# Proposal: Bootstrap submission flow

## Intent

A directory needs a way for the world to add to it. The submission
domain takes a GitHub URL from the public, validates it, runs strict
automated checks against MCP listing rules, and presents the submitter
with a clear status page.

Coupled with `bootstrap-review` (the check engine itself).

## Scope

**In scope**
- `/submit` page with form (`repoUrl`, `category`, `notes`, honeypot)
- Server Action that validates input and runs review synchronously
- Persistent submission record (`src/data/submissions.json`)
- Per-submission status page at `/submit/[id]` (noindex)
- Honeypot spam protection
- Slug-collision check against existing listings

**Out of scope**
- Cloudflare Turnstile / real anti-spam (future: add-anti-spam)
- Author identity verification (future: add-author-claim)
- Email notification of result (future: add-email-notifications)
- Re-submission of same repo (silently allowed today; gets a fresh id)

## Approach

A single Next.js Server Action validates the input via zod, parses the
GitHub URL, calls the review engine synchronously, persists the result,
and redirects to the status page. No background workers; the operation
is bounded by GitHub API latency (a few seconds worst case).

## Status

archived (shipped 2026-04-26)
