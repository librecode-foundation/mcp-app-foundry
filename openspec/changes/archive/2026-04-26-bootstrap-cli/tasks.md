# Tasks

## 1. Package skeleton
- [x] 1.1 `cli/package.json` with `"type": "module"`, `bin`, `files`, `engines`
- [x] 1.2 `cli/README.md` with usage and template list

## 2. CLI entry
- [x] 2.1 `cli/bin/index.mjs` shebang + ESM
- [x] 2.2 `parseArgs` for positional args + `--template`, `--list`, `--help`
- [x] 2.3 `printUsage()` banner
- [x] 2.4 `--list` precedence over usage banner
- [x] 2.5 `cmdNew` — name validation, existence check, copy tree, replacements

## 3. Template copying
- [x] 3.1 `copyTree(src, dest, replacements)` recursive walk
- [x] 3.2 `_gitignore` → `.gitignore` rename
- [x] 3.3 Text-vs-binary detection by extension
- [x] 3.4 `{{name}}` and `{{description}}` substitution

## 4. server-typescript template
- [x] 4.1 `package.json` with `@modelcontextprotocol/sdk`, `zod`, `tsx`, `typescript`
- [x] 4.2 `src/index.ts` — McpServer + StdioServerTransport + echo tool
- [x] 4.3 `tsconfig.json` (ES2022, ESM, bundler resolution)
- [x] 4.4 `README.md` with Claude Desktop config example
- [x] 4.5 `_gitignore`
