"use client";

// NOT IN USE: the header links straight to /research/ while there are only a
// few posts. To bring the dropdown back, render <ResearchMenu /> in place of
// the Research <NavLink> in SiteHeader.tsx (and restore the folding Research
// section in MobileMenu.tsx from git history).

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { POSTS, formatDate } from "@/lib/posts";
import styles from "./research-menu.module.css";

// The newest post is featured; the next three fill the Research column, each
// previewed by its plate, the drawing the research page shows for it. Posts
// come from lib/posts.ts. The repo names are PLACEHOLDERS for real
// repositories (they all point at the GitHub org).
export const [latest, ...older] = POSTS;
export const FEATURED = { ...latest, date: formatDate(latest.date), image: latest.plate?.src };

export type Group = {
  label: string;
  items: { title: string; copy: string; href: string; image?: string }[];
  more: { label: string; href: string };
  repos?: boolean; // GitHub links: open in a new tab, marked with the GitHub glyph
  hidden?: boolean; // kept here, left out of both menus
};

export const GROUPS: Group[] = [
  {
    label: "Research",
    items: older.slice(0, 3).map((p) => ({ title: p.title, copy: p.copy, href: p.href, image: p.plate?.src })),
    more: { label: "All research", href: "/research/" },
  },
  {
    label: "Open source",
    repos: true,
    hidden: true, // until the real repositories are public
    items: [
      { title: "econsec-bench", copy: "Run the benchmark against your own agents.", href: "https://github.com/multiscalar" },
      { title: "ledger-env", copy: "Environments where agents spend, invoice and reconcile.", href: "https://github.com/multiscalar" },
      { title: "trust-evals", copy: "Evaluations for agents that act on money.", href: "https://github.com/multiscalar" },
    ],
    more: { label: "All repositories", href: "https://github.com/multiscalar" },
  },
];

export const GITHUB =
  "M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3";

const CLOSE_DELAY = 160;

export default function ResearchMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? "";
  const current = pathname.startsWith("/research");
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closeTimer = useRef(0);
  const id = useId();

  const show = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hideSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY);
  };

  // A new page closes the panel.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !trigger.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  // Keyboard users leaving the panel with Tab close it.
  const onBlur = (e: React.FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (next && (panel.current?.contains(next) || trigger.current?.contains(next))) return;
    setOpen(false);
  };

  // "Research" itself goes to the research page; hovering it opens the panel.
  // The chevron beside it opens the panel for keyboards and touch.
  return (
    <>
      <span
        className={styles.entry}
        onPointerEnter={(e) => e.pointerType === "mouse" && show()}
        onPointerLeave={(e) => e.pointerType === "mouse" && hideSoon()}
      >
        <Link
          href="/research/"
          className={styles.link}
          aria-current={pathname === "/research/" || pathname === "/research" ? "page" : undefined}
          data-current={current || undefined}
          data-open={open || undefined}
        >
          Research
        </Link>
        <button
          ref={trigger}
          type="button"
          className={styles.trigger}
          aria-expanded={open}
          aria-controls={id}
          aria-label="Show the latest research"
          onClick={() => setOpen((o) => !o)}
          onBlur={onBlur}
        >
          <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden>
            <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
      </span>

      <div
        ref={panel}
        id={id}
        className={styles.panel}
        data-open={open || undefined}
        onPointerEnter={(e) => e.pointerType === "mouse" && show()}
        onPointerLeave={(e) => e.pointerType === "mouse" && hideSoon()}
        onBlur={onBlur}
      >
        <Link className={styles.featured} href={FEATURED.href} tabIndex={open ? 0 : -1}>
          <span className={styles.cover} aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {FEATURED.image && <img src={FEATURED.image} alt="" />}
          </span>
          <span className={styles.featuredTitle}>{FEATURED.title}</span>
          <span className={styles.copy}>{FEATURED.copy}</span>
          <span className={styles.date}>{FEATURED.date}</span>
        </Link>

        {GROUPS.filter((g) => !g.hidden).map((group) => {
          const external = group.repos
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {};
          return (
            <div key={group.label} className={styles.group}>
              <p className={styles.label}>{group.label}</p>
              <ul>
                {group.items.map((item) => (
                  <li key={item.title}>
                    <a
                      className={group.repos ? styles.repo : styles.item}
                      href={item.href}
                      tabIndex={open ? 0 : -1}
                      {...external}
                    >
                      {group.repos ? (
                        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
                          <path d={GITHUB} fill="currentColor" />
                        </svg>
                      ) : (
                        <span className={styles.thumb} aria-hidden>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {item.image && <img src={item.image} alt="" loading="lazy" />}
                        </span>
                      )}
                      <span>
                        <span className={styles.itemTitle}>{item.title}</span>
                        <span className={styles.copy}>{item.copy}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <a className={styles.all} href={group.more.href} tabIndex={open ? 0 : -1} {...external}>
                <span>{group.more.label}</span>
              </a>
            </div>
          );
        })}
      </div>
    </>
  );
}
