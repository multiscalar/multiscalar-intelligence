"use client";

import { useEffect, useRef, useState } from "react";

type Tenet = { title: string; body: string };

/*
  The manifesto's three tenets as a scroll sequence. A pinned block on the
  left comes into focus step by step (large, soft orange → smaller charcoal →
  small sharp black) while the tenet it belongs to sharpens on the right.
  Without JS, or with reduced motion, every tenet is simply sharp.
*/
export default function ManifestoScroll({ tenets }: { tenets: Tenet[] }) {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = list.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setLive(true);
    const items = Array.from(el.querySelectorAll<HTMLLIElement>("li"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    items.forEach((it) => io.observe(it));
    return () => io.disconnect();
  }, []);

  return (
    <div className="mscroll" data-live={live || undefined} data-step={active}>
      <div className="mscroll-pin" aria-hidden>
        <div className="mscroll-stage">
          <i className="mscroll-ghost g0" />
          <i className="mscroll-ghost g1" />
          <i className="mscroll-ghost g2" />
          <i className="mscroll-block" />
          <span className="mscroll-scale">
            {["10⁰", "10⁻¹", "10⁻²"].map((s, i) => (
              <b key={s} data-on={i === active || undefined}>
                {s}
              </b>
            ))}
          </span>
        </div>
      </div>
      <ol className="mscroll-list" ref={list}>
        {tenets.map((t, i) => (
          <li key={t.title} data-i={i} data-on={!live || i === active || undefined}>
            <h3>{t.title}</h3>
            <p>{t.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
