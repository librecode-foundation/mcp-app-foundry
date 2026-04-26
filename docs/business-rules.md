# Business rules

The non-negotiables that make the directory trustworthy. Each rule is
encoded somewhere in the code; this doc is the canonical statement so
nobody has to reverse-engineer it from `if`s.

## BR-1 — Listed apps are open source

**Rule**: an app is only listed if its repository carries an OSI-
approved license from the explicit allowlist:

```
MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, MPL-2.0, 0BSD, Unlicense
```

**Why**: visitors install these locally and pipe data through them.
We confidently ship users to permissive licenses without legal review.
Copyleft licenses (GPL family) are excluded because integrating them
into a user's project has consequences the user didn't sign up for —
that judgment is theirs to make on their own discovery.

**Where**: `site/src/lib/github.ts::APPROVED_LICENSES`,
`site/src/lib/review.ts::REV-REQ-3`.

## BR-2 — Listed apps actually use MCP

**Rule**: a listing must show evidence of using
`@modelcontextprotocol/sdk` (or, in the future, an equivalent SDK in
another language). No SDK reference, no listing.

**Why**: the directory's whole identity is "MCP apps". A repo that
doesn't actually integrate with MCP isn't a fit, even if it's
related to AI / tooling. We send those people elsewhere.

**Where**: `site/src/lib/github.ts::analyzeRepo` (heuristic detection),
`site/src/lib/review.ts::REV-REQ-5`.

## BR-3 — Repos are accessible

**Rule**: a listing's repo MUST be public on GitHub at submission time
and at every periodic re-check (when revalidation ships). Private,
deleted, or otherwise unreachable repos cannot be listed.

**Why**: a directory entry whose link 404s is worse than no entry —
it actively wastes a visitor's time and erodes trust.

**Where**: `site/src/lib/review.ts::REV-REQ-1`. Re-check on a schedule
is proposed in `add-app-revalidation`.

## BR-4 — Manual approval is the default

**Rule**: every submission goes through admin review. Even submissions
that pass every automated check land in the queue, not the directory.

**Why**: the rubric is a filter, not a substitute for human judgment.
Categories, taglines, featured-ness, and slug aesthetics matter and
the rubric doesn't speak to those. The rubric reduces operator load by
orders of magnitude (most rejections happen before they reach a
human); it does not replace the human.

**Where**: `site/src/app/admin/submissions/[id]/page.tsx` —
approval is always an explicit admin action.

## BR-5 — Slugs are stable

**Rule**: once an app is published, its slug never changes. URLs to
`/apps/<slug>` are forever.

**Why**: outbound links from blog posts, READMEs, and Claude config
files would break. A directory whose URLs rot is no directory at all.

**Where**: there is intentionally no rename-app code path. If a repo
is renamed on GitHub, we follow the redirect and keep our slug.

## BR-6 — One admin role; allowlist by GitHub login

**Rule**: admins are humans listed in `ADMIN_GITHUB_LOGINS` (env var,
comma separated, case-insensitive). There are no other roles.
Promoting/demoting an admin is an env-var change, requiring a deploy.

**Why**: small operator team; security through visibility (the
allowlist is in version control or env config, not a database table
that drifts). The env-var deploy gate is intentional friction —
admin role is privileged.

**Where**: `site/src/auth.ts::ADMIN_LOGINS`.

## BR-7 — User-submitted content is never auto-translated

**Rule**: app names, taglines, and descriptions render as the
submitter wrote them. Even when the surrounding chrome is
internationalized (proposed: `add-i18n`), user content stays in its
original language.

**Why**: machine translation introduces meaning shift. A subtle
mistranslation of "supports filesystem access" into a stronger or
weaker claim could mislead users about what an app does. Better to
show the original than a guessed paraphrase.

## BR-8 — No paid placement

**Rule**: featured-ness is admin-curated, never bought. There is no
"sponsor this slot" code path.

**Why**: the directory's value is curatorial trust. The day "featured"
becomes "advertised" the directory becomes another app store, indistinct
from its alternatives.

**When this might change**: explicitly out of scope until and unless
the operator decides otherwise. If it ever does change, sponsored
listings would be visually distinct from organic listings, with an
explicit "Sponsored" label.

## BR-9 — Author claim is verified, not asserted

**Rule** (proposed: `add-author-claim`): a "claim" on a listing
requires the claimer to have GitHub push access on the listed repo.
Self-asserted ownership is never sufficient.

**Why**: anyone can claim to be anyone. GitHub's permission model is
the only authority we trust to map "this human owns this repo".

## BR-10 — Don't break the public API

**Rule** (proposed: `add-public-api`): once `/api/v1/*` ships, every
endpoint there is a contract. Breaking changes go to `/api/v2/*`.
`v1` is supported indefinitely, not "until v2 lands."

**Why**: API consumers can't be migrated by us; we're not their
deploy team. We earn the right to ship `v2` by *not* breaking `v1`.
