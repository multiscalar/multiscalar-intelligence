import type { Metadata } from "next";
import PostCard from "@/components/PostCard";
import { POSTS } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Research Blog | Multiscalar Intelligence",
  description:
    "Research from Multiscalar Intelligence: how AI agents behave when money is on the line. Economic security, mechanisms for AI coordination and adversarial robustness.",
  alternates: { canonical: "/research/" },
  openGraph: {
    type: "website",
    siteName: "Multiscalar Intelligence",
    title: "Research Blog | Multiscalar Intelligence",
    description: "How AI agents behave when money is on the line: research from Multiscalar Intelligence.",
    url: "/research/",
    images: [{ url: "/og/research.jpg", width: 1200, height: 630, alt: "Multiscalar Research Blog" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Research Blog | Multiscalar Intelligence",
    description: "How AI agents behave when money is on the line: research from Multiscalar Intelligence.",
    images: ["/og/research.jpg"],
  },
};

// The three research lines, phrased as the question each one asks.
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
        <div className="rhero-main">
          <h1 id="h-research" className="rtitle">
            How AI agents behave when money is on the line
          </h1>
          <p className="lead">
            AI is moving from completing tasks to making economic decisions. We build environments modelled on the
            software businesses run on, measure agents inside them while counterparties negotiate and adversaries
            attack, and publish what we find. Three questions drive the work.
          </p>
        </div>
        <aside className="rhero-lines" aria-label="Research lines">
          <dl>
            {LINES.map((l) => (
              <div key={l.title}>
                <dt>{l.title}</dt>
                <dd>{l.body}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </section>

      <section className="rposts" aria-labelledby="h-posts">
        <h2 id="h-posts" className="rsec">
          Posts
        </h2>
        <ul className="cards">
          {POSTS.map((p) => (
            <li key={p.slug}>
              <PostCard post={p} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
