"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { POSTS, formatDate, type Post } from "@/lib/posts";
import { SecurityField } from "@/app/research/(posts)/econsec-bench/SecurityField";
import site from "./site.module.css";
import styles from "./research.module.css";

// The research page: plates. A header (the page's name, and filters by
// kind); the latest post (the last in lib/posts.ts) as a large plate with its words beside it; then the
// rest three to a row, each under its plate. Filtered, only the grid.

const KINDS = ["All", ...new Set(POSTS.map((p) => p.kind))];
const plural = (k: string) => (k === "All" || k === "Manifesto" ? k : `${k}s`);

// A post's plate: its drawing on a tile, captioned like a drawing sheet with
// the object and its scale. Gray, uncaptioned, until the post has one.
// A post with a live figure shows that instead: its lead animation, playing.
const LIVE = { econsec: SecurityField };

function Plate({ post }: { post: Post }) {
  const p = post.plate;
  if (post.live) {
    const Live = LIVE[post.live];
    return (
      <span className={`${styles.plate} ${styles.live}`}>
        <Live fill />
      </span>
    );
  }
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

// The filters: the ink highlight slides to the chosen one.
function Filters({ kind, setKind }: { kind: string; setKind: (k: string) => void }) {
  const group = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const place = () => {
      const on = group.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
      if (!on || !mark.current) return;
      mark.current.style.transform = `translateX(${on.offsetLeft}px)`;
      mark.current.style.width = `${on.offsetWidth}px`;
    };
    place();
    const ready = requestAnimationFrame(() => group.current?.setAttribute("data-ready", ""));
    // Refit when the font loads or the layout changes.
    const ro = new ResizeObserver(place);
    if (group.current) ro.observe(group.current);
    return () => {
      cancelAnimationFrame(ready);
      ro.disconnect();
    };
  }, [kind]);

  return (
    <div ref={group} className={styles.filters} role="group" aria-label="Show">
      <span ref={mark} className={styles.filterMark} aria-hidden />
      {KINDS.map((k) => (
        <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
          {plural(k)}
        </button>
      ))}
    </div>
  );
}

// A filter changes the page in one short move (View Transitions): posts that
// stay glide to their new places, the rest fade out, new ones fade in
// (globals.css). Without support, or with reduced motion, it just changes.
function choose(set: (k: string) => void, k: string) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduce) return set(k);
  document.startViewTransition(() => flushSync(() => set(k)));
}

// Each post's name for the transition: the lead is its own, so it fades
// rather than squeezing into a card.
const named = (name: string) => ({ viewTransitionName: name }) as React.CSSProperties;

export default function ResearchIndex() {
  const [kind, setKindNow] = useState("All");
  const setKind = (k: string) => k !== kind && choose(setKindNow, k);
  // All posts: the latest leads, large, the rest follow newest first. Filtered: just the grid.
  const all = kind === "All";
  const latest = [...POSTS].reverse();
  const posts = all ? latest : latest.filter((p) => p.kind === kind);
  const lead = all ? posts[0] : undefined;
  const rest = all ? posts.slice(1) : posts;

  return (
    <>
      <header className={styles.plates}>
        <h1>Research</h1>
        <Filters kind={kind} setKind={setKind} />
      </header>

      {lead && (
        <a href={lead.href} className={styles.leadPlate} style={named(`lead-${lead.slug}`)}>
          <Plate post={lead} />
          <span className={styles.leadWords}>
            <Meta post={lead} />
            <span className={styles.leadTitle}>{lead.title}</span>
            <span className={styles.leadCopy}>{lead.copy}</span>
            <span className={`${site.plain} ${styles.leadMore}`}>Read the {lead.kind.toLowerCase()}</span>
          </span>
        </a>
      )}

      <ol className={styles.grid} data-alone={all ? undefined : ""}>
        {rest.map((post) => (
          <li key={post.slug} className={styles.item} style={named(`post-${post.slug}`)}>
            <a href={post.href} className={styles.card}>
              <Plate post={post} />
              <Meta post={post} />
              <span className={styles.cardTitle}>{post.title}</span>
              <span className={styles.cardCopy}>{post.copy}</span>
            </a>
          </li>
        ))}
      </ol>
    </>
  );
}
