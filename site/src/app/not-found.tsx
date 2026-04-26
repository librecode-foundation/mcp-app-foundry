import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <Container size="narrow" className="py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-[var(--primary)]">
        404
      </p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-3 text-[var(--muted-foreground)]">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Button asChild>
          <Link href="/">Go home</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/apps">Browse apps</Link>
        </Button>
      </div>
    </Container>
  );
}
