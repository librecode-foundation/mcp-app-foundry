# Proposal: Add Cloudflare Turnstile to the submission form

## Intent

The honeypot stops dumb scrapers but won't survive contact with anyone
who reads the form HTML. The first time we get serious spam (low-
quality repos, look-alike domains, placeholder content trying to get
backlinks), the queue floods and the operator burns out manually
rejecting.

Add a real CAPTCHA that's privacy-friendly, free, and accessible.

## Scope

**In scope**
- Cloudflare Turnstile widget on `/submit`
- Server-side verification of `cf-turnstile-response` token in the
  Server Action
- Reject submissions that fail or omit the token (after a grace period)
- Env-var toggle so dev environments can skip verification

**Out of scope**
- hCaptcha, reCAPTCHA v3, or other providers (Turnstile is the choice)
- Rate limiting per IP (separate concern)
- ML-based content quality grading

## Approach

Use Turnstile's invisible challenge mode to keep the UX clean. Add
`@marsidev/react-turnstile` (or just the official script) to the
`SubmissionForm`. The Server Action posts the response token to
`https://challenges.cloudflare.com/turnstile/v0/siteverify` and
proceeds only if `success: true`.

## Status

proposed
