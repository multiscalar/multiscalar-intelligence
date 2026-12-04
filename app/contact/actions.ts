"use server";

import { Resend } from "resend";
import { EMAIL } from "@/lib/site";
import { readContact, roleLabel, sourceLabel, topicLabel, validateContact, type ContactState } from "@/lib/contact";

// Sends the contact form to the team inbox through Resend. The sender's
// address goes in Reply-To, so replying from the inbox answers them directly.
//
// RESEND_API_KEY  the Resend key (required)
// CONTACT_FROM    a sender on a domain verified in Resend,
//                 e.g. "Multiscalar website <website@multiscalar.ai>"
// CONTACT_TO      where messages go (defaults to the site email)
export async function sendContact(_prev: ContactState, data: FormData): Promise<ContactState> {
  // A field people never see: anything in it is a bot. Pretend it went.
  if (data.get("website")) return { status: "sent" };

  const values = readContact(data);
  const errors = validateContact(values);
  if (Object.keys(errors).length) return { status: "invalid", values, errors };

  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM;
  if (!key || !from) {
    console.error("contact: RESEND_API_KEY or CONTACT_FROM is not set");
    return failed(values);
  }

  const body = [
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    ...(values.company ? [`Company: ${values.company}`] : []),
    ...(values.role ? [`Role: ${roleLabel(values.role)}`] : []),
    `Topic: ${topicLabel(values.topic)}`,
    ...(values.source ? [`Heard about us: ${sourceLabel(values.source)}`] : []),
    "",
    values.message,
  ].join("\n");

  try {
    const { error } = await new Resend(key).emails.send({
      from,
      to: process.env.CONTACT_TO || EMAIL,
      replyTo: values.email,
      subject: `${topicLabel(values.topic)}: ${values.name}`,
      text: body,
    });
    if (error) {
      console.error("contact: Resend refused the message", error.name, error.message);
      return failed(values);
    }
  } catch (err) {
    console.error("contact: Resend request failed", err);
    return failed(values);
  }

  return { status: "sent", email: values.email };
}

const failed = (values: ReturnType<typeof readContact>): ContactState => ({
  status: "failed",
  values,
  errors: {},
  message: `Your message didn't go through. Try again in a minute, or write to ${EMAIL}.`,
});
