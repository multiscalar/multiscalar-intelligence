import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Flow from "@/components/fx/Flow";
import Arrow from "@/components/site/Arrow";
import { formatDate, getPost, neighbours, posts } from "@/lib/posts";

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const { meta } = post;
  return {
    title: meta.title,
    description: meta.dek,
    alternates: { canonical: `/research/${meta.slug}/` },
    openGraph: { type: "article", title: meta.title, description: meta.dek, publishedTime: meta.date, url: `/research/${meta.slug}/` },
    ...(meta.draft ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const { meta, default: Body } = post;
  const { newer, older } = neighbours(slug);

  return (
    <article className="post">
      <header className="post-head">
        <div className="post-cover">
          <Flow variant={meta.cover} />
        </div>
        <div className="wrap post-head-inner">
          <div className="post-meta">
            <Link className="link" href="/research/">
              <Arrow dir="right" className="arrow back" /> Research
            </Link>
            {meta.draft ? <span className="tag">Draft</span> : null}
          </div>
          <h1 className="post-title">{meta.title}</h1>
          <p className="post-dek">{meta.dek}</p>
          <p className="meta post-byline">
            {meta.kind} · {meta.topic} · {meta.authors.join(", ")} · <time dateTime={meta.date}>{formatDate(meta.date)}</time> · {meta.minutes} min
            read
          </p>
        </div>
      </header>

      <div className="post-body">
        <Body />
      </div>

      <nav className="wrap post-nav" aria-label="More posts">
        {older ? (
          <Link href={`/research/${older.slug}/`}>
            <span className="post-nav-title">{older.title}</span>
            <span className="meta">Previous</span>
          </Link>
        ) : (
          <span />
        )}
        {newer ? (
          <Link href={`/research/${newer.slug}/`} className="next">
            <span className="post-nav-title">{newer.title}</span>
            <span className="meta">Next</span>
          </Link>
        ) : (
          <Link href="/research/" className="next">
            <span className="post-nav-title">All research</span>
            <span className="meta">Back to the index</span>
          </Link>
        )}
      </nav>
    </article>
  );
}
