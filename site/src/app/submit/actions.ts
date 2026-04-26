"use server";

import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { reviewRepo } from "@/lib/review";
import { saveSubmission, getApp } from "@/lib/storage";
import { SubmissionInput, Submission } from "@/lib/types";
import { parseGitHubUrl, slugify } from "@/lib/utils";

export type SubmitFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

export async function submitApp(
  _prev: SubmitFormState,
  formData: FormData,
): Promise<SubmitFormState> {
  // Honeypot
  if (formData.get("company")) {
    return { error: "Submission rejected." };
  }

  const parse = SubmissionInput.safeParse({
    repoUrl: String(formData.get("repoUrl") ?? "").trim(),
    category: formData.get("category")
      ? String(formData.get("category"))
      : undefined,
    notes: formData.get("notes") ? String(formData.get("notes")) : undefined,
  });

  if (!parse.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parse.error.issues) {
      const key = issue.path.join(".") || "_form";
      fieldErrors[key] = issue.message;
    }
    return { fieldErrors };
  }

  const parsed = parseGitHubUrl(parse.data.repoUrl);
  if (!parsed) {
    return { fieldErrors: { repoUrl: "Could not parse GitHub URL" } };
  }

  // Don't allow re-submitting an already-listed slug
  const slug = slugify(`${parsed.owner}-${parsed.repo}`);
  const existing = await getApp(slug);
  if (existing) {
    return {
      error: `${parsed.owner}/${parsed.repo} is already listed at /apps/${existing.slug}.`,
    };
  }

  let analysis;
  try {
    analysis = await reviewRepo(parsed.owner, parsed.repo);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return {
      error: `Could not analyze the repository: ${msg}. Make sure the repo is public and the URL is correct.`,
    };
  }

  const submitter = analysis.snapshot.repo.owner_login;
  const id = randomUUID();
  const submission: Submission = {
    id,
    repoUrl: parse.data.repoUrl,
    submittedBy: { githubLogin: submitter, name: submitter },
    submittedAt: new Date().toISOString(),
    proposedCategory: parse.data.category,
    notes: parse.data.notes,
    review: analysis.review,
    status: analysis.review.status,
    approvedSlug: analysis.review.status === "approved" ? slug : undefined,
  };
  await saveSubmission(submission);

  redirect(`/submit/${id}`);
}
