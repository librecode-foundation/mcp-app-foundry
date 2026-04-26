import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/lib/site-config";
import { SubmissionForm } from "@/components/submit/SubmissionForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Submit your MCP app",
  description:
    "Submit a Model Context Protocol app for inclusion in the directory.",
};

export default function SubmitPage() {
  return (
    <Container size="narrow" className="py-12">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Submit your app
        </h1>
        <p className="text-[var(--muted-foreground)]">
          Drop a public GitHub repo URL and we&apos;ll run automated checks
          against the {siteConfig.shortName} listing requirements.
        </p>
      </header>

      <div className="mt-8">
        <SubmissionForm />
      </div>

      <section className="mt-10 rounded-lg border border-[var(--border)] bg-[var(--muted)]/40 p-5 text-sm">
        <h2 className="mb-2 font-semibold">Before you submit</h2>
        <ul className="list-disc space-y-1 pl-5 text-[var(--muted-foreground)]">
          <li>Repository is public on GitHub</li>
          <li>OSI-approved license file at the root (MIT, Apache-2.0, ISC, etc.)</li>
          <li>
            <code className="rounded bg-[var(--background)] px-1">package.json</code>{" "}
            with name and description
          </li>
          <li>Code imports <code>@modelcontextprotocol/sdk</code> and registers at least one tool</li>
        </ul>
      </section>
    </Container>
  );
}
