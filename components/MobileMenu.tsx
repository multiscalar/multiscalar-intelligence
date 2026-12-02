"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FEATURED, GITHUB, GROUPS } from "@/components/ResearchMenu";
import { EMAIL } from "@/lib/site";
import styles from "./mobile-menu.module.css";

// Phones only: the header's links fold into a menu (burger) button that opens a
// full screen panel: Research and Open source, which start folded and slide
// open to show what the desktop Research panel holds (the latest
// posts, the repositories), then Company. At the foot: Talk to us, and the
// lab elsewhere (X, LinkedIn, email). The page
// behind stops scrolling; Esc, the close button or following a link closes it,
// and Tab stays inside while it is open.

const [research, openSource] = GROUPS;

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  // Which of the folding sections are open.
  const [unfolded, setUnfolded] = useState<Record<string, boolean>>({});
  const fold = (key: string) => setUnfolded((u) => ({ ...u, [key]: !u[key] }));
  const pathname = usePathname() ?? "";
  const button = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // A new page closes the menu.
  useEffect(() => setOpen(false), [pathname]);

  // The menu opens folded each time.
  useEffect(() => {
    if (!open) setUnfolded({});
  }, [open]);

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
  // Following a link closes the menu at once, not when the next page arrives.
  const go = () => setOpen(false);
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
        aria-label="Open the menu"
        onClick={() => setOpen(true)}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
          <path d="M3 8h18M3 16h18" stroke="currentColor" strokeWidth="1.5" />
        </svg>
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
          <Link className={styles.brand} href="/" tabIndex={tab} onClick={go}>
            Multiscalar Intelligence
          </Link>
          <button
            ref={close}
            type="button"
            className={styles.toggle}
            onClick={shut}
            tabIndex={tab}
            aria-label="Close the menu"
          >
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
              <path d="M5.5 5.5l13 13M18.5 5.5l-13 13" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>

        <div className={styles.body}>
          <section className={styles.section} style={{ "--i": 0 } as React.CSSProperties}>
            <button
              type="button"
              className={styles.head}
              aria-expanded={!!unfolded.research}
              aria-controls="menu-research"
              data-current={current("/research") ? "" : undefined}
              onClick={() => fold("research")}
              tabIndex={tab}
            >
              Research
              <span className={styles.sign} aria-hidden />
            </button>
            <div className={styles.fold} data-open={unfolded.research || undefined}>
              <ul id="menu-research" className={styles.list} inert={!unfolded.research}>
                <li>
                  <Link href={FEATURED.href} tabIndex={tab} onClick={go}>
                    <span className={styles.title}>{FEATURED.title}</span>
                    <span className={styles.meta}>{FEATURED.date}</span>
                  </Link>
                </li>
                {research.items.map((item) => (
                  <li key={item.href + item.title}>
                    <Link href={item.href} tabIndex={tab} onClick={go}>
                      <span className={styles.title}>{item.title}</span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link className={styles.all} href={research.more.href} tabIndex={tab} onClick={go}>
                    {research.more.label}
                  </Link>
                </li>
              </ul>
            </div>
          </section>

          <section className={styles.section} style={{ "--i": 1 } as React.CSSProperties}>
            <button
              type="button"
              className={styles.head}
              aria-expanded={!!unfolded.code}
              aria-controls="menu-code"
              onClick={() => fold("code")}
              tabIndex={tab}
            >
              Open source
              <span className={styles.sign} aria-hidden />
            </button>
            <div className={styles.fold} data-open={unfolded.code || undefined}>
              <ul id="menu-code" className={styles.list} inert={!unfolded.code}>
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
                <li>
                  <a className={styles.all} href={openSource.more.href} target="_blank" rel="noopener noreferrer" tabIndex={tab}>
                    {openSource.more.label}
                  </a>
                </li>
              </ul>
            </div>
          </section>

          <section className={styles.section} style={{ "--i": 2 } as React.CSSProperties}>
            <Link className={styles.head} href="/company/" aria-current={current("/company")} tabIndex={tab} onClick={go}>
              Company
            </Link>
          </section>

          {/* The foot: the one thing to do, and where else to find us. */}
          <div className={styles.foot} style={{ "--i": 3 } as React.CSSProperties}>
            <a className={styles.talk} href={`mailto:${EMAIL}`} tabIndex={tab}>
              Talk to us
            </a>
            <p className={styles.elsewhere}>
              <a href="https://x.com/multiscalar_ai" target="_blank" rel="noopener noreferrer" tabIndex={tab}>
                X
              </a>
              <a
                href="https://www.linkedin.com/company/multiscalar-intelligence"
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={tab}
              >
                LinkedIn
              </a>
              <a href={`mailto:${EMAIL}`} tabIndex={tab}>
                {EMAIL}
              </a>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
