import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { App, Submission } from "./types";

const DATA_DIR = path.join(process.cwd(), "src", "data");
const APPS_FILE = path.join(DATA_DIR, "apps.json");
const SUBMISSIONS_FILE = path.join(DATA_DIR, "submissions.json");

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw err;
  }
}

async function writeJson(file: string, data: unknown): Promise<void> {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(data, null, 2) + "\n", "utf8");
}

export async function listApps(): Promise<App[]> {
  const raw = await readJson<unknown[]>(APPS_FILE, []);
  return raw.map((a) => App.parse(a));
}

export async function getApp(slug: string): Promise<App | null> {
  const apps = await listApps();
  return apps.find((a) => a.slug === slug) ?? null;
}

export async function saveApp(app: App): Promise<void> {
  const apps = await listApps();
  const idx = apps.findIndex((a) => a.slug === app.slug);
  if (idx >= 0) apps[idx] = app;
  else apps.push(app);
  await writeJson(APPS_FILE, apps);
}

export async function listSubmissions(): Promise<Submission[]> {
  const raw = await readJson<unknown[]>(SUBMISSIONS_FILE, []);
  return raw.map((s) => Submission.parse(s));
}

export async function getSubmission(id: string): Promise<Submission | null> {
  const subs = await listSubmissions();
  return subs.find((s) => s.id === id) ?? null;
}

export async function saveSubmission(sub: Submission): Promise<void> {
  const subs = await listSubmissions();
  const idx = subs.findIndex((s) => s.id === sub.id);
  if (idx >= 0) subs[idx] = sub;
  else subs.push(sub);
  await writeJson(SUBMISSIONS_FILE, subs);
}

export async function deleteSubmission(id: string): Promise<void> {
  const subs = await listSubmissions();
  await writeJson(
    SUBMISSIONS_FILE,
    subs.filter((s) => s.id !== id),
  );
}
