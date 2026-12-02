"use client";

import { useEffect, useRef } from "react";
import { mountZoom } from "./engine";
import { STOPS } from "./world";
import styles from "./zoom.module.css";

// The zoom from a shipping label out to a port (engine.ts), with its caption:
// what's in view, a scale bar and the scale. It fills its parent, which must
// be positioned and sized.
//
// Not on the site at the moment: it was the home hero's drawing, kept for
// later. assets/brand/zoom/ has the same zoom as a standalone page.

export default function Zoom() {
  const box = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const barLabel = useRef<HTMLSpanElement>(null);
  const scale = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!box.current) return;
    return mountZoom(box.current, {
      name: name.current,
      bar: bar.current,
      barLabel: barLabel.current,
      scale: scale.current,
    });
  }, []);

  return (
    <figure className={styles.zoom}>
      <div
        ref={box}
        className={styles.world}
        role="img"
        aria-label="A zoom from a parcel's shipping label out through its pallet, its container, the container yard and the terminal, to the whole port, all drawn to scale."
      />
      <figcaption className={styles.caption}>
        <span ref={name}>{STOPS[0].name}</span>
        <span className={styles.measure}>
          <span className={styles.scaleBar} ref={bar} aria-hidden />
          <span ref={barLabel} />
          <span ref={scale} className={styles.ratio} />
        </span>
      </figcaption>
    </figure>
  );
}
