// Open roles, one markdown file each in content/careers/: the file's name is
// the role's address (research-engineer-environments.md is
// /careers/research-engineer-environments/), its frontmatter the facts, its
// text the page. content/careers/_template.md is a blank one to copy; files
// starting with _ are not published.
//
// The careers page, each role's page (app/careers/[slug]) and the company
// page all read from here. Server only: it reads the files at build time.
//
// PLACEHOLDER roles: the four files stand in for the real openings.

import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

export type Role = {
  slug: string;
  title: string;
  team: string;
  // As shown, e.g. "London" or "London or remote".
  location: string;
  // Open to people working remotely (in the UK and Europe).
  remote: boolean;
  posted: string; // ISO date
  // One or two sentences: the job, in plain words.
  summary: string;
  // The page's text, as HTML.
  html: string;
};

const DIR = path.join(process.cwd(), "content/careers");

// The frontmatter: one "key: value" a line between --- rules; quotes
// optional, # starts a comment line.
function frontmatter(file: string, source: string) {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(source.replace(/\r\n/g, "\n"));
  if (!match) throw new Error(`${file}: no frontmatter between --- lines at the top`);
  const data: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const i = line.indexOf(":");
    if (i < 0) throw new Error(`${file}: "${line}" isn't "key: value"`);
    data[line.slice(0, i).trim()] = line
      .slice(i + 1)
      .trim()
      .replace(/^(["'])(.*)\1$/, "$2");
  }
  return { data, body: match[2] };
}

function read(file: string): Role {
  const { data, body } = frontmatter(file, fs.readFileSync(path.join(DIR, file), "utf8"));
  for (const key of ["title", "team", "location", "posted", "summary"]) {
    if (!data[key]) throw new Error(`content/careers/${file}: "${key}" is missing from the frontmatter`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.posted)) {
    throw new Error(`content/careers/${file}: "posted" should be a date like 2026-12-01`);
  }
  return {
    slug: file.replace(/\.md$/, ""),
    title: data.title,
    team: data.team,
    location: data.location,
    remote: data.remote === "true",
    posted: data.posted,
    summary: data.summary,
    html: marked.parse(body, { async: false }),
  };
}

// Newest first; on the same day, by title. Read once for a build; read afresh
// on every request in development, so an edited file shows on reload.
let cache: Role[] | undefined;

export function getRoles(): Role[] {
  if (cache) return cache;
  const roles = fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map(read)
    .sort((a, b) => b.posted.localeCompare(a.posted) || a.title.localeCompare(b.title));
  if (process.env.NODE_ENV === "production") cache = roles;
  return roles;
}

export const findRole = (slug: string) => getRoles().find((r) => r.slug === slug);

export const roleHref = (role: Role) => `/careers/${role.slug}/`;

// How hiring goes, in order. PLACEHOLDER: confirm the steps and the times.
export const HIRING_STEPS = [
  { title: "Apply", text: "Send your CV and a line about why. We reply to everyone within two weeks." },
  { title: "First call", text: "Thirty minutes with someone on the team: your work, ours, and what you want next." },
  { title: "Technical round", text: "A problem close to the job, worked through together. No puzzles." },
  { title: "Meet the team", text: "Half a day with the people you'd work with, then a decision within a week." },
];
