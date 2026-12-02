import type { Metadata } from "next";
import Company from "@/components/Company";

const TITLE = "Company | Multiscalar Intelligence";
const DESCRIPTION =
  "Multiscalar Intelligence is an applied AI lab in London. We build economic environments, use them to measure how AI agents decide about money, and publish what we find.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/company/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/company/" },
};

export default function Page() {
  return <Company />;
}
