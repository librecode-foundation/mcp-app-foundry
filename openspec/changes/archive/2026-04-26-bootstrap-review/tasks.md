# Tasks

## 1. GitHub wrapper
- [x] 1.1 `lib/github.ts` Octokit client with optional `GITHUB_API_TOKEN`
- [x] 1.2 `fetchRepo(owner, repo) → RepoInfo`
- [x] 1.3 `analyzeRepo(owner, repo) → AnalysisSnapshot`
- [x] 1.4 Helpers: `tryFetchFile` (graceful 404), `searchCode` (graceful failure)
- [x] 1.5 `isApprovedLicense(spdxId)` allowlist

## 2. Review engine
- [x] 2.1 `lib/review.ts::reviewRepo(owner, repo)`
- [x] 2.2 Encode all 7 checks with stable ids
- [x] 2.3 Derive status from check results (rejected/needs_review/approved)
- [x] 2.4 Return `{ review, snapshot }` so callers can build App records

## 3. Types
- [x] 3.1 `Review`, `ReviewCheck`, `ReviewStatus`, `CheckResult` zod schemas
