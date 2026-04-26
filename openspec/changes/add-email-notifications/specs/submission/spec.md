# Delta — Submission

## ADDED Requirements

### Requirement: SUB-REQ-9 — Optional email collection

The system MAY collect an optional `email` from the submitter. If
provided it MUST be persisted on the `Submission` record but never
displayed publicly.

#### Scenario: SUB-REQ-9.1 — Email persisted but not exposed
- GIVEN a submitter provides `me@example.com`
- WHEN the submission is created
- THEN the persisted record carries `submittedBy.email = me@example.com`
- AND no public page renders that value
