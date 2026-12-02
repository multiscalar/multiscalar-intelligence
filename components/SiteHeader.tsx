import Link from "next/link";
import NavLink from "@/components/NavLink";
import ResearchMenu from "@/components/ResearchMenu";
import Socials from "@/components/Socials";
import styles from "./site.module.css";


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
        <Socials className={styles.socials} />
      </nav>
    </header>
  );
}
