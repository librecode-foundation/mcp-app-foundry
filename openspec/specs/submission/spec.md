# Submission spec

## Purpose

The submission domain handles intake of new apps from the public. A
submitter pastes a GitHub URL; the system queues the submission, runs
automated review checks synchronously, and shows the submitter the
result on a status page they can revisit.

## Requirements

### Requirement: SUB-REQ-1 — Submission form

The system SHALL render a form at `/submit` that accepts a GitHub
repository URL, an optional category, and an optional notes field.

#### Scenario: SUB-REQ-1.1 — Form renders
- WHEN a visitor opens `/submit`
- THEN the page returns HTTP 200
- AND the page contains an input named `repoUrl`
- AND the page contains a textarea named `notes`
- AND the page contains a select named `category`

### Requirement: SUB-REQ-2 — GitHub URL validation

The system SHALL reject a submission whose `repoUrl` is not a public
GitHub repository URL.

#### Scenario: SUB-REQ-2.1 — Non-GitHub URL is rejected
- GIVEN a submitter enters `https://gitlab.com/owner/repo`
- WHEN the form is submitted
- THEN the form re-renders with a field error on `repoUrl`
- AND no submission is persisted

#### Scenario: SUB-REQ-2.2 — Malformed URL is rejected
- GIVEN a submitter enters `not-a-url`
- WHEN the form is submitted
- THEN the form re-renders with a field error on `repoUrl`

### Requirement: SUB-REQ-3 — Duplicate prevention

The system SHALL reject a submission whose derived slug
(`slugify(owner-repo)`) is already published in the directory.

#### Scenario: SUB-REQ-3.1 — Already-listed repo
- GIVEN an app with slug `modelcontextprotocol-servers` is published
- WHEN a submitter enters `https://github.com/modelcontextprotocol/servers`
- THEN the submission is rejected with a message naming the existing
  listing

### Requirement: SUB-REQ-4 — Synchronous analysis

The system SHALL analyze the repository synchronously during the submit
request and persist the result on the submission record.

#### Scenario: SUB-REQ-4.1 — Successful analysis stores result
- GIVEN a submitter posts a valid GitHub URL for a public repo
- WHEN the submission is created
- THEN the persisted submission has a `review` field
- AND the review contains a check list and an `analyzedAt` timestamp

#### Scenario: SUB-REQ-4.2 — Repository fetch failure
- GIVEN the GitHub API returns 404 for the submitted repo
- WHEN the form is submitted
- THEN the page renders an error message naming the failure
- AND no submission is persisted

### Requirement: SUB-REQ-5 — Honeypot anti-spam

The system SHALL reject any form submission that contains a non-empty
`company` field (a hidden honeypot).

#### Scenario: SUB-REQ-5.1 — Honeypot rejection
- GIVEN a submission whose `company` field is `Acme Inc`
- WHEN the form is submitted
- THEN the submission is rejected without further processing

### Requirement: SUB-REQ-6 — Submission status page

The system SHALL render a status page at `/submit/<id>` showing the
submission's current status, the list of automated checks, and any
errors or warnings.

#### Scenario: SUB-REQ-6.1 — Existing submission renders
- GIVEN a submission `s1` exists with status `needs_review`
- WHEN a visitor opens `/submit/s1`
- THEN the page returns HTTP 200
- AND the page shows the status `needs review`
- AND the page lists every check from the review

#### Scenario: SUB-REQ-6.2 — Unknown submission id
- GIVEN no submission with id `unknown` exists
- WHEN a visitor opens `/submit/unknown`
- THEN the page returns HTTP 404

### Requirement: SUB-REQ-7 — Submission privacy

The system MUST NOT expose submission status pages to crawlers; the page
SHALL include `<meta name="robots" content="noindex,nofollow">` and
robots.txt SHALL disallow `/submit/`.

#### Scenario: SUB-REQ-7.1 — Robots noindex
- GIVEN a submission status page
- WHEN a visitor opens `/submit/<id>`
- THEN the response HTML includes a robots meta tag with `noindex`
