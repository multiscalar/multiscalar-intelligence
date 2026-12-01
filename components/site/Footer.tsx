import Link from "next/link";
import Mark from "./Mark";
import { NAV, SITE, mailto } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="foot dark">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <Link className="lockup" href="/" aria-label={`${SITE.name}, home`}>
              <Mark ink="#f3efe9" />
              <span aria-hidden>
                Multiscalar
                <br />
                Intelligence
              </span>
            </Link>
            <p className="body" style={{ marginTop: 20, maxWidth: "24em", fontSize: "0.95rem" }}>
              An applied AI lab in {SITE.city}, studying economic intelligence and the security of AI agents.
            </p>
          </div>
          <div>
            <h2>Lab</h2>
            <ul>
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Read</h2>
            <ul>
              <li>
                <Link href="/research/econsec/">EconSec Bench</Link>
              </li>
              <li>
                <Link href="/research/manifesto/">Manifesto</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2>Contact</h2>
            <ul>
              <li>
                <a href={mailto()}>{SITE.email}</a>
              </li>
              <li>{SITE.city}, United Kingdom</li>
            </ul>
          </div>
        </div>
        <div className="foot-base">
          <span className="meta">© {new Date().getFullYear()} {SITE.name}</span>
          <span className="meta">Economic intelligence, in focus</span>
        </div>
      </div>
    </footer>
  );
}
