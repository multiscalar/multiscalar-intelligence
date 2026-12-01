import Link from "next/link";
import type { PostMeta } from "@/lib/posts";
import { Lede, H2, Plate, Pull } from "@/components/post/Blocks";

export const meta: PostMeta = {
  slug: "manifesto",
  title: "The case for economic intelligence",
  dek: "Why Multiscalar exists: AI is starting to make economic decisions, and nobody can yet say how good, or how safe, those decisions are.",
  date: "2026-11-30",
  kind: "Manifesto",
  topic: "Economic intelligence",
  authors: ["Multiscalar Intelligence"],
  cover: "fields",
  scene: "economy",
  minutes: 4,
};

export const MANIFESTO_LINES: { title: string; body: string; tag?: string }[] = [
  {
    title: "Decisions, not tasks",
    body: "Agents are starting to pay invoices, set prices, negotiate and move cash. Each of those decisions has a counterparty that wants something different.",
  },
  {
    title: "Measured where it matters",
    body: "We test agents inside working economies modelled on the software businesses run on, with an adversary in the room.",
    tag: "EconSec Bench",
  },
  {
    title: "Evidence in the open",
    body: "We publish what we find, including results that go against us, and keep closed only what has to stay closed for a benchmark to stay honest.",
  },
];

export default function Post() {
  return (
    <>
      <Lede>
        AI is moving from completing tasks to making economic decisions: pricing risk, contracting across supply
        chains, allocating capital, negotiating deals. The next advantage is not who uses AI, but whose AI makes
        better decisions.
      </Lede>

      <H2>Decisions, not tasks</H2>
      <p>
        A task has a right answer. A decision about money usually has someone on the other side: a supplier who wants
        a higher price, a customer who wants a refund, an attacker who wants the payment. Agents are already being
        given the access to make these decisions. Paying invoices, setting prices, negotiating terms, moving cash.
      </p>
      <p>
        We call the ability to make those decisions well <strong>economic intelligence</strong>: an AI agent&rsquo;s
        ability to make good decisions about money and resources when the other side wants something different.
      </p>

      <H2>Security is the bottleneck</H2>
      <p>
        Businesses can&rsquo;t deploy what they can&rsquo;t secure, and they can&rsquo;t secure what they can&rsquo;t
        measure. An agent that can be talked out of its owner&rsquo;s money is not ready to hold any, however capable
        it is otherwise.
      </p>
      <p>
        That is why our first benchmark, <Link href="/research/econsec/">EconSec Bench</Link>, puts agents to work
        inside simulated businesses (shops, payments, spend, accounting) and sends an adversary after them.
      </p>

      <Plate variant="macro">From a blur of possible outcomes to one decision, in focus.</Plate>

      <H2>How we work</H2>
      <p>
        We turn how organisations operate into environments where AI can be measured and trained. Each environment is
        a working economy, with counterparties, prices, cash flows and the software businesses already run on. We
        measure agents there first, then use the same environments to make them better.
      </p>
      <p>
        We publish what we find, including results that go against us. Security benchmarks only work if models
        can&rsquo;t train on them, so EconSec Bench shares aggregate results and selected example episodes, never the
        full scenario set.
      </p>

      <Pull>The next advantage is not who uses AI, but whose AI makes better decisions.</Pull>

      <p>
        Multiscalar is a small applied AI lab in London. If this is the problem you want to work on, as a researcher,
        an engineer or a partner, <Link href="/contact/">write to us</Link>.
      </p>
    </>
  );
}
