"use client";

import { useEffect, useState } from "react";
import { COMPUTE } from "./compute";
import { MARKET } from "./market";
import { PORT } from "./world";
import Zoom from "./Zoom";
import styles from "./zoom.module.css";

// The hero's zoom, with a switch between its worlds to compare them: a GPU
// out to the world's markets, a chip out to a port, or a price out to the
// world's trade. ?zoom=port or ?zoom=market opens on the others. Temporary: once one is chosen,
// use <Zoom world={...} /> alone.

const WORLDS = { compute: COMPUTE, port: PORT, market: MARKET };
const NAMES: Record<string, string> = {
  compute: "GPU to world",
  port: "Chip to port",
  market: "Price to world",
};
type Key = keyof typeof WORLDS;

export default function ZoomSwitch() {
  const [key, setKey] = useState<Key>("compute");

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
