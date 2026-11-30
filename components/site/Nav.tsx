"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Mark from "./Mark";
import { NAV, SITE, mailto } from "@/lib/site";

type State = "top" | "solid" | "hidden";

export default function Nav() {
  const path = usePathname();
  const [state, setState] = useState<State>("top");
  const [open, setOpen] = useState(false);

  // Transparent at the top, solid once scrolled; hides while reading down
  // and comes back as soon as the visitor scrolls up.
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const delta = y - last;
      last = y;
      if (y < 24) setState("top");
      else if (delta > 4 && y > 320) setState("hidden");
      else if (delta < -4) setState("solid");
      else setState((s) => (s === "top" ? "solid" : s));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const current = (href: string) => (path?.startsWith(href) ? "page" : undefined);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="nav" data-state={open ? "top" : state}>
        <div className="wrap">
          <Link className="lockup" href="/" aria-label={`${SITE.name}, home`}>
            <Mark />
            <span aria-hidden>
              Multiscalar
              <br />
              Intelligence
            </span>
          </Link>
          <nav aria-label="Main">
            <ul className="nav-links">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} aria-current={current(n.href)}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <button
            className="burger"
            type="button"
            aria-expanded={open}
            aria-controls="sheet"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <i />
            <i />
          </button>
        </div>
      </header>
      <div className="sheet" id="sheet" data-open={open} inert={!open}>
        <ul>
          {NAV.map((n, i) => (
            <li key={n.href}>
              <Link href={n.href} style={{ "--i": i } as React.CSSProperties} aria-current={current(n.href)}>
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="sheet-foot">
          <a className="link" href={mailto()}>
            {SITE.email}
          </a>
          <span className="meta">Applied AI lab · {SITE.city}</span>
        </div>
      </div>
    </>
  );
}
