// The application form's fields and rules, shared by the form
// (components/ApplyForm.tsx) and the server action that sends it
// (app/careers/actions.ts). Unlike the contact form, personal emails are fine.

import { EMAIL_RE } from "@/lib/contact";

export const APPLY_LIMITS = { name: 120, email: 254, link: 300, note: 3000 } as const;

// Vercel takes request bodies up to 4.5 MB; the form's other fields are small.
export const CV_MAX_BYTES = 4 * 1024 * 1024;

export type ApplyFields = {
  role: string;
  name: string;
  email: string;
  link: string;
  note: string;
};

export type ApplyErrors = Partial<Record<keyof ApplyFields | "cv", string>>;

export type ApplyState =
  | { status: "idle" }
  | { status: "sent"; email?: string }
  | { status: "invalid" | "failed"; values: ApplyFields; errors: ApplyErrors; message?: string };

const text = (data: FormData, key: string) => {
  const v = data.get(key);
  return typeof v === "string" ? v.trim() : "";
};

export function readApplication(data: FormData): { fields: ApplyFields; cv: File | null } {
  const cv = data.get("cv");
  return {
    fields: {
      role: text(data, "role"),
      name: text(data, "name"),
      email: text(data, "email"),
      link: text(data, "link"),
      note: text(data, "note"),
    },
    cv: cv instanceof File && cv.size > 0 ? cv : null,
  };
}

export const isPdf = (file: File) => file.type === "application/pdf" || /\.pdf$/i.test(file.name);

// A link as typed, made whole: "linkedin.com/in/ada" becomes https://…
export function normaliseLink(link: string): string {
  if (!link) return "";
  return /^https?:\/\//i.test(link) ? link : `https://${link}`;
}

export function validateApplication(f: ApplyFields, cv: File | null): ApplyErrors {
  const errors: ApplyErrors = {};
  // Whether the role exists is the server's check (app/careers/actions.ts):
  // the roles are files, which the browser can't read.
  if (!f.role) errors.role = "Pick a role to apply for.";

  if (!f.name) errors.name = "Tell us your name.";
  else if (f.name.length > APPLY_LIMITS.name) errors.name = `Keep it under ${APPLY_LIMITS.name} characters.`;

  if (!f.email) errors.email = "We need an email to reply to.";
  else if (f.email.length > APPLY_LIMITS.email || !EMAIL_RE.test(f.email)) errors.email = "That email doesn't look right.";

  if (f.link) {
    try {
      const url = new URL(normaliseLink(f.link));
      if (!url.hostname.includes(".") || f.link.length > APPLY_LIMITS.link) throw new Error();
    } catch {
      errors.link = "That link doesn't look right.";
    }
  }

  if (!cv) errors.cv = "Attach your CV.";
  else if (!isPdf(cv)) errors.cv = "Attach your CV as a PDF.";
  else if (cv.size > CV_MAX_BYTES) errors.cv = "Keep the PDF under 4 MB.";

  if (f.note.length > APPLY_LIMITS.note) errors.note = `Keep it under ${APPLY_LIMITS.note} characters.`;

  return errors;
}
