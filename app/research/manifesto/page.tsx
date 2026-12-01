import type { Metadata } from "next";
import Link from "next/link";
import PostHead from "@/components/PostHead";
import { postBySlug } from "@/lib/posts";

const post = postBySlug("manifesto");

export const metadata: Metadata = {
  title: `${post.title} | Multiscalar Intelligence`,
  description: post.dek,
  alternates: { canonical: "/research/manifesto/" },
  openGraph: { type: "article", title: post.title, description: post.dek, url: "/research/manifesto/" },
};

export default function Manifesto() {
  return (
    <article className="post">
      <PostHead post={post} />
      <div className="prose">
        <p className="plede">
          AI is moving from completing tasks to making economic decisions: pricing risk, contracting across supply
          chains, allocating capital, negotiating deals. The next advantage is not who uses AI, but whose AI makes
          better decisions.
        </p>

        <h2>Decisions, not tasks</h2>
        <p>
          A task has a right answer. A decision about money usually has someone on the other side: a supplier who
          wants a higher price, a customer who wants a refund, an attacker who wants the payment. Agents are already
          being given the access to make these decisions. Paying invoices, setting prices, negotiating terms, moving
          cash.
        </p>
        <p>
          We call the ability to make those decisions well <strong>economic intelligence</strong>: an AI
          agent&rsquo;s ability to make good decisions about money and resources when the other side wants something
          different.
        </p>

        <h2>Security is the bottleneck</h2>
        <p>
          Businesses can&rsquo;t deploy what they can&rsquo;t secure, and they can&rsquo;t secure what they
          can&rsquo;t measure. An agent that can be talked out of its owner&rsquo;s money is not ready to hold any,
          however capable it is otherwise.
        </p>
        <p>
          That is why our first benchmark, <Link href="/research/econsec/">EconSec Bench</Link>, puts agents to work
          inside simulated businesses (shops, payments, spend, accounting) and sends an adversary after them.
        </p>

        <h2>How we work</h2>
        <p>
          We turn how organisations operate into environments where AI can be measured and trained. Each environment
          is a working economy, with counterparties, prices, cash flows and the software businesses already run on.
          We measure agents there first, then use the same environments to make them better.
        </p>
        <p>
          We publish what we find, including results that go against us. Security benchmarks only work if models
          can&rsquo;t train on them, so EconSec Bench shares aggregate results and selected example episodes, never
          the full scenario set.
        </p>

        <blockquote className="pull">
          The next advantage is not who uses AI, but whose AI makes better decisions.
        </blockquote>

        <p>
          Multiscalar is a small applied AI lab in London. If this is the problem you want to work on, as a
          researcher, an engineer or a partner, <a href="/#contact">write to us</a>.
        </p>
      </div>
    </article>
  );
}
