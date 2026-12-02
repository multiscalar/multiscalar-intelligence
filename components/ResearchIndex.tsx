import { POSTS, formatDate, type Post } from "@/lib/posts";
import styles from "./research.module.css";

// The research index, in three bands that each fill the frame's width:
//   1. a header: the page's name beside one line on what we publish;
//   2. the newest post, featured: its cover beside its title and summary;
//   3. everything older, newest first, one post per row.
// A post's cover is its lead figure when it has one; otherwise it's
// typographic (the title, white on ink), so every post has one.

const [LATEST, ...EARLIER] = POSTS;

function Cover({ post }: { post: Post }) {
  if (post.cover) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img className={styles.figure} src={post.cover} alt="" />
    );
  }
  return (
    <span className={styles.typeCover}>
      <span className={styles.coverKind}>{post.kind}</span>
      <span className={styles.coverTitle}>{post.title}</span>
    </span>
  );
}

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M1 7h11M7.5 2.5 12 7l-4.5 4.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export default function ResearchIndex() {
  return (
    <>
      <header className={styles.head}>
        <h1>Research</h1>
        <p>
          How AI agents behave when money is on the line: the benchmarks and environments we build, and what we
          find in them.
        </p>
      </header>

      <section className={styles.featured} aria-label="Latest">
        <a href={LATEST.href} className={styles.featuredLink}>
          <span className={styles.featuredCover}>
            <Cover post={LATEST} />
          </span>
          <span className={styles.featuredText}>
            <span className={styles.meta}>
              <span>Latest</span>
              <span aria-hidden>·</span>
              <span>{LATEST.kind}</span>
              <span aria-hidden>·</span>
              <time dateTime={LATEST.date}>{formatDate(LATEST.date)}</time>
            </span>
            <span className={styles.featuredTitle}>{LATEST.title}</span>
            <span className={styles.featuredCopy}>{LATEST.copy}</span>
            <span className={styles.read}>
              Read <Arrow />
            </span>
          </span>
        </a>
      </section>

      {EARLIER.length > 0 && (
        <ol className={styles.list} aria-label="More research">
          {EARLIER.map((post) => (
            <li key={post.slug}>
              <a href={post.href}>
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span className={styles.title}>{post.title}</span>
                <span className={styles.copy}>{post.copy}</span>
                <span className={styles.kind}>{post.kind}</span>
                <span className={styles.go}>
                  <Arrow />
                </span>
              </a>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
