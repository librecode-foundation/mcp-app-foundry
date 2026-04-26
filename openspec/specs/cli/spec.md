# CLI spec

## Purpose

The CLI (`mcpappfoundry`) scaffolds new MCP apps from bundled templates.
It is distributed as an npm package and invoked via `npx`. Its job is
to produce a working starter project with no network calls beyond the
initial `npx` install.

## Requirements

### Requirement: CLI-REQ-1 — Help and usage

The system SHALL print a usage banner when invoked with no arguments,
`--help`, or `-h`. The exit code MUST be 0.

#### Scenario: CLI-REQ-1.1 — No args prints usage
- GIVEN the CLI binary
- WHEN it is invoked with no arguments
- THEN it exits with status 0
- AND it prints "Usage:"

#### Scenario: CLI-REQ-1.2 — --help prints usage
- GIVEN the CLI binary
- WHEN it is invoked with `--help`
- THEN it exits with status 0

### Requirement: CLI-REQ-2 — List templates

The system SHALL list available templates when invoked with `--list`.

#### Scenario: CLI-REQ-2.1 — --list shows server-typescript
- GIVEN the CLI binary
- WHEN it is invoked with `--list`
- THEN the output contains `server-typescript`
- AND the exit code is 0

### Requirement: CLI-REQ-3 — Project name validation

The system SHALL accept only project names matching the regex
`/^[a-z0-9][a-z0-9-]*$/`. Any other name MUST be rejected with a
non-zero exit code.

#### Scenario: CLI-REQ-3.1 — Valid name accepted
- GIVEN a fresh working directory
- WHEN `mcpappfoundry new my-app` runs
- THEN the project is scaffolded
- AND the exit code is 0

#### Scenario: CLI-REQ-3.2 — Uppercase rejected
- GIVEN a fresh working directory
- WHEN `mcpappfoundry new MyApp` runs
- THEN the exit code is non-zero
- AND no directory is created

#### Scenario: CLI-REQ-3.3 — Leading hyphen rejected
- GIVEN a fresh working directory
- WHEN `mcpappfoundry new -app` runs
- THEN the exit code is non-zero

### Requirement: CLI-REQ-4 — Refuses to overwrite existing directory

The system MUST NOT scaffold into an existing directory. If the target
exists, the command MUST exit non-zero.

#### Scenario: CLI-REQ-4.1 — Existing dir rejected
- GIVEN a directory `my-app` already exists in the cwd
- WHEN `mcpappfoundry new my-app` runs
- THEN the exit code is non-zero
- AND the existing directory is unmodified

### Requirement: CLI-REQ-5 — Bundled template scaffolding

The system SHALL copy the chosen template into the target directory,
substitute `{{name}}` and `{{description}}` placeholders, and rename
`_gitignore` to `.gitignore`.

#### Scenario: CLI-REQ-5.1 — Default template scaffolds
- GIVEN a fresh working directory
- WHEN `mcpappfoundry new my-app` runs
- THEN `./my-app/package.json` exists
- AND its `name` field is `my-app`
- AND `./my-app/.gitignore` exists
- AND `./my-app/_gitignore` does NOT exist

#### Scenario: CLI-REQ-5.2 — Source template references SDK
- GIVEN a fresh working directory
- WHEN `mcpappfoundry new my-app` runs
- THEN `./my-app/src/index.ts` imports from `@modelcontextprotocol/sdk`
- AND the file calls `server.registerTool`

### Requirement: CLI-REQ-6 — No network at scaffold time

The system MUST NOT make network calls during `new`. All template
content is bundled inside the CLI package.

#### Scenario: CLI-REQ-6.1 — Offline scaffolding works
- GIVEN the CLI is already installed (or `npx` cached)
- AND there is no network connection
- WHEN `mcpappfoundry new my-app` runs
- THEN the project is scaffolded successfully
