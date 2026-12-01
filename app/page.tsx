import Link from "next/link";
import ShaderField from "@/components/fx/ShaderField";
import IsoScene from "@/components/fx/IsoScene";
import Flow from "@/components/fx/Flow";
import Arrow from "@/components/site/Arrow";
import Backgrounds from "@/components/site/Backgrounds";
import PostCard from "@/components/site/PostCard";
import { posts } from "@/lib/posts";
import { MANIFESTO_LINES } from "@/content/posts/manifesto";
import { SITE, mailto } from "@/lib/site";

const SCENES = [
  { v: "decision", scale: "A negotiation" },
  { v: "business", scale: "An adversary inside" },
  { v: "evidence", scale: "In the open" },
] as const;

export default function Home() {
  const latest = posts.slice(0, 3);
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <ShaderField variant="ribbon" />
        <div className="wrap hero-inner">
          <h1 id="hero-title" className="display hero-title">
            Economic
            <br />
            intelligence,
            <br />
            in focus
          </h1>
          <div className="hero-actions">
            <Link className="btn" href="/research/">
              Our research <Arrow />
            </Link>
            <Link className="btn ghost" href="/research/manifesto/">
              Manifesto
            </Link>
          </div>
          <p className="hero-lede">
            The applied AI lab for economic intelligence, in {SITE.city}. We work on economic security, mechanisms for
            AI coordination and adversarial robustness, and build economic intelligence you own.
          </p>
        </div>
      </section>

      <section className="vision dark" aria-labelledby="manifesto-title">
        <div className="wrap">
          <div className="vision-head">
            <h2 id="manifesto-title" className="h2" data-focus>
              Whose AI makes better decisions
            </h2>
            <p className="lede" data-focus style={{ "--d": 1 } as React.CSSProperties}>
              AI is moving from completing tasks to making economic decisions: pricing risk, contracting across supply
              chains, allocating capital, negotiating deals. That is the advantage we measure.
            </p>
          </div>
          <ol className="vision-cards">
            {MANIFESTO_LINES.map((l, i) => (
              <li key={l.title} data-focus style={{ "--d": i } as React.CSSProperties}>
                <div className="vision-art">
                  <IsoScene variant={SCENES[i].v} />
                  <span className="vision-scale">{SCENES[i].scale}</span>
                </div>
                <h3>
                  {l.title}
                  {l.tag ? <span className="tag">{l.tag}</span> : null}
                </h3>
                <p>{l.body}</p>
              </li>
            ))}
          </ol>
          <Link className="link vision-link" href="/research/manifesto/">
            Read the manifesto <Arrow />
          </Link>
        </div>
      </section>

      <section className="section wrap" aria-labelledby="blog-title">
        <div className="shead">
          <h2 id="blog-title" className="h2" data-focus>
            Latest research
          </h2>
          <Link className="link" href="/research/">
            All research <Arrow />
          </Link>
        </div>
        <div className="pgrid">
          {latest.map((p, i) => (
            <PostCard key={p.slug} post={p} feature={i === 0 && latest.length < 3} solo={latest.length === 1} />
          ))}
        </div>
      </section>

      <section className="section lab" aria-labelledby="lab-title">
        <div className="wrap lab-inner">
          <h2 id="lab-title" className="h2" data-focus>
            Researchers and engineers in AI, economics and security
          </h2>
          <div className="lab-side" data-focus style={{ "--d": 1 } as React.CSSProperties}>
            <p className="body">
              A small team in {SITE.city}, measuring, attacking and improving AI agents that handle money. We publish
              what we find, including results that go against us.
            </p>
            <div className="lab-links">
              <Link className="link" href="/contact/">
                Work with us <Arrow />
              </Link>
              <Link className="link" href="/company/">
                About Multiscalar <Arrow />
              </Link>
            </div>
          </div>
        </div>
        <div className="wrap">
          <Backgrounds />
        </div>
      </section>

      <section className="section wrap" aria-labelledby="close-title">
        <div className="close has-flow">
          <Flow variant="macro" />
          <div className="close-inner">
            <h2 id="close-title" className="display close-title">
              Work with us
            </h2>
            <p className="lede">Research partnerships, questions about our work, or joining the lab.</p>
            <div className="close-actions">
              <Link className="btn" href="/contact/">
                Get in touch <Arrow />
              </Link>
              <a className="link" href={mailto()}>
                {SITE.email}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
