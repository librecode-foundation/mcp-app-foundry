Feature: Submission intake (SUB)
  In order to add new MCP apps to the directory
  As a public submitter
  I post a GitHub URL and receive a clear status

  # NOTE: Most SUB scenarios involve the running web server (Server
  # Action invocation, redirects, status pages). Those scenarios are
  # currently validated by HTTP smoke tests run against the dev server
  # (see scripts/smoke-test.sh) and by the per-spec unit tests in
  # tests/unit/. The scenarios below cover the parts that *can* be
  # validated as pure logic.

  # SPEC: SUB-REQ-2
  Scenario: SUB-REQ-2.1 — Non-GitHub URL is rejected at parse
    When I parse the URL "https://gitlab.com/owner/repo"
    Then the parse result is null

  Scenario: SUB-REQ-2.2 — Malformed URL is rejected at parse
    When I parse the URL "not-a-url"
    Then the parse result is null

  Scenario: SUB-REQ-2.3 — Valid GitHub URL parses to owner/repo
    When I parse the URL "https://github.com/owner/repo"
    Then the parse result is owner="owner" repo="repo"
