import path from "node:path";
import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { searchApps } from "@/lib/search";
import { App, AppCategory, ServerType } from "@/lib/types";

const featurePath = path.resolve(__dirname, "../features/directory.feature");
const feature = await loadFeature(featurePath);

const REGISTRY: App[] = [
  app("filesys", "Filesystem", "developer-tools", 1000, "2026-04-01T00:00:00Z", ["read_file"]),
  app("postgres", "Postgres", "data", 500, "2026-04-05T00:00:00Z", ["query"]),
  app("hello", "Hello", "other", 5, "2026-04-10T00:00:00Z", ["greet"]),
  app("github", "GitHub", "developer-tools", 12000, "2026-04-15T00:00:00Z", ["list_repos"]),
];

function app(
  slug: string,
  name: string,
  category: AppCategory,
  stars: number,
  approvedAt: string,
  toolNames: string[],
): App {
  return App.parse({
    slug,
    name,
    tagline: `${name} tagline`,
    description: `${name} description`,
    category,
    serverType: "server" as ServerType,
    transports: ["stdio"],
    tools: toolNames.map((t) => ({ name: t })),
    repoUrl: `https://github.com/o/${slug}`,
    license: "MIT",
    author: { name: "owner" },
    stars,
    featured: false,
    approvedAt,
    updatedAt: approvedAt,
  });
}

describeFeature(feature, ({ Background, Scenario }) => {
  let results: App[] = [];

  Background(({ Given }) => {
    Given("the seeded registry of 4 apps", () => {
      if (REGISTRY.length !== 4)
        throw new Error(`fixture has ${REGISTRY.length} apps, expected 4`);
    });
  });

  Scenario("DIR-REQ-2.1 — Search matches by name", ({ When, Then, And }) => {
    When(`I search with q="filesystem"`, () => {
      results = searchApps(REGISTRY, { q: "filesystem" });
    });
    Then("the result count is 1", () => {
      if (results.length !== 1) throw new Error(`got ${results.length}`);
    });
    And(`the first result has slug "filesys"`, () => {
      if (results[0].slug !== "filesys") throw new Error(results[0].slug);
    });
  });

  Scenario("DIR-REQ-2.2 — Search matches by tool name", ({ When, Then, And }) => {
    When(`I search with q="read_file"`, () => {
      results = searchApps(REGISTRY, { q: "read_file" });
    });
    Then("the result count is 1", () => {
      if (results.length !== 1) throw new Error(`got ${results.length}`);
    });
    And(`the first result has slug "filesys"`, () => {
      if (results[0].slug !== "filesys") throw new Error(results[0].slug);
    });
  });

  Scenario("DIR-REQ-2.3 — No matches", ({ When, Then }) => {
    When(`I search with q="xyzzy"`, () => {
      results = searchApps(REGISTRY, { q: "xyzzy" });
    });
    Then("the result count is 0", () => {
      if (results.length !== 0) throw new Error(`got ${results.length}`);
    });
  });

  Scenario("DIR-REQ-3.1 — Filter by category", ({ When, Then, And }) => {
    When(`I search with category="data"`, () => {
      results = searchApps(REGISTRY, { category: "data" });
    });
    Then("the result count is 1", () => {
      if (results.length !== 1) throw new Error(`got ${results.length}`);
    });
    And(`the first result has slug "postgres"`, () => {
      if (results[0].slug !== "postgres") throw new Error(results[0].slug);
    });
  });

  Scenario("DIR-REQ-3.2 — Filter by server type with no matches", ({ When, Then }) => {
    When(`I search with serverType="client"`, () => {
      results = searchApps(REGISTRY, { serverType: "client" });
    });
    Then("the result count is 0", () => {
      if (results.length !== 0) throw new Error(`got ${results.length}`);
    });
  });

  Scenario("DIR-REQ-4.1 — Default sort is most recent", ({ When, Then }) => {
    When(`I search with no options`, () => {
      results = searchApps(REGISTRY, {});
    });
    Then(`the first result has slug "github"`, () => {
      // github approvedAt is 2026-04-15, the most recent
      if (results[0].slug !== "github") throw new Error(results[0].slug);
    });
  });

  Scenario("DIR-REQ-4.2 — Sort by stars", ({ When, Then, And }) => {
    When(`I search with sort="stars"`, () => {
      results = searchApps(REGISTRY, { sort: "stars" });
    });
    Then(`the first result has slug "github"`, () => {
      if (results[0].slug !== "github") throw new Error(results[0].slug);
    });
    And(`the last result has slug "hello"`, () => {
      if (results[results.length - 1].slug !== "hello")
        throw new Error(results[results.length - 1].slug);
    });
  });
});
