import Link from "next/link";
import LogoQuote from "@/components/LogoQuote";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { EMAIL, LOGOS } from "@/lib/site";
import styles from "./site.module.css";

// The logos sit five to a row; empty cells fill out a short last row so the
// grid stays whole.
const SLOTS = Math.ceil(LOGOS.length / 5) * 5;

export default function Home() {
  return (
    <div className={styles.page}>
      <div className={styles.frame}>
        <SiteHeader />

        <main>
          <section className={styles.hero}>
            <div className={styles.copy}>
              {/* PLACEHOLDER: what the tag points to. */}
              <Link className={styles.tag} href="/research/trusted-with-money/">
                Introducing Blacksmith
                <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden>
                  <path d="M1 6h9.5M6.5 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </Link>
              <h1>The Applied AI Lab for economic intelligence</h1>
              <p className={styles.lead}>
                We test whether AI agents can be trusted with money, then train models that companies own and
                run themselves.
              </p>
              <div className={styles.actions}>
                <a className={styles.button} href="/research/">
                  <span>Read the research</span>
                </a>
                <a className={styles.plain} href={`mailto:${EMAIL}`}>
                  Talk to us
                </a>
              </div>
            </div>
            <div className={styles.port}>
              <div className={styles.placeholder} aria-hidden />
            </div>
          </section>

          <ul className={styles.logos} aria-label="Partners">
            {LOGOS.map((logo) => (
              <li key={logo.name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logo.src}
                  alt={logo.name}
                  style={{ "--h": `${logo.height}px` } as React.CSSProperties}
                />
                {logo.quote && <LogoQuote quote={logo.quote} org={logo.name} />}
              </li>
            ))}
            {Array.from({ length: SLOTS - LOGOS.length }, (_, i) => (
              <li key={`empty-${i}`} className={styles.empty} aria-hidden />
            ))}
          </ul>
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
