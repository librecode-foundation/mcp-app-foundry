Feature: mcpappfoundry CLI scaffold (CLI)
  In order to ship MCP apps quickly
  As a developer
  I run `mcpappfoundry new` to scaffold a working starter

  # SPEC: CLI-REQ-1
  Scenario: CLI-REQ-1.1 — No args prints usage
    When I run the CLI with no arguments
    Then the exit code is 0
    And the stdout contains "Usage:"

  Scenario: CLI-REQ-1.2 — --help prints usage
    When I run the CLI with "--help"
    Then the exit code is 0
    And the stdout contains "Usage:"

  # SPEC: CLI-REQ-2
  Scenario: CLI-REQ-2.1 — --list shows server-typescript
    When I run the CLI with "--list"
    Then the exit code is 0
    And the stdout contains "server-typescript"

  # SPEC: CLI-REQ-3
  Scenario: CLI-REQ-3.1 — Valid name scaffolds
    When I run the CLI with "new my-app"
    Then the exit code is 0
    And the file "my-app/package.json" exists
    And the file "my-app/package.json" contains "\"name\": \"my-app\""

  Scenario: CLI-REQ-3.2 — Uppercase name is rejected
    When I run the CLI with "new MyApp"
    Then the exit code is non-zero

  Scenario: CLI-REQ-3.3 — Leading hyphen is rejected
    When I run the CLI with "new -app"
    Then the exit code is non-zero

  # SPEC: CLI-REQ-4
  Scenario: CLI-REQ-4.1 — Refuses to overwrite an existing directory
    Given a directory "existing" exists in the cwd
    When I run the CLI with "new existing"
    Then the exit code is non-zero

  # SPEC: CLI-REQ-5
  Scenario: CLI-REQ-5.1 — _gitignore is renamed to .gitignore
    When I run the CLI with "new my-app"
    Then the file "my-app/.gitignore" exists
    And the file "my-app/_gitignore" does not exist

  Scenario: CLI-REQ-5.2 — Template references the MCP SDK
    When I run the CLI with "new my-app"
    Then the file "my-app/src/index.ts" contains "@modelcontextprotocol/sdk"
    And the file "my-app/src/index.ts" contains "server.registerTool"
