import "server-only";
import { Octokit } from "@octokit/rest";

const APPROVED_LICENSES = new Set([
  "mit",
  "apache-2.0",
  "bsd-3-clause",
  "bsd-2-clause",
  "isc",
  "mpl-2.0",
  "0bsd",
  "unlicense",
]);

export type RepoInfo = {
  owner: string;
  repo: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  defaultBranch: string;
  language: string | null;
  stars: number;
  license: { spdxId: string | null; name: string | null } | null;
  isPrivate: boolean;
  isArchived: boolean;
  pushedAt: string | null;
  topics: string[];
  owner_login: string;
  owner_avatar: string;
};

export type AnalysisSnapshot = {
  repo: RepoInfo;
  hasPackageJson: boolean;
  packageName?: string;
  packageDescription?: string;
  packageLicense?: string;
  importsMcpSdk: boolean;
  hasToolRegistration: boolean;
  hasReadme: boolean;
  rawIssues: string[];
};

function client() {
  const token = process.env.GITHUB_API_TOKEN;
  return new Octokit({ auth: token, userAgent: "mcpappsfoundry/1.0" });
}

export function isApprovedLicense(spdxId: string | null | undefined): boolean {
  if (!spdxId) return false;
  return APPROVED_LICENSES.has(spdxId.toLowerCase());
}

export async function fetchRepo(owner: string, repo: string): Promise<RepoInfo> {
  const gh = client();
  const { data } = await gh.repos.get({ owner, repo });
  return {
    owner,
    repo,
    fullName: data.full_name,
    description: data.description,
    htmlUrl: data.html_url,
    homepage: data.homepage,
    defaultBranch: data.default_branch,
    language: data.language,
    stars: data.stargazers_count,
    license: data.license
      ? { spdxId: data.license.spdx_id, name: data.license.name }
      : null,
    isPrivate: data.private,
    isArchived: data.archived,
    pushedAt: data.pushed_at,
    topics: data.topics ?? [],
    owner_login: data.owner.login,
    owner_avatar: data.owner.avatar_url,
  };
}

async function tryFetchFile(
  gh: Octokit,
  owner: string,
  repo: string,
  path: string,
): Promise<string | null> {
  try {
    const { data } = await gh.repos.getContent({ owner, repo, path });
    if (Array.isArray(data) || data.type !== "file") return null;
    if (!("content" in data)) return null;
    return Buffer.from(data.content, "base64").toString("utf8");
  } catch {
    return null;
  }
}

async function searchCode(
  gh: Octokit,
  owner: string,
  repo: string,
  needle: string,
): Promise<boolean> {
  try {
    const { data } = await gh.search.code({
      q: `${needle} repo:${owner}/${repo}`,
      per_page: 1,
    });
    return data.total_count > 0;
  } catch {
    return false;
  }
}

export async function analyzeRepo(
  owner: string,
  repo: string,
): Promise<AnalysisSnapshot> {
  const gh = client();
  const rawIssues: string[] = [];

  const repoInfo = await fetchRepo(owner, repo);

  if (repoInfo.isPrivate) rawIssues.push("Repository is private");
  if (repoInfo.isArchived) rawIssues.push("Repository is archived");

  const pkgRaw = await tryFetchFile(gh, owner, repo, "package.json");
  let pkg: Record<string, unknown> | null = null;
  if (pkgRaw) {
    try {
      pkg = JSON.parse(pkgRaw);
    } catch {
      rawIssues.push("package.json could not be parsed as JSON");
    }
  }

  const readme = await tryFetchFile(gh, owner, repo, "README.md");

  // Heuristics
  const importsMcpSdk =
    (pkgRaw?.includes("@modelcontextprotocol/sdk") ?? false) ||
    (await searchCode(gh, owner, repo, '"@modelcontextprotocol/sdk"'));

  const hasToolRegistration =
    (await searchCode(gh, owner, repo, "registerTool")) ||
    (await searchCode(gh, owner, repo, "server.tool"));

  return {
    repo: repoInfo,
    hasPackageJson: !!pkgRaw,
    packageName: pkg && typeof pkg.name === "string" ? pkg.name : undefined,
    packageDescription:
      pkg && typeof pkg.description === "string" ? pkg.description : undefined,
    packageLicense:
      pkg && typeof pkg.license === "string" ? pkg.license : undefined,
    importsMcpSdk,
    hasToolRegistration,
    hasReadme: !!readme,
    rawIssues,
  };
}
