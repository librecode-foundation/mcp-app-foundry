import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { Container } from "@/components/ui/Container";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-[var(--border)] py-10 text-sm text-[var(--muted-foreground)]">
      <Container size="wide">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <p className="font-semibold text-[var(--foreground)]">{siteConfig.name}</p>
            <p>{siteConfig.tagline}</p>
          </div>
          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/apps" className="hover:text-[var(--foreground)]">
              Apps
            </Link>
            <Link href="/submit" className="hover:text-[var(--foreground)]">
              Submit
            </Link>
            <Link href="/docs" className="hover:text-[var(--foreground)]">
              Docs
            </Link>
            <a
              href={siteConfig.github}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--foreground)]"
            >
              GitHub
            </a>
          </nav>
        </div>
        <p className="mt-6 text-xs">
          © {new Date().getFullYear()} {siteConfig.name}. Built for the MCP ecosystem.
        </p>
      </Container>
    </footer>
  );
}
