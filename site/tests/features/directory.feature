Feature: Directory listing and search (DIR)
  In order for visitors to find MCP apps
  As the system
  I filter, search, and sort the listing per the query string

  Background:
    Given the seeded registry of 4 apps

  # SPEC: DIR-REQ-2.1
  Scenario: DIR-REQ-2.1 — Search matches by name
    When I search with q="filesystem"
    Then the result count is 1
    And the first result has slug "filesys"

  # SPEC: DIR-REQ-2.2
  Scenario: DIR-REQ-2.2 — Search matches by tool name
    When I search with q="read_file"
    Then the result count is 1
    And the first result has slug "filesys"

  # SPEC: DIR-REQ-2.3
  Scenario: DIR-REQ-2.3 — No matches
    When I search with q="xyzzy"
    Then the result count is 0

  # SPEC: DIR-REQ-3.1
  Scenario: DIR-REQ-3.1 — Filter by category
    When I search with category="data"
    Then the result count is 1
    And the first result has slug "postgres"

  # SPEC: DIR-REQ-3.2
  Scenario: DIR-REQ-3.2 — Filter by server type with no matches
    When I search with serverType="client"
    Then the result count is 0

  # SPEC: DIR-REQ-4.1
  Scenario: DIR-REQ-4.1 — Default sort is most recent
    When I search with no options
    Then the first result has slug "github"

  # SPEC: DIR-REQ-4.2
  Scenario: DIR-REQ-4.2 — Sort by stars
    When I search with sort="stars"
    Then the first result has slug "github"
    And the last result has slug "hello"
