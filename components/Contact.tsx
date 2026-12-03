import { Suspense } from "react";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { EMAIL } from "@/lib/site";
import site from "./site.module.css";
import styles from "./contact.module.css";

// Contact: the title on the left, with the other ways to reach the lab ruled
// along its foot; the form on the right.
const ELSEWHERE = [
  { label: "X", href: "https://x.com/multiscalar_ai" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/multiscalar-intelligence" },
  { label: "GitHub", href: "https://github.com/multiscalar" },
];

export default function Contact() {
  return (
    <div className={site.page}>
      <div className={site.frame}>
        <SiteHeader />

        <main className={styles.layout}>
          <section className={styles.side}>
            <h1>Talk to us</h1>
            <p className={styles.lead}>
              Tell us what you are working on and we will reply, usually within a few working days.
            </p>

            <dl className={styles.details}>
              <div>
                <dt>Email</dt>
                <dd>
                  <a className={site.plain} href={`mailto:${EMAIL}`}>
                    {EMAIL}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Office</dt>
                <dd>London, United Kingdom</dd>
              </div>
              <div>
                <dt>Careers</dt>
                <dd>
                  <Link className={site.plain} href="/company/#roles">
                    See the open roles
                  </Link>
                </dd>
              </div>
              <div>
                <dt>Elsewhere</dt>
                <dd className={styles.links}>
                  {ELSEWHERE.map((l) => (
                    <a key={l.label} className={site.plain} href={l.href} target="_blank" rel="noopener noreferrer">
                      {l.label}
                    </a>
                  ))}
                </dd>
              </div>
            </dl>
          </section>

          <section className={styles.formSide} aria-label="Contact form">
            {/* The form reads ?topic= from the address. */}
            <Suspense>
              <ContactForm />
            </Suspense>
          </section>
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
