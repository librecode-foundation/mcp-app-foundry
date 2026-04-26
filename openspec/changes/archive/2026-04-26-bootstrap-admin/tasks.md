# Tasks

## 1. NextAuth config
- [x] 1.1 `bun add next-auth@beta`
- [x] 1.2 `lib/auth.ts` with GitHub provider and `signIn`/`signOut`/`auth`/`handlers` exports
- [x] 1.3 `ADMIN_GITHUB_LOGINS` parsing + `isAdminLogin(login)` helper
- [x] 1.4 JWT + session callbacks that hydrate `session.user.login` and `.isAdmin`
- [x] 1.5 Module augmentation in `types/next-auth.d.ts`
- [x] 1.6 `app/api/auth/[...nextauth]/route.ts` re-export

## 2. Sign-in
- [x] 2.1 `/signin` page (top-level, NOT inside /admin/)
- [x] 2.2 `signIn("github", { redirectTo: "/admin" })` server action
- [x] 2.3 Friendly "not on allowlist" message when authed but unauthorized

## 3. Admin layout + dashboard
- [x] 3.1 `app/admin/layout.tsx` — defensive `session?.user`, redirect to `/signin`, render "not authorized" for non-admins
- [x] 3.2 Sub-nav (Admin / Submissions / Apps) + sign-out form
- [x] 3.3 `/admin` dashboard with counts and recent submissions

## 4. Submissions queue
- [x] 4.1 `/admin/submissions` table sorted recent-first, status badges
- [x] 4.2 Approved-banner toast (`?approved=<slug>` from server action redirect)

## 5. Per-submission review
- [x] 5.1 `/admin/submissions/[id]` — render review checks + errors + warnings
- [x] 5.2 ApproveCard form: slug, tagline, description, category, serverType, transports, install, package, featured
- [x] 5.3 RejectCard form: reason
- [x] 5.4 Hide approve form when already approved/rejected; show outcome instead

## 6. Approve / reject actions
- [x] 6.1 `approveSubmission` — `requireAdmin`, refetch repo, slug-collision guard, build `App`, save, redirect, revalidate
- [x] 6.2 `rejectSubmission` — `requireAdmin`, persist `status=rejected` and `rejectionReason`

## 7. Apps admin list
- [x] 7.1 `/admin/apps` table sorted recent-first with link to public listing
