"use client";

import { openConsentSettings } from "@/lib/consent";

// The footer's way back to the cookie notice, on its settings.
export default function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={openConsentSettings}>
      Cookies
    </button>
  );
}
