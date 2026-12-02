"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FEATURED, GITHUB, GROUPS } from "@/components/ResearchMenu";
import Socials from "@/components/Socials";
import styles from "./mobile-menu.module.css";

// Phones only: the header's links fold into a "Menu" button that opens a full
// screen panel. It carries what the desktop Research panel holds (the latest
// posts and the repositories), then Company and the social links. The page
// behind stops scrolling; Esc, Close or following a link closes it, and Tab
// stays inside while it is open.

const [research, openSource] = GROUPS;

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? "";
  const button = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // A new page closes the menu.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;
      const items = panel.current.querySelectorAll<HTMLElement>("a, button");
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = before;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const shut = () => {
    setOpen(false);
    button.current?.focus();
  };
  const current = (href: string) => (pathname.startsWith(href) ? "page" : undefined);
  const tab = open ? 0 : -1;

  return (
    <>
      <button
        ref={button}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(true)}
      >
        Menu
      </button>

      <div
        ref={panel}
        id="mobile-menu"
        className={styles.panel}
        data-open={open || undefined}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!open}
      >
        <div className={styles.top}>
          <Link className={styles.brand} href="/" tabIndex={tab} onClick={() => setOpen(false)}>
            Multiscalar Intelligence
          </Link>
          <button ref={close} type="button" className={styles.toggle} onClick={shut} tabIndex={tab}>
            Close
          </button>
        </div>

        <div className={styles.body}>
          <section className={styles.section}>
            <Link className={styles.head} href="/research/" aria-current={current("/research")} tabIndex={tab}>
              Research
            </Link>
            <ul className={styles.list}>
              <li>
                <a href={FEATURED.href} tabIndex={tab}>
                  <span className={styles.title}>{FEATURED.title}</span>
                  <span className={styles.meta}>{FEATURED.date}</span>
                </a>
              </li>
              {research.items.map((item) => (
                <li key={item.href + item.title}>
                  <a href={item.href} tabIndex={tab}>
                    <span className={styles.title}>{item.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.section}>
            <a className={styles.head} href={openSource.more.href} target="_blank" rel="noopener noreferrer" tabIndex={tab}>
              Open source
            </a>
            <ul className={styles.list}>
              {openSource.items.map((item) => (
                <li key={item.title}>
                  <a className={styles.repo} href={item.href} target="_blank" rel="noopener noreferrer" tabIndex={tab}>
                    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden>
                      <path d={GITHUB} fill="currentColor" />
                    </svg>
                    <span className={styles.title}>{item.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.section}>
            <Link className={styles.head} href="/company/" aria-current={current("/company")} tabIndex={tab}>
              Company
            </Link>
          </section>

          <Socials className={styles.socials} />
        </div>
      </div>
    </>
  );
}
