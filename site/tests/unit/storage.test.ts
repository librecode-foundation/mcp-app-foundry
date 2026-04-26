import {
  describe,
  expect,
  it,
  beforeEach,
  afterAll,
  vi,
} from "vitest";
import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";
import { App, Submission } from "@/lib/types";

const ORIGINAL_CWD = process.cwd();
let tmpDir: string;

async function freshTmp(): Promise<string> {
  const d = await fs.mkdtemp(path.join(os.tmpdir(), "mcpapps-test-"));
  await fs.mkdir(path.join(d, "src", "data"), { recursive: true });
  return d;
}

beforeEach(async () => {
  tmpDir = await freshTmp();
  process.chdir(tmpDir);
  vi.resetModules();
});

afterAll(async () => {
  process.chdir(ORIGINAL_CWD);
});

const SAMPLE_APP: App = {
  slug: "test-app",
  name: "Test App",
  tagline: "tag",
  description: "desc",
  category: "developer-tools",
  serverType: "server",
  transports: [],
  tools: [],
  repoUrl: "https://github.com/o/test",
  license: "MIT",
  author: { name: "Owner" },
  stars: 0,
  featured: false,
  approvedAt: "2026-04-26T00:00:00.000Z",
  updatedAt: "2026-04-26T00:00:00.000Z",
};

const SAMPLE_SUB: Submission = {
  id: "uuid-1",
  repoUrl: "https://github.com/o/r",
  submittedBy: { githubLogin: "alice" },
  submittedAt: "2026-04-26T00:00:00.000Z",
  status: "needs_review",
};

describe("storage — apps", () => {
  // SPEC: ADM-REQ-4, DIR-REQ-1
  it("listApps returns [] when file is missing", async () => {
    const { listApps } = await import("@/lib/storage");
    expect(await listApps()).toEqual([]);
  });

  it("saveApp creates the file and listApps reads it back", async () => {
    const { saveApp, listApps } = await import("@/lib/storage");
    await saveApp(SAMPLE_APP);
    const apps = await listApps();
    expect(apps).toHaveLength(1);
    expect(apps[0].slug).toBe("test-app");
  });

  it("saveApp updates an existing slug rather than appending", async () => {
    const { saveApp, listApps } = await import("@/lib/storage");
    await saveApp(SAMPLE_APP);
    await saveApp({ ...SAMPLE_APP, name: "New Name" });
    const apps = await listApps();
    expect(apps).toHaveLength(1);
    expect(apps[0].name).toBe("New Name");
  });

  it("getApp returns null for an unknown slug", async () => {
    const { getApp } = await import("@/lib/storage");
    expect(await getApp("does-not-exist")).toBeNull();
  });
});

describe("storage — submissions", () => {
  // SPEC: SUB-REQ-4, ADM-REQ-3
  it("saveSubmission + listSubmissions roundtrips", async () => {
    const { saveSubmission, listSubmissions } = await import(
      "@/lib/storage"
    );
    await saveSubmission(SAMPLE_SUB);
    const subs = await listSubmissions();
    expect(subs).toHaveLength(1);
    expect(subs[0].id).toBe("uuid-1");
  });

  it("deleteSubmission removes by id", async () => {
    const { saveSubmission, deleteSubmission, listSubmissions } = await import(
      "@/lib/storage"
    );
    await saveSubmission(SAMPLE_SUB);
    await deleteSubmission("uuid-1");
    expect(await listSubmissions()).toEqual([]);
  });
});
