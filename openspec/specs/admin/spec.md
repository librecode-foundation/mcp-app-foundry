# Admin spec

## Purpose

The admin domain gates publishing decisions behind an authenticated,
allowlisted operator. The operator reviews submissions, edits listing
metadata, approves or rejects, and can see the full set of published
apps and submissions.

## Requirements

### Requirement: ADM-REQ-1 — GitHub OAuth required

The system SHALL require GitHub OAuth sign-in for any route under
`/admin/*`. Unauthenticated visitors SHALL be redirected to `/signin`.

#### Scenario: ADM-REQ-1.1 — Unauthenticated redirect
- GIVEN a visitor with no session
- WHEN they request `/admin`
- THEN the response is HTTP 307
- AND the Location header is `/signin`

#### Scenario: ADM-REQ-1.2 — Sign-in page is public
- GIVEN a visitor with no session
- WHEN they request `/signin`
- THEN the response is HTTP 200
- AND the page offers a "Continue with GitHub" button

### Requirement: ADM-REQ-2 — GitHub allowlist enforces authorization

The system SHALL only grant admin role to GitHub logins listed in the
`ADMIN_GITHUB_LOGINS` environment variable (comma-separated, case
insensitive). Authenticated non-admins MUST see an explicit "not
authorized" page, NOT the admin UI.

#### Scenario: ADM-REQ-2.1 — Allowlisted login gets in
- GIVEN `ADMIN_GITHUB_LOGINS=alice,bob`
- AND a session for GitHub login `alice`
- WHEN the visitor requests `/admin`
- THEN the response is HTTP 200
- AND the dashboard renders

#### Scenario: ADM-REQ-2.2 — Non-allowlisted login is blocked
- GIVEN `ADMIN_GITHUB_LOGINS=alice`
- AND a session for GitHub login `mallory`
- WHEN the visitor requests `/admin`
- THEN the response is HTTP 200
- AND the page renders a "Not authorized" message
- AND the page offers a sign-out button

#### Scenario: ADM-REQ-2.3 — Allowlist is case insensitive
- GIVEN `ADMIN_GITHUB_LOGINS=Alice`
- AND a session for GitHub login `alice`
- WHEN the visitor requests `/admin`
- THEN the dashboard renders

### Requirement: ADM-REQ-3 — Submission queue

The system SHALL render a queue at `/admin/submissions` showing every
submission, sorted most-recent-first, with a status badge and a link to
the per-submission review page.

#### Scenario: ADM-REQ-3.1 — Queue renders submissions
- GIVEN 3 submissions exist with statuses `approved`, `needs_review`,
  and `rejected`
- WHEN an admin opens `/admin/submissions`
- THEN the page lists all 3 submissions
- AND each row shows its status as a badge

### Requirement: ADM-REQ-4 — Approve creates listing

The system SHALL, on approval, create an `App` record from the
submission and persist it. The slug MUST be unique. Approval MUST be
idempotent at the slug level: re-using a slug is rejected.

#### Scenario: ADM-REQ-4.1 — Approve publishes listing
- GIVEN a submission with status `needs_review` and a valid review
- WHEN an admin approves it with slug `my-app`
- THEN an `App` with slug `my-app` exists in the registry
- AND the submission's status becomes `approved`
- AND the submission's `approvedSlug` is `my-app`
- AND the response redirects to `/admin/submissions?approved=my-app`

#### Scenario: ADM-REQ-4.2 — Slug collision is rejected
- GIVEN an `App` with slug `my-app` already exists
- WHEN an admin tries to approve another submission with slug `my-app`
- THEN the action throws an error
- AND no second `App` is persisted

### Requirement: ADM-REQ-5 — Reject closes submission

The system SHALL, on reject, set the submission's status to `rejected`
and persist the optional reason. A rejected submission MUST NOT have an
`App` created.

#### Scenario: ADM-REQ-5.1 — Reject persists reason
- GIVEN a submission with status `needs_review`
- WHEN an admin rejects it with reason `License unclear`
- THEN the submission's status becomes `rejected`
- AND the submission's `rejectionReason` is `License unclear`
- AND no `App` is created

### Requirement: ADM-REQ-6 — Apps admin list

The system SHALL render every published `App` at `/admin/apps`, sorted
most-recently-approved first, with quick links to the public listing
page.

#### Scenario: ADM-REQ-6.1 — App list is admin-only
- GIVEN an unauthenticated visitor
- WHEN they request `/admin/apps`
- THEN they are redirected to `/signin`
