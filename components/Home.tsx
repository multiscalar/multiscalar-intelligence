import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { POSTS, formatDate } from "@/lib/posts";
import { EMAIL, LOGOS } from "@/lib/site";
import styles from "./site.module.css";

// The logos sit five to a row; empty cells fill out a short last row so the
// grid stays whole.
const SLOTS = Math.ceil(LOGOS.length / 5) * 5;

const latest = POSTS[0];

export default function Home() {
  return (
    <div className={styles.page}>
      <div className={styles.frame}>
        <SiteHeader />

        <main>
          <section className={styles.hero}>
            <div className={styles.copy}>
              {/* The latest post, as a line of type: its date, then its title. */}
              <p className={styles.latest}>
                <time dateTime={latest.date}>{formatDate(latest.date)}</time>
                <Link className={styles.plain} href={latest.href}>
                  {latest.title}
                </Link>
              </p>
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
              </li>
            ))}
            {Array.from({ length: SLOTS - LOGOS.length }, (_, i) => (
              <li key={`empty-${i}`} className={styles.empty} aria-hidden />
            ))}
          </ul>
        </main>
      </div>
    </div>
  );
}
