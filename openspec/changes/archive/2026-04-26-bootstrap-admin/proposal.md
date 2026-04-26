# Proposal: Bootstrap admin queue + auth

## Intent

Submissions need a human in the loop. The admin domain provides the
operator UI: a dashboard, a submission queue, a per-submission review
page that lets the operator approve (and customize the listing) or
reject (with a reason).

It also defines the authentication boundary. There is exactly one role
(`admin`), gated by GitHub OAuth + an environment-allowlist of GitHub
logins.

## Scope

**In scope**
- GitHub OAuth via NextAuth v5
- `ADMIN_GITHUB_LOGINS` env-var allowlist (case-insensitive)
- `/signin` page (public)
- `/admin/*` server-side guard via the layout (no middleware needed)
- `/admin` dashboard (counts, recent submissions)
- `/admin/submissions` queue (open + closed, sorted recent-first)
- `/admin/submissions/[id]` review page with Approve and Reject forms
- `/admin/apps` admin list of every published app
- Server Actions for `approveSubmission` and `rejectSubmission`

**Out of scope**
- Multi-role / per-app delegation
- Audit log of admin actions
- Two-factor auth (relies on the operator's GitHub 2FA)
- Email to submitter on decision (future: add-email-notifications)

## Approach

Use NextAuth v5 with the GitHub provider and JWT sessions (no DB
adapter needed). The session callback enriches `user` with `login` and
`isAdmin` so the layout can gate access in one branch. Server Actions
re-call `auth()` and throw `Not authorized` if not admin.

## Status

archived (shipped 2026-04-26)
