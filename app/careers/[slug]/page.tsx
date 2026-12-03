import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ApplyForm from "@/components/ApplyForm";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { ROLES, findRole, roleHref, type Role } from "@/lib/roles";
import site from "@/components/site.module.css";
import post from "@/components/post/post.module.css";
import styles from "@/components/careers.module.css";

// A role's page: the role in the research post's reading column (the way back,
// the title, what the job is, team and place), its sections, then the
// application. It also carries the JobPosting data that lists it in Google's
// job search.

const SITE_URL = "https://multiscalar.ai";

export const dynamicParams = false;

export function generateStaticParams() {
  return ROLES.map((r) => ({ slug: r.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const role = findRole((await params).slug);
  if (!role) return {};
  const title = `${role.title} | Careers at Multiscalar Intelligence`;
  const url = roleHref(role);
  return {
    title,
    description: role.summary,
    alternates: { canonical: url },
    openGraph: { title, description: role.summary, url, images: [{ url: "/og.jpg", width: 1200, height: 630 }] },
  };
}

// The role as Google reads it: https://developers.google.com/search/docs/appearance/structured-data/job-posting
function jobPosting(role: Role) {
  const html = [
    `<p>${role.summary}</p>`,
    ...role.sections.map((s) => `<h3>${s.heading}</h3><ul>${s.items.map((i) => `<li>${i}</li>`).join("")}</ul>`),
  ].join("");
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: role.title,
    description: html,
    datePosted: role.posted,
    employmentType: "FULL_TIME",
    directApply: true,
    url: `${SITE_URL}${roleHref(role)}`,
    hiringOrganization: {
      "@type": "Organization",
      name: "Multiscalar Intelligence",
      sameAs: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
    },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
    },
    ...(role.remote
      ? {
          jobLocationType: "TELECOMMUTE",
          applicantLocationRequirements: [
            { "@type": "Country", name: "United Kingdom" },
            { "@type": "AdministrativeArea", name: "Europe" },
          ],
        }
      : {}),
  };
}

// "Research Engineer, Environments": the role on one line, its specialism on
// the next, so every title breaks in the same place.
function titleLines(title: string) {
  const i = title.indexOf(", ");
  if (i < 0) return title;
  return (
    <>
      {title.slice(0, i + 1)}
      <span className={styles.titleTail}> {title.slice(i + 2)}</span>
    </>
  );
}

export default async function Page({ params }: Props) {
  const role = findRole((await params).slug);
  if (!role) notFound();

  return (
    <div className={site.page}>
      <div className={site.frame}>
        <SiteHeader />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPosting(role)).replace(/</g, "\\u003c") }}
        />
        <main>
          <article>
            <header className={post.head}>
              <Link className={post.back} href="/careers/">
                <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden>
                  <path d="M11 6H1.5M5.5 2l-4 4 4 4" fill="none" stroke="currentColor" strokeWidth="1.2" />
                </svg>
                All roles
              </Link>
              <h1 className={`${post.title} ${styles.roleHeading}`}>{titleLines(role.title)}</h1>
              <p className={post.lead}>{role.summary}</p>
              <p className={styles.facts}>
                <span>{role.team}</span>
                <span>{role.location}</span>
                <span>Full time</span>
                <a className={site.plain} href="#apply">
                  Apply
                </a>
              </p>
            </header>

            <div className={`${post.body} ${styles.roleBody}`}>
              {role.sections.map((s) => (
                <Fragment key={s.heading}>
                  <h2>{s.heading}</h2>
                  <ul>
                    {s.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </Fragment>
              ))}
            </div>
          </article>

          <section id="apply" className={styles.apply} aria-labelledby="apply-title">
            <h2 id="apply-title">Apply</h2>
            <p>Your CV and a line about you is enough. We reply to everyone within two weeks.</p>
            <ApplyForm role={role.slug} />
          </section>
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
