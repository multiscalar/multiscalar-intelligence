"use client";

import { useEffect, useState } from "react";
import { POSTS, formatDate, formatDay, type Post } from "@/lib/posts";
import styles from "./research.module.css";

// The research index, in four layouts to compare (?layout= in the URL; a
// switcher shows in development, or whenever ?layout= is set). "grid" is the
// default; once one is chosen, the others can go.
//
// list:     posts in large type, one per row, grouped by year, beside a
//           square that shows the cover of the post you're on.
// grid:     plates: each post under its drawing, captioned with the object
//           and its scale; the newest large with its words beside it.
// index:    one full-width row per post, by year: date, title, summary, kind.
// magazine: two columns of posts under large covers.

const LAYOUTS = ["grid", "list", "index", "magazine"] as const;
type Layout = (typeof LAYOUTS)[number];

const YEARS = [...new Set(POSTS.map((p) => p.date.slice(0, 4)))];

// ---------- List (the original) ----------

function Cover({ post }: { post: Post }) {
  const src = post.cover ?? post.plate?.src;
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

// ---------- Shared by grid and magazine: a post under its plate ----------

// A post's plate: its drawing on a tile, captioned like a drawing sheet with
// the object and its scale. Gray, uncaptioned, until the post has one.
function Plate({ post }: { post: Post }) {
  const p = post.plate;
  return (
    <span className={styles.plate}>
      {p && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.src} alt="" />
          <span className={styles.plateNote} aria-hidden>
            <span>{p.object}</span>
            <span>{p.scale}</span>
          </span>
        </>
      )}
    </span>
  );
}

function Meta({ post }: { post: Post }) {
  return (
    <span className={styles.cardMeta}>
      <span>{post.kind}</span>
      <time dateTime={post.date}>{formatDate(post.date)}</time>
    </span>
  );
}

function Card({ post }: { post: Post }) {
  return (
    <li>
      <a href={post.href} className={styles.card}>
        <Plate post={post} />
        <Meta post={post} />
        <span className={styles.cardTitle}>{post.title}</span>
        <span className={styles.cardCopy}>{post.copy}</span>
      </a>
    </li>
  );
}

// ---------- Grid: plates ----------

const KINDS = ["All", ...new Set(POSTS.map((p) => p.kind))] as const;
const plural = (k: string) => (k === "All" || k === "Manifesto" ? k : `${k}s`);

// A header (the page's name, and filters by kind), the newest post as a
// large plate with its words beside it, then the rest three to a row, all on
// the same three columns.
function Grid() {
  const [kind, setKind] = useState<string>("All");
  const posts = kind === "All" ? POSTS : POSTS.filter((p) => p.kind === kind);
  const [lead, ...rest] = posts;
  return (
    <>
      <header className={styles.plates}>
        <h1>Research</h1>
        <div className={styles.filters} role="group" aria-label="Show">
          {KINDS.map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
              {plural(k)}
            </button>
          ))}
        </div>
      </header>

      {lead && (
        <a href={lead.href} className={styles.leadPlate}>
          <Plate post={lead} />
          <span className={styles.leadWords}>
            <Meta post={lead} />
            <span className={styles.leadTitle}>{lead.title}</span>
            <span className={styles.leadCopy}>{lead.copy}</span>
            <span className={styles.leadMore}>Read the {lead.kind.toLowerCase()}</span>
          </span>
        </a>
      )}

      <ol className={styles.grid}>
        {rest.map((post) => (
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
  const [layout, setLayout] = useState<Layout>("grid");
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
    <section aria-label="Research">
      {layout !== "grid" && (
        <h1 id="research-title" className={styles.hidden}>
          Research
        </h1>
      )}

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
