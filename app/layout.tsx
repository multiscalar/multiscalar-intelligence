import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ANNOUNCEMENT, ANNOUNCEMENT_KEY } from "@/lib/announcement";
import Analytics from "@/components/Analytics";
import CookieConsent from "@/components/CookieConsent";
import FontTrial from "@/components/FontTrial";
import "./globals.css";

// Archivo (SIL Open Font License), self-hosted: the Latin subset of the
// variable font covers every weight and width (62-125%), and the build needs
// no network. Headlines use a wide cut to echo the wordmark.
const archivo = localFont({
  src: "./fonts/archivo-latin.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-archivo",
  fallback: ["system-ui", "sans-serif"],
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

// Space Grotesk (SIL Open Font License), self-hosted: the site's typeface.
// Archivo stays loaded so the font switcher (components/FontTrial.tsx) can
// still compare it in development.
const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk-latin.woff2",
  weight: "300 700",
  display: "swap",
  variable: "--font-space-grotesk",
  fallback: ["system-ui", "sans-serif"],
});

// Montserrat, used by the previous dark landing page (components/Landing.tsx).
const montserrat = localFont({
  src: "./fonts/montserrat-latin.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-montserrat",
  fallback: ["system-ui", "sans-serif"],
});

const SITE_URL = "https://multiscalar.ai";
const TITLE = "Multiscalar Intelligence | Applied AI Lab for Economic Intelligence";
const DESCRIPTION =
  "Multiscalar is an applied AI lab for economic intelligence: economic security, mechanisms for AI coordination, post-training for adversarial robustness, and sovereign AI.";

// Vercel previews stay out of search results.
const INDEXABLE = process.env.VERCEL_ENV === "production";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    siteName: "Multiscalar Intelligence",
    locale: "en_US",
    type: "website",
    url: "/",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/og.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og.jpg"] },
  ...(INDEXABLE ? {} : { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = {
  themeColor: "#f6f6f4",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The script marks a closed announcement before the first paint, so the bar
    // never flashes in; the mark lands before hydration, hence the warning off.
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${archivo.variable} ${montserrat.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem(${JSON.stringify(ANNOUNCEMENT_KEY)})===${JSON.stringify(ANNOUNCEMENT.id)})document.documentElement.dataset.annClosed=""}catch(e){}`,
          }}
        />
      </head>
      {/* Browser extensions add attributes to <body> before hydration. */}
      <body suppressHydrationWarning>
        {children}
        <CookieConsent />
        <Analytics />
        {/* Development only: compares trial fonts. Renders nothing in production. */}
        <FontTrial />
      </body>
    </html>
  );
}
