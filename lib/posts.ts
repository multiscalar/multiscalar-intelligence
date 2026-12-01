// Research blog posts, newest first. Each post is a static route under
// app/research/<slug>/. `focus` picks the part of the port photo its card
// zooms into.
export type Post = {
  slug: string;
  title: string;
  dek: string;
  date: string; // ISO
  kind: string;
  focus: string; // CSS position: the card image zooms in around it
};

export const POSTS: Post[] = [
  {
    slug: "econsec",
    title: "EconSec Bench",
    dek: "A benchmark for the security of AI agents in economic systems. Agents run real workflows inside simulated businesses while an adversary tries to turn them against their owner.",
    date: "2026-12-01",
    kind: "Benchmark",
    focus: "8% 12%",
  },
  {
    slug: "manifesto",
    title: "The case for economic intelligence",
    dek: "Why Multiscalar exists: AI is starting to make economic decisions, and nobody can yet say how good, or how safe, those decisions are.",
    date: "2026-11-30",
    kind: "Manifesto",
    focus: "30% 88%",
  },
];

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug)!;

export const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
