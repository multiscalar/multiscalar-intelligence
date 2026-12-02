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
//     return <Post slug="slug" drawing={markup} caption="…" scale="1:1">{children}</Post>
//   }
//
// The header is meta on the left, title and lead on the right; the drawing
// runs the full width; the text sits in the right column, with section
// headings and margin notes in the left one.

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
  // The lead drawing's SVG markup (a Plans drawing, exported).
  drawing: string;
  caption: string;
  scale: string;
  children: ReactNode;
};

export function Post({ slug, drawing, caption, scale, children }: Props) {
  const { post, next } = find(slug);
  return (
    <div className={site.page}>
      <div className={site.frame}>
        <SiteHeader />
        <article>
          <header className={styles.head}>
            <p className={styles.meta}>
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span>{post.kind}</span>
            </p>
            <div>
              <h1 className={styles.title}>{post.title}</h1>
              <p className={styles.lead}>{post.copy}</p>
            </div>
          </header>
          <figure className={styles.leadFigure}>
            <div
              className={styles.drawing}
              role="img"
              aria-label={caption}
              dangerouslySetInnerHTML={{ __html: drawing }}
            />
            <figcaption className={styles.caption}>
              <span>{caption}</span>
              <span>{scale}</span>
            </figcaption>
          </figure>
          <div className={styles.body}>{children}</div>
        </article>
        {next && (
          <nav className={styles.next} aria-label="Next post">
            <span className={styles.nextLabel}>Next</span>
            <Link href={next.href}>
              <span className={styles.nextKind}>{next.kind}</span>
              <span className={styles.nextTitle}>{next.title}</span>
            </Link>
          </nav>
        )}
      </div>
    </div>
  );
}

// A margin note: put it just before the paragraph it belongs to.
export function Note({ children }: { children: ReactNode }) {
  return <aside className={styles.note}>{children}</aside>;
}
