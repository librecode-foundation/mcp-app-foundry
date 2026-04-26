# Delta — Directory

## ADDED Requirements

### Requirement: DIR-REQ-10 — Stale apps display a warning

The system SHALL render a warning banner on `/apps/<slug>` for any app
whose `staleConsecutiveFailures` is greater than zero, naming the
last review failure.

#### Scenario: DIR-REQ-10.1 — Banner appears for stale app
- GIVEN an app with `staleConsecutiveFailures = 1`
- WHEN a visitor opens its detail page
- THEN the page shows a warning banner
- AND the banner names the failed check

### Requirement: DIR-REQ-11 — Apps auto-unlist after persistent failure

The system SHALL remove apps from public listings when
`staleConsecutiveFailures >= 3`. Their `App` record is retained but
marked unlisted; their slug routes return 404 to the public.
