import Link from "next/link";
import Socials from "@/components/Socials";
import "./research.css";

const EMAIL = "info@multiscalar.ai";

export default function ResearchLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="rsite">
      <header className="rbar">
        <Link className="rbrand" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/wordmark.svg" alt="Multiscalar Intelligence" width={9063} height={1854} />
        </Link>
        <nav className="rnav" aria-label="Main">
          <a href="/#company">Company</a>
          <Link href="/research/">Research Blog</Link>
          <a href="/#contact">Contact</a>
        </nav>
        <Socials />
      </header>
      <main id="main">{children}</main>
      <footer className="rfoot">
        <span>Multiscalar Intelligence · London</span>
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <Socials />
      </footer>
    </div>
  );
}
