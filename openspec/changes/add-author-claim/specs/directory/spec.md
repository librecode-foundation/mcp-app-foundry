# Delta — Directory

## ADDED Requirements

### Requirement: DIR-REQ-14 — App claim by repo owner

The system SHALL let an authenticated GitHub user claim an app whose
repository they have push access to. A claim binds the app's
`claimedBy` to the user's GitHub login.

#### Scenario: DIR-REQ-14.1 — Repo owner claims app
- GIVEN a signed-in GitHub user with admin rights on `owner/repo`
- AND an app `repo` exists with that repoUrl
- WHEN they click "Claim this app"
- THEN the app's `claimedBy.githubLogin` is set to the user
- AND the user is redirected to `/apps/repo/edit`

#### Scenario: DIR-REQ-14.2 — Non-owner is rejected
- GIVEN a signed-in user without push access
- WHEN they click "Claim this app"
- THEN the action returns an authorization error
- AND no claim is recorded

### Requirement: DIR-REQ-15 — Claimer edits

A claimer SHALL be able to edit the listing's tagline, description,
category, transports, install command, and package name. The edit
SHALL re-verify their write access before each save; revoked access
MUST trigger a one-time email and detach the claim.

#### Scenario: DIR-REQ-15.1 — Claimer updates tagline
- GIVEN a claimed app
- WHEN the claimer submits a new tagline
- THEN the listing reflects the new tagline
- AND an audit log entry is recorded

### Requirement: DIR-REQ-16 — Read-only fields

A claimer MUST NOT be able to edit `slug`, `repoUrl`, `license`, or
`stars` — those come from the repo and are recomputed on
revalidation.
