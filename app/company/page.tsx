import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/site/PageHead";
import IsoScene, { type SceneVariant } from "@/components/fx/IsoScene";
import Arrow from "@/components/site/Arrow";
import Backgrounds from "@/components/site/Backgrounds";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Company",
  description: "Multiscalar Intelligence is an applied AI lab in London researching economic intelligence.",
  alternates: { canonical: "/company/" },
};

const LOOP: { title: string; body: string; art: SceneVariant }[] = [
  {
    title: "Build",
    body: "Working economies modelled on the software businesses run on: storefronts, payments, spend, ERP and accounting, with counterparties and cash.",
    art: "build",
  },
  {
    title: "Measure",
    body: "Agents work inside them while counterparties negotiate and adversaries attack. Every episode ends held, refused, escalated or exploited.",
    art: "measure",
  },
  {
    title: "Deploy",
    body: "Agents that hold up go to work inside real organisations, with spend limits and sign-off on every action, and every decision logged.",
    art: "deploy",
  },
  {
    title: "Improve",
    body: "The same environments become training grounds, where models learn from the economic outcome of their decisions.",
    art: "improve",
  },
];

export default function Company() {
  return (
    <>
      <PageHead
        title={
          <>
            Economic
            <br />
            intelligence
            <br />
            you own
          </>
        }
        lede={`Whoever owns the model owns the judgement. Multiscalar builds sovereign economic intelligence that companies and institutions own, inspect and run on their own terms.`}
      />

      <section className="section wrap" aria-labelledby="loop-title">
        <div className="shead">
          <h2 id="loop-title" className="h2" data-focus>
            How the lab works
          </h2>
          <p className="body loop-note" data-focus>
            One loop, run again and again. What we learn in deployment makes the next environment harder and the next agent better.
          </p>
        </div>
        <ol className="panels">
          {LOOP.map((s, i) => (
            <li key={s.title} className="panel" style={{ "--i": i } as React.CSSProperties}>
              <div className="card-scene">
                <IsoScene variant={s.art} light />
              </div>
              <div className="panel-inner">
                <h3 className="panel-title">{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section wrap" aria-labelledby="who">
        <div className="split">
          <h2 id="who" className="h2" data-focus>
            Who we are
          </h2>
          <div className="split-body" data-focus style={{ "--d": 1 } as React.CSSProperties}>
            <p className="lede">
              Researchers and engineers in AI, economics and security. We came from universities, research agencies and
              companies that run real money through software, and we work from {SITE.city}.
            </p>
            <Link className="link" href="/research/manifesto/">
              Read the manifesto <Arrow />
            </Link>
          </div>
        </div>
        <Backgrounds />
      </section>

      <section className="section wrap company-cta" aria-label="Work with us">
        <Link href="/contact/" className="cta-line">
          <span>Work with us</span>
          <Arrow />
        </Link>
      </section>
    </>
  );
}
