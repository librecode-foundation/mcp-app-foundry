# Proposal: User-curated app collections

## Intent

A directory is more valuable when humans curate it on top of automated
listings. A "Best for code review" collection of 5 hand-picked apps
beats a category page of 50 alphabetized by recency. Let signed-in
users build and share these collections.

## Scope

**In scope**
- Sign-in for any GitHub user (not just admins)
- Per-user collections: title, description, ordered list of app slugs
- `/u/<login>` user profile listing their public collections
- `/u/<login>/c/<collection>` collection page (server-rendered, SEO-
  indexable)
- Add-to-collection button on `/apps/<slug>` (signed-in)
- Featured collections on the landing page (admin-curated)

**Out of scope**
- Comments / discussions on collections
- Voting / leaderboards
- Following users
- Private collections (later)

## Approach

Promote NextAuth to non-admin users (anyone with a GitHub session can
sign in). Add a `Collection` aggregate. Two new tables (or two new
JSON files in v1): `users.json`, `collections.json`. New routes:
`/u/<login>`, `/u/<login>/c/<slug>`.

## Design notes

- **Profile page** is public unless the user explicitly hides it
  (later).
- **Collection slug** is generated from the title and is unique per
  user.
- **Featured collections** are an admin-only `featured: true` flag on
  a collection.

## Tasks

- [ ] 1. `User` and `Collection` zod schemas
- [ ] 2. Storage and Server Actions for collection CRUD
- [ ] 3. `/u/<login>` profile page
- [ ] 4. `/u/<login>/c/<slug>` collection page
- [ ] 5. Add-to-collection UI on `/apps/<slug>`
- [ ] 6. Featured collections on landing
- [ ] 7. BDD scenarios for create/edit/delete + privacy
- [ ] 8. Sitemap + OG image generation per collection

## Status

proposed
