import path from "node:path";
import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { isAdminLogin, parseAllowlist } from "@/lib/admin-allowlist";

const featurePath = path.resolve(__dirname, "../features/admin.feature");
const feature = await loadFeature(featurePath);

describeFeature(feature, ({ Scenario }) => {
  let allowlist: string[] = [];
  let result: boolean = false;

  function bind({
    Given,
    When,
    Then,
  }: {
    Given: (text: string, fn: (ctx: unknown, raw: string) => void) => void;
    When: (text: string, fn: (ctx: unknown, login: string) => void) => void;
    Then: (text: string, fn: (ctx: unknown, expected: boolean) => void) => void;
  }) {
    Given("the allowlist is {string}", (_ctx, raw: string) => {
      allowlist = parseAllowlist(raw);
    });
    When("I check whether {string} is admin", (_ctx, login: string) => {
      result = isAdminLogin(login || null, allowlist);
    });
    Then("the result is {boolean}", (_ctx, expected: boolean) => {
      if (result !== expected)
        throw new Error(`expected ${expected}, got ${result}`);
    });
  }

  Scenario("ADM-REQ-2.1 — Allowlisted login is admin", bind);
  Scenario("ADM-REQ-2.2 — Non-allowlisted login is not admin", bind);
  Scenario("ADM-REQ-2.3 — Allowlist is case insensitive", bind);
  Scenario("ADM-REQ-2.4 — Empty allowlist rejects everyone", bind);
  Scenario("ADM-REQ-2.5 — Empty login is never admin", bind);
});
