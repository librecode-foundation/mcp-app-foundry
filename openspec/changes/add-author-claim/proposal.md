# Proposal: GitHub-verified app authorship

## Intent

Today, anyone can submit anyone else's repo. That's fine for a public
directory of public code, but it leaves no way for the actual author
to update their listing's tagline or category, mark a fork as the
canonical version, or unlist their own work.

Let an authenticated GitHub user **claim** an app whose repo they own
or have admin rights on. Claimed listings can be edited by the claimer
without admin intervention.

## Scope

**In scope**
- "Claim this app" button on `/apps/<slug>` (visible only when signed
  in)
- Verification path: hit GitHub API as the user; check that the user
  has push access (admin or maintain) on the repo
- Per-app `claimedBy: { githubLogin, claimedAt }`
- `/apps/<slug>/edit` page accessible only to the claimer (and to
  admins)
- Editable fields: tagline, description, category, transports, install
  command, package name (NOT slug, repo URL, or license — those come
  from the repo)
- Audit log of claimer edits

**Out of scope**
- Multiple claimers per app
- Domain-based ownership claims (DNS TXT or `.well-known`)
- Org-based claims (user can claim any repo in their org)
- Author profile pages (later — couples to `add-app-collections`)

## Approach

Extend NextAuth to keep the user's GitHub access token (not just JWT
session). Use that token to call `repos.{owner,repo}.permissions` and
verify the role. On success, write the claim. The edit form is a
Server Action that re-checks ownership before each write.

## Design notes

- **Token storage**: encrypt at rest. Easiest path is NextAuth's
  database adapter (Prisma/Drizzle) — couples to a real DB.
- **Trust**: the GitHub API is the source of truth. Re-verify before
  every edit so a revoked permission is honored.
- **Conflict**: if the repo is transferred to a new owner, the claim
  is invalidated and the new owner can re-claim.

## Tasks

- [ ] 1. NextAuth: persist GitHub access token (DB adapter required)
- [ ] 2. `lib/github.ts::userHasWriteAccess(token, owner, repo)`
- [ ] 3. `claimApp` Server Action
- [ ] 4. `/apps/<slug>/edit` page + Server Action (re-verifies)
- [ ] 5. Audit log of edits
- [ ] 6. UI affordance on `/apps/<slug>` for claimer / admin

## Status

proposed
