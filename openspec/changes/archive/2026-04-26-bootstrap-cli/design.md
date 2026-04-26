# Design: Bootstrap CLI

## Architecture decisions

### Decision: Plain ESM JS, no TypeScript build for the CLI
The CLI source is `cli/bin/index.mjs`. No tsc/swc/esbuild step.

**Why:** A scaffolding tool is hundreds of lines of glue. The benefits
of TypeScript don't outweigh the maintenance cost of a build pipeline
for code that almost never changes.

**Trade-offs:** No type checking on CLI internals. Mitigation: keep the
CLI tiny (~200 lines) and rely on tests rather than types.

### Decision: Bundled templates, no remote fetch
Templates ship inside the npm package under `cli/templates/`.

**Why:** Reliability. A user running `npx mcpappfoundry new` in a
flaky-network airport gets the same result as someone in their office.
Remote-fetched templates would tie the CLI's reliability to the
website's — no thanks.

**Trade-offs:** Updating a template means publishing a new CLI
version. `npx` always pulls latest, so this is fine.

### Decision: `_gitignore` → `.gitignore` rename
Templates store the gitignore as `_gitignore` and the copy step renames
it.

**Why:** npm publish silently drops files starting with `.git*` from
the published package. This trick is universal in scaffold tools.

### Decision: Refuse to overwrite, don't merge
If `./<name>` exists, the CLI errors out and exits non-zero.

**Why:** The alternative is "merge into existing directory", which has
infinite edge cases. Refusing is the safe, predictable behavior. The
user can explicitly remove or rename if they want.

## File changes (all new)

- `cli/package.json` (`"bin": { "mcpappfoundry": "bin/index.mjs" }`)
- `cli/bin/index.mjs`
- `cli/templates/server-typescript/`
  - `package.json` (with `{{name}}`/`{{description}}` placeholders)
  - `tsconfig.json`
  - `src/index.ts` (registers `echo` tool over stdio)
  - `README.md` (Claude Desktop config example)
  - `_gitignore`
- `cli/README.md`
