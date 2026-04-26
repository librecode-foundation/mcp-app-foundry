import path from "node:path";
import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { parseGitHubUrl } from "@/lib/utils";

const featurePath = path.resolve(__dirname, "../features/submission.feature");
const feature = await loadFeature(featurePath);

describeFeature(feature, ({ Scenario }) => {
  let result: { owner: string; repo: string } | null = null;

  Scenario(
    "SUB-REQ-2.1 — Non-GitHub URL is rejected at parse",
    ({ When, Then }) => {
      When(`I parse the URL "https://gitlab.com/owner/repo"`, () => {
        result = parseGitHubUrl("https://gitlab.com/owner/repo");
      });
      Then("the parse result is null", () => {
        if (result !== null) throw new Error("expected null");
      });
    },
  );

  Scenario("SUB-REQ-2.2 — Malformed URL is rejected at parse", ({ When, Then }) => {
    When(`I parse the URL "not-a-url"`, () => {
      result = parseGitHubUrl("not-a-url");
    });
    Then("the parse result is null", () => {
      if (result !== null) throw new Error("expected null");
    });
  });

  Scenario(
    "SUB-REQ-2.3 — Valid GitHub URL parses to owner/repo",
    ({ When, Then }) => {
      When(`I parse the URL "https://github.com/owner/repo"`, () => {
        result = parseGitHubUrl("https://github.com/owner/repo");
      });
      Then(`the parse result is owner="owner" repo="repo"`, () => {
        if (!result) throw new Error("got null");
        if (result.owner !== "owner") throw new Error(result.owner);
        if (result.repo !== "repo") throw new Error(result.repo);
      });
    },
  );
});
