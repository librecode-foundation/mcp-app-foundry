# Proposal: Email submitter on approve/reject

## Intent

A submitter who pastes a URL into `/submit` and walks away has no way
to know what happened unless they remember to come back to the status
page. We want an automatic email that closes the loop: "your app is
live at /apps/<slug>" or "rejected because <reason>".

## Scope

**In scope**
- Optional `email` field on the submission form
- Server-side email send on approve and reject via Resend API (or AWS
  SES — env-driven provider)
- Plain-text fallback + HTML email
- Per-submission record of `notifiedAt` so we don't double-send

**Out of scope**
- Newsletter / marketing emails
- Email-based ownership verification (couples to `add-author-claim`)
- Inbound email parsing

## Approach

Add an `email` field to `SubmissionInput` (optional). Add
`lib/email.ts` with `sendApprovalEmail` and `sendRejectionEmail`.
Server Actions `approveSubmission` / `rejectSubmission` enqueue the
send after persisting the state change. Failures are logged but do not
fail the action.

## Design notes

- **Provider abstraction**: `lib/email/provider.ts` interface; `resend`
  is the v1 implementation. Other providers slot in later.
- **Templates**: hand-written `lib/email/templates/*.ts` returning
  `{ subject, html, text }` from typed inputs.
- **Idempotency**: the Server Action sets `notifiedAt` after a
  successful send; checks before sending.

## Tasks

- [ ] 1. Add `email` field to `SubmissionInput` and `Submission`
- [ ] 2. `lib/email/provider.ts` interface + Resend implementation
- [ ] 3. Approval / rejection email templates
- [ ] 4. Wire into `approveSubmission` and `rejectSubmission`
- [ ] 5. Unit tests + BDD: notification path

## Status

proposed
