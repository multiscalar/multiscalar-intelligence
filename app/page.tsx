import Link from "next/link";
import ShaderField from "@/components/fx/ShaderField";
import FocusText from "@/components/fx/FocusText";
import ManifestoScroll from "@/components/fx/ManifestoScroll";
import Flow from "@/components/fx/Flow";
import Arrow from "@/components/site/Arrow";
import Backgrounds from "@/components/site/Backgrounds";
import PostCard from "@/components/site/PostCard";
import { posts } from "@/lib/posts";
import { MANIFESTO_LINES } from "@/content/posts/manifesto";
import { SITE, mailto } from "@/lib/site";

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
            Multiscalar is an applied AI lab in {SITE.city}. We study how AI agents make economic decisions, and how
            those decisions break when someone attacks them.
          </p>
        </div>
      </section>

      <section className="manifesto wrap" aria-labelledby="manifesto-title">
        <h2 id="manifesto-title" className="sr-only">
          Manifesto
        </h2>
        <FocusText
          className="manifesto-text"
          text="AI is moving from completing tasks to making economic decisions: pricing risk, contracting across supply chains, allocating capital, negotiating deals. The next advantage is not who uses AI, but whose AI makes better decisions."
        />
        <ManifestoScroll tenets={MANIFESTO_LINES} />
        <div className="manifesto-end">
          <Link className="btn" href="/research/manifesto/">
            Read the manifesto <Arrow />
          </Link>
          <span className="meta">Multiscalar Intelligence · London · 2026</span>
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
