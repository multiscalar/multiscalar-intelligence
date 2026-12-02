import Link from "next/link";
import { EMAIL } from "@/lib/site";
import styles from "./site.module.css";

// The footer: the lab in a line, its links in three columns, and a quiet
// last line: the copyright, and the legal links.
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
        <div className={styles.footerMain}>
          <div className={styles.footerLab}>
            <Link className={styles.brand} href="/">
              Multiscalar Intelligence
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
          <span>© {new Date().getFullYear()} Multiscalar Intelligence</span>
          <span className={styles.legal}>
            <Link href="#">Privacy</Link>
            <Link href="#">Terms</Link>
          </span>
        </div>
      </footer>
    </>
  );
}
