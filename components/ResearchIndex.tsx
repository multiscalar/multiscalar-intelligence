import Link from "next/link";
import { POSTS, formatDate, formatDay, type Post } from "@/lib/posts";
import site from "./site.module.css";
import styles from "./research.module.css";

// The research page: a header (the page's name and what the research is
// about), the newest post as a feature (its drawing beside its title, the
// home page's two halves), then every other post as a ruled index, grouped
// by year: date, title, summary and kind on one row.

const [latest, ...rest] = POSTS;
const YEARS = [...new Set(rest.map((p) => p.date.slice(0, 4)))];

// A post's figure: its lead drawing, else its square cover, else nothing to
// show but its kind, set large on ink.
function Figure({ post }: { post: Post }) {
  const src = post.lead ?? post.cover;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={styles.figureImg} src={src} alt="" />;
  }
  return <span className={styles.figureType}>{post.kind}</span>;
}

export default function ResearchIndex() {
  return (
    <>
      <header className={styles.head}>
        <h1>Research</h1>
        <p>
          How AI agents behave when money is on the line: the benchmarks we build, the environments we run
          them in, and what we find.
        </p>
      </header>

      <article className={styles.feature}>
        <Link href={latest.href} className={styles.figure} tabIndex={-1} aria-hidden>
          <Figure post={latest} />
        </Link>
        <div className={styles.featureText}>
          <p className={styles.meta}>
            <span>{latest.kind}</span>
            <time dateTime={latest.date}>{formatDate(latest.date)}</time>
          </p>
          <h2>
            <Link href={latest.href}>{latest.title}</Link>
          </h2>
          <p className={styles.featureCopy}>{latest.copy}</p>
          <Link className={site.plain} href={latest.href}>
            Read the {latest.kind.toLowerCase()}
          </Link>
        </div>
      </article>

      <div className={styles.index}>
        {YEARS.map((year) => (
          <section key={year} className={styles.year} aria-labelledby={`year-${year}`}>
            <h2 id={`year-${year}`}>{year}</h2>
            <ol>
              {rest
                .filter((p) => p.date.startsWith(year))
                .map((post) => (
                  <li key={post.slug}>
                    <Link href={post.href}>
                      <time dateTime={post.date}>{formatDay(post.date)}</time>
                      <span className={styles.title}>{post.title}</span>
                      <span className={styles.copy}>{post.copy}</span>
                      <span className={styles.kind}>{post.kind}</span>
                    </Link>
                  </li>
                ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}
