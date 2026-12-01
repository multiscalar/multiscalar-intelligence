"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import PortField from "@/components/PortField";
import Socials from "@/components/Socials";

const EMAIL = "info@multiscalar.ai";

type View = "home" | "company" | "contact";
const VIEWS: View[] = ["home", "company", "contact"];
// Company and Contact open as panels; the research blog is its own page.
const MENU: { href: string; label: string; view?: Exclude<View, "home"> }[] = [
  { href: "#company", label: "Company", view: "company" },
  { href: "/research/", label: "Research blog" },
  { href: "#contact", label: "Contact", view: "contact" },
];

// Partner logos, in public/logos/. Heights balance wide
// wordmarks against compact marks.
const LOGOS = [
  { name: "University of Oxford", src: "/logos/oxford.svg", height: 30 },
  { name: "Stanford University", src: "/logos/stanford.svg", height: 17 },
  { name: "ARIA, Advanced Research and Invention Agency", src: "/logos/aria.png", height: 30 },
  { name: "Ethereum Foundation", src: "/logos/ethereum-foundation.svg", height: 32 },
  { name: "European Space Agency", src: "/logos/esa.svg", height: 22 },
  { name: "Lyft", src: "/logos/lyft.svg", height: 24 },
];

const viewFromHash = (hash: string): View => {
  const v = hash.replace(/^#/, "") as View;
  return VIEWS.includes(v) ? v : "home";
};

export default function Landing() {
  const [view, setView] = useState<View>("home");
  // The home view's rise-in plays on first load only, not on every return.
  const [intro, setIntro] = useState(true);
  const headings = useRef<Partial<Record<View, HTMLElement | null>>>({});

  useEffect(() => {
    // The research panel moved to its own page (1 Dec 2026).
    if (window.location.hash === "#research") {
      window.location.replace("/research/");
      return;
    }
    setView(viewFromHash(window.location.hash));
    // Back and forward buttons, and edited hashes.
    const sync = () => {
      setIntro(false);
      setView(viewFromHash(window.location.hash));
    };
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  const go = useCallback((next: View) => {
    setIntro(false);
    setView(next);
    const url = next === "home" ? window.location.pathname : `#${next}`;
    history.pushState(null, "", url);
    // Move focus once the panel has started to appear.
    window.setTimeout(() => headings.current[next]?.focus({ preventScroll: true }), 60);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && view !== "home") go("home");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, go]);

  const panel = (v: View) => ({
    className: `view${view === v ? " on" : ""}`,
    "aria-hidden": view !== v,
    inert: view !== v,
  });
  const heading = (v: View) => (el: HTMLElement | null) => {
    headings.current[v] = el;
  };
  const back = (
    <button type="button" className="link back" onClick={() => go("home")}>
      Home
    </button>
  );

  return (
    <main className={`stage${intro ? " intro" : ""}`} data-view={view}>
      {/* The aerial port photo, redrawn as a mosaic once it loads; the photo
          itself shows until then. */}
      <div className="photo" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/port.webp" alt="" width={1600} height={686} fetchPriority="high" />
        <PortField />
      </div>
      <div className="scrim" aria-hidden />

      <a className="brand" href="/" onClick={(e) => { e.preventDefault(); go("home"); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/wordmark.svg" alt="Multiscalar Intelligence" width={9063} height={1854} />
      </a>

      <Socials className="socials corner" />

      <div className="dock">
        <div {...panel("home")}>
          <nav aria-label="Main">
            <ul className="menu">
              {MENU.map((m) => (
                <li key={m.href}>
                  <a
                    className="link"
                    href={m.href}
                    onClick={m.view ? (e) => { e.preventDefault(); go(m.view!); } : undefined}
                  >
                    {m.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <h1 className="title" ref={heading("home")} tabIndex={-1}>
            Applied AI Lab for Economic Intelligence
          </h1>
          <p className="tag">Economic security · AI coordination · Sovereign AI</p>
        </div>

        <section {...panel("company")} aria-labelledby="h-company">
          <p className="eyebrow">Company</p>
          <h2 id="h-company" ref={heading("company")} tabIndex={-1}>
            Economic intelligence you own.
          </h2>
          <p className="lead">
            Pricing risk, negotiating deals, allocating capital: whoever owns the model owns the
            judgement. <strong>We build sovereign economic intelligence</strong> that companies
            and institutions own and run on their own terms.
          </p>
          <p className="fine">
            Founded by researchers and engineers in AI, economics and security, from Oxford, the
            Ethereum Foundation, ESA and Lyft.
          </p>
          <div className="foot">{back}</div>
        </section>

        <section {...panel("contact")} aria-labelledby="h-contact">
          <p className="eyebrow">Contact</p>
          <h2 id="h-contact" ref={heading("contact")} tabIndex={-1}>
            Talk to us.
          </h2>
          <p className="lead">Research partnerships, deployments, or anything else.</p>
          <a className="mail" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <div className="foot">{back}</div>
        </section>
      </div>

      <section className="partners" aria-label="Partners">
        <div className="pt-track">
          {[0, 1].map((copy) => (
            <ul className="pt-run" key={copy} aria-hidden={copy === 1}>
              {[...LOGOS, ...LOGOS].map((logo, i) => (
                <li key={i}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={logo.src}
                    alt={copy === 1 || i >= LOGOS.length ? "" : logo.name}
                    style={{ "--h": `${logo.height}px` } as React.CSSProperties}
                  />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>
    </main>
  );
}
