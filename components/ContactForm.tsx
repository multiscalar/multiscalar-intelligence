"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { sendContact } from "@/app/contact/actions";
import {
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

export default function ContactForm() {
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

  if (state.status === "sent") {
    return (
      <div className={styles.sent} role="status">
        <h2>Thank you. Your message is with us.</h2>
        <p>We read everything that comes in and reply within a few working days.</p>
      </div>
    );
  }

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
          <label htmlFor="ct-email">Email</label>
          <input
            {...field("email")}
            type="email"
            defaultValue={values?.email}
            required
            maxLength={LIMITS.email}
            autoComplete="email"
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
          <input {...field("role")} defaultValue={values?.role} maxLength={LIMITS.role} autoComplete="organization-title" />
          {error("role")}
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.cell}>
          <label htmlFor="ct-topic">Topic</label>
          <div className={styles.select}>
            <select
              id="ct-topic"
              name="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value as ContactTopic)}
            >
              {CONTACT_TOPICS.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.label}
                </option>
              ))}
            </select>
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden>
              <path d="M2.5 4.5l3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </div>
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

function focusFirst(form: HTMLFormElement | null, errors: ContactErrors) {
  const first = (["name", "email", "company", "role", "message"] as const).find((k) => errors[k]);
  if (first) form?.querySelector<HTMLElement>(`#ct-${first}`)?.focus();
}
