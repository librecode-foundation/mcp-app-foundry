import { z } from "zod";

export const ServerType = z.enum(["server", "client", "full-stack"]);
export type ServerType = z.infer<typeof ServerType>;

export const Transport = z.enum(["stdio", "http", "sse", "websocket"]);
export type Transport = z.infer<typeof Transport>;

export const AppCategory = z.enum([
  "developer-tools",
  "productivity",
  "data",
  "ai",
  "communication",
  "search",
  "automation",
  "other",
]);
export type AppCategory = z.infer<typeof AppCategory>;

export const Tool = z.object({
  name: z.string(),
  description: z.string().optional(),
});
export type Tool = z.infer<typeof Tool>;

export const App = z.object({
  slug: z.string(),
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  category: AppCategory,
  serverType: ServerType,
  transports: z.array(Transport).default([]),
  tools: z.array(Tool).default([]),
  repoUrl: z.string().url(),
  homepage: z.string().url().optional(),
  license: z.string(),
  language: z.string().optional(),
  author: z.object({
    name: z.string(),
    githubLogin: z.string().optional(),
    avatarUrl: z.string().url().optional(),
  }),
  stars: z.number().int().nonnegative().default(0),
  installCommand: z.string().optional(),
  packageName: z.string().optional(),
  featured: z.boolean().default(false),
  approvedAt: z.string(),
  updatedAt: z.string(),
});
export type App = z.infer<typeof App>;

export const ReviewStatus = z.enum(["pending", "approved", "needs_review", "rejected"]);
export type ReviewStatus = z.infer<typeof ReviewStatus>;

export const CheckResult = z.enum(["pass", "warn", "fail", "skip"]);
export type CheckResult = z.infer<typeof CheckResult>;

export const ReviewCheck = z.object({
  id: z.string(),
  label: z.string(),
  result: CheckResult,
  detail: z.string().optional(),
});
export type ReviewCheck = z.infer<typeof ReviewCheck>;

export const Review = z.object({
  status: ReviewStatus,
  checks: z.array(ReviewCheck),
  warnings: z.array(z.string()).default([]),
  errors: z.array(z.string()).default([]),
  analyzedAt: z.string(),
});
export type Review = z.infer<typeof Review>;

export const Submission = z.object({
  id: z.string(),
  repoUrl: z.string().url(),
  submittedBy: z.object({
    githubLogin: z.string(),
    name: z.string().optional(),
    email: z.string().optional(),
  }),
  submittedAt: z.string(),
  proposedCategory: AppCategory.optional(),
  notes: z.string().optional(),
  review: Review.optional(),
  status: ReviewStatus,
  approvedSlug: z.string().optional(),
  rejectionReason: z.string().optional(),
});
export type Submission = z.infer<typeof Submission>;

export const SubmissionInput = z.object({
  repoUrl: z.string().url().refine(
    (u) => /^https:\/\/(www\.)?github\.com\/[^/]+\/[^/]+/.test(u),
    "Must be a GitHub repository URL",
  ),
  category: AppCategory.optional(),
  notes: z.string().max(1000).optional(),
  turnstileToken: z.string().optional(),
});
export type SubmissionInput = z.infer<typeof SubmissionInput>;
