"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { fetchRepo } from "@/lib/github";
import { saveApp, getSubmission, saveSubmission, getApp } from "@/lib/storage";
import { App, AppCategory, ServerType, Transport } from "@/lib/types";
import { parseGitHubUrl, slugify } from "@/lib/utils";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user.isAdmin) throw new Error("Not authorized");
  return session;
}

export async function approveSubmission(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id"));
  const sub = await getSubmission(id);
  if (!sub) throw new Error("Submission not found");

  const parsed = parseGitHubUrl(sub.repoUrl);
  if (!parsed) throw new Error("Invalid repo URL");

  // Re-fetch fresh data (stars / description may have changed)
  const repo = await fetchRepo(parsed.owner, parsed.repo);

  const slug =
    String(formData.get("slug") ?? "").trim() ||
    slugify(`${parsed.owner}-${parsed.repo}`);
  if (await getApp(slug)) {
    throw new Error(`Slug "${slug}" already in use`);
  }

  const tagline = String(formData.get("tagline") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const installCommand =
    String(formData.get("installCommand") ?? "").trim() || undefined;
  const packageName =
    String(formData.get("packageName") ?? "").trim() || undefined;
  const category = AppCategory.parse(formData.get("category") ?? "other");
  const serverType = ServerType.parse(formData.get("serverType") ?? "server");
  const transports = (String(formData.get("transports") ?? "stdio")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => Transport.parse(t)) ?? []) as Transport[];
  const featured = formData.get("featured") === "on";

  const now = new Date().toISOString();
  const app: App = App.parse({
    slug,
    name: repo.repo
      .split("-")
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(" "),
    tagline: tagline || repo.description || "",
    description: description || repo.description || "",
    category,
    serverType,
    transports,
    tools: [],
    repoUrl: repo.htmlUrl,
    homepage: repo.homepage || undefined,
    license: repo.license?.spdxId ?? "Unknown",
    language: repo.language ?? undefined,
    author: {
      name: repo.owner_login,
      githubLogin: repo.owner_login,
      avatarUrl: repo.owner_avatar,
    },
    stars: repo.stars,
    installCommand,
    packageName,
    featured,
    approvedAt: now,
    updatedAt: repo.pushedAt ?? now,
  });

  await saveApp(app);
  await saveSubmission({
    ...sub,
    status: "approved",
    approvedSlug: slug,
  });

  revalidatePath("/admin/submissions");
  revalidatePath("/apps");
  revalidatePath(`/apps/${slug}`);
  redirect(`/admin/submissions?approved=${slug}`);
}

export async function rejectSubmission(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id"));
  const reason = String(formData.get("reason") ?? "").trim();
  const sub = await getSubmission(id);
  if (!sub) throw new Error("Submission not found");

  await saveSubmission({
    ...sub,
    status: "rejected",
    rejectionReason: reason || sub.rejectionReason,
  });
  revalidatePath("/admin/submissions");
  redirect("/admin/submissions");
}
