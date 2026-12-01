import type { Metadata } from "next";
import Link from "next/link";
import { POSTS, formatDate } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Research blog | Multiscalar Intelligence",
  description:
    "Research from Multiscalar Intelligence: how AI agents behave when money is on the line. Economic security, mechanisms for AI coordination and adversarial robustness.",
  alternates: { canonical: "/research/" },
};

const LINES = [
  {
    title: "Economic security",
    body: "Can an AI agent be trusted with money when someone is trying to take it?",
  },
  {
    title: "Mechanisms for AI coordination",
    body: "Which rules keep markets, auctions and contracts working when the participants are AI agents?",
  },
  {
    title: "Adversarial robustness",
    body: "Can post-training keep a model capable, and on its owner's side, when the other side is manipulating it?",
  },
];

export default function Research() {
  return (
    <>
      <section className="rhero" aria-labelledby="h-research">
        <p className="eyebrow">Research blog</p>
        <h1 id="h-research" className="rtitle">
          How AI agents behave when money is on the line
        </h1>
        <p className="lead">
          AI is moving from completing tasks to making economic decisions. We build environments modelled on the
          software businesses run on, measure agents inside them while counterparties negotiate and adversaries
          attack, and publish what we find.
        </p>
      </section>

      <ul className="rlines" aria-label="Research lines">
        {LINES.map((l) => (
          <li key={l.title}>
            <h2>{l.title}</h2>
            <p>{l.body}</p>
          </li>
        ))}
      </ul>

      <section className="rposts" aria-labelledby="h-posts">
        <h2 id="h-posts" className="rsec">
          Posts
        </h2>
        <ol className="plist">
          {POSTS.map((p) => (
            <li key={p.slug}>
              <Link className="prow" href={`/research/${p.slug}/`}>
                <span className="prow-meta">
                  <time dateTime={p.date}>{formatDate(p.date)}</time>
                  <span>{p.kind}</span>
                </span>
                <span className="prow-main">
                  <span className="prow-title">{p.title}</span>
                  <span className="prow-dek">{p.dek}</span>
                </span>
                <span className="prow-go" aria-hidden>
                  <svg viewBox="0 0 24 24" width="22" height="22">
                    <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
