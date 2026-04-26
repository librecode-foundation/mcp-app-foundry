import { describe, expect, it } from "vitest";
import {
  cn,
  formatDate,
  parseGitHubUrl,
  slugify,
} from "@/lib/utils";

describe("slugify", () => {
  // SPEC: CLI-REQ-3, ADM-REQ-4
  it("lowercases and replaces spaces with hyphens", () => {
    expect(slugify("My Awesome App")).toBe("my-awesome-app");
  });
  it("strips non-alphanumeric characters", () => {
    expect(slugify("foo@bar/baz!")).toBe("foobarbaz");
  });
  it("collapses repeated hyphens", () => {
    expect(slugify("foo--bar---baz")).toBe("foo-bar-baz");
  });
  it("trims leading and trailing hyphens", () => {
    expect(slugify("-foo-bar-")).toBe("foo-bar");
  });
  it("returns empty string for empty input", () => {
    expect(slugify("")).toBe("");
  });
});

describe("parseGitHubUrl", () => {
  // SPEC: SUB-REQ-2.1, SUB-REQ-2.2
  it("parses owner/repo from a standard URL", () => {
    expect(parseGitHubUrl("https://github.com/owner/repo")).toEqual({
      owner: "owner",
      repo: "repo",
    });
  });
  it("strips a trailing .git", () => {
    expect(parseGitHubUrl("https://github.com/owner/repo.git")).toEqual({
      owner: "owner",
      repo: "repo",
    });
  });
  it("accepts www.github.com host", () => {
    expect(parseGitHubUrl("https://www.github.com/owner/repo")).toEqual({
      owner: "owner",
      repo: "repo",
    });
  });
  it("rejects non-github hosts", () => {
    expect(parseGitHubUrl("https://gitlab.com/owner/repo")).toBeNull();
  });
  it("rejects malformed URLs", () => {
    expect(parseGitHubUrl("not-a-url")).toBeNull();
  });
  it("rejects URLs with no repo", () => {
    expect(parseGitHubUrl("https://github.com/owner")).toBeNull();
  });
});

describe("formatDate", () => {
  it("renders ISO dates as Mon DD, YYYY", () => {
    const out = formatDate("2026-04-26T12:00:00.000Z");
    expect(out).toMatch(/Apr (25|26), 2026/); // accept timezone wiggle
  });
});

describe("cn", () => {
  it("merges class strings and dedupes tailwind conflicts", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
  });
  it("filters falsy values", () => {
    expect(cn("a", false, undefined, null, "b")).toBe("a b");
  });
});
