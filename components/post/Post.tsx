import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import SiteHeader from "@/components/SiteHeader";
import site from "@/components/site.module.css";
import { POSTS, formatDate } from "@/lib/posts";
import styles from "./post.module.css";

// The research post template. A post is an MDX page in
// app/research/(posts)/<slug>/page.mdx; its title, date, kind and lead come
// from lib/posts.ts (so the index and the menu match it), and the page wraps
// itself in <Post> with its lead drawing:
//
//   export const metadata = postMetadata("slug")
//   export default function Layout({ children }) {
//     return <Post slug="slug" drawing={markup} alt="…">{children}</Post>
//   }
//
// One reading column, centred: the way back to all research, the title and
// its lead, then kind and date; then the drawing
// across the full width; then the text, with notes set off by a rule.

function find(slug: string) {
  const i = POSTS.findIndex((p) => p.slug === slug);
  if (i < 0) throw new Error(`No post "${slug}" in lib/posts.ts`);
  return { post: POSTS[i], next: POSTS[i + 1] };
}

export function postMetadata(slug: string): Metadata {
  const { post } = find(slug);
  const title = `${post.title} | Multiscalar Intelligence`;
  const url = `/research/${slug}/`;
  return {
    title,
    description: post.copy,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description: post.copy,
      url,
      publishedTime: post.date,
      images: [{ url: "/og.jpg", width: 1200, height: 630 }],
    },
  };
}

type Props = {
  slug: string;
  // The lead drawing's SVG markup (a Plans drawing, exported), and what it shows.
  drawing?: string;
  // Or a live lead figure (an animated drawing) in its place.
  figure?: ReactNode;
  // Set the title block centred, as a front page.
  centered?: boolean;
  alt: string;
  children: ReactNode;
};

export function Post({ slug, drawing, figure, centered, alt, children }: Props) {
  const { post, next } = find(slug);
  return (
    <div className={site.page}>
      <div className={site.frame}>
        <SiteHeader />
        <article>
          <header className={`${styles.head} ${centered ? styles.centered : ""}`}>
            <Link className={styles.back} href="/research/">
              <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden>
                <path d="M11 6H1.5M5.5 2l-4 4 4 4" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              All research
            </Link>
            <h1 className={styles.title}>{post.title}</h1>
            <p className={styles.lead}>{post.copy}</p>
            <p className={styles.meta}>
              <span>{post.kind}</span>
              <time dateTime={post.date}>{formatDate(post.date)}</time>
            </p>
          </header>
          {figure ? (
            <div className={`${styles.leadFigure} ${styles.drawing}`} role="img" aria-label={alt}>
              {figure}
            </div>
          ) : (
            <div
              className={`${styles.leadFigure} ${styles.drawing}`}
              role="img"
              aria-label={alt}
              dangerouslySetInnerHTML={{ __html: drawing ?? "" }}
            />
          )}
          <div className={styles.body} data-post-body>
            {children}
          </div>
        </article>
        {next && (
          <nav className={styles.next} aria-label="Next post">
            <Link href={next.href}>
              <span className={styles.nextLabel}>Next</span>
              <span className={styles.nextTitle}>{next.title}</span>
            </Link>
          </nav>
        )}
      </div>
    </div>
  );
}

// A note: a quieter aside, set off from the text by a rule.
export function Note({ children }: { children: ReactNode }) {
  return <aside className={styles.note}>{children}</aside>;
}
