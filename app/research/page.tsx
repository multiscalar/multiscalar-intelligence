import type { Metadata } from "next";
import Link from "next/link";
import ShaderField from "@/components/fx/ShaderField";
import PostCard from "@/components/site/PostCard";
import Arrow from "@/components/site/Arrow";
import { LINES } from "@/data/research";
import { formatDate, posts } from "@/lib/posts";
import PostLinks from "@/components/site/PostLinks";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Multiscalar's research and writing: the security of AI agents in economic systems, economic intelligence, and environments for training.",
  alternates: { canonical: "/research/" },
};

export default function Research() {
  const [first, second, ...rest] = posts;
  return (
    <>
      <section className="ihero" aria-labelledby="research-title">
        <ShaderField variant="threads" />
        <div className="wrap ihero-inner">
          <h1 id="research-title" className="display">
            Research
          </h1>
          <p className="lede">
            Economic intelligence: an AI agent&rsquo;s ability to make good decisions about money and resources when the
            other side wants something different, and to keep making them when someone attacks it.
          </p>
        </div>
      </section>

      <section className="wrap" aria-label="Latest">
        <div className="pgrid">
          {first ? <PostCard post={first} feature solo={!second} /> : null}
          {second ? <PostCard post={second} /> : null}
        </div>
      </section>

      {rest.length ? (
      <section className="section wrap" aria-labelledby="publications">
        <h2 id="publications" className="h2 shead" data-focus>
          Publications
        </h2>
        <ol className="pubs">
          {rest.map((p) => (
            <li key={p.slug}>
              <time className="meta" dateTime={p.date}>
                {formatDate(p.date)}
              </time>
              <span className="meta">{p.kind}</span>
              <Link href={`/research/${p.slug}/`}>{p.title}</Link>
              <span className="meta pubs-min">{p.minutes} min</span>
            </li>
          ))}
        </ol>
      </section>
      ) : null}

      <section className="section wrap" aria-labelledby="agenda">
        <h2 id="agenda" className="h2 shead" data-focus>
          What we work on
        </h2>
        <ol className="lines">
          {LINES.map((l, i) => (
            <li key={l.name} className="line" data-focus style={{ "--d": i } as React.CSSProperties}>
              <div className="line-head">
                <h3 className="h3">{l.name}</h3>
              </div>
              <p className="line-q">{l.question}</p>
              <div className="line-body">
                <p className="body">{l.body}</p>
                <PostLinks posts={posts.filter((p) => p.topic === l.topic)} />
                {l.href ? (
                  <Link className="link" href={l.href}>
                    About {l.topic} <Arrow />
                  </Link>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section wrap" aria-labelledby="principles">
        <div className="principles">
          <h2 id="principles" className="h2" data-focus>
            How we publish
          </h2>
          <dl className="plist">
            <div data-focus>
              <dt>Evidence first</dt>
              <dd>Every claim about a model comes with the benchmark, episode or paper behind it.</dd>
            </div>
            <div data-focus style={{ "--d": 1 } as React.CSSProperties}>
              <dt>Unflattering results too</dt>
              <dd>We publish what we find, including results that go against our own expectations.</dd>
            </div>
            <div data-focus style={{ "--d": 2 } as React.CSSProperties}>
              <dt>Closed where it must be</dt>
              <dd>
                Security benchmarks only work if models can&rsquo;t train on them. EconSec Bench shares aggregate results
                and selected example episodes, never the full scenario set.
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
