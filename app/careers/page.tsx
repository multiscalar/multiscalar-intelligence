import type { Metadata } from "next";
import Careers from "@/components/Careers";

const TITLE = "Careers | Multiscalar Intelligence";
const DESCRIPTION =
  "Open roles at Multiscalar Intelligence, an applied AI lab in London: research, evaluations and deployment.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/careers/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/careers/" },
};

export default function Page() {
  return <Careers />;
}
