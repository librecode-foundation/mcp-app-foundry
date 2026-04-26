# Delta — Submission

## ADDED Requirements

### Requirement: SUB-REQ-8 — CAPTCHA verification

The system SHALL require a valid Cloudflare Turnstile token on every
submission. Submissions with a missing, expired, or rejected token
MUST be rejected before any GitHub API call is made.

#### Scenario: SUB-REQ-8.1 — Valid token allows submission
- GIVEN a submitter holds a valid Turnstile token
- WHEN they submit the form
- THEN the request proceeds to repo analysis

#### Scenario: SUB-REQ-8.2 — Invalid token rejects submission
- GIVEN a submitter sends an empty or expired token
- WHEN they submit the form
- THEN the form re-renders with a CAPTCHA error
- AND no submission record is persisted
- AND no GitHub API call is made

## MODIFIED Requirements

### Requirement: SUB-REQ-5 — Honeypot remains as a layer
The honeypot continues to apply as a cheap pre-CAPTCHA filter. CAPTCHA
verification is checked second.
(Previously: honeypot was the only spam filter.)
