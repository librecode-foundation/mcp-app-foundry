# Delta — Directory

## MODIFIED Requirements

### Requirement: DIR-REQ-2 — Search uses ranked relevance
The system SHALL filter the listing using the configured search engine.
The default in production is Meilisearch with typo tolerance and BM25
relevance ranking. Results SHALL be returned in relevance order.
(Previously: case-insensitive substring match in JS.)

## ADDED Requirements

### Requirement: DIR-REQ-8 — Facet counts on filters

The system SHALL render live facet counts next to category and server-
type filters reflecting the count of apps that match the current query
and other active filters.

#### Scenario: DIR-REQ-8.1 — Counts respect query
- GIVEN 4 apps match the query "github"
- AND 1 of them is in category `data`
- WHEN a visitor opens `/apps?q=github`
- THEN the `data` filter shows count `1`
- AND the `developer-tools` filter shows count `3`

### Requirement: DIR-REQ-9 — Search degrades gracefully

The system SHOULD degrade to in-memory filtering if the search engine
is unreachable. Visitors MUST NOT see a 5xx page when search is the
sole failure.

#### Scenario: DIR-REQ-9.1 — Search engine offline
- GIVEN Meilisearch is unreachable
- WHEN a visitor searches `/apps?q=foo`
- THEN the page returns HTTP 200
- AND results come from the in-memory fallback
- AND the page logs a warning server-side
