import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { GitHubIcon } from "@/components/ui/icons";

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur supports-[backdrop-filter]:bg-[var(--background)]/60">
      <Container size="wide">
        <div className="flex h-14 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Logo />
            <span className="text-base">{siteConfig.shortName}</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm md:flex">
            {siteConfig.navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="icon" aria-label="GitHub">
              <a href={siteConfig.github} target="_blank" rel="noreferrer">
                <GitHubIcon className="size-4" />
              </a>
            </Button>
            <Button asChild size="sm">
              <Link href="/submit">Submit app</Link>
            </Button>
          </div>
        </div>
      </Container>
    </header>
  );
}

function Logo() {
  return (
    <span className="inline-flex size-7 items-center justify-center rounded-md bg-[var(--primary)] text-[var(--primary-foreground)]">
      <svg viewBox="0 0 24 24" fill="none" className="size-4">
        <path
          d="M4 7l8-4 8 4-8 4-8-4z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M4 12l8 4 8-4"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M4 17l8 4 8-4"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
