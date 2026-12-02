import type { Metadata } from "next";
import Research from "@/components/Research";

const TITLE = "Research | Multiscalar Intelligence";
const DESCRIPTION =
  "Research from Multiscalar Intelligence: how AI agents behave when money is on the line. Benchmarks, environments and what we find in them.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/research/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/research/" },
};

export default function Page() {
  return <Research />;
}
