import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { spawnSync } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";

const CLI = path.resolve(__dirname, "../../../cli/bin/index.mjs");

let tmpDir: string;

beforeEach(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "mcpapps-cli-test-"));
});
afterEach(async () => {
  await fs.rm(tmpDir, { recursive: true, force: true });
});

function run(args: string[]) {
  return spawnSync("node", [CLI, ...args], {
    cwd: tmpDir,
    encoding: "utf8",
  });
}

describe("CLI", () => {
  // SPEC: CLI-REQ-1
  it("CLI-REQ-1.1 — no args prints usage and exits 0", () => {
    const r = run([]);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("Usage:");
  });

  it("CLI-REQ-1.2 — --help prints usage", () => {
    const r = run(["--help"]);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("Usage:");
  });

  // SPEC: CLI-REQ-2
  it("CLI-REQ-2.1 — --list shows server-typescript", () => {
    const r = run(["--list"]);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("server-typescript");
  });

  // SPEC: CLI-REQ-3
  it("CLI-REQ-3.1 — valid name scaffolds", async () => {
    const r = run(["new", "my-app"]);
    expect(r.status).toBe(0);
    const pkg = JSON.parse(
      await fs.readFile(path.join(tmpDir, "my-app", "package.json"), "utf8"),
    );
    expect(pkg.name).toBe("my-app");
  });

  it("CLI-REQ-3.2 — uppercase name is rejected", () => {
    const r = run(["new", "MyApp"]);
    expect(r.status).not.toBe(0);
  });

  it("CLI-REQ-3.3 — leading hyphen is rejected", () => {
    const r = run(["new", "-app"]);
    expect(r.status).not.toBe(0);
  });

  // SPEC: CLI-REQ-4
  it("CLI-REQ-4.1 — refuses to overwrite existing directory", async () => {
    await fs.mkdir(path.join(tmpDir, "existing"));
    const r = run(["new", "existing"]);
    expect(r.status).not.toBe(0);
    // Untouched
    const entries = await fs.readdir(path.join(tmpDir, "existing"));
    expect(entries).toEqual([]);
  });

  // SPEC: CLI-REQ-5
  it("CLI-REQ-5.1 — _gitignore renamed to .gitignore", async () => {
    run(["new", "my-app"]);
    const dotgitignore = path
      .join(tmpDir, "my-app", ".gitignore");
    const oldname = path.join(tmpDir, "my-app", "_gitignore");
    expect(await fs.stat(dotgitignore).then(() => true)).toBe(true);
    await expect(fs.stat(oldname)).rejects.toThrow();
  });

  it("CLI-REQ-5.2 — template src/index.ts imports MCP SDK", async () => {
    run(["new", "my-app"]);
    const src = await fs.readFile(
      path.join(tmpDir, "my-app", "src", "index.ts"),
      "utf8",
    );
    expect(src).toContain("@modelcontextprotocol/sdk");
    expect(src).toContain("server.registerTool");
    // Name substitution worked
    expect(src).toContain('name: "my-app"');
  });
});
