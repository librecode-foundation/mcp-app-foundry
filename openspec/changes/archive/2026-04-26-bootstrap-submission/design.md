# Design: Bootstrap submission

## Technical approach

A Next.js Server Action handles the full lifecycle: validate, analyze,
persist, redirect. The form is a small client component using
`useActionState` so it can show field errors and disable the submit
button while the analysis runs.

## Architecture decisions

### Decision: Server Action, not a separate REST endpoint
Use Next's Server Actions (`"use server"`) instead of a `/api/submit`
route handler.

**Why:** One round-trip, no separate fetch wrapping, automatic CSRF,
typed end-to-end. Simpler than maintaining two layers.

**Trade-offs:** Submissions can't be made by a CLI hitting a JSON API
without re-implementing the action's body. If we expose a public API
later (`add-public-api`), it'll add a thin REST wrapper that calls the
same internal helper.

### Decision: Synchronous repo analysis
The Server Action awaits the full review before responding. No queue,
no webhook.

**Why:** v1 traffic is a trickle. Synchronous is a hundred lines less
code than async. The user gets an immediate, accurate result.

**Trade-offs:** A failing GitHub API blocks the form. We get rate-
limited at 60 req/hr without `GITHUB_API_TOKEN`. Both fixable later
(see `add-public-api`'s queue).

### Decision: Honeypot only, no captcha
The `<input name="company">` is hidden via CSS and excluded by
`tabindex=-1`. Bots that fill every field get rejected instantly.

**Why:** Real captchas have UX cost; honeypots cost zero pixels and
catch a high fraction of dumb scrapers. We can layer Turnstile later
(see `add-anti-spam`) when the queue starts seeing real spam.

## Data flow

```
SubmitForm (client)
  → submitApp Server Action
    → zod validate input
    → reject if honeypot field present
    → parse GitHub URL → { owner, repo }
    → reject if slugify(owner-repo) is already published
    → reviewRepo(owner, repo)         # see review domain
    → persist Submission with review
    → redirect(/submit/[id])
```

## File changes (all new)

- `site/src/app/submit/page.tsx` (form page)
- `site/src/app/submit/actions.ts` (Server Action)
- `site/src/app/submit/[id]/page.tsx` (status page, noindex)
- `site/src/components/submit/SubmissionForm.tsx`
- `site/src/lib/types.ts` — adds `Submission`, `SubmissionInput`
- `site/src/lib/storage.ts` — adds `listSubmissions`, `saveSubmission`
