"use client";

import { useEffect, useState } from "react";
import styles from "./contents.module.css";

// A contents list in the left margin, built from the post's own section
// headings (nothing is written here but navigation), numbered, with the
// section being read marked and a hairline that fills as the reader goes.
// It shows only when the margin is wide enough and the text is on screen.

type Item = { id: string; text: string };

export function Contents() {
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const body = document.querySelector("[data-post-body]");
    if (!body) return;
    const heads = Array.from(body.querySelectorAll<HTMLHeadingElement>("h2[id]"));
    setItems(heads.map((h) => ({ id: h.id, text: h.textContent ?? "" })));

    const onScroll = () => {
      const r = body.getBoundingClientRect();
      const vh = window.innerHeight;
      setShown(r.top < vh * 0.5 && r.bottom > vh * 0.4);
      setProgress(Math.min(1, Math.max(0, (vh * 0.3 - r.top) / (r.height - vh * 0.5))));
      let current: string | null = null;
      for (const h of heads) if (h.getBoundingClientRect().top < vh * 0.3) current = h.id;
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  if (!items.length) return null;
  return (
    <nav className={`${styles.contents} ${shown ? styles.shown : ""}`} aria-label="Contents">
      <p className={styles.title}>Contents</p>
      <ol className={styles.list}>
        {items.map((it, i) => (
          <li key={it.id} className={it.id === active ? styles.active : undefined}>
            <a href={`#${it.id}`}>
              <span className={styles.num}>{i + 1}</span>
              <span>{it.text}</span>
            </a>
          </li>
        ))}
      </ol>
      <span className={styles.track} aria-hidden>
        <span className={styles.fill} style={{ transform: `scaleX(${progress})` }} />
      </span>
    </nav>
  );
}
