"use client";

import { useEffect, useRef, useState } from "react";
import { OPEN_CONSENT_EVENT, readConsent, saveConsent, type ConsentCategory } from "@/lib/consent";
import styles from "./cookie-consent.module.css";

// The cookie notice: a ruled panel in the window's corner, on every page,
// until the visitor chooses. Reject and accept sit side by side at the same
// weight, as the ICO asks; "Choose" opens a switch per kind of cookie. The
// footer's Cookies link reopens it on those switches.
//
// PLACEHOLDER: the privacy policy link points at nothing yet.

const KINDS: { key: ConsentCategory; title: string; text: string }[] = [
  { key: "analytics", title: "Analytics", text: "Count visits and see which pages people read." },
];

type Choices = Record<ConsentCategory, boolean>;
const NONE: Choices = { analytics: false };
const ALL: Choices = { analytics: true };

export default function CookieConsent() {
  // Closed until mounted: whether it shows depends on browser storage.
  const [open, setOpen] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [choices, setChoices] = useState<Choices>(NONE);
  const panel = useRef<HTMLElement>(null);
  // Where focus was when the footer link reopened the notice; it goes back
  // there once the visitor has chosen.
  const back = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!readConsent()) setOpen(true);
    const reopen = () => {
      back.current = document.activeElement as HTMLElement | null;
      const saved = readConsent();
      setChoices(saved ? { analytics: saved.analytics } : NONE);
      setChoosing(true);
      setOpen(true);
      requestAnimationFrame(() => panel.current?.focus());
    };
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  const decide = (next: Choices) => {
    saveConsent(next);
    setOpen(false);
    setChoosing(false);
    back.current?.focus();
    back.current = null;
  };

  if (!open) return null;

  return (
    <section
      ref={panel}
      className={styles.panel}
      role="dialog"
      aria-labelledby="cookies-title"
      tabIndex={-1}
      data-choosing={choosing ? "" : undefined}
    >
      <div className={styles.body}>
        <h2 id="cookies-title">Cookies</h2>
        {choosing ? (
          <ul className={styles.kinds}>
            <li>
              <span>
                <strong>Necessary</strong>
                Keep the site working and remember this choice. Always on.
              </span>
              <Switch checked disabled label="Necessary cookies" />
            </li>
            {KINDS.map((k) => (
              <li key={k.key}>
                <span>
                  <strong>{k.title}</strong>
                  {k.text}
                </span>
                <Switch
                  checked={choices[k.key]}
                  label={`${k.title} cookies`}
                  onChange={(on) => setChoices((c) => ({ ...c, [k.key]: on }))}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p>
            We use the cookies the site needs to work. With your permission, we&apos;d also use analytics
            cookies to see which pages people read.
          </p>
        )}
        <p className={styles.links}>
          <a href="#">Privacy policy</a>
          {!choosing && (
            <button type="button" onClick={() => setChoosing(true)}>
              Choose
            </button>
          )}
        </p>
      </div>

      <div className={styles.actions}>
        <button type="button" onClick={() => decide(NONE)}>
          Reject all
        </button>
        {choosing ? (
          <button type="button" onClick={() => decide(choices)}>
            Save choices
          </button>
        ) : (
          <button type="button" onClick={() => decide(ALL)}>
            Accept all
          </button>
        )}
      </div>
    </section>
  );
}

function Switch({
  checked,
  disabled,
  label,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  label: string;
  onChange?: (on: boolean) => void;
}) {
  return (
    <input
      type="checkbox"
      role="switch"
      className={styles.switch}
      checked={checked}
      disabled={disabled}
      aria-label={label}
      onChange={(e) => onChange?.(e.target.checked)}
    />
  );
}
