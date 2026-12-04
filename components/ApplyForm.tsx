"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { sendApplication } from "@/app/careers/actions";
import {
  APPLY_LIMITS,
  readApplication,
  validateApplication,
  type ApplyErrors,
  type ApplyState,
} from "@/lib/apply";
import styles from "./contact.module.css";
import careers from "./careers.module.css";

// The application form on each role's page: the contact form's fields and
// manners (it checks itself before sending, keeps what was typed when
// something fails, and gives way to a thank-you), with a CV.

const INITIAL: ApplyState = { status: "idle" };

type Key = keyof ApplyErrors;

export default function ApplyForm({ role }: { role: string }) {
  const [state, action, pending] = useActionState(sendApplication, INITIAL);
  const [local, setLocal] = useState<ApplyErrors>({});
  const [file, setFile] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const server = state.status === "invalid" || state.status === "failed" ? state : null;
  const values = server?.values;
  const errors: ApplyErrors = { ...server?.errors, ...local };

  // React empties the form after each send; the file goes with it.
  useEffect(() => {
    if (server) setFile(null);
    if (server?.status === "invalid") focusFirst(form.current, server.errors);
  }, [server]);

  if (state.status === "sent") return <Sent email={state.email} />;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const { fields, cv } = readApplication(new FormData(e.currentTarget));
    const found = validateApplication(fields, cv);
    if (Object.keys(found).length) {
      e.preventDefault();
      setLocal(found);
      focusFirst(e.currentTarget, found);
    } else {
      setLocal({});
    }
  };

  // Changing a field clears its message.
  const clear = (key: Key) => () =>
    setLocal((l) => (l[key] || server?.errors[key] ? { ...l, [key]: undefined } : l));

  const field = (key: Key) => ({
    id: `ap-${key}`,
    name: key,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `ap-${key}-error` : undefined,
    onInput: clear(key),
  });

  const error = (key: Key) =>
    errors[key] ? (
      <p id={`ap-${key}-error`} className={styles.error}>
        {errors[key]}
      </p>
    ) : null;

  return (
    <form ref={form} className={styles.form} action={action} onSubmit={onSubmit} noValidate>
      <input type="hidden" name="role" value={role} />

      <div className={styles.row}>
        <div className={styles.cell}>
          <label htmlFor="ap-name">Name</label>
          <input {...field("name")} defaultValue={values?.name} required maxLength={APPLY_LIMITS.name} autoComplete="name" />
          {error("name")}
        </div>
        <div className={styles.cell}>
          <label htmlFor="ap-email">Email</label>
          <input
            {...field("email")}
            type="email"
            defaultValue={values?.email}
            required
            maxLength={APPLY_LIMITS.email}
            autoComplete="email"
            spellCheck={false}
          />
          {error("email")}
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.cell}>
          <label htmlFor="ap-cv">
            CV <span className={styles.optional}>(PDF, up to 4 MB)</span>
          </label>
          {/* The file input lies over the box, so a click or a dropped file
              lands on it; the box shows what was chosen. */}
          <div className={careers.file} data-filled={file ? "" : undefined} data-invalid={errors.cv ? "" : undefined}>
            <input
              {...field("cv")}
              type="file"
              accept="application/pdf,.pdf"
              required
              onChange={(e) => {
                setFile(e.target.files?.[0]?.name ?? null);
                clear("cv")();
              }}
            />
            <span className={careers.fileName}>{file ?? "Choose a PDF or drop it here"}</span>
            <span className={careers.fileAction} aria-hidden>
              {file ? "Change" : "Browse"}
            </span>
          </div>
          {error("cv")}
        </div>
        <div className={styles.cell}>
          <label htmlFor="ap-link">
            LinkedIn, GitHub or website <span className={styles.optional}>(optional)</span>
          </label>
          <input
            {...field("link")}
            type="url"
            inputMode="url"
            defaultValue={values?.link}
            maxLength={APPLY_LIMITS.link}
            autoComplete="url"
            spellCheck={false}
          />
          {error("link")}
        </div>
      </div>

      <div className={styles.cell}>
        <label htmlFor="ap-note">
          Anything we should know <span className={styles.optional}>(optional)</span>
        </label>
        <textarea
          {...field("note")}
          defaultValue={values?.note}
          maxLength={APPLY_LIMITS.note}
          rows={5}
          placeholder="Why this role, or work you're proud of."
        />
        {error("note")}
      </div>

      {/* For bots only: hidden from people and from screen readers. */}
      <div className={styles.trap} aria-hidden>
        <label htmlFor="ap-website">Website</label>
        <input id="ap-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className={styles.foot}>
        <button className={styles.submit} type="submit" disabled={pending}>
          <span>{pending ? "Sending…" : "Send application"}</span>
        </button>
        <p className={styles.status} role="status" aria-live="polite">
          {server?.message ?? errors.role}
        </p>
      </div>
    </form>
  );
}

// The thank-you, as on the contact page. Focus moves to the heading so screen
// readers announce it.
function Sent({ email }: { email?: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <div className={styles.sent}>
      <svg className={styles.check} viewBox="0 0 56 56" width="56" height="56" aria-hidden>
        <circle cx="28" cy="28" r="27" pathLength={1} />
        <path d="M17 29l7.5 7.5L39.5 21" pathLength={1} />
      </svg>
      <h2 ref={heading} tabIndex={-1} className={styles.sentStep} style={{ "--step": 0 } as React.CSSProperties}>
        Thank you. Your application is with us.
      </h2>
      <p className={styles.sentStep} style={{ "--step": 1 } as React.CSSProperties}>
        We read every application and reply within two weeks
        {email ? (
          <>
            , to <strong>{email}</strong>.
          </>
        ) : (
          "."
        )}
      </p>
      <div className={`${styles.sentActions} ${styles.sentStep}`} style={{ "--step": 2 } as React.CSSProperties}>
        <Link className={styles.sentLink} href="/careers/">
          See the other roles
        </Link>
      </div>
    </div>
  );
}

function focusFirst(form: HTMLFormElement | null, errors: ApplyErrors) {
  const first = (["name", "email", "cv", "link", "note"] as const).find((k) => errors[k]);
  if (first) form?.querySelector<HTMLElement>(`#ap-${first}`)?.focus();
}
