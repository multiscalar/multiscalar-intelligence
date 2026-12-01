import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Nav from "@/components/site/Nav";
import Footer from "@/components/site/Footer";
import Reveal from "@/components/fx/Reveal";
import { SITE } from "@/lib/site";
import "./globals.css";
import "@/styles/home.css";
import "@/styles/flow.css";
import "@/styles/pages.css";
import "@/styles/post.css";

// Montserrat (SIL Open Font License), self-hosted: the Latin subset of the
// variable font covers every weight, and the build needs no network.
const montserrat = localFont({
  src: "./fonts/montserrat-latin.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-montserrat",
  fallback: ["system-ui", "sans-serif"],
});

const TITLE = "Multiscalar Intelligence | Applied AI Lab for Economic Intelligence";

// Vercel previews stay out of search results.
const INDEXABLE = process.env.VERCEL_ENV === "production";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: TITLE, template: "%s | Multiscalar Intelligence" },
  description: SITE.description,
  alternates: { canonical: "/" },
  openGraph: {
    siteName: SITE.name,
    locale: "en_GB",
    type: "website",
    url: "/",
    title: TITLE,
    description: SITE.description,
    images: [{ url: "/og.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: SITE.description, images: ["/og.jpg"] },
  ...(INDEXABLE ? {} : { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = {
  themeColor: "#f6f6f4",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={montserrat.variable} suppressHydrationWarning>
      <head>
        {/* Runs before paint so reveal start states never flash. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      {/* Browser extensions add attributes to <body> before hydration. */}
      <body suppressHydrationWarning>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <Reveal />
      </body>
    </html>
  );
}
