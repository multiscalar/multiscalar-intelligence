"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { sendContact } from "@/app/contact/actions";
import {
  CONTACT_ROLES,
  CONTACT_SOURCES,
  CONTACT_TOPICS,
  LIMITS,
  isTopic,
  readContact,
  validateContact,
  type ContactErrors,
  type ContactState,
  type ContactTopic,
} from "@/lib/contact";
import styles from "./contact.module.css";

// The contact form. It checks itself before sending (the same rules the
// server applies again), keeps what was typed when something fails, and
// gives way to a thank-you once the message is sent. ?topic=<key> in the
// address picks the topic.

const INITIAL: ContactState = { status: "idle" };

// "Send another message" starts over with a fresh form: a new key remounts it.
export default function ContactForm() {
  const [round, setRound] = useState(0);
  return <Form key={round} again={() => setRound((r) => r + 1)} />;
}

function Form({ again }: { again: () => void }) {
  const [state, action, pending] = useActionState(sendContact, INITIAL);
  const params = useSearchParams();
  const asked = params.get("topic");
  const [topic, setTopic] = useState<ContactTopic>(isTopic(asked) ? asked : "general");
  const [local, setLocal] = useState<ContactErrors>({});
  const form = useRef<HTMLFormElement>(null);

  // A link on this page (or a back/forward) can change the topic in place.
  useEffect(() => {
    if (isTopic(asked)) setTopic(asked);
  }, [asked]);

  const server = state.status === "invalid" || state.status === "failed" ? state : null;
  const values = server?.values;
  const errors: ContactErrors = { ...server?.errors, ...local };

  // After the server turns the message back, focus its first problem.
  useEffect(() => {
    if (server?.status === "invalid") focusFirst(form.current, server.errors);
  }, [server]);

  if (state.status === "sent") return <Sent email={state.email} again={again} />;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const found = validateContact(readContact(new FormData(e.currentTarget)));
    if (Object.keys(found).length) {
      e.preventDefault();
      setLocal(found);
      focusFirst(e.currentTarget, found);
    } else {
      setLocal({});
    }
  };

  // Typing in a field clears its message.
  const clear = (key: keyof ContactErrors) => () =>
    setLocal((l) => (l[key] || server?.errors[key] ? { ...l, [key]: undefined } : l));

  const field = (key: keyof ContactErrors) => ({
    id: `ct-${key}`,
    name: key,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `ct-${key}-error` : undefined,
    onInput: clear(key),
  });

  const error = (key: keyof ContactErrors) =>
    errors[key] ? (
      <p id={`ct-${key}-error`} className={styles.error}>
        {errors[key]}
      </p>
    ) : null;

  return (
    <form ref={form} className={styles.form} action={action} onSubmit={onSubmit} noValidate>
      <div className={styles.row}>
        <div className={styles.cell}>
          <label htmlFor="ct-name">Name</label>
          <input
            {...field("name")}
            defaultValue={values?.name}
            required
            maxLength={LIMITS.name}
            autoComplete="name"
          />
          {error("name")}
        </div>
        <div className={styles.cell}>
          <label htmlFor="ct-email">Work email</label>
          <input
            {...field("email")}
            type="email"
            defaultValue={values?.email}
            required
            maxLength={LIMITS.email}
            autoComplete="work email"
            spellCheck={false}
          />
          {error("email")}
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.cell}>
          <label htmlFor="ct-company">
            Company or institution <span className={styles.optional}>(optional)</span>
          </label>
          <input
            {...field("company")}
            defaultValue={values?.company}
            maxLength={LIMITS.company}
            autoComplete="organization"
          />
          {error("company")}
        </div>
        <div className={styles.cell}>
          <label htmlFor="ct-role">
            Role <span className={styles.optional}>(optional)</span>
          </label>
          <Select id="ct-role" name="role" defaultValue={values?.role ?? ""}>
            <option value="">Choose one</option>
            {CONTACT_ROLES.map((r) => (
              <option key={r.key} value={r.key}>
                {r.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.cell}>
          <label htmlFor="ct-topic">Topic</label>
          <Select id="ct-topic" name="topic" value={topic} onChange={(e) => setTopic(e.target.value as ContactTopic)}>
            {CONTACT_TOPICS.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </Select>
        </div>
        <div className={styles.cell}>
          <label htmlFor="ct-source">
            How did you hear about us? <span className={styles.optional}>(optional)</span>
          </label>
          <Select id="ct-source" name="source" defaultValue={values?.source ?? ""}>
            <option value="">Choose one</option>
            {CONTACT_SOURCES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className={`${styles.cell} ${styles.wide}`}>
        <label htmlFor="ct-message">Message</label>
        <textarea
          {...field("message")}
          defaultValue={values?.message}
          required
          maxLength={LIMITS.message}
          rows={7}
          placeholder="What you are working on, and how we can help."
        />
        {error("message")}
      </div>

      {/* For bots only: hidden from people and from screen readers. */}
      <div className={styles.trap} aria-hidden>
        <label htmlFor="ct-website">Website</label>
        <input id="ct-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className={styles.foot}>
        <button className={styles.submit} type="submit" disabled={pending}>
          <span>{pending ? "Sending…" : "Send message"}</span>
        </button>
        <p className={styles.status} role="status" aria-live="polite">
          {server?.message}
        </p>
      </div>
    </form>
  );
}

// The thank-you: a check that draws itself, then the words rising in one by
// one. Focus moves to the heading so screen readers announce it.
function Sent({ email, again }: { email?: string; again: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <div className={styles.sent}>
      <svg className={styles.check} viewBox="0 0 56 56" width="56" height="56" aria-hidden>
        <circle cx="28" cy="28" r="27" pathLength={1} />
        <path d="M17 29l7.5 7.5L39.5 21" pathLength={1} />
      </svg>
      <h2 ref={heading} tabIndex={-1} className={styles.sentStep} style={{ "--step": 0 } as React.CSSProperties}>
        Thank you. Your message is with us.
      </h2>
      <p className={styles.sentStep} style={{ "--step": 1 } as React.CSSProperties}>
        We read everything that comes in and reply within a few working days
        {email ? (
          <>
            , to <strong>{email}</strong>.
          </>
        ) : (
          "."
        )}
      </p>
      <div className={`${styles.sentActions} ${styles.sentStep}`} style={{ "--step": 2 } as React.CSSProperties}>
        <button type="button" className={styles.submit} onClick={again}>
          <span>Send another message</span>
        </button>
        <Link className={styles.sentLink} href="/research/">
          Read the research
        </Link>
      </div>
    </div>
  );
}

// A native select with the site's chevron in place of the browser's arrows.
function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={styles.select}>
      <select {...props} />
      <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden>
        <path d="M2.5 4.5l3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

function focusFirst(form: HTMLFormElement | null, errors: ContactErrors) {
  const first = (["name", "email", "company", "message"] as const).find((k) => errors[k]);
  if (first) form?.querySelector<HTMLElement>(`#ct-${first}`)?.focus();
}
