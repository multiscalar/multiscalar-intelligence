"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Quote } from "@/lib/site";
import styles from "./site.module.css";

// A partner's quote, behind a + in the corner of its logo cell. Hovering the
// cell shows it (CSS, in site.module.css); on touch, or from the keyboard,
// the + opens and closes it. Esc or a tap elsewhere closes it.
export default function LogoQuote({ quote, org }: { quote: Quote; org: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!box.current?.parentElement?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <span ref={box} className={styles.quoteWrap} data-open={open || undefined}>
      <button
        type="button"
        className={styles.more}
        aria-expanded={open}
        aria-controls={id}
        aria-label={`What ${org} says`}
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden>
          <path d="M5 0v10M0 5h10" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </button>
      <span id={id} role="note" className={styles.quote}>
        <span className={styles.quoteText}>{quote.text}</span>
        <span className={styles.quoteBy}>
          {quote.name}, {quote.role}
        </span>
      </span>
    </span>
  );
}
