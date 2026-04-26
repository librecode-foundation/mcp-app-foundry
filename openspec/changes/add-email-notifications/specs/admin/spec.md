# Delta — Admin

## ADDED Requirements

### Requirement: ADM-REQ-7 — Approval triggers email

The system SHALL send an approval email to the submitter (if an email
was provided) when an admin approves a submission. The send MUST NOT
block the action; failures MUST be logged.

#### Scenario: ADM-REQ-7.1 — Approval email sent
- GIVEN a submission with `submittedBy.email = me@example.com`
- WHEN an admin approves it
- THEN an approval email is enqueued to that address
- AND the submission's `notifiedAt` is set

#### Scenario: ADM-REQ-7.2 — Email failure does not abort approval
- GIVEN the email provider returns an error
- WHEN an admin approves
- THEN the approval still completes
- AND the failure is logged

### Requirement: ADM-REQ-8 — Rejection email

The system SHALL send a rejection email (if email provided) including
the rejection reason if any.
