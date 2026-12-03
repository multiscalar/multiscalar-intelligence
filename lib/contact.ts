// The contact form's topics and rules, shared by the form (components/ContactForm.tsx)
// and the server action that sends it (app/contact/actions.ts).

// Links elsewhere on the site preselect a topic with ?topic=<key>, via contactHref.
export const CONTACT_TOPICS = [
  { key: "general", label: "General enquiry" },
  { key: "research", label: "Research collaboration" },
  { key: "partnership", label: "Partnerships" },
  { key: "careers", label: "Join the team" },
  { key: "press", label: "Press" },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]["key"];

export const isTopic = (value: unknown): value is ContactTopic =>
  CONTACT_TOPICS.some((t) => t.key === value);

export const topicLabel = (key: ContactTopic) => CONTACT_TOPICS.find((t) => t.key === key)!.label;

export const contactHref = (topic?: ContactTopic) => (topic ? `/contact/?topic=${topic}` : "/contact/");

export const LIMITS = { name: 120, email: 254, company: 160, role: 120, message: 5000 } as const;

export type ContactFields = {
  name: string;
  email: string;
  company: string;
  role: string;
  topic: ContactTopic;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

export type ContactState =
  | { status: "idle" }
  | { status: "sent"; email?: string }
  | { status: "invalid" | "failed"; values: ContactFields; errors: ContactErrors; message?: string };

// A practical check, not RFC 5322: something@something.tld, no spaces.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (data: FormData, key: string) => {
  const v = data.get(key);
  return typeof v === "string" ? v.trim() : "";
};

export function readContact(data: FormData): ContactFields {
  const topic = text(data, "topic");
  return {
    name: text(data, "name"),
    email: text(data, "email"),
    company: text(data, "company"),
    role: text(data, "role"),
    topic: isTopic(topic) ? topic : "general",
    message: text(data, "message"),
  };
}

export function validateContact(f: ContactFields): ContactErrors {
  const errors: ContactErrors = {};
  if (!f.name) errors.name = "Tell us your name.";
  else if (f.name.length > LIMITS.name) errors.name = `Keep it under ${LIMITS.name} characters.`;

  if (!f.email) errors.email = "We need an email to reply to.";
  else if (f.email.length > LIMITS.email || !EMAIL_RE.test(f.email)) errors.email = "That email doesn't look right.";

  if (f.company.length > LIMITS.company) errors.company = `Keep it under ${LIMITS.company} characters.`;

  if (f.role.length > LIMITS.role) errors.role = `Keep it under ${LIMITS.role} characters.`;

  if (!f.message) errors.message = "Write a few lines about what you're working on.";
  else if (f.message.length > LIMITS.message) errors.message = `Keep it under ${LIMITS.message} characters.`;

  return errors;
}
