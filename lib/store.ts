import "server-only";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import clients from "@/content/clients.json";
import projects from "@/content/projects.json";
import reviews from "@/content/reviews.json";
import type { ContentName } from "./content";

/**
 * Where admin edits go.
 * With GITHUB_TOKEN + GITHUB_REPO: each save is a commit, and Vercel redeploys from it.
 * Without them, in local development: straight to the files on disk.
 */
const token = process.env.GITHUB_TOKEN;
const repo = process.env.GITHUB_REPO;
const branch = process.env.GITHUB_BRANCH || "main";

export type Mode = "github" | "disk" | "none";
export const mode: Mode = token && repo ? "github" : process.env.NODE_ENV === "development" ? "disk" : "none";

export class StoreError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

const hash = (s: string) => createHash("sha1").update(s).digest("hex");
const local = (p: string) => path.join(/*turbopackIgnore: true*/ process.cwd(), p);

async function gh(file: string, init?: RequestInit) {
  const res = await fetch(`${process.env.GITHUB_API_URL || "https://api.github.com"}/repos/${repo}/contents/${file}${init ? "" : `?ref=${encodeURIComponent(branch)}`}`, {
    ...init,
    cache: "no-store",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
  });
  if (res.ok) return res.json();
  if (res.status === 409 || res.status === 422) throw new StoreError("Someone else saved first. Reload to get their version, then make your change again.", 409);
  if (res.status === 401 || res.status === 403) throw new StoreError("GitHub refused the token. Check GITHUB_TOKEN has Contents read and write on this repository.", 502);
  if (res.status === 404) throw new StoreError("GitHub could not find the repository or file. Check GITHUB_REPO and GITHUB_BRANCH.", 502);
  throw new StoreError(`GitHub answered ${res.status}. Try again in a minute.`, 502);
}

export async function readContent(name: ContentName): Promise<{ data: unknown[]; version: string }> {
  const file = `content/${name}.json`;
  if (mode === "github") {
    const r = await gh(file);
    return { data: JSON.parse(Buffer.from(r.content, "base64").toString("utf8")), version: r.sha };
  }
  if (mode === "none") return { data: { clients, projects, reviews }[name], version: "" }; // read-only copy from the build
  const raw = await readFile(local(file), "utf8");
  return { data: JSON.parse(raw), version: hash(raw) };
}

export async function writeContent(name: ContentName, data: unknown[], version: string): Promise<string> {
  const file = `content/${name}.json`;
  const raw = JSON.stringify(data, null, 2) + "\n";
  if (mode === "github") {
    const r = await gh(file, {
      method: "PUT",
      body: JSON.stringify({ message: `Update ${name} from admin`, content: Buffer.from(raw).toString("base64"), sha: version, branch }),
    });
    return r.content.sha;
  }
  if (mode === "none") throw new StoreError("Saving is not set up. Add GITHUB_TOKEN and GITHUB_REPO in Vercel.", 503);
  if (hash(await readFile(local(file), "utf8")) !== version)
    throw new StoreError("The file changed on disk. Reload, then make your change again.", 409);
  await writeFile(local(file), raw);
  return hash(raw);
}

export async function writeUpload(filename: string, bytes: Buffer): Promise<string> {
  const file = `public/uploads/${filename}`;
  if (mode === "github")
    await gh(file, { method: "PUT", body: JSON.stringify({ message: `Add image ${filename}`, content: bytes.toString("base64"), branch }) });
  else if (mode === "disk") await writeFile(local(file), bytes);
  else throw new StoreError("Saving is not set up. Add GITHUB_TOKEN and GITHUB_REPO in Vercel.", 503);
  return `/uploads/${filename}`;
}
