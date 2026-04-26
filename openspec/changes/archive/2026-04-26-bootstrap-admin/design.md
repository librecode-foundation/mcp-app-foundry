# Design: Bootstrap admin

## Architecture decisions

### Decision: GitHub OAuth + env allowlist over Azure B2C
The original plan called for Azure B2C. Discarded.

**Why:** B2C is a customer-IDP product with policies, custom domains,
and tens of admin steps to provision. We have one admin (the operator).
GitHub OAuth + a comma-separated allowlist in env is ~30 lines of code,
zero infrastructure, and uses the operator's existing GitHub 2FA.

**Trade-offs:** Loss of B2C features the project doesn't need (custom
sign-up flows, social provider mixing, MFA enrollment UX). The
allowlist is non-self-service — adding an admin requires an env-var
deploy. That's the right friction for a privileged role.

### Decision: Server-side auth check in the layout, no middleware (no proxy)
`app/admin/layout.tsx` is an async server component that calls
`auth()` and `redirect()` if no admin session.

**Why:** Next.js 16 renamed `middleware.ts` to `proxy.ts` (nodejs
runtime only) and the surrounding ergonomics are still settling. A
server-side layout check avoids the issue entirely, with no measurable
latency cost.

**Trade-offs:** Each `/admin/*` request runs the auth check at render
time, not at the edge. Acceptable — admin traffic is one user, RTT
isn't the bottleneck.

### Decision: `/signin` lives outside `/admin/`
The original draft had `/admin/signin`, which created a redirect loop
(layout redirects unauthenticated visitors to signin, but signin is
itself under the layout). Moved to `/signin` at the top level.

**Why:** Layouts in Next.js wrap *every* nested route, so the only ways
to break the loop are (a) a route group that opts out of the layout,
or (b) move the page out. (b) is simpler and clearer.

### Decision: Approve re-fetches GitHub metadata
`approveSubmission` re-calls `fetchRepo` rather than reading the
snapshot stored on the submission.

**Why:** Stars, description, and pushed-at can change between
submission and approval. The freshness is worth the one extra API
call.

**Trade-offs:** Approval depends on GitHub being up. Acceptable; the
admin can retry.

## Data flow — approve

```
Admin opens /admin/submissions/[id]
  → fills form (slug, tagline, description, category, etc.)
  → POST → approveSubmission Server Action
    → requireAdmin()                       # auth gate
    → fetchRepo(owner, repo)               # fresh metadata
    → reject if slug collision
    → build App via App.parse({ ...form, ...repo })
    → saveApp + saveSubmission(status=approved)
    → revalidatePath /apps, /apps/<slug>, /admin/submissions
    → redirect(/admin/submissions?approved=<slug>)
```

## File changes (all new)

- `site/src/auth.ts` (NextAuth config + `isAdminLogin`)
- `site/src/types/next-auth.d.ts` (Session type augmentation)
- `site/src/app/api/auth/[...nextauth]/route.ts` (handlers)
- `site/src/app/signin/page.tsx`
- `site/src/app/admin/layout.tsx` (auth gate)
- `site/src/app/admin/page.tsx` (dashboard)
- `site/src/app/admin/submissions/page.tsx` (queue)
- `site/src/app/admin/submissions/[id]/page.tsx` (review + approve/reject)
- `site/src/app/admin/apps/page.tsx`
- `site/src/app/admin/actions.ts` (approveSubmission, rejectSubmission)
- `site/.env.example` documenting `AUTH_SECRET`, `AUTH_GITHUB_ID/SECRET`, `ADMIN_GITHUB_LOGINS`
