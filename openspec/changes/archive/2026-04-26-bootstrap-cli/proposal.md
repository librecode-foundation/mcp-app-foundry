# Proposal: Bootstrap mcpappfoundry CLI

## Intent

Pair the directory with a one-command scaffolding tool. The expected
flow is: visit the site, see the CLI banner, run
`npx mcpappfoundry new my-app`, get a working MCP server in seconds.

Without the CLI, "ship an MCP app" is a chain of "find an example,
copy a template, edit a package.json, install three deps, fight TS
config" steps that scares away first-time authors.

## Scope

**In scope**
- npm package `mcpappfoundry` with `bin/index.mjs`
- `new <name>` command that copies a bundled template
- `--list` and `--help` flags
- One bundled template: `server-typescript` (TypeScript MCP server,
  stdio transport, one example tool, zod-validated input)
- Project name validation
- Refuse to overwrite existing directories

**Out of scope**
- Remote/fetched templates (intentionally bundled to avoid breakage if
  the site is unreachable)
- `--install` flag that runs `npm install` (later, with package
  manager detection)
- Multiple templates beyond `server-typescript` (later)
- TypeScript build of the CLI (kept as plain ESM JS for simplicity)

## Approach

Pure-Node ESM CLI, no runtime dependencies, no build step. Templates
live alongside `bin/index.mjs` and are copied at runtime with two
substitutions (`{{name}}`, `{{description}}`) and one rename
(`_gitignore` → `.gitignore`, to dodge npm's habit of stripping
dotfiles on publish).

## Status

archived (shipped 2026-04-26)
