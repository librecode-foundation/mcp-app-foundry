import { describe, expect, it, vi, beforeEach } from "vitest";
import type { AnalysisSnapshot } from "@/lib/github";

// Mock lib/github so reviewRepo runs against our snapshot fixtures.
const mocks = vi.hoisted(() => ({
  analyzeRepo: vi.fn<(owner: string, repo: string) => Promise<AnalysisSnapshot>>(),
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

beforeEach(() => {
  mocks.analyzeRepo.mockReset();
});

async function review() {
  const mod = await import("@/lib/review");
  return mod.reviewRepo("o", "r");
}

describe("reviewRepo — status derivation (REV-REQ-8)", () => {
  it("REV-REQ-8.1 — all-pass yields approved", async () => {
    mocks.analyzeRepo.mockResolvedValue(PERFECT);
    const { review: r } = await review();
    expect(r.status).toBe("approved");
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual([]);
  });

  it("REV-REQ-8.2 — any-fail yields rejected", async () => {
    mocks.analyzeRepo.mockResolvedValue({ ...PERFECT, hasPackageJson: false });
    const { review: r } = await review();
    expect(r.status).toBe("rejected");
    expect(r.errors.length).toBeGreaterThan(0);
  });

  it("REV-REQ-8.3 — warn without fail yields needs_review", async () => {
    mocks.analyzeRepo.mockResolvedValue({ ...PERFECT, hasReadme: false });
    const { review: r } = await review();
    expect(r.status).toBe("needs_review");
    expect(r.warnings.length).toBeGreaterThan(0);
  });
});

describe("reviewRepo — license check (REV-REQ-3)", () => {
  it("MIT passes (REV-REQ-3.1)", async () => {
    mocks.analyzeRepo.mockResolvedValue(PERFECT);
    const { review: r } = await review();
    expect(r.checks.find((c) => c.id === "license")?.result).toBe("pass");
  });

  it("GPL-3.0 fails (REV-REQ-3.2)", async () => {
    mocks.analyzeRepo.mockResolvedValue({
      ...PERFECT,
      repo: { ...PERFECT.repo, license: { spdxId: "GPL-3.0", name: "GPL" } },
      packageLicense: "GPL-3.0",
    });
    const { review: r } = await review();
    expect(r.checks.find((c) => c.id === "license")?.result).toBe("fail");
    expect(r.status).toBe("rejected");
  });

  it("no license fails (REV-REQ-3.3)", async () => {
    mocks.analyzeRepo.mockResolvedValue({
      ...PERFECT,
      repo: { ...PERFECT.repo, license: null },
      packageLicense: undefined,
    });
    const { review: r } = await review();
    expect(r.checks.find((c) => c.id === "license")?.result).toBe("fail");
  });
});

describe("reviewRepo — repo accessibility (REV-REQ-1, REV-REQ-2)", () => {
  it("public repo passes (REV-REQ-1.1)", async () => {
    mocks.analyzeRepo.mockResolvedValue(PERFECT);
    const { review: r } = await review();
    expect(r.checks.find((c) => c.id === "repo-public")?.result).toBe("pass");
  });

  it("private repo fails (REV-REQ-1.2)", async () => {
    mocks.analyzeRepo.mockResolvedValue({
      ...PERFECT,
      repo: { ...PERFECT.repo, isPrivate: true },
    });
    const { review: r } = await review();
    expect(r.checks.find((c) => c.id === "repo-public")?.result).toBe("fail");
    expect(r.status).toBe("rejected");
  });

  it("archived repo warns (REV-REQ-2.1)", async () => {
    mocks.analyzeRepo.mockResolvedValue({
      ...PERFECT,
      repo: { ...PERFECT.repo, isArchived: true },
    });
    const { review: r } = await review();
    expect(r.checks.find((c) => c.id === "repo-active")?.result).toBe("warn");
    expect(["needs_review", "rejected"]).toContain(r.status);
  });
});

describe("reviewRepo — manifest and SDK", () => {
  it("missing package.json fails (REV-REQ-4.2)", async () => {
    mocks.analyzeRepo.mockResolvedValue({
      ...PERFECT,
      hasPackageJson: false,
    });
    const { review: r } = await review();
    expect(r.checks.find((c) => c.id === "manifest")?.result).toBe("fail");
  });

  it("no MCP SDK reference fails (REV-REQ-5.2)", async () => {
    mocks.analyzeRepo.mockResolvedValue({ ...PERFECT, importsMcpSdk: false });
    const { review: r } = await review();
    expect(r.checks.find((c) => c.id === "mcp-sdk")?.result).toBe("fail");
    expect(r.status).toBe("rejected");
  });

  it("no tool registration warns (REV-REQ-6.2)", async () => {
    mocks.analyzeRepo.mockResolvedValue({
      ...PERFECT,
      hasToolRegistration: false,
    });
    const { review: r } = await review();
    expect(r.checks.find((c) => c.id === "tools")?.result).toBe("warn");
  });

  it("no README warns (REV-REQ-7.1)", async () => {
    mocks.analyzeRepo.mockResolvedValue({ ...PERFECT, hasReadme: false });
    const { review: r } = await review();
    expect(r.checks.find((c) => c.id === "readme")?.result).toBe("warn");
  });
});
