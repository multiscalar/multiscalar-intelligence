import Image from "next/image";
import Link from "next/link";
import RoleList from "@/components/RoleList";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { contactHref } from "@/lib/contact";
import { LOGOS } from "@/lib/site";
import site from "./site.module.css";
import styles from "./company.module.css";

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

          {/* Photo: Robert Bye, Unsplash (free under the Unsplash License).
              https://unsplash.com/photos/baXtWXiXvaM */}
          <div className={styles.heroImage}>
            <Image
              src="/images/company-london.jpg"
              alt="The City of London on the horizon under a wide, overcast sky"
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
                If the role you want isn&rsquo;t listed,{" "}
                <Link className={site.plain} href={contactHref("careers")}>
                  write to us
                </Link>
                .
              </p>
            </div>
            <RoleList />
          </section>
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
