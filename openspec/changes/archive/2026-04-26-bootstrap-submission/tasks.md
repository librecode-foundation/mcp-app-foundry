# Tasks

## 1. Types and storage
- [x] 1.1 Add `Submission` and `SubmissionInput` zod schemas
- [x] 1.2 Add `listSubmissions`, `getSubmission`, `saveSubmission` to storage
- [x] 1.3 Initialize `src/data/submissions.json` as `[]`

## 2. Server Action
- [x] 2.1 `app/submit/actions.ts` with `submitApp(prev, formData)` form-state action
- [x] 2.2 Honeypot check
- [x] 2.3 zod input parsing with field-level errors
- [x] 2.4 GitHub URL parsing via `lib/utils.parseGitHubUrl`
- [x] 2.5 Slug-collision check via `getApp(slug)`
- [x] 2.6 Synchronous call to `reviewRepo()`
- [x] 2.7 Persist submission with random UUID
- [x] 2.8 Redirect to `/submit/<id>`

## 3. UI
- [x] 3.1 `SubmissionForm` client component with `useActionState`
- [x] 3.2 `/submit` page with form + listing requirements blurb
- [x] 3.3 `/submit/[id]` status page rendering checks, errors, warnings
- [x] 3.4 noindex meta on status page
