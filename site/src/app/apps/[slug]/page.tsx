import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Star } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { GitHubIcon } from "@/components/ui/icons";
import { getApp, listApps } from "@/lib/storage";
import { siteConfig } from "@/lib/site-config";
import { formatDate } from "@/lib/utils";
import { Metadata } from "next";

export async function generateStaticParams() {
  const apps = await listApps();
  return apps.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const app = await getApp(slug);
  if (!app) return { title: "App not found" };
  return {
    title: app.name,
    description: app.tagline,
    openGraph: {
      title: `${app.name} · ${siteConfig.shortName}`,
      description: app.tagline,
      type: "article",
    },
    alternates: {
      canonical: `/apps/${app.slug}`,
    },
  };
}

const categoryLabel = (id: string) =>
  siteConfig.categories.find((c) => c.id === id)?.label ?? id;

export default async function AppDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const app = await getApp(slug);
  if (!app) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.name,
    description: app.description,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Cross-platform",
    url: `${siteConfig.url}/apps/${app.slug}`,
    codeRepository: app.repoUrl,
    license: app.license,
    programmingLanguage: app.language,
    author: {
      "@type": "Organization",
      name: app.author.name,
      url: app.author.githubLogin
        ? `https://github.com/${app.author.githubLogin}`
        : undefined,
    },
    aggregateRating:
      app.stars > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: 5,
            ratingCount: app.stars,
          }
        : undefined,
  };

  return (
    <Container className="py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Link
        href="/apps"
        className="inline-flex items-center gap-1 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="size-3.5" />
        All apps
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_280px]">
        <article className="space-y-8">
          <header className="space-y-4">
            <div className="flex items-center gap-4">
              {app.author.avatarUrl && (
                <Image
                  src={app.author.avatarUrl}
                  alt={app.author.name}
                  width={56}
                  height={56}
                  className="size-14 rounded-full bg-[var(--muted)]"
                />
              )}
              <div>
                <h1 className="text-3xl font-bold tracking-tight">{app.name}</h1>
                <p className="text-[var(--muted-foreground)]">
                  by{" "}
                  {app.author.githubLogin ? (
                    <a
                      href={`https://github.com/${app.author.githubLogin}`}
                      className="hover:text-[var(--foreground)]"
                      target="_blank"
                      rel="noreferrer"
                    >
                      {app.author.name}
                    </a>
                  ) : (
                    app.author.name
                  )}
                </p>
              </div>
            </div>
            <p className="text-lg text-[var(--foreground)]/90">{app.tagline}</p>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">{categoryLabel(app.category)}</Badge>
              <Badge variant="outline">{app.serverType}</Badge>
              {app.transports.map((t) => (
                <Badge key={t} variant="outline">
                  {t}
                </Badge>
              ))}
              <Badge variant="outline">{app.license}</Badge>
              {app.language && <Badge variant="outline">{app.language}</Badge>}
            </div>
          </header>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold">About</h2>
            <p className="prose-app whitespace-pre-line text-[var(--foreground)]/90">
              {app.description}
            </p>
          </section>

          {app.installCommand && (
            <section className="space-y-3">
              <h2 className="text-xl font-semibold">Install</h2>
              <pre className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--muted)] p-4 font-mono text-sm">
                <code>{app.installCommand}</code>
              </pre>
            </section>
          )}

          {app.tools.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xl font-semibold">
                Tools{" "}
                <span className="text-sm font-normal text-[var(--muted-foreground)]">
                  ({app.tools.length})
                </span>
              </h2>
              <ul className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)] bg-[var(--card)]">
                {app.tools.map((t) => (
                  <li key={t.name} className="flex flex-col gap-1 px-4 py-3">
                    <code className="text-sm font-semibold">{t.name}</code>
                    {t.description && (
                      <span className="text-sm text-[var(--muted-foreground)]">
                        {t.description}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <aside className="space-y-4">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 text-sm">
            <dl className="space-y-3">
              <Stat label="Repository">
                <a
                  href={app.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline"
                >
                  <GitHubIcon className="size-3.5" />
                  GitHub
                  <ExternalLink className="size-3" />
                </a>
              </Stat>
              {app.homepage && (
                <Stat label="Homepage">
                  <a
                    href={app.homepage}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline"
                  >
                    {new URL(app.homepage).hostname}
                    <ExternalLink className="size-3" />
                  </a>
                </Stat>
              )}
              {app.packageName && (
                <Stat label="Package">
                  <code className="text-xs">{app.packageName}</code>
                </Stat>
              )}
              <Stat label="License">{app.license}</Stat>
              {app.stars > 0 && (
                <Stat label="Stars">
                  <span className="inline-flex items-center gap-1">
                    <Star className="size-3.5" /> {app.stars.toLocaleString()}
                  </span>
                </Stat>
              )}
              <Stat label="Listed">{formatDate(app.approvedAt)}</Stat>
              <Stat label="Updated">{formatDate(app.updatedAt)}</Stat>
            </dl>
          </div>
          <Button asChild variant="outline" className="w-full">
            <a href={app.repoUrl} target="_blank" rel="noreferrer">
              <GitHubIcon className="size-4" />
              View on GitHub
            </a>
          </Button>
        </aside>
      </div>
    </Container>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-xs uppercase tracking-wider text-[var(--muted-foreground)]">
        {label}
      </dt>
      <dd className="truncate text-right">{children}</dd>
    </div>
  );
}
