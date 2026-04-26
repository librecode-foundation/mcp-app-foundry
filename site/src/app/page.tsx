import Link from "next/link";
import { ArrowRight, Box, GitBranch, ShieldCheck, Sparkles, Terminal } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { AppCard } from "@/components/app/AppCard";
import { listApps } from "@/lib/storage";
import { siteConfig } from "@/lib/site-config";

export default async function HomePage() {
  const apps = await listApps();
  const featured = apps.filter((a) => a.featured).slice(0, 6);
  const totalApps = apps.length;
  const categories = new Set(apps.map((a) => a.category)).size;

  return (
    <>
      <Hero totalApps={totalApps} categories={categories} />
      <FeaturedApps apps={featured} />
      <HowItWorks />
      <CallToAction />
    </>
  );
}

function Hero({ totalApps, categories }: { totalApps: number; categories: number }) {
  return (
    <section className="relative overflow-hidden border-b border-[var(--border)] py-20 sm:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [background:radial-gradient(60%_60%_at_50%_0%,rgba(249,115,22,0.12),transparent_70%)]"
      />
      <Container className="text-center">
        <div className="mx-auto flex max-w-fit items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 text-xs font-medium text-[var(--muted-foreground)]">
          <Sparkles className="size-3.5 text-[var(--primary)]" />
          The directory of MCP apps
        </div>
        <h1 className="mt-6 text-balance text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
          Find every Model Context Protocol app{" "}
          <span className="text-[var(--primary)]">in one place</span>.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-balance text-lg text-[var(--muted-foreground)]">
          {siteConfig.description} Browse {totalApps} apps across {categories}{" "}
          categories, or scaffold your own with one command.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/apps">
              Browse apps <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/submit">Submit your app</Link>
          </Button>
        </div>
        <div className="mx-auto mt-10 flex max-w-md items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-3 font-mono text-sm">
          <Terminal className="mr-3 size-4 text-[var(--muted-foreground)]" />
          <code>npx {siteConfig.cliPackage} new my-mcp-app</code>
        </div>
      </Container>
    </section>
  );
}

function FeaturedApps({ apps }: { apps: Awaited<ReturnType<typeof listApps>> }) {
  if (apps.length === 0) return null;
  return (
    <section className="py-20">
      <Container>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Featured apps
            </h2>
            <p className="mt-1 text-[var(--muted-foreground)]">
              Curated MCP apps that exemplify the protocol&apos;s design.
            </p>
          </div>
          <Link
            href="/apps"
            className="hidden items-center gap-1 text-sm font-medium text-[var(--primary)] hover:underline sm:inline-flex"
          >
            View all <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {apps.map((app) => (
            <AppCard key={app.slug} app={app} />
          ))}
        </div>
      </Container>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      icon: GitBranch,
      title: "Submit your repo",
      body: "Drop a GitHub URL. We pull metadata, run automated checks against the MCP spec, and queue it for review.",
    },
    {
      icon: ShieldCheck,
      title: "Verified, not vetted",
      body: "Listings get strict automated checks for license, MCP imports, and tool definitions — but you ship the code.",
    },
    {
      icon: Box,
      title: "Scaffold and ship",
      body: `npx ${siteConfig.cliPackage} new gives you a typed, batteries-included MCP server template that builds on day one.`,
    },
  ];
  return (
    <section className="border-y border-[var(--border)] bg-[var(--muted)]/40 py-20">
      <Container>
        <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
          How it works
        </h2>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.title} className="space-y-3">
              <span className="inline-flex size-10 items-center justify-center rounded-md bg-[var(--primary)]/10 text-[var(--primary)]">
                <s.icon className="size-5" />
              </span>
              <h3 className="font-semibold">{s.title}</h3>
              <p className="text-sm text-[var(--muted-foreground)]">{s.body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function CallToAction() {
  return (
    <section className="py-20">
      <Container size="narrow" className="text-center">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Built something with MCP?
        </h2>
        <p className="mt-3 text-[var(--muted-foreground)]">
          Submit your repo and we&apos;ll get it listed once it passes our
          automated checks.
        </p>
        <div className="mt-6">
          <Button asChild size="lg">
            <Link href="/submit">
              Submit your app <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
