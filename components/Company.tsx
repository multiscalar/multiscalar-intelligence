import Image from "next/image";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { EMAIL, LOGOS } from "@/lib/site";
import site from "./site.module.css";
import styles from "./company.module.css";

// PLACEHOLDER open roles: titles, teams and locations stand in for the real
// openings. Replace them (or link each to its application page) before launch.
const ROLES = [
  { title: "Research Scientist, Multi-Agent RL", team: "Research", location: "London" },
  { title: "Research Engineer, Environments", team: "Research", location: "London" },
  { title: "Member of Technical Staff, Evaluations", team: "Evals", location: "London or remote" },
  { title: "Forward Deployed Engineer", team: "Deployment", location: "London" },
];

const apply = (title: string) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(`Application: ${title}`)}`;

const PARTNERS = LOGOS.filter((l) => l.group === "partner");

export default function Company() {
  return (
    <div className={site.page}>
      <div className={site.frame}>
        <SiteHeader />

        <main>
          <section className={styles.intro}>
            <h1>One economy, seen at every scale</h1>
            <p className={styles.lead}>
              Multiscalar Intelligence is an applied AI lab in London. We build economic environments,
              use them to measure how AI agents decide about money, and publish what we find.
            </p>
          </section>

          {/* Photo: Alex Liivet, King's Cross station's western concourse, 2016.
              Public domain (CC0), so no credit is needed.
              https://commons.wikimedia.org/wiki/File:King%27s_Cross_(25061802290).jpg */}
          <div className={styles.heroImage}>
            <Image
              src="/images/company-kings-cross.jpg"
              alt="The lattice roof of King's Cross station's western concourse, seen from below"
              fill
              sizes="(min-width: 1600px) 1600px, 100vw"
              loading="eager"
            />
          </div>

          <section className={styles.section} aria-labelledby="people">
            <div className={styles.head}>
              <h2 id="people">Who we are</h2>
              <p>
                Researchers and engineers in AI, economics and security, working with these research
                partners.
              </p>
            </div>
            <ul className={`${site.logos} ${styles.partners}`} aria-label="Research partners">
              {PARTNERS.map((logo) => (
                <li key={logo.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={logo.src} alt={logo.name} style={{ "--h": `${logo.height}px` } as React.CSSProperties} />
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.section} aria-labelledby="roles">
            <div className={styles.head}>
              <h2 id="roles">Open roles</h2>
              <p>
                If the role you want isn&rsquo;t listed, write to us at{" "}
                <a className={site.plain} href={`mailto:${EMAIL}`}>
                  {EMAIL}
                </a>
                .
              </p>
            </div>
            <ul className={styles.roles}>
              {ROLES.map((role) => (
                <li key={role.title}>
                  <a href={apply(role.title)}>
                    <span className={styles.roleTitle}>{role.title}</span>
                    <span className={styles.roleMeta}>{role.team}</span>
                    <span className={styles.roleMeta}>{role.location}</span>
                    <span className={styles.apply}>Apply</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
