Feature: Admin allowlist (ADM)
  In order to keep publishing privileges restricted
  As the system
  I gate admin routes behind a configured GitHub login allowlist

  # SPEC: ADM-REQ-2
  Scenario: ADM-REQ-2.1 — Allowlisted login is admin
    Given the allowlist is "alice,bob"
    When I check whether "alice" is admin
    Then the result is true

  Scenario: ADM-REQ-2.2 — Non-allowlisted login is not admin
    Given the allowlist is "alice"
    When I check whether "mallory" is admin
    Then the result is false

  Scenario: ADM-REQ-2.3 — Allowlist is case insensitive
    Given the allowlist is "Alice"
    When I check whether "ALICE" is admin
    Then the result is true

  Scenario: ADM-REQ-2.4 — Empty allowlist rejects everyone
    Given the allowlist is ""
    When I check whether "alice" is admin
    Then the result is false

  Scenario: ADM-REQ-2.5 — Empty login is never admin
    Given the allowlist is "alice"
    When I check whether "" is admin
    Then the result is false
