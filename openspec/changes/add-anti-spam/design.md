# Design: Anti-spam (Turnstile)

## Decisions

### Decision: Cloudflare Turnstile, invisible mode
Free, no Google account required, doesn't block ToR / VPN users by
default, and silently solves itself for ~95% of humans.

**Trade-offs:** Tied to Cloudflare's challenge endpoint; if Cloudflare
is down our submissions are down. Mitigation: short timeout + fall
back to "manual queue" status (still accept the submission, mark for
extra review).

### Decision: Token verification on the server, not the edge
The Server Action calls Cloudflare's siteverify API directly.

**Why:** No need for a separate API route or middleware. Keeps the
data flow simple.

## Env vars

- `TURNSTILE_SITE_KEY` — public, used by the widget
- `TURNSTILE_SECRET_KEY` — server-only, used for siteverify
- `TURNSTILE_BYPASS=true` — for local dev / CI; skips verification

## File changes

- `site/src/lib/turnstile.ts` (new) — `verifyTurnstile(token)`
- `site/src/app/submit/actions.ts` — call before zod parse
- `site/src/components/submit/SubmissionForm.tsx` — Turnstile widget
- `site/.env.example` — add the three env vars
