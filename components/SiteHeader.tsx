import Link from "next/link";
import Announcement from "@/components/Announcement";
import MobileMenu from "@/components/MobileMenu";
import NavLink from "@/components/NavLink";
import ResearchMenu from "@/components/ResearchMenu";
import Socials from "@/components/Socials";
import styles from "./site.module.css";

export default function SiteHeader() {
  return (
    <>
      <Announcement />
      <header className={styles.bar}>
        {/* The wordmark, set in the site's typeface (Space Grotesk). */}
        <Link className={styles.brand} href="/">
          Multiscalar Intelligence
        </Link>
        <nav className={styles.nav} aria-label="Main">
          <ResearchMenu />
          <NavLink href="/company/">Company</NavLink>
          <Socials className={styles.socials} />
        </nav>
        <MobileMenu />
      </header>
    </>
  );
}
