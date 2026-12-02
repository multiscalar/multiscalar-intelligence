"use client";

import { useState } from "react";
import { POSTS, formatDate, type Post } from "@/lib/posts";
import styles from "./research.module.css";

// The research page: plates. A header (the page's name, and filters by
// kind); the newest post as a large plate with its words beside it; then the
// rest three to a row, each under its plate.

const KINDS = ["All", ...new Set(POSTS.map((p) => p.kind))];
const plural = (k: string) => (k === "All" || k === "Manifesto" ? k : `${k}s`);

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

export default function ResearchIndex() {
  const [kind, setKind] = useState("All");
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
          <li key={post.slug}>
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
