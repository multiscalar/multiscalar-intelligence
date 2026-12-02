"use client";

import { useEffect, useRef } from "react";
import { mountZoom, type World } from "./engine";
import styles from "./zoom.module.css";

// A zoom out through a world (engine.ts): the drawing alone, no captions.
// The orange part is followed all the way out. It fills its parent, which
// must be positioned and sized.

export default function Zoom({ world }: { world: World }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!box.current) return;
    return mountZoom(box.current, world);
  }, [world]);

  return <div ref={box} className={styles.world} role="img" aria-label={world.label} />;
}
