import type { FlowVariant } from "@/components/fx/Flow";
import type { SceneVariant } from "@/components/fx/IsoScene";
import { SHOW_DRAFTS } from "@/lib/site";
import * as insideOneAttack from "@/content/posts/inside-one-attack";
import * as manifesto from "@/content/posts/manifesto";

export type PostMeta = {
  slug: string;
  title: string;
  dek: string;
  date: string; // ISO date, e.g. "2026-12-04"
  kind: "Research" | "Essay" | "Manifesto";
  topic: string;
  authors: string[];
  cover: FlowVariant;
  /** The animated scene on the post's card. */
  scene: SceneVariant;
  minutes: number;
  /** Drafts show on local and preview builds only. */
  draft?: boolean;
};

type PostModule = { meta: PostMeta; default: () => React.ReactNode };

// Add a post: write content/posts/<slug>.tsx (export `meta` and a default
// component), then list it here.
const MODULES: PostModule[] = [manifesto, insideOneAttack];

const visible = MODULES.filter((m) => SHOW_DRAFTS || !m.meta.draft).sort((a, b) =>
  b.meta.date.localeCompare(a.meta.date),
);

export const posts: PostMeta[] = visible.map((m) => m.meta);

export function getPost(slug: string): PostModule | undefined {
  return visible.find((m) => m.meta.slug === slug);
}

export function neighbours(slug: string) {
  const i = posts.findIndex((p) => p.slug === slug);
  return { newer: i > 0 ? posts[i - 1] : undefined, older: i >= 0 ? posts[i + 1] : undefined };
}

export function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
