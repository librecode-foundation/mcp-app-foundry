import "server-only";
import {
  AnalysisSnapshot,
  isApprovedLicense,
  analyzeRepo,
} from "./github";
import { Review, ReviewCheck, ReviewStatus } from "./types";

export type AnalyzedReview = {
  review: Review;
  snapshot: AnalysisSnapshot;
};

export async function reviewRepo(
  owner: string,
  repo: string,
): Promise<AnalyzedReview> {
  const snapshot = await analyzeRepo(owner, repo);
  const checks: ReviewCheck[] = [];
  const errors: string[] = [];
  const warnings: string[] = [];

  // Repo accessible
  if (snapshot.repo.isPrivate) {
    checks.push({
      id: "repo-public",
      label: "Repository is public",
      result: "fail",
    });
    errors.push("Repository must be public on GitHub.");
  } else {
    checks.push({
      id: "repo-public",
      label: "Repository is public",
      result: "pass",
    });
  }

  // Not archived
  if (snapshot.repo.isArchived) {
    checks.push({
      id: "repo-active",
      label: "Repository is not archived",
      result: "warn",
    });
    warnings.push(
      "Repository is archived — listings should be actively maintained.",
    );
  } else {
    checks.push({
      id: "repo-active",
      label: "Repository is not archived",
      result: "pass",
    });
  }

  // License
  const spdx = snapshot.repo.license?.spdxId ?? snapshot.packageLicense ?? null;
  if (isApprovedLicense(spdx)) {
    checks.push({
      id: "license",
      label: `OSI-approved license (${spdx})`,
      result: "pass",
    });
  } else {
    checks.push({
      id: "license",
      label: "OSI-approved license",
      result: "fail",
      detail: spdx ?? "no license detected",
    });
    errors.push(
      spdx
        ? `License "${spdx}" is not on the approved list (MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, MPL-2.0, 0BSD, Unlicense).`
        : "No license file detected. Add an OSI-approved license to the repo root.",
    );
  }

  // package.json
  if (snapshot.hasPackageJson) {
    checks.push({
      id: "manifest",
      label: "Has package.json manifest",
      result: "pass",
    });
  } else {
    checks.push({
      id: "manifest",
      label: "Has package.json manifest",
      result: "fail",
    });
    errors.push("package.json not found at the repository root.");
  }

  // MCP SDK import
  if (snapshot.importsMcpSdk) {
    checks.push({
      id: "mcp-sdk",
      label: "Imports @modelcontextprotocol/sdk",
      result: "pass",
    });
  } else {
    checks.push({
      id: "mcp-sdk",
      label: "Imports @modelcontextprotocol/sdk",
      result: "fail",
    });
    errors.push(
      "Could not detect any imports of @modelcontextprotocol/sdk in the repo.",
    );
  }

  // Tool registration
  if (snapshot.hasToolRegistration) {
    checks.push({
      id: "tools",
      label: "Registers at least one tool",
      result: "pass",
    });
  } else {
    checks.push({
      id: "tools",
      label: "Registers at least one tool",
      result: "warn",
    });
    warnings.push(
      "Could not auto-detect a registered tool. The reviewer will check manually.",
    );
  }

  // README (recommended)
  if (snapshot.hasReadme) {
    checks.push({
      id: "readme",
      label: "Has README.md",
      result: "pass",
    });
  } else {
    checks.push({
      id: "readme",
      label: "Has README.md",
      result: "warn",
    });
    warnings.push("Add a README.md describing usage and configuration.");
  }

  // Status
  let status: ReviewStatus;
  if (errors.length > 0) {
    status = "rejected";
  } else if (warnings.length > 0) {
    status = "needs_review";
  } else {
    status = "approved";
  }

  return {
    review: {
      status,
      checks,
      warnings,
      errors,
      analyzedAt: new Date().toISOString(),
    },
    snapshot,
  };
}
