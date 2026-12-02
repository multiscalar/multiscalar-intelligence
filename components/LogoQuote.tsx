"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Quote } from "@/lib/site";
import styles from "./site.module.css";

// A partner's quote, behind a + in the corner of its logo cell. With a mouse,
// pointing at the + shows it, and it stays while the pointer moves onto the
// quote; clicking the + pins it open. On touch, or from the keyboard, the +
// opens and closes it. Esc or a tap elsewhere closes it.
//
// Hover is tracked here rather than with CSS :hover and :has(): the state
// changes only when the pointer enters or leaves, so nothing re-styles on
// every mouse move (which made the cursor flicker).

const LEAVE_DELAY = 120; // ms: time to cross from the + to the quote
export default function LogoQuote({ quote, org }: { quote: Quote; org: string }) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const id = useId();
  const box = useRef<HTMLSpanElement>(null);
  const leave = useRef(0);

  const enter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(leave.current);
    setHover(true);
  };
  const exit = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    leave.current = window.setTimeout(() => setHover(false), LEAVE_DELAY);
  };
  useEffect(() => () => window.clearTimeout(leave.current), []);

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
    <span ref={box} className={styles.quoteWrap} data-open={open || hover || undefined}>
      <button
        type="button"
        className={styles.more}
        aria-expanded={open}
        aria-controls={id}
        aria-label={`What ${org} says`}
        onClick={() => setOpen((o) => !o)}
        onPointerEnter={enter}
        onPointerLeave={exit}
      >
        <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden>
          <path d="M5 0v10M0 5h10" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </button>
      <span id={id} role="note" className={styles.quote} onPointerEnter={enter} onPointerLeave={exit}>
        <span className={styles.quoteText}>{quote.text}</span>
        <span className={styles.quoteBy}>
          {quote.photo === "placeholder" ? (
            <span className={styles.photo} aria-hidden />
          ) : quote.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className={styles.photo} src={quote.photo} alt="" width={40} height={40} />
          ) : null}
          <span>
            <span className={styles.quoteName}>{quote.name}</span>
            {quote.role}
          </span>
        </span>
      </span>
    </span>
  );
}
