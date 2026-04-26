# Proposal: i18n — English / Japanese / Spanish

## Intent

The MCP ecosystem is global from day one. Make the directory friendly
to non-English readers. Start with the three biggest non-English
audiences for AI tooling: Japanese, Spanish, and (later) Chinese.

User-submitted content (app names, taglines, descriptions) stays in
its original language; only the chrome (nav, page copy, error
messages, docs) is translated.

## Scope

**In scope**
- Locale-aware routes: `/`, `/ja/`, `/es/`
- Translation files for English (default), Japanese, Spanish
- Locale switcher in the header
- Persist locale in cookie + use `Accept-Language` as initial guess
- `hreflang` alternates in `<head>`
- Translated 404 / not-authorized / signin pages
- Translated form labels and validation errors

**Out of scope**
- RTL languages (later)
- Automated translation of submitted content (never — user content
  stays in its original language)
- Per-app language tagging beyond what GitHub provides

## Approach

Use Next.js Internationalized Routing with three locales. Translation
lookup via `next-intl` (or `lingui` — TBD). Wrap server components
that need translations with the provider. Keep app-content fields
(name, tagline, description) untranslated.

## Design notes

- **URL strategy**: prefix-based for non-default locales; default
  English stays at `/`. Avoids breaking existing URLs.
- **Translation source-of-truth**: `messages/<locale>.json` files in
  `site/`. Keys are dotted path strings.
- **Pluralization**: ICU MessageFormat via the chosen library.

## Tasks

- [ ] 1. `next.config.ts`: enable i18n routing
- [ ] 2. `messages/en.json` extracted from current copy
- [ ] 3. `messages/ja.json`, `messages/es.json` (translations)
- [ ] 4. Server-component translation provider
- [ ] 5. Locale switcher component
- [ ] 6. Locale persistence + Accept-Language detection
- [ ] 7. Translated metadata + sitemap with hreflang alternates
- [ ] 8. BDD: switching locale persists across navigation

## Status

proposed
