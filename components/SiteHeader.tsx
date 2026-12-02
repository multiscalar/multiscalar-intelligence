import Link from "next/link";
import NavLink from "@/components/NavLink";
import ResearchMenu from "@/components/ResearchMenu";
import styles from "./site.module.css";

// The lab's profiles, as 24×24 glyphs.
const SOCIALS = [
  {
    name: "X",
    href: "https://x.com/multiscalar_ai",
    path: "M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/multiscalar-intelligence",
    path: "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z",
  },
];

export default function SiteHeader() {
  return (
    <header className={styles.bar}>
      {/* The wordmark, set in the site's typeface (Space Grotesk). On phones
          the two words stack, so the nav keeps room for both links. */}
      <Link className={styles.brand} href="/">
        <span>Multiscalar</span> <span>Intelligence</span>
      </Link>
      <nav className={styles.nav} aria-label="Main">
        <ResearchMenu />
        <NavLink href="/company/">Company</NavLink>
        <span className={styles.socials}>
          {SOCIALS.map((s) => (
            <a
              key={s.name}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Multiscalar on ${s.name}`}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
                <path d={s.path} fill="currentColor" />
              </svg>
            </a>
          ))}
        </span>
      </nav>
    </header>
  );
}
