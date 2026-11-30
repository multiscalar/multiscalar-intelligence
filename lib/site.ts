export const SITE = {
  name: "Multiscalar Intelligence",
  short: "Multiscalar",
  url: "https://multiscalar.ai",
  email: "info@multiscalar.ai",
  city: "London",
  description:
    "Multiscalar is an applied AI lab in London. We study how AI agents make economic decisions, and how those decisions break when someone attacks them.",
};

export const NAV = [
  { href: "/research/", label: "Research" },
  { href: "/company/", label: "Company" },
  { href: "/contact/", label: "Contact" },
] as const;

// Drafts are visible on local and preview builds, never in production.
export const SHOW_DRAFTS = process.env.VERCEL_ENV !== "production";

export function mailto(subject?: string) {
  return `mailto:${SITE.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
}
