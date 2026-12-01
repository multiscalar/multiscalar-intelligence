import PostCard from "@/components/PostCard";
import { POSTS, SITE_URL, type Post } from "@/lib/posts";

// The end of a post: where to go next, plus the article's structured data.
export default function PostFoot({ post }: { post: Post }) {
  const next = POSTS.filter((p) => p.slug !== post.slug);
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.dek,
    datePublished: post.date,
    url: `${SITE_URL}/research/${post.slug}/`,
    image: `${SITE_URL}/og/${post.slug}.jpg`,
    author: { "@type": "Organization", name: "Multiscalar Intelligence", url: SITE_URL },
    publisher: { "@type": "Organization", name: "Multiscalar Intelligence", url: SITE_URL },
  };
  return (
    <>
      {next.length ? (
        <section className="keep" aria-labelledby="h-keep">
          <h2 id="h-keep" className="keep-title">
            Keep reading
          </h2>
          <ul className="cards">
            {next.map((p) => (
              <li key={p.slug}>
                <PostCard post={p} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
