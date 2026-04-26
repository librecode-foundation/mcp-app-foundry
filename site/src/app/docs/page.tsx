import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/lib/site-config";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Docs",
  description: "Get started with MCP Apps Foundry — submit, install, and build MCP apps.",
};

export default function DocsPage() {
  return (
    <Container size="narrow" className="py-12">
      <article className="space-y-10">
        <header>
          <h1 className="text-4xl font-bold tracking-tight">Documentation</h1>
          <p className="mt-2 text-[var(--muted-foreground)]">
            Get started with {siteConfig.name}.
          </p>
        </header>

        <Section title="What is the Model Context Protocol?">
          <p>
            The Model Context Protocol (MCP) is an open standard that lets AI
            applications connect to external tools, data sources, and APIs. Apps
            implement MCP as a server (exposing tools), a client (consuming
            them), or both.
          </p>
          <p>
            Learn more at{" "}
            <a
              href="https://modelcontextprotocol.io"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--primary)] underline"
            >
              modelcontextprotocol.io
            </a>
            .
          </p>
        </Section>

        <Section title="Quick start">
          <p>Scaffold a new MCP server in seconds:</p>
          <pre className="rounded-lg border border-[var(--border)] bg-[var(--muted)] p-4 font-mono text-sm">
            <code>{`npx ${siteConfig.cliPackage} new my-mcp-app
cd my-mcp-app
npm install
npm run dev`}</code>
          </pre>
          <p>
            The CLI bundles a typed, batteries-included template — TypeScript,
            zod-validated tool inputs, stdio transport, and a working tool
            example.
          </p>
        </Section>

        <Section title="Submitting an app">
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Make sure your repo is public on GitHub with an OSI-approved
              license (MIT, Apache-2.0, BSD-3-Clause, ISC).
            </li>
            <li>
              Confirm your code uses{" "}
              <code className="rounded bg-[var(--muted)] px-1">
                @modelcontextprotocol/sdk
              </code>{" "}
              and registers at least one tool.
            </li>
            <li>
              Visit{" "}
              <Link href="/submit" className="text-[var(--primary)] underline">
                /submit
              </Link>{" "}
              and paste your repo URL. Automated checks run synchronously.
            </li>
            <li>
              Listings that pass all strict checks are auto-approved. Others go
              to a manual review queue.
            </li>
          </ol>
        </Section>

        <Section title="Listing requirements">
          <ul className="list-disc space-y-1 pl-5">
            <li>Public GitHub repository</li>
            <li>OSI-approved license file</li>
            <li>
              <code className="rounded bg-[var(--muted)] px-1">package.json</code>{" "}
              with name, version, and description
            </li>
            <li>Imports from <code>@modelcontextprotocol/sdk</code></li>
            <li>At least one registered tool with a description</li>
            <li>Working entry point (index.ts / index.js / main script)</li>
          </ul>
        </Section>

        <Section title="Updating a listing">
          <p>
            Listings update automatically when their source repository changes.
            We re-poll metadata on a weekly cadence; for an immediate refresh,
            re-submit the same repo URL.
          </p>
        </Section>
      </article>
    </Container>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3 leading-relaxed">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      <div className="space-y-3 text-[var(--foreground)]/90">{children}</div>
    </section>
  );
}
