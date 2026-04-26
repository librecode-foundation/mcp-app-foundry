# Delta — Directory

## ADDED Requirements

### Requirement: DIR-REQ-17 — Atom feed

The system SHALL expose `/feed.xml` containing the 50 most recently
approved apps as an Atom 1.0 feed.

#### Scenario: DIR-REQ-17.1 — Atom feed renders
- GIVEN at least 1 approved app
- WHEN a reader fetches `/feed.xml`
- THEN the response is HTTP 200 with `Content-Type: application/atom+xml`
- AND the document validates as Atom 1.0
- AND the most recent app is the first entry

### Requirement: DIR-REQ-18 — JSON Feed

The system SHALL also expose `/feed.json` as JSON Feed 1.1 covering
the same content.

### Requirement: DIR-REQ-19 — Feed auto-discovery

The site root HTML SHALL include `<link rel="alternate"
type="application/atom+xml" href="/feed.xml">` so feed readers can
auto-detect.
