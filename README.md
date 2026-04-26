# mcpapps — MCPAppsFoundry monorepo

The directory site and CLI for the **Model Context Protocol** ecosystem,
hosted at <https://mcpappsfoundry.com>.

| Package | Path | Purpose |
| ------- | ---- | ------- |
| Site | [`site/`](./site) | Next.js 16 directory, submission, and admin app |
| CLI  | [`cli/`](./cli)  | `npx mcpappfoundry new <name>` scaffolding tool |

## Quick start

### Run the site locally

```bash
cd site
bun install
cp .env.example .env.local   # fill in AUTH_SECRET, AUTH_GITHUB_*, ADMIN_GITHUB_LOGINS
bun run dev
```

The site reads its registry from `site/src/data/apps.json`. Submissions are
written to `site/src/data/submissions.json`. JSON is intentional — it makes the
entire registry diffable in PRs.

### Run the CLI locally

```bash
cd cli
node bin/index.mjs new my-mcp-app
```

## Stack

- **Site**: Next.js 16 (App Router, React 19.2, Turbopack), TypeScript, Tailwind 4
- **Auth**: NextAuth v5 with GitHub provider + admin allowlist (`ADMIN_GITHUB_LOGINS`)
- **Storage**: JSON files (in-repo). CosmosDB or similar can replace
  `lib/storage.ts` later behind the same interface
- **Search**: in-memory filtering on the registry. Meilisearch is a drop-in for
  a future scale point
- **Hosting**: Azure App Service Linux Container — see [`site/Dockerfile`](./site/Dockerfile)
- **CLI**: pure Node ESM, zero runtime deps, bundled templates

## Submission flow

```
User submits GitHub URL
  → Synchronous repo analysis (lib/review.ts)
    - License OSI-approved?
    - package.json present?
    - Imports @modelcontextprotocol/sdk?
    - Registers a tool?
  → Submission saved with status: approved | needs_review | rejected
  → Admin reviews at /admin/submissions/[id]
  → Approve creates entry in apps.json
```

## Repository contents

```
mcpapps/
├── site/        # Next.js 16 app
│   ├── src/
│   │   ├── app/       # App Router routes
│   │   ├── components/
│   │   ├── lib/       # types, storage, github, review, auth, utils
│   │   └── data/      # JSON registry (apps.json, submissions.json)
│   ├── Dockerfile
│   └── next.config.ts
├── cli/         # mcpappfoundry CLI
│   ├── bin/index.mjs
│   └── templates/
│       └── server-typescript/
└── README.md
```

## License

MIT. Submitted apps must carry their own OSI-approved license.
