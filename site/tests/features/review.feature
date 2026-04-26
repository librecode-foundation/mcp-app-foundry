Feature: Repository review (REV)
  In order to keep the directory trustworthy without burning out the operator
  As the system
  I run automated checks against every submitted repository

  Background:
    Given a baseline analysis snapshot of a public, well-formed MCP repo

  # SPEC: REV-REQ-1
  Scenario: REV-REQ-1.2 — Private repo fails review
    Given the snapshot has the repo flagged private
    When I run reviewRepo
    Then the "repo-public" check is "fail"
    And the review status is "rejected"

  # SPEC: REV-REQ-2
  Scenario: REV-REQ-2.1 — Archived repo warns review
    Given the snapshot has the repo flagged archived
    When I run reviewRepo
    Then the "repo-active" check is "warn"
    And the review status is "needs_review"

  # SPEC: REV-REQ-3
  Scenario: REV-REQ-3.1 — MIT license passes
    When I run reviewRepo
    Then the "license" check is "pass"

  Scenario: REV-REQ-3.2 — GPL-3.0 license fails
    Given the snapshot has SPDX license "GPL-3.0"
    When I run reviewRepo
    Then the "license" check is "fail"
    And the review status is "rejected"

  Scenario: REV-REQ-3.3 — Missing license fails
    Given the snapshot has no license at all
    When I run reviewRepo
    Then the "license" check is "fail"

  # SPEC: REV-REQ-4
  Scenario: REV-REQ-4.2 — Missing package.json fails
    Given the snapshot has no package.json
    When I run reviewRepo
    Then the "manifest" check is "fail"
    And the review status is "rejected"

  # SPEC: REV-REQ-5
  Scenario: REV-REQ-5.2 — No MCP SDK reference fails
    Given the snapshot does not import @modelcontextprotocol/sdk
    When I run reviewRepo
    Then the "mcp-sdk" check is "fail"
    And the review status is "rejected"

  # SPEC: REV-REQ-6
  Scenario: REV-REQ-6.2 — No tool registration warns
    Given the snapshot has no tool registration
    When I run reviewRepo
    Then the "tools" check is "warn"

  # SPEC: REV-REQ-7
  Scenario: REV-REQ-7.1 — No README warns
    Given the snapshot has no README
    When I run reviewRepo
    Then the "readme" check is "warn"

  # SPEC: REV-REQ-8
  Scenario: REV-REQ-8.1 — All-pass yields approved
    When I run reviewRepo
    Then the review status is "approved"

  Scenario: REV-REQ-8.3 — Warn-no-fail yields needs_review
    Given the snapshot has no README
    When I run reviewRepo
    Then the review status is "needs_review"
