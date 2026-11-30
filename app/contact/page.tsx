import type { Metadata } from "next";
import ShaderField from "@/components/fx/ShaderField";
import Arrow from "@/components/site/Arrow";
import { SITE, mailto } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with Multiscalar Intelligence, or join the team: ${SITE.email}.`,
  alternates: { canonical: "/contact/" },
};

export default function Contact() {
  return (
    <section className="contact has-flow" aria-labelledby="contact-title">
      <div className="contact-art">
        <ShaderField variant="ribbon" />
      </div>
      <div className="wrap contact-inner">
        <h1 id="contact-title" className="display">
          Talk to us
        </h1>
        <a className="contact-mail" href={mailto()}>
          {SITE.email}
        </a>
        <p className="lede">
          A small team of researchers and engineers in {SITE.city}. Write about research, partnerships, press, or
          joining the lab: we hire people who want to measure, attack and improve AI agents that handle money.
        </p>
        <a className="btn" href={mailto()}>
          Write to us <Arrow />
        </a>
        <p className="meta">{SITE.city}, United Kingdom</p>
      </div>
    </section>
  );
}
