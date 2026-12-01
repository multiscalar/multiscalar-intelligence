// Research blog posts, newest first. Each post is a static route under
// app/research/<slug>/.
export type Post = {
  slug: string;
  title: string;
  dek: string;
  date: string; // ISO
  kind: string;
  line: string; // the research line it belongs to
};

export const SITE_URL = "https://multiscalar.ai";

export const POSTS: Post[] = [
  {
    slug: "econsec",
    title: "EconSec Bench",
    dek: "A benchmark for the security of AI agents in economic systems. Agents run real workflows inside simulated businesses while an adversary tries to turn them against their owner.",
    date: "2026-12-01",
    kind: "Benchmark",
    line: "Economic security",
  },
  {
    slug: "manifesto",
    title: "The case for economic intelligence",
    dek: "Why Multiscalar exists: AI is starting to make economic decisions, and nobody can yet say how good, or how safe, those decisions are.",
    date: "2026-11-30",
    kind: "Manifesto",
    line: "Economic intelligence",
  },
];

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug)!;

export const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

// Shared metadata for a post page: its own title, description and share card.
export const postMetadata = (post: Post) => {
  const url = `/research/${post.slug}/`;
  // Rendered by scripts/og/render.mjs.
  const image = `/og/${post.slug}.jpg`;
  return {
    title: `${post.title} | Multiscalar Intelligence`,
    description: post.dek,
    alternates: { canonical: url },
    openGraph: {
      type: "article" as const,
      siteName: "Multiscalar Intelligence",
      title: post.title,
      description: post.dek,
      url,
      publishedTime: post.date,
      images: [{ url: image, width: 1200, height: 630, alt: post.title }],
    },
    twitter: { card: "summary_large_image" as const, title: post.title, description: post.dek, images: [image] },
  };
};
