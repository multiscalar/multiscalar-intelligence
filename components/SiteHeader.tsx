import Link from "next/link";
import Mark from "@/components/Mark";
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
        {/* The wordmark, drawn in Montserrat (public/brand/wordmark-black.svg). */}
        <Link className={styles.brand} href="/">
          <Mark className={styles.mark} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/wordmark-black.svg" alt="Multiscalar Intelligence" width={18489} height={720} />
        </Link>
        <nav className={styles.nav} aria-label="Main">
          <ResearchMenu />
          <NavLink href="/company/">Company</NavLink>
          <NavLink href="/contact/">Contact</NavLink>
          <Socials className={styles.socials} />
        </nav>
        <MobileMenu />
      </header>
    </>
  );
}
