import path from "node:path";
import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { vi } from "vitest";
import type { AnalysisSnapshot } from "@/lib/github";
import type { Review } from "@/lib/types";

// Mock @/lib/github so reviewRepo runs against a fixture we control.
const mocks = vi.hoisted(() => ({
  analyzeRepo: vi.fn<(o: string, r: string) => Promise<AnalysisSnapshot>>(),
  isApprovedLicense: (spdx: string | null | undefined) => {
    if (!spdx) return false;
    return [
      "mit",
      "apache-2.0",
      "bsd-3-clause",
      "bsd-2-clause",
      "isc",
      "mpl-2.0",
      "0bsd",
      "unlicense",
    ].includes(spdx.toLowerCase());
  },
}));
vi.mock("@/lib/github", () => mocks);

const featurePath = path.resolve(__dirname, "../features/review.feature");
const feature = await loadFeature(featurePath);

const PERFECT: AnalysisSnapshot = {
  repo: {
    owner: "o",
    repo: "r",
    fullName: "o/r",
    description: "desc",
    htmlUrl: "https://github.com/o/r",
    homepage: null,
    defaultBranch: "main",
    language: "TypeScript",
    stars: 100,
    license: { spdxId: "MIT", name: "MIT License" },
    isPrivate: false,
    isArchived: false,
    pushedAt: "2026-04-25T00:00:00.000Z",
    topics: [],
    owner_login: "o",
    owner_avatar: "https://avatar",
  },
  hasPackageJson: true,
  packageName: "@scope/r",
  packageDescription: "desc",
  packageLicense: "MIT",
  importsMcpSdk: true,
  hasToolRegistration: true,
  hasReadme: true,
  rawIssues: [],
};

// World shared across Given/When/Then within a scenario instance
type World = { snapshot: AnalysisSnapshot; result: { review: Review } | null };
function newWorld(): World {
  return { snapshot: structuredClone(PERFECT), result: null };
}

async function runReview(world: World) {
  mocks.analyzeRepo.mockResolvedValue(world.snapshot);
  const { reviewRepo } = await import("@/lib/review");
  world.result = await reviewRepo("o", "r");
}

function expectCheck(world: World, id: string, want: string) {
  const c = world.result!.review.checks.find((x) => x.id === id);
  if (!c) throw new Error(`Check ${id} not found`);
  if (c.result !== want)
    throw new Error(`Check ${id} expected ${want}, got ${c.result}`);
}
function expectStatus(world: World, status: string) {
  if (world.result!.review.status !== status)
    throw new Error(`Expected status ${status}, got ${world.result!.review.status}`);
}

describeFeature(feature, ({ Background, Scenario }) => {
  let world: World;

  Background(({ Given }) => {
    Given("a baseline analysis snapshot of a public, well-formed MCP repo", () => {
      world = newWorld();
    });
  });

  Scenario("REV-REQ-1.2 — Private repo fails review", ({ Given, When, Then, And }) => {
    Given("the snapshot has the repo flagged private", () => {
      world.snapshot.repo.isPrivate = true;
    });
    When("I run reviewRepo", async () => {
      await runReview(world);
    });
    Then(`the "repo-public" check is "fail"`, () => expectCheck(world, "repo-public", "fail"));
    And(`the review status is "rejected"`, () => expectStatus(world, "rejected"));
  });

  Scenario("REV-REQ-2.1 — Archived repo warns review", ({ Given, When, Then, And }) => {
    Given("the snapshot has the repo flagged archived", () => {
      world.snapshot.repo.isArchived = true;
    });
    When("I run reviewRepo", async () => {
      await runReview(world);
    });
    Then(`the "repo-active" check is "warn"`, () => expectCheck(world, "repo-active", "warn"));
    And(`the review status is "needs_review"`, () => expectStatus(world, "needs_review"));
  });

  Scenario("REV-REQ-3.1 — MIT license passes", ({ When, Then }) => {
    When("I run reviewRepo", async () => {
      await runReview(world);
    });
    Then(`the "license" check is "pass"`, () => expectCheck(world, "license", "pass"));
  });

  Scenario("REV-REQ-3.2 — GPL-3.0 license fails", ({ Given, When, Then, And }) => {
    Given(`the snapshot has SPDX license "GPL-3.0"`, () => {
      world.snapshot.repo.license = { spdxId: "GPL-3.0", name: "GPL-3.0" };
      world.snapshot.packageLicense = "GPL-3.0";
    });
    When("I run reviewRepo", async () => {
      await runReview(world);
    });
    Then(`the "license" check is "fail"`, () => expectCheck(world, "license", "fail"));
    And(`the review status is "rejected"`, () => expectStatus(world, "rejected"));
  });

  Scenario("REV-REQ-3.3 — Missing license fails", ({ Given, When, Then }) => {
    Given("the snapshot has no license at all", () => {
      world.snapshot.repo.license = null;
      world.snapshot.packageLicense = undefined;
    });
    When("I run reviewRepo", async () => {
      await runReview(world);
    });
    Then(`the "license" check is "fail"`, () => expectCheck(world, "license", "fail"));
  });

  Scenario("REV-REQ-4.2 — Missing package.json fails", ({ Given, When, Then, And }) => {
    Given("the snapshot has no package.json", () => {
      world.snapshot.hasPackageJson = false;
    });
    When("I run reviewRepo", async () => {
      await runReview(world);
    });
    Then(`the "manifest" check is "fail"`, () => expectCheck(world, "manifest", "fail"));
    And(`the review status is "rejected"`, () => expectStatus(world, "rejected"));
  });

  Scenario("REV-REQ-5.2 — No MCP SDK reference fails", ({ Given, When, Then, And }) => {
    Given("the snapshot does not import @modelcontextprotocol/sdk", () => {
      world.snapshot.importsMcpSdk = false;
    });
    When("I run reviewRepo", async () => {
      await runReview(world);
    });
    Then(`the "mcp-sdk" check is "fail"`, () => expectCheck(world, "mcp-sdk", "fail"));
    And(`the review status is "rejected"`, () => expectStatus(world, "rejected"));
  });

  Scenario("REV-REQ-6.2 — No tool registration warns", ({ Given, When, Then }) => {
    Given("the snapshot has no tool registration", () => {
      world.snapshot.hasToolRegistration = false;
    });
    When("I run reviewRepo", async () => {
      await runReview(world);
    });
    Then(`the "tools" check is "warn"`, () => expectCheck(world, "tools", "warn"));
  });

  Scenario("REV-REQ-7.1 — No README warns", ({ Given, When, Then }) => {
    Given("the snapshot has no README", () => {
      world.snapshot.hasReadme = false;
    });
    When("I run reviewRepo", async () => {
      await runReview(world);
    });
    Then(`the "readme" check is "warn"`, () => expectCheck(world, "readme", "warn"));
  });

  Scenario("REV-REQ-8.1 — All-pass yields approved", ({ When, Then }) => {
    When("I run reviewRepo", async () => {
      await runReview(world);
    });
    Then(`the review status is "approved"`, () => expectStatus(world, "approved"));
  });

  Scenario("REV-REQ-8.3 — Warn-no-fail yields needs_review", ({ Given, When, Then }) => {
    Given("the snapshot has no README", () => {
      world.snapshot.hasReadme = false;
    });
    When("I run reviewRepo", async () => {
      await runReview(world);
    });
    Then(`the review status is "needs_review"`, () => expectStatus(world, "needs_review"));
  });
});
