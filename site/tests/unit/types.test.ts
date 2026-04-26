import { describe, expect, it } from "vitest";
import { App, Submission, SubmissionInput, Review } from "@/lib/types";

describe("App schema", () => {
  // SPEC: domain.md::App invariants
  const valid = {
    slug: "my-app",
    name: "My App",
    tagline: "Does the thing",
    description: "Long description",
    category: "developer-tools",
    serverType: "server",
    transports: ["stdio"],
    tools: [{ name: "do_thing" }],
    repoUrl: "https://github.com/owner/repo",
    license: "MIT",
    author: { name: "Owner" },
    stars: 0,
    featured: false,
    approvedAt: "2026-04-26T00:00:00.000Z",
    updatedAt: "2026-04-26T00:00:00.000Z",
  };

  it("accepts a minimal valid app", () => {
    expect(() => App.parse(valid)).not.toThrow();
  });

  it("rejects an unknown category", () => {
    expect(() => App.parse({ ...valid, category: "made-up" })).toThrow();
  });

  it("rejects an unknown server type", () => {
    expect(() => App.parse({ ...valid, serverType: "blob" })).toThrow();
  });

  it("rejects a non-URL repoUrl", () => {
    expect(() => App.parse({ ...valid, repoUrl: "not-a-url" })).toThrow();
  });

  it("defaults transports/tools/featured/stars when omitted", () => {
    const minimal = { ...valid };
    // Omit defaults
    delete (minimal as Partial<typeof valid>).transports;
    delete (minimal as Partial<typeof valid>).tools;
    delete (minimal as Partial<typeof valid>).stars;
    delete (minimal as Partial<typeof valid>).featured;
    const parsed = App.parse(minimal);
    expect(parsed.transports).toEqual([]);
    expect(parsed.tools).toEqual([]);
    expect(parsed.stars).toBe(0);
    expect(parsed.featured).toBe(false);
  });
});

describe("SubmissionInput schema", () => {
  // SPEC: SUB-REQ-2
  it("accepts a github.com URL", () => {
    const r = SubmissionInput.safeParse({
      repoUrl: "https://github.com/owner/repo",
    });
    expect(r.success).toBe(true);
  });
  it("rejects a non-github URL", () => {
    const r = SubmissionInput.safeParse({
      repoUrl: "https://gitlab.com/owner/repo",
    });
    expect(r.success).toBe(false);
  });
  it("rejects a non-URL string", () => {
    const r = SubmissionInput.safeParse({ repoUrl: "notaurl" });
    expect(r.success).toBe(false);
  });
  it("caps notes at 1000 chars", () => {
    const r = SubmissionInput.safeParse({
      repoUrl: "https://github.com/o/r",
      notes: "x".repeat(1001),
    });
    expect(r.success).toBe(false);
  });
});

describe("Submission and Review schemas", () => {
  it("Submission requires id, repoUrl, submittedBy, submittedAt, status", () => {
    const r = Submission.safeParse({
      id: "abc",
      repoUrl: "https://github.com/o/r",
      submittedBy: { githubLogin: "alice" },
      submittedAt: "2026-04-26T00:00:00.000Z",
      status: "pending",
    });
    expect(r.success).toBe(true);
  });
  it("Review requires status, checks, analyzedAt", () => {
    const r = Review.safeParse({
      status: "approved",
      checks: [],
      errors: [],
      warnings: [],
      analyzedAt: "2026-04-26T00:00:00.000Z",
    });
    expect(r.success).toBe(true);
  });
});
