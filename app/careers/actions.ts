"use server";

import { Resend } from "resend";
import { CAREERS_EMAIL } from "@/lib/site";
import { findRole } from "@/lib/roles";
import { normaliseLink, readApplication, validateApplication, type ApplyState } from "@/lib/apply";

// Sends an application to the careers inbox (info@ for now) through Resend,
// the CV attached; the subject starts "Application for", to filter on.
// The applicant's address goes in Reply-To, so replying answers them.
//
// RESEND_API_KEY  the Resend key (required; shared with the contact form)
// CONTACT_FROM    a sender on a domain verified in Resend (shared too)
// CAREERS_TO      where applications go (defaults to CAREERS_EMAIL)
export async function sendApplication(_prev: ApplyState, data: FormData): Promise<ApplyState> {
  // A field people never see: anything in it is a bot. Pretend it went.
  if (data.get("website")) return { status: "sent" };

  const { fields, cv } = readApplication(data);
  const errors = validateApplication(fields, cv);
  const role = findRole(fields.role);
  if (!role) errors.role = "This role is no longer open.";
  if (Object.keys(errors).length || !role || !cv) return { status: "invalid", values: fields, errors };

  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM;
  if (!key || !from) {
    console.error("careers: RESEND_API_KEY or CONTACT_FROM is not set");
    return failed(fields);
  }

  const body = [
    `Role: ${role.title}`,
    `Name: ${fields.name}`,
    `Email: ${fields.email}`,
    ...(fields.link ? [`Link: ${normaliseLink(fields.link)}`] : []),
    "",
    fields.note || "(No note.)",
  ].join("\n");

  const file = `CV - ${fields.name.replace(/[^\p{L}\p{N} .'-]/gu, "").slice(0, 80) || "applicant"}.pdf`;

  try {
    const { error } = await new Resend(key).emails.send({
      from,
      to: process.env.CAREERS_TO || CAREERS_EMAIL,
      replyTo: fields.email,
      subject: `Application for ${role.title}: ${fields.name}`,
      text: body,
      attachments: [{ filename: file, content: Buffer.from(await cv.arrayBuffer()) }],
    });
    if (error) {
      console.error("careers: Resend refused the application", error.name, error.message);
      return failed(fields);
    }
  } catch (err) {
    console.error("careers: Resend request failed", err);
    return failed(fields);
  }

  return { status: "sent", email: fields.email };
}

const failed = (values: ReturnType<typeof readApplication>["fields"]): ApplyState => ({
  status: "failed",
  values,
  errors: {},
  message: `Your application didn't go through. Attach your CV again and retry in a minute, or email it to ${CAREERS_EMAIL}.`,
});
