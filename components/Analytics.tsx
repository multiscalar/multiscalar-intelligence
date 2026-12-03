"use client";

import { useEffect } from "react";
import { CONSENT_EVENT, hasConsent, type Consent } from "@/lib/consent";

// Google Analytics 4, only with the visitor's consent: nothing from Google
// loads until they accept analytics cookies (CookieConsent.tsx). If they later
// turn analytics off, it stops sending and its cookies are deleted.
//
// The measurement ID comes from NEXT_PUBLIC_GA_ID; without one (development,
// previews) this does nothing. GA4's enhanced measurement counts the
// client-side navigations between pages, so each route needs nothing more.

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

function start(id: string) {
  (window as unknown as Record<string, unknown>)[`ga-disable-${id}`] = false;
  if (window.gtag) {
    window.gtag("consent", "update", { analytics_storage: "granted" });
    return;
  }
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js reads the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", id);
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

function stop(id: string) {
  (window as unknown as Record<string, unknown>)[`ga-disable-${id}`] = true;
  window.gtag?.("consent", "update", { analytics_storage: "denied" });
  // Delete _ga and _ga_<container>, on this host and on the parent domain
  // they are usually set on.
  const host = location.hostname;
  const domains = ["", host, `.${host.split(".").slice(-2).join(".")}`];
  for (const raw of document.cookie.split(";")) {
    const name = raw.split("=")[0].trim();
    if (name !== "_ga" && !name.startsWith("_ga_")) continue;
    for (const d of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
    }
  }
}

export default function Analytics() {
  useEffect(() => {
    if (!GA_ID) return;
    // The event carries the choice, which holds even where storage is blocked.
    const apply = (e?: Event) => {
      const on = (e as CustomEvent<Consent> | undefined)?.detail?.analytics ?? hasConsent("analytics");
      if (on) start(GA_ID);
      else stop(GA_ID);
    };
    apply();
    window.addEventListener(CONSENT_EVENT, apply);
    return () => window.removeEventListener(CONSENT_EVENT, apply);
  }, []);

  return null;
}
