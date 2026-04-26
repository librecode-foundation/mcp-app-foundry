import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/signin");
  }
  if (!session.user.isAdmin) {
    return (
      <Container size="narrow" className="py-24 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Not authorized</h1>
        <p className="mt-3 text-[var(--muted-foreground)]">
          You&apos;re signed in as{" "}
          <code className="rounded bg-[var(--muted)] px-1">
            {session.user.login ?? session.user.email}
          </code>
          , but this account isn&apos;t on the admin allowlist.
        </p>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
          className="mt-6"
        >
          <Button type="submit" variant="outline">
            Sign out
          </Button>
        </form>
      </Container>
    );
  }

  return (
    <div className="border-t border-[var(--border)]">
      <Container size="wide" className="py-3">
        <div className="flex items-center justify-between text-sm">
          <nav className="flex items-center gap-4">
            <Link href="/admin" className="font-semibold">
              Admin
            </Link>
            <Link
              href="/admin/submissions"
              className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            >
              Submissions
            </Link>
            <Link
              href="/admin/apps"
              className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            >
              Apps
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <span className="text-[var(--muted-foreground)]">
              {session.user.login}
            </span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <Button type="submit" variant="ghost" size="sm">
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </Container>
      {children}
    </div>
  );
}
