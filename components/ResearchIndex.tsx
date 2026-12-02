"use client";

import { useState } from "react";
import { POSTS, formatDay, type Post } from "@/lib/posts";
import styles from "./research.module.css";

// The research index: posts in large type, one per row, grouped by year,
// beside a square that shows the cover of the post you're on. The newest post
// starts lit; pointing at (or tabbing to) another lights it and swaps the
// cover. A post's cover is its lead figure when it has one; otherwise it's
// typographic, so every post has one without anyone finding an image.

const YEARS = [...new Set(POSTS.map((p) => p.date.slice(0, 4)))];

function Cover({ post }: { post: Post }) {
  const src = post.lead ?? post.cover;
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img className={styles.figure} src={src} alt="" />
    );
  }
  return (
    <span className={styles.typeCover}>
      <span className={styles.coverKind}>{post.kind}</span>
      <span className={styles.coverText}>
        <span className={styles.coverTitle}>{post.title}</span>
        <span className={styles.coverCopy}>{post.copy}</span>
      </span>
    </span>
  );
}

export default function ResearchIndex() {
  const [active, setActive] = useState(0);

  return (
    <section className={styles.index} aria-labelledby="research-title">
      <h1 id="research-title" className={styles.hidden}>
        Research
      </h1>

      <div className={styles.list}>
        {YEARS.map((year) => (
          <section key={year} className={styles.year} aria-labelledby={`year-${year}`}>
            <h2 id={`year-${year}`}>{year}</h2>
            <ol>
              {POSTS.map((post, i) =>
                post.date.startsWith(year) ? (
                  <li key={post.slug} data-active={i === active || undefined}>
                    <a
                      href={post.href}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                      onFocus={() => setActive(i)}
                    >
                      <time dateTime={post.date}>{formatDay(post.date)}</time>
                      <span className={styles.title}>{post.title}</span>
                      <span className={styles.kind}>{post.kind}</span>
                      <span className={styles.copy}>{post.copy}</span>
                    </a>
                  </li>
                ) : null,
              )}
            </ol>
          </section>
        ))}
      </div>

      <div className={styles.preview} aria-hidden>
        {/* Keyed so each change of post fades its cover in. */}
        <span key={POSTS[active].slug} className={styles.cover}>
          <Cover post={POSTS[active]} />
        </span>
      </div>
    </section>
  );
}
