// The research posts, in reading order: the manifesto, the first post ever,
// then EconSec Bench. Each post's "Next" is the one after it; the research
// page shows them the other way round, the latest large. The research page
// and the post pages both read from here, so they always match. A post's
// `href` is "#" until its page exists.
export type Post = {
  slug: string;
  title: string;
  copy: string;
  date: string; // ISO
  kind: "Post" | "Benchmark" | "Manifesto";
  href: string;
  // The post's lead figure (a chart, a diagram, a screenshot), shown as its
  // cover. Without one, the cover is typographic: the title, set large.
  cover?: string;
  // The lead figure at its own shape, for wide slots.
  lead?: string;
  // The post's drawing as a plate: a Plans drawing, the object it shows and
  // its scale, captioned like a drawing sheet.
  plate?: { src: string; object: string; scale: string };
  // A live figure in place of the plate: the post's own lead animation, by
  // name (components/ResearchIndex.tsx maps names to components).
  live?: "econsec";
};

export const POSTS: Post[] = [
  {
    slug: "manifesto",
    title: "Manifesto",
    copy: "Why we started an applied AI lab for economic intelligence.",
    date: "2026-12-01",
    kind: "Manifesto",
    href: "/research/manifesto/",
    plate: { src: "/research/_plates/dataHall.svg", object: "Data hall", scale: "1:100" },
  },
  {
    slug: "econsec-bench",
    title: "Economic Security",
    copy: "Measuring whether agents can be trusted with money.",
    date: "2026-12-15",
    kind: "Benchmark",
    href: "/research/econsec-bench/",
    live: "econsec",
  },
];

// A post's link by slug, for pages that point at one post.
export const postHref = (slug: string) => {
  const post = POSTS.find((p) => p.slug === slug);
  if (!post) throw new Error(`No post "${slug}" in lib/posts.ts`);
  return post.href;
};

// "12 January", for lists already grouped by year.
export const formatDay = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });

export const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
