// Pure module for the admin allowlist. Kept separate from auth.ts so
// it can be unit-tested without pulling NextAuth into the test runtime.

export function parseAllowlist(raw: string | undefined): string[] {
  return (raw ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminLogin(
  login: string | null | undefined,
  allowlist: string[] = parseAllowlist(process.env.ADMIN_GITHUB_LOGINS),
): boolean {
  if (!login) return false;
  return allowlist.includes(login.toLowerCase());
}
