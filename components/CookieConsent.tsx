"use client";

import { useEffect, useRef, useState } from "react";
import { OPEN_CONSENT_EVENT, readConsent, saveConsent, type ConsentCategory } from "@/lib/consent";
import styles from "./cookie-consent.module.css";

// The cookie notice: a small ink card in the window's corner, on every page,
// until the visitor chooses. One question; reject and accept side by side at
// the same weight, as the ICO asks; Settings opens a switch per kind of
// cookie. The footer's Cookies link reopens it on those switches.
//
// PLACEHOLDER: the privacy policy link points at nothing yet.

const KINDS: { key: ConsentCategory; title: string; text: string }[] = [
  { key: "analytics", title: "Analytics", text: "Google Analytics: counts visits and which pages people read." },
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
      {choosing ? (
        <ul className={styles.kinds} aria-label="Cookies">
          <li>
            <span>
              <strong id="cookies-title">Necessary</strong>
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
        <p id="cookies-title" className={styles.ask}>
          We&apos;d like to use Google Analytics cookies to see which pages people read.{" "}
          <a href="#">Privacy policy</a>
        </p>
      )}

      <div className={styles.actions}>
        {choosing ? (
          <a className={styles.quiet} href="#">
            Privacy policy
          </a>
        ) : (
          <button type="button" className={styles.quiet} onClick={() => setChoosing(true)}>
            Settings
          </button>
        )}
        <button type="button" className={styles.answer} onClick={() => decide(NONE)}>
          Reject
        </button>
        {choosing ? (
          <button type="button" className={styles.answer} onClick={() => decide(choices)}>
            Save
          </button>
        ) : (
          <button type="button" className={styles.answer} onClick={() => decide(ALL)}>
            Accept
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
