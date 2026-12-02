import type { NextConfig } from "next";

// Sections of the previous site that no longer exist send visitors home
// instead of to a 404. /research/ is live again (the research page).
const OLD_SECTIONS = [
  "evals",
  "open-science",
  "blacksmith",
  "work-with-us",
  "contact",
  "data",
  "privacy",
  "terms",
  "unlock",
  "results",
  "about",
  "news",
  "careers",
  "evaluate",
];

const nextConfig: NextConfig = {
  trailingSlash: true,
  async redirects() {
    return OLD_SECTIONS.map((section) => ({
      source: `/${section}/:path*`,
      destination: "/",
      permanent: true,
    }));
  },
};

export default nextConfig;
