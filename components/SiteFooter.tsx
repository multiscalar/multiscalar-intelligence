import Socials from "@/components/Socials";
import styles from "./site.module.css";

// Phones only: the header has no room for the social icons there, so they sit
// at the foot of every page instead. Hidden on wider screens.
export default function SiteFooter() {
  return (
    <footer className={styles.foot}>
      <Socials className={styles.socials} />
    </footer>
  );
}
