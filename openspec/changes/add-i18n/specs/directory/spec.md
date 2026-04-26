# Delta — Directory

## ADDED Requirements

### Requirement: DIR-REQ-25 — Locale-aware routing

The system SHALL serve the directory in three locales: English (path
`/`, default), Japanese (`/ja/`), Spanish (`/es/`). Page chrome and
form labels SHALL render in the active locale; user-submitted content
(app name, tagline, description) MUST stay in its original language.

#### Scenario: DIR-REQ-25.1 — Japanese root
- WHEN a visitor opens `/ja/`
- THEN the response is HTTP 200
- AND the navigation links are in Japanese
- AND every app's name and tagline is unchanged

### Requirement: DIR-REQ-26 — Locale persistence

The system SHALL persist the chosen locale in a cookie and initially
infer it from the `Accept-Language` header.

### Requirement: DIR-REQ-27 — hreflang alternates

Every locale variant of a page SHALL include `<link rel="alternate"
hreflang="..." href="...">` for each available locale, plus an
`x-default`.
