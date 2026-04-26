export const siteConfig = {
  name: "MCP Apps Foundry",
  shortName: "MCPAppsFoundry",
  domain: "mcpappsfoundry.com",
  url: process.env.SITE_URL ?? "https://mcpappsfoundry.com",
  tagline: "The directory of Model Context Protocol apps",
  description:
    "Discover, install, and ship Model Context Protocol (MCP) servers, clients, and tools — curated and verified.",
  github: "https://github.com/mcpappsfoundry",
  cliPackage: "mcpappfoundry",
  twitter: "@mcpappsfoundry",
  navLinks: [
    { label: "Apps", href: "/apps" },
    { label: "Submit", href: "/submit" },
    { label: "Docs", href: "/docs" },
  ] as const,
  categories: [
    { id: "developer-tools", label: "Developer tools" },
    { id: "productivity", label: "Productivity" },
    { id: "data", label: "Data & analytics" },
    { id: "ai", label: "AI & ML" },
    { id: "communication", label: "Communication" },
    { id: "search", label: "Search" },
    { id: "automation", label: "Automation" },
    { id: "other", label: "Other" },
  ] as const,
};

export type SiteConfig = typeof siteConfig;
