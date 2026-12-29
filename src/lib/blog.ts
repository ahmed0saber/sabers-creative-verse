// Blog posts: Markdown files in content/blog, written by hand or through
// Pages CMS (see .pages.yml). The file name is the URL: my-post.md → /blog/my-post/.
// Server-only: read at build time, nothing here reaches the browser.
import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { parse } from "yaml";

const postsDir = path.join(process.cwd(), "content", "blog");
const FRONT_MATTER = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/;
const WORDS_PER_MINUTE = 200;

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  /** ISO day, e.g. "2026-12-29". */
  date: string;
  tags: string[];
  cover?: string;
  readTime: string;
  html: string;
}

// Errors name the file, because the build log is where a bad post shows up.
const readPost = (file: string): BlogPost | null => {
  const match = FRONT_MATTER.exec(fs.readFileSync(path.join(postsDir, file), "utf8"));
  if (!match) throw new Error(`content/blog/${file}: missing front matter`);

  const data = parse(match[1]) ?? {};
  if (data.draft === true) return null;

  for (const field of ["title", "description", "date"]) {
    if (!data[field]) throw new Error(`content/blog/${file}: "${field}" is required`);
  }
  const date = String(data.date).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    throw new Error(`content/blog/${file}: "date" must look like 2026-12-29`);
  }

  const body = match[2];
  const words = body.split(/\s+/).filter(Boolean).length;
  return {
    slug: file.replace(/\.md$/, ""),
    title: String(data.title),
    description: String(data.description),
    date,
    tags: (data.tags ?? []).map(String),
    cover: data.cover || undefined,
    readTime: `${Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))} min read`,
    // Raw HTML is kept: only people with write access to the repo author posts.
    html: marked.parse(body, { async: false }),
  };
};

/** Published posts, newest first. Drafts are left out. */
export const getPosts = (): BlogPost[] => {
  if (!fs.existsSync(postsDir)) return [];
  return fs
    .readdirSync(postsDir)
    .filter((file) => file.endsWith(".md"))
    .map(readPost)
    .filter((post) => post !== null)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
};

export const formatPostDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
