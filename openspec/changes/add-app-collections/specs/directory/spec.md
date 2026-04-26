# Delta — Directory

## ADDED Requirements

### Requirement: DIR-REQ-21 — User profile

The system SHALL render a public profile page at `/u/<login>` for any
GitHub user who has signed in at least once. The page SHALL list the
user's public collections.

### Requirement: DIR-REQ-22 — Collection page

The system SHALL render a collection page at `/u/<login>/c/<slug>`
listing the apps in the collection with the curator's notes.

#### Scenario: DIR-REQ-22.1 — Collection renders
- GIVEN user `alice` has a collection `code-review` with 3 apps
- WHEN a visitor opens `/u/alice/c/code-review`
- THEN the response is HTTP 200
- AND the page renders the 3 apps in the curator's order
- AND the page includes JSON-LD `ItemList` structured data

### Requirement: DIR-REQ-23 — Add-to-collection

A signed-in user SHALL be able to add or remove an app from any of
their own collections via a button on `/apps/<slug>`.

### Requirement: DIR-REQ-24 — Featured collections on landing

The landing page SHALL render up to 3 featured collections when any
exist (`featured: true`, set by an admin).
