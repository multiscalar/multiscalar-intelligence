import Link from "next/link";
import Mark from "@/components/Mark";
import { EMAIL } from "@/lib/site";
import styles from "./site.module.css";

// The footer, on ink: the lab's line set large with the email beside it,
// then the lab and its links on the partner grid's five columns, then the
// copyright and legal links.
//
// PLACEHOLDER links: Posts and Benchmarks point at the research page,
// Careers, Privacy and Terms at nothing yet.

const COLUMNS = [
  {
    title: "Research",
    links: [
      { label: "Posts", href: "/research/" },
      { label: "Benchmarks", href: "/research/" },
      { label: "Open source", href: "https://github.com/multiscalar" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/company/" },
      { label: "Careers", href: "#" },
      { label: "Contact", href: `mailto:${EMAIL}` },
    ],
  },
  {
    title: "Elsewhere",
    links: [
      { label: "X", href: "https://x.com/multiscalar_ai" },
      { label: "LinkedIn", href: "https://www.linkedin.com/company/multiscalar-intelligence" },
      { label: "GitHub", href: "https://github.com/multiscalar" },
    ],
  },
];

const external = (href: string) => href.startsWith("http");

export default function SiteFooter() {
  return (
    <>
      {/* Room above the footer; on a short page it grows, keeping the footer
          at the window's foot. */}
      <div className={styles.footerGap} aria-hidden />
      <footer className={styles.footer}>
        {/* The lab's line, and the one thing to do. */}
        <div className={styles.footerLead}>
          <p className={styles.footerLine}>
            <span className={styles.pixel} aria-hidden />
            One economy,
            <br />
            seen at every scale.
          </p>
          <div className={styles.footerWrite}>
            <span>Write to us</span>
            <a className={styles.plain} href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
          </div>
        </div>
        <div className={styles.footerMain}>
          <div className={styles.footerLab}>
            <Link className={styles.brand} href="/">
              <Mark className={styles.mark} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/wordmark-black.svg" alt="Multiscalar Intelligence" width={18489} height={720} />
            </Link>
            <p>The applied AI lab for economic intelligence.</p>
          </div>
          {COLUMNS.map((col) => (
            <nav key={col.title} className={styles.footerCol} aria-label={col.title}>
              <h2>{col.title}</h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label}>
                    {external(l.href) ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer">
                        {l.label}
                      </a>
                    ) : (
                      <Link href={l.href}>{l.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className={styles.footerBase}>
          <span>© {new Date().getFullYear()} Multiscalar Intelligence, London</span>
          <span className={styles.legal}>
            <Link href="#">Privacy</Link>
            <Link href="#">Terms</Link>
          </span>
        </div>
      </footer>
    </>
  );
}
