import Link from "next/link";
import RoleList from "@/components/RoleList";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { HIRING_STEPS } from "@/lib/roles";
import { contactHref } from "@/lib/contact";
import site from "./site.module.css";
import company from "./company.module.css";
import styles from "./careers.module.css";

// Careers: the title, the open roles (lib/roles.ts), then how hiring goes.
// Built like the company page.
//
// PLACEHOLDER lead: confirm the size and the line about the work.
export default function Careers() {
  return (
    <div className={site.page}>
      <div className={site.frame}>
        <SiteHeader />

        <main>
          <section className={company.intro}>
            <h1>Careers</h1>
            <p className={company.lead}>
              We are a small team in London, building economic environments and testing how AI agents handle
              money. These are the people we are looking for.
            </p>
          </section>

          <section className={company.section} aria-labelledby="roles">
            <div className={company.head}>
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

          <section className={company.section} aria-labelledby="hiring">
            <div className={company.head}>
              <h2 id="hiring">How we hire</h2>
              <p>Four steps, usually over three to four weeks. Tell us early if you need us to move faster.</p>
            </div>
            <ol className={styles.steps}>
              {HIRING_STEPS.map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </section>
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
