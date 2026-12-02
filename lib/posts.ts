// PLACEHOLDER research posts, newest first: titles, copy, dates and links
// stand in for the real posts. The research page and the Research menu both
// read from here, so they always match. Every `href` is "#" until the post
// pages exist; a post with a page links to it.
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
  // The lead figure at its own shape, preferred where there's room for it.
  lead?: string;
};

export const POSTS: Post[] = [
  {
    slug: "trusted-with-money",
    title: "Can AI agents be trusted with money?",
    copy: "What happened when we gave agents real budgets, and where they failed.",
    date: "2027-01-12",
    kind: "Post",
    href: "/research/trusted-with-money/",
    cover: "/research/trusted-with-money/cover.svg",
    lead: "/research/trusted-with-money/lead.svg",
  },
  {
    slug: "own-your-models",
    title: "Why companies should own their models",
    copy: "The case for models you train and run yourself.",
    date: "2027-01-08",
    kind: "Post",
    href: "#",
  },
  {
    slug: "econsec-bench",
    title: "EconSec Bench",
    copy: "Agents handling payments, procurement and trades.",
    date: "2026-12-15",
    kind: "Benchmark",
    href: "#",
  },
  {
    slug: "manifesto",
    title: "Manifesto",
    copy: "Why we started an applied AI lab for economic intelligence.",
    date: "2026-12-01",
    kind: "Manifesto",
    href: "#",
  },
];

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
