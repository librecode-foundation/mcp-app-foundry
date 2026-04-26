# Delta — Directory

(No public-facing requirement changes. The storage backend is an
internal concern — every existing requirement continues to hold,
backed by a different store.)

## ADDED Requirements

### Requirement: DIR-REQ-20 — Storage abstraction

The directory's data layer SHALL conform to a `Storage` interface so
swapping JSON for CosmosDB (or vice versa) requires no code change in
pages, components, or Server Actions. The chosen implementation is
selected at startup via the `STORAGE_PROVIDER` environment variable.

#### Scenario: DIR-REQ-20.1 — Default is JSON
- GIVEN `STORAGE_PROVIDER` is not set
- WHEN the app boots
- THEN it uses the JSON implementation

#### Scenario: DIR-REQ-20.2 — CosmosDB selected
- GIVEN `STORAGE_PROVIDER=cosmosdb` and valid CosmosDB credentials
- WHEN the app boots
- THEN it uses the CosmosDB implementation
- AND every page/Server-Action behaves identically to the JSON case
