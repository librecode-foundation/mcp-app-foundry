# Design: Bootstrap review

## Technical approach

Two modules:

- `lib/github.ts` — GitHub API wrapper. Provides `fetchRepo`,
  `analyzeRepo` (calls the API for repo + package.json + README + code
  search) and the `AnalysisSnapshot` type.
- `lib/review.ts` — pure function `reviewRepo(owner, repo)` that calls
  `analyzeRepo` and applies the rubric.

The rubric is encoded inline in `reviewRepo`. Every check follows the
same shape: append to `checks[]` with one of `pass | warn | fail`, push
to `errors[]` or `warnings[]` as appropriate, and the final status is
derived from the worst result.

## Architecture decisions

### Decision: Strict allowlist for licenses
Allowed SPDX ids: `MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC,
MPL-2.0, 0BSD, Unlicense`. Anything else fails.

**Why:** Visitors install these locally and pipe data through them.
Permissive OSI licenses are the ones we can confidently ship the user
to without a legal review. GPL-style copyleft is excluded not as a
value judgment but because mixing it into another user's project has
real consequences they didn't sign up for.

**Trade-offs:** Some legit MCP apps will be excluded. Mitigation: the
admin can manually approve via the admin UI even if the rubric flags
the repo.

### Decision: Heuristic detection for MCP SDK and tool registration
We grep `package.json` for `@modelcontextprotocol/sdk` and use GitHub
code search for `registerTool` / `server.tool`.

**Why:** Static analysis would mean cloning the repo and running a
parser. The heuristic catches >95% of real MCP servers and is one API
call. Misses go to manual review.

**Trade-offs:** False negatives (server uses `Server.setRequestHandler`
directly instead of `registerTool`) become warnings, not failures.
That's the right behavior — they go to a human.

### Decision: GitHub code search requires authenticated token
`code search` is unauthenticated-rate-limited very aggressively (10/min)
and authenticated to 30/min. We catch and treat search failures as
"check skipped" rather than "check failed".

**Why:** A flaky search shouldn't block legitimate submissions.

## Data flow

```
reviewRepo(owner, repo)
  → analyzeRepo(owner, repo)                # lib/github.ts
    → octokit.repos.get(owner, repo)        # metadata
    → octokit.repos.getContent(package.json) # manifest
    → octokit.repos.getContent(README.md)   # presence only
    → octokit.search.code(@modelcontextprotocol/sdk repo:owner/repo)
    → octokit.search.code(registerTool|server.tool repo:owner/repo)
  → derive checks[]
  → derive errors[] / warnings[]
  → derive status from worst check
  → return { review, snapshot }
```

## File changes (all new)

- `site/src/lib/github.ts` (Octokit wrapper, AnalysisSnapshot)
- `site/src/lib/review.ts` (reviewRepo, rubric)
- `site/src/lib/types.ts` — adds `Review`, `ReviewCheck`, `CheckResult`
