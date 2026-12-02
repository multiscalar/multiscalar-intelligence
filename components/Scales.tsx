"use client";

import { useEffect, useState } from "react";
import { PLANS } from "./scales-plans";
import styles from "./site.module.css";

// The hero's drawing: one economy at every scale. Plans of real objects, from
// a £1 coin at 2:1 to a data hall at 1:100, each drawing itself in, holding,
// then giving way to the next. Beneath it, the ladder of scales, the current
// one in ink. With reduced motion, the first plan stands still.

const HOLD = 3800; // ms per plan; keep in step with the fade-out delay in CSS
const ZOOM = 1.4; // drawn size: the plans are drawn for 1×, so lines stay fine

// The drawing's width in px, from its viewBox: every plan shown at one zoom,
// so their line weights and labels match.
const width = (svg: string) => Number(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+)/.exec(svg)?.[1] ?? 400) * ZOOM;

export default function Scales() {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % PLANS.length), HOLD);
    return () => window.clearInterval(t);
  }, []);

  const plan = PLANS[i];
  return (
    <figure className={styles.scales}>
      <div
        key={plan.id}
        className={styles.plan}
        role="img"
        aria-label={`${plan.label}, drawn at ${plan.scale}`}
        style={{ ["--w" as string]: `${width(plan.svg)}px` }}
        dangerouslySetInnerHTML={{ __html: plan.svg }}
      />
      <figcaption className={styles.ladder}>
        <span>{plan.label}</span>
        <span className={styles.rungs}>
          {PLANS.map((p) => (
            <span key={p.id} data-current={p.id === plan.id || undefined}>
              {p.scale}
            </span>
          ))}
        </span>
      </figcaption>
    </figure>
  );
}
