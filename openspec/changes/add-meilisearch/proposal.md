# Proposal: Replace in-memory search with Meilisearch

## Intent

In-memory substring search works for the first thousand listings.
Beyond that, we need typo tolerance, relevance ranking, and facet
counts that update in real time. We don't want to wait until search
becomes a visible problem to migrate; the swap is straightforward and
the benefits compound.

## Scope

**In scope**
- Add a Meilisearch instance (Docker locally, hosted in prod)
- Index every published `App` on approval
- Re-route the `/apps` page's search to the Meilisearch client
- Facet counts for category and serverType
- Typo tolerance (default Meilisearch settings)
- Graceful degradation: if Meilisearch is unreachable, fall back to
  the existing in-memory filter

**Out of scope**
- Search analytics
- Synonyms / custom tokenizers (later, when content demands it)
- Vector / semantic search

## Approach

Introduce a `SearchEngine` interface with two implementations:
`MeilisearchEngine` (primary) and `InMemoryEngine` (fallback). The
`/apps` page calls `searchEngine.searchApps(query, filters)`. On
approval, `approveSubmission` indexes the new app. A bootstrap script
re-indexes everything on startup.

## Status

proposed
