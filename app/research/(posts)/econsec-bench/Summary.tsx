import type { ReactNode } from "react";
import styles from "./summary.module.css";

// The TL;DR as a front-matter panel under the lead figure: its label on the
// left, its points on the right, between hairlines. Layout only; the words
// are the post's.

export function Summary({ children }: { children: ReactNode }) {
  return <section className={styles.summary}>{children}</section>;
}
