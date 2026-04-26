# Directory spec

## Purpose

The directory is the public, read-only face of the product. It lets a
visitor discover Model Context Protocol apps, filter by category and
type, search by free text, and read a per-app detail page with enough
information to install and evaluate the app.

## Requirements

### Requirement: DIR-REQ-1 — Listing index renders

The system SHALL render a paginated grid of all listed apps at `/apps`,
showing name, tagline, author, category, server type, and license for
each.

#### Scenario: DIR-REQ-1.1 — Default listing
- GIVEN there are 6 listed apps in the registry
- WHEN a visitor opens `/apps`
- THEN the page returns HTTP 200
- AND the page renders all 6 apps as cards
- AND each card shows the app's name, tagline, and author

#### Scenario: DIR-REQ-1.2 — Empty registry
- GIVEN there are 0 listed apps
- WHEN a visitor opens `/apps`
- THEN the page renders an empty state inviting submission
- AND HTTP status is 200

### Requirement: DIR-REQ-2 — Free-text search

The system SHALL filter the listing by a case-insensitive substring
match against an app's name, tagline, description, and tool names.

#### Scenario: DIR-REQ-2.1 — Match by name
- GIVEN an app named "Filesystem" exists
- WHEN a visitor searches `/apps?q=filesystem`
- THEN the result list contains exactly that app
- AND the result count is 1

#### Scenario: DIR-REQ-2.2 — Match by tool name
- GIVEN an app exposes a tool called `read_file`
- WHEN a visitor searches `/apps?q=read_file`
- THEN that app appears in the results

#### Scenario: DIR-REQ-2.3 — No matches
- GIVEN no app matches the term `xyzzy`
- WHEN a visitor searches `/apps?q=xyzzy`
- THEN the page renders an empty state
- AND the empty state links to `/submit`

### Requirement: DIR-REQ-3 — Filter by category and server type

The system SHALL let a visitor restrict the listing by `category` and
`serverType` via the query string.

#### Scenario: DIR-REQ-3.1 — Filter by category
- GIVEN an app `Postgres` is in category `data`
- AND an app `Filesystem` is in category `developer-tools`
- WHEN a visitor opens `/apps?cat=data`
- THEN `Postgres` is in the results
- AND `Filesystem` is NOT in the results

#### Scenario: DIR-REQ-3.2 — Filter by server type
- GIVEN every seed app has serverType `server`
- WHEN a visitor opens `/apps?type=client`
- THEN the results are empty

### Requirement: DIR-REQ-4 — Sort order

The system SHALL sort the listing by `approvedAt` descending by default,
and by `stars` descending when `?sort=stars` is in the query string.

#### Scenario: DIR-REQ-4.1 — Default sort is most-recent
- GIVEN apps `A` (approved 2026-04-01) and `B` (approved 2026-04-10)
- WHEN a visitor opens `/apps`
- THEN `B` appears before `A`

#### Scenario: DIR-REQ-4.2 — Sort by stars
- GIVEN apps `A` (1k stars) and `B` (10k stars)
- WHEN a visitor opens `/apps?sort=stars`
- THEN `B` appears before `A`

### Requirement: DIR-REQ-5 — App detail page

The system SHALL render a per-app detail page at `/apps/<slug>` with the
app's full description, tool list, install command, license, repository
link, and JSON-LD structured data of type `SoftwareApplication`.

#### Scenario: DIR-REQ-5.1 — Existing slug
- GIVEN an app with slug `filesystem` is listed
- WHEN a visitor opens `/apps/filesystem`
- THEN the page returns HTTP 200
- AND the page contains the app's name, tools, and install command
- AND the page contains a `<script type="application/ld+json">` block
  with `"@type": "SoftwareApplication"`

#### Scenario: DIR-REQ-5.2 — Unknown slug
- GIVEN no app exists with slug `does-not-exist`
- WHEN a visitor opens `/apps/does-not-exist`
- THEN the page returns HTTP 404
- AND the page renders the not-found UI

### Requirement: DIR-REQ-6 — SEO essentials

The system SHALL serve a sitemap.xml that lists every static page and
every app detail page, and a robots.txt that disallows `/admin` and
`/api/`.

#### Scenario: DIR-REQ-6.1 — Sitemap covers apps
- GIVEN apps `filesystem` and `github` are listed
- WHEN a crawler fetches `/sitemap.xml`
- THEN the response is HTTP 200
- AND the body contains URLs for `/apps/filesystem` and `/apps/github`
- AND the body contains URLs for `/`, `/apps`, `/submit`, `/docs`

#### Scenario: DIR-REQ-6.2 — Robots disallows admin
- GIVEN the site is deployed
- WHEN a crawler fetches `/robots.txt`
- THEN the response includes `Disallow: /admin`
- AND the response includes `Sitemap: <site-url>/sitemap.xml`

### Requirement: DIR-REQ-7 — Open Graph image

The system SHALL serve a 1200×630 PNG Open Graph image for the site
root, and metadata in every page response that references it for social
sharing.

#### Scenario: DIR-REQ-7.1 — OG image is generated
- GIVEN the site is running
- WHEN a request is made to `/opengraph-image`
- THEN the response is HTTP 200
- AND the content-type starts with `image/`

#### Scenario: DIR-REQ-7.2 — Pages reference OG metadata
- GIVEN the site root
- WHEN a visitor opens `/`
- THEN the response HTML contains an `og:title` meta tag
- AND it contains an `og:description` meta tag
