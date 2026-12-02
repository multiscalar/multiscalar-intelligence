"use client";

import { ANNOUNCEMENT, ANNOUNCEMENT_KEY } from "@/lib/announcement";
import styles from "./site.module.css";

// The announcement bar above the header, on every page; what it says is in
// lib/announcement.ts.

export default function Announcement() {
  const close = () => {
    document.documentElement.dataset.annClosed = "";
    try {
      localStorage.setItem(ANNOUNCEMENT_KEY, ANNOUNCEMENT.id);
    } catch {}
  };

  return (
    <aside className={styles.announcement} aria-label="Announcement">
      <p>
        <span className={styles.annLong}>{ANNOUNCEMENT.text}</span>
        <span className={styles.annShort}>{ANNOUNCEMENT.short}</span>{" "}
        <a href={ANNOUNCEMENT.href} target="_blank" rel="noopener noreferrer">
          {ANNOUNCEMENT.link}
        </a>
      </p>
      <button type="button" className={styles.annClose} onClick={close} aria-label="Close the announcement">
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
          <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      </button>
    </aside>
  );
}
