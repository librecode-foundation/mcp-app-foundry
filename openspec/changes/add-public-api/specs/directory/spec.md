# Delta — Directory

## ADDED Requirements

### Requirement: DIR-REQ-12 — Public REST API

The system SHALL expose a public read-only REST API at `/api/v1/`.
Endpoints MUST return JSON, support CORS for any origin, and remain
backwards-compatible within the `v1` namespace.

#### Scenario: DIR-REQ-12.1 — GET /api/v1/apps returns listings
- GIVEN there are 6 listed apps
- WHEN a client GETs `/api/v1/apps`
- THEN the response is HTTP 200 with `Content-Type: application/json`
- AND the body is `{ "data": [...], "pagination": { ... } }`
- AND `data.length` <= the page size
- AND every entry has `slug`, `name`, `tagline`, `repoUrl`

#### Scenario: DIR-REQ-12.2 — GET /api/v1/apps/<slug>
- GIVEN an app with slug `filesystem`
- WHEN a client GETs `/api/v1/apps/filesystem`
- THEN the response is HTTP 200
- AND the body matches the `App` schema

#### Scenario: DIR-REQ-12.3 — Unknown slug returns 404 JSON
- WHEN a client GETs `/api/v1/apps/unknown`
- THEN the response is HTTP 404
- AND the body is `{ "error": "not_found", "message": "..." }`

### Requirement: DIR-REQ-13 — OpenAPI document

The system SHALL serve an OpenAPI 3.1 document at
`/api/v1/openapi.json` describing every endpoint with example
responses.

#### Scenario: DIR-REQ-13.1 — OpenAPI is fetched
- WHEN a client GETs `/api/v1/openapi.json`
- THEN the response is HTTP 200
- AND `body.openapi` starts with "3.1"
