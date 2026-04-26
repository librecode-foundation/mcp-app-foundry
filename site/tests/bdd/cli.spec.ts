import path from "node:path";
import { promises as fs } from "node:fs";
import os from "node:os";
import { spawnSync, type SpawnSyncReturns } from "node:child_process";
import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { afterAll } from "vitest";

const CLI = path.resolve(__dirname, "../../../cli/bin/index.mjs");
const featurePath = path.resolve(__dirname, "../features/cli.feature");
const feature = await loadFeature(featurePath);

let tmpDir: string;
let result: SpawnSyncReturns<string> | null = null;

function runCLI(argline: string) {
  const args = argline.match(/(?:[^\s"]+|"[^"]*")+/g) ?? [];
  return spawnSync(
    "node",
    [CLI, ...args.map((a) => a.replace(/^"(.*)"$/, "$1"))],
    {
      cwd: tmpDir,
      encoding: "utf8",
    },
  );
}

async function makeTmp() {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "mcpapps-bdd-cli-"));
}

async function cleanupTmp() {
  if (tmpDir) await fs.rm(tmpDir, { recursive: true, force: true });
}

describeFeature(feature, ({ Scenario, BeforeEachScenario }) => {
  BeforeEachScenario(async () => {
    result = null;
    await makeTmp();
  });
  afterAll(async () => {
    await cleanupTmp();
  });

  Scenario("CLI-REQ-1.1 — No args prints usage", ({ When, Then, And }) => {
    When("I run the CLI with no arguments", () => {
      result = runCLI("");
    });
    Then("the exit code is 0", () => {
      if (result!.status !== 0) throw new Error(`status ${result!.status}`);
    });
    And(`the stdout contains "Usage:"`, () => {
      if (!result!.stdout.includes("Usage:"))
        throw new Error("missing 'Usage:'");
    });
  });

  Scenario("CLI-REQ-1.2 — --help prints usage", ({ When, Then, And }) => {
    When(`I run the CLI with "--help"`, () => {
      result = runCLI("--help");
    });
    Then("the exit code is 0", () => {
      if (result!.status !== 0) throw new Error(`status ${result!.status}`);
    });
    And(`the stdout contains "Usage:"`, () => {
      if (!result!.stdout.includes("Usage:"))
        throw new Error("missing 'Usage:'");
    });
  });

  Scenario("CLI-REQ-2.1 — --list shows server-typescript", ({ When, Then, And }) => {
    When(`I run the CLI with "--list"`, () => {
      result = runCLI("--list");
    });
    Then("the exit code is 0", () => {
      if (result!.status !== 0) throw new Error(`status ${result!.status}`);
    });
    And(`the stdout contains "server-typescript"`, () => {
      if (!result!.stdout.includes("server-typescript"))
        throw new Error("missing 'server-typescript'");
    });
  });

  Scenario("CLI-REQ-3.1 — Valid name scaffolds", ({ When, Then, And }) => {
    When(`I run the CLI with "new my-app"`, () => {
      result = runCLI("new my-app");
    });
    Then("the exit code is 0", () => {
      if (result!.status !== 0) throw new Error(`status ${result!.status}`);
    });
    And(`the file "my-app/package.json" exists`, async () => {
      await fs.stat(path.join(tmpDir, "my-app/package.json"));
    });
    And(`the file "my-app/package.json" contains "\\"name\\": \\"my-app\\""`, async () => {
      const text = await fs.readFile(
        path.join(tmpDir, "my-app/package.json"),
        "utf8",
      );
      if (!text.includes(`"name": "my-app"`))
        throw new Error("name placeholder not substituted");
    });
  });

  Scenario("CLI-REQ-3.2 — Uppercase name is rejected", ({ When, Then }) => {
    When(`I run the CLI with "new MyApp"`, () => {
      result = runCLI("new MyApp");
    });
    Then("the exit code is non-zero", () => {
      if (result!.status === 0) throw new Error("expected non-zero exit");
    });
  });

  Scenario("CLI-REQ-3.3 — Leading hyphen is rejected", ({ When, Then }) => {
    When(`I run the CLI with "new -app"`, () => {
      result = runCLI("new -app");
    });
    Then("the exit code is non-zero", () => {
      if (result!.status === 0) throw new Error("expected non-zero exit");
    });
  });

  Scenario("CLI-REQ-4.1 — Refuses to overwrite an existing directory", ({ Given, When, Then }) => {
    Given(`a directory "existing" exists in the cwd`, async () => {
      await fs.mkdir(path.join(tmpDir, "existing"));
    });
    When(`I run the CLI with "new existing"`, () => {
      result = runCLI("new existing");
    });
    Then("the exit code is non-zero", () => {
      if (result!.status === 0) throw new Error("expected non-zero exit");
    });
  });

  Scenario("CLI-REQ-5.1 — _gitignore is renamed to .gitignore", ({ When, Then, And }) => {
    When(`I run the CLI with "new my-app"`, () => {
      result = runCLI("new my-app");
    });
    Then(`the file "my-app/.gitignore" exists`, async () => {
      await fs.stat(path.join(tmpDir, "my-app/.gitignore"));
    });
    And(`the file "my-app/_gitignore" does not exist`, async () => {
      await fs.stat(path.join(tmpDir, "my-app/_gitignore")).then(
        () => {
          throw new Error("_gitignore should not exist");
        },
        () => {
          /* expected */
        },
      );
    });
  });

  Scenario("CLI-REQ-5.2 — Template references the MCP SDK", ({ When, Then, And }) => {
    When(`I run the CLI with "new my-app"`, () => {
      result = runCLI("new my-app");
    });
    Then(`the file "my-app/src/index.ts" contains "@modelcontextprotocol/sdk"`, async () => {
      const text = await fs.readFile(
        path.join(tmpDir, "my-app/src/index.ts"),
        "utf8",
      );
      if (!text.includes("@modelcontextprotocol/sdk"))
        throw new Error("missing SDK import");
    });
    And(`the file "my-app/src/index.ts" contains "server.registerTool"`, async () => {
      const text = await fs.readFile(
        path.join(tmpDir, "my-app/src/index.ts"),
        "utf8",
      );
      if (!text.includes("server.registerTool"))
        throw new Error("missing server.registerTool");
    });
  });
});
