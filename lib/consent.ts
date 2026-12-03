// Cookie consent, kept in the visitor's browser. The site sets no optional
// cookies today; anything added later (analytics, embeds) checks
// `hasConsent` before it loads, and listens for CONSENT_EVENT to start or
// stop when the visitor changes their mind.

export type ConsentCategory = "analytics";

export type Consent = Record<ConsentCategory, boolean> & {
  // Bump CONSENT_VERSION when the categories change, to ask everyone again.
  version: number;
  updatedAt: string;
};

export const CONSENT_VERSION = 1;
export const CONSENT_KEY = "cookie-consent";
// Dispatched on window: OPEN reopens the notice on its settings (the footer's
// Cookies link); CHANGE follows every saved choice.
export const OPEN_CONSENT_EVENT = "consent:open";
export const CONSENT_EVENT = "consent:change";

export function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const consent = JSON.parse(raw) as Consent;
    return consent.version === CONSENT_VERSION ? consent : null;
  } catch {
    return null;
  }
}

export function saveConsent(choices: Record<ConsentCategory, boolean>): Consent {
  const consent: Consent = { ...choices, version: CONSENT_VERSION, updatedAt: new Date().toISOString() };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
  } catch {
    // Storage blocked (private mode): the choice holds for this page view,
    // and the notice asks again next visit.
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: consent }));
  return consent;
}

export function hasConsent(category: ConsentCategory): boolean {
  return readConsent()?.[category] ?? false;
}

export function openConsentSettings() {
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}
