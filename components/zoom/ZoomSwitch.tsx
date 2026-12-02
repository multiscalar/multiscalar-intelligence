"use client";

import { useEffect, useState } from "react";
import { MARKET } from "./market";
import { PORT } from "./world";
import Zoom from "./Zoom";
import styles from "./zoom.module.css";

// The hero's zoom, with a switch between its worlds to compare them: a chip
// out to a port, or a price out to the world's trade. ?zoom=market opens on
// the second. Temporary: once one is chosen,
// use <Zoom world={...} /> alone.

const WORLDS = { port: PORT, market: MARKET };
const NAMES: Record<string, string> = { port: "Chip to port", market: "Price to world" };
type Key = keyof typeof WORLDS;

export default function ZoomSwitch() {
  const [key, setKey] = useState<Key>("port");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("zoom");
    if (q && q in WORLDS) setKey(q as Key);
  }, []);

  const pick = (k: Key) => {
    setKey(k);
    const url = new URL(window.location.href);
    url.searchParams.set("zoom", k);
    window.history.replaceState(null, "", url);
  };

  return (
    <>
      <Zoom key={key} world={WORLDS[key]} />
      <div className={styles.switch} role="group" aria-label="Which zoom">
        {(Object.keys(WORLDS) as Key[]).map((k) => (
          <button key={k} type="button" aria-pressed={k === key} onClick={() => pick(k)}>
            {NAMES[k]}
          </button>
        ))}
      </div>
    </>
  );
}
