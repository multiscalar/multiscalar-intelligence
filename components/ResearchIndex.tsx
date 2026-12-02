"use client";

import { useEffect, useState } from "react";
import { POSTS, formatDate, formatDay, type Post } from "@/lib/posts";
import styles from "./research.module.css";

// The research index, in four layouts to compare (?layout= in the URL; a
// switcher shows in development, or whenever ?layout= is set). "list" is the
// default; once one is chosen, the others can go.
//
// list:     posts in large type, one per row, grouped by year, beside a
//           square that shows the cover of the post you're on.
// grid:     the newest post large, the next three small beside it, then the
//           rest three to a row, each under its cover.
// index:    one full-width row per post, by year: date, title, summary, kind.
// magazine: two columns of posts under large covers.

const LAYOUTS = ["list", "grid", "index", "magazine"] as const;
type Layout = (typeof LAYOUTS)[number];

const YEARS = [...new Set(POSTS.map((p) => p.date.slice(0, 4)))];

// ---------- List (the original) ----------

function Cover({ post }: { post: Post }) {
  if (post.cover) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img className={styles.figure} src={post.cover} alt="" />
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

function List() {
  const [active, setActive] = useState(0);
  return (
    <div className={styles.index}>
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
    </div>
  );
}

// ---------- Shared by grid and magazine: a post under its cover ----------

// A post's picture: its lead drawing on paper, or a gray placeholder until it
// has one.
function Picture({ post }: { post: Post }) {
  return (
    <span className={styles.picture}>
      {(post.lead ?? post.cover) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.lead ?? post.cover} alt="" />
      )}
    </span>
  );
}

function CardLink({ post }: { post: Post }) {
  return (
    <a href={post.href} className={styles.card}>
      <Picture post={post} />
      <span className={styles.cardMeta}>
        <span>{post.kind}</span>
        <time dateTime={post.date}>{formatDate(post.date)}</time>
      </span>
      <span className={styles.cardTitle}>{post.title}</span>
      <span className={styles.cardCopy}>{post.copy}</span>
    </a>
  );
}

function Card({ post }: { post: Post }) {
  return (
    <li>
      <CardLink post={post} />
    </li>
  );
}

// The newest post large across two columns, the next three stacked small in
// the third, together exactly as tall as its picture; then the rest, three to
// a row on the same columns.
function Grid() {
  const [lead, ...others] = POSTS;
  return (
    <>
      <div className={styles.gridTop}>
        {/* The lead's picture and text sit in separate rows, so the side
            column shares the picture's row and matches its height. */}
        <a href={lead.href} className={styles.leadPicture} tabIndex={-1} aria-hidden>
          <Picture post={lead} />
        </a>
        <a href={lead.href} className={styles.leadText}>
          <span className={styles.cardMeta}>
            <span>{lead.kind}</span>
            <time dateTime={lead.date}>{formatDate(lead.date)}</time>
          </span>
          <span className={styles.leadTitle}>{lead.title}</span>
          <span className={styles.cardCopy}>{lead.copy}</span>
        </a>
        <ol className={styles.side}>
          {others.slice(0, 3).map((post) => (
            <li key={post.slug}>
              <a href={post.href} className={styles.sideItem}>
                <Picture post={post} />
                <span className={styles.sideText}>
                  <span className={styles.cardMeta}>
                    <span>{post.kind}</span>
                    <time dateTime={post.date}>{formatDate(post.date)}</time>
                  </span>
                  <span className={styles.sideTitle}>{post.title}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
      <ol className={styles.grid}>
        {others.slice(3).map((post) => (
          <Card key={post.slug} post={post} />
        ))}
      </ol>
    </>
  );
}

function Magazine() {
  return (
    <ol className={styles.magazine}>
      {POSTS.map((post) => (
        <Card key={post.slug} post={post} />
      ))}
    </ol>
  );
}

// ---------- Index: full-width rows ----------

function Index() {
  return (
    <div className={styles.table}>
      {YEARS.map((year) => (
        <section key={year} aria-labelledby={`t-${year}`}>
          <h2 id={`t-${year}`}>{year}</h2>
          <ol>
            {POSTS.filter((p) => p.date.startsWith(year)).map((post) => (
              <li key={post.slug}>
                <a href={post.href}>
                  <time dateTime={post.date}>{formatDay(post.date)}</time>
                  <span className={styles.rowTitle}>{post.title}</span>
                  <span className={styles.rowCopy}>{post.copy}</span>
                  <span className={styles.rowKind}>{post.kind}</span>
                </a>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

// ---------- The page ----------

export default function ResearchIndex() {
  const [layout, setLayout] = useState<Layout>("list");
  const [switcher, setSwitcher] = useState(false);

  useEffect(() => {
    const asked = new URLSearchParams(location.search).get("layout") as Layout | null;
    if (asked && LAYOUTS.includes(asked)) setLayout(asked);
    setSwitcher(process.env.NODE_ENV === "development" || asked !== null);
  }, []);

  const choose = (l: Layout) => {
    setLayout(l);
    const url = new URL(location.href);
    url.searchParams.set("layout", l);
    history.replaceState(null, "", url);
  };

  return (
    <section aria-labelledby="research-title">
      <h1 id="research-title" className={styles.hidden}>
        Research
      </h1>

      {switcher && (
        <div className={styles.switcher} role="group" aria-label="Layout">
          {LAYOUTS.map((l) => (
            <button key={l} type="button" aria-pressed={layout === l} onClick={() => choose(l)}>
              {l[0].toUpperCase() + l.slice(1)}
            </button>
          ))}
        </div>
      )}

      {layout === "list" && <List />}
      {layout === "grid" && <Grid />}
      {layout === "index" && <Index />}
      {layout === "magazine" && <Magazine />}
    </section>
  );
}
