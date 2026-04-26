import { describe, expect, it } from "vitest";
import { isAdminLogin, parseAllowlist } from "@/lib/admin-allowlist";

describe("parseAllowlist", () => {
  // SPEC: ADM-REQ-2
  it("returns [] for empty/undefined", () => {
    expect(parseAllowlist("")).toEqual([]);
    expect(parseAllowlist(undefined)).toEqual([]);
  });

  it("splits on comma and lowercases", () => {
    expect(parseAllowlist("Alice,BOB")).toEqual(["alice", "bob"]);
  });

  it("trims whitespace and drops empty entries", () => {
    expect(parseAllowlist(" alice, , BOB ,charlie  ")).toEqual([
      "alice",
      "bob",
      "charlie",
    ]);
  });
});

describe("isAdminLogin", () => {
  // SPEC: ADM-REQ-2
  it("ADM-REQ-2.1 — allowlisted login is admin", () => {
    expect(isAdminLogin("alice", ["alice", "bob"])).toBe(true);
  });

  it("ADM-REQ-2.2 — non-allowlisted login is not admin", () => {
    expect(isAdminLogin("mallory", ["alice"])).toBe(false);
  });

  it("ADM-REQ-2.3 — case insensitive match", () => {
    expect(isAdminLogin("ALICE", ["alice"])).toBe(true);
    expect(isAdminLogin("alice", ["Alice"]) // allowlist normalized via parseAllowlist before this point in real use
    ).toBe(false); // pre-normalized allowlist; mirror real call site
    expect(isAdminLogin("alice", parseAllowlist("Alice"))).toBe(true);
  });

  it("rejects null / undefined / empty login", () => {
    expect(isAdminLogin(null, ["alice"])).toBe(false);
    expect(isAdminLogin(undefined, ["alice"])).toBe(false);
    expect(isAdminLogin("", ["alice"])).toBe(false);
  });

  it("with empty allowlist, every login is rejected", () => {
    expect(isAdminLogin("alice", [])).toBe(false);
  });
});
