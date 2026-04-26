import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { GitHubIcon } from "@/components/ui/icons";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default async function SignInPage() {
  const session = await auth().catch(() => null);
  if (session?.user?.isAdmin) redirect("/admin");

  return (
    <Container size="narrow" className="py-24 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Admin sign in</h1>
      <p className="mt-3 text-[var(--muted-foreground)]">
        Sign in with GitHub. Only allowlisted accounts get admin access.
      </p>
      <form
        action={async () => {
          "use server";
          await signIn("github", { redirectTo: "/admin" });
        }}
        className="mt-8"
      >
        <Button type="submit" size="lg">
          <GitHubIcon className="size-4" />
          Continue with GitHub
        </Button>
      </form>
      {session?.user && !session.user.isAdmin && session.user.login && (
        <p className="mt-6 text-sm text-amber-700 dark:text-amber-400">
          You&apos;re signed in as {session.user.login}, but this account
          isn&apos;t on the admin allowlist.
        </p>
      )}
    </Container>
  );
}
