import type { Metadata } from "next";
import Contact from "@/components/Contact";

const TITLE = "Contact | Multiscalar Intelligence";
const DESCRIPTION =
  "Talk to Multiscalar Intelligence about research collaborations, partnerships, press or joining the lab.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/contact/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/contact/" },
};

export default function Page() {
  return <Contact />;
}
