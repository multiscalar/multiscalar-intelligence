import type { NextConfig } from "next";
import createMDX from "@next/mdx";

// Sections of the previous site that no longer exist send visitors home
// instead of to a 404. /research/, /contact/ and /careers/ are live again.
const OLD_SECTIONS = [
  "evals",
  "open-science",
  "blacksmith",
  "work-with-us",
  "data",
  "privacy",
  "terms",
  "unlock",
  "results",
  "about",
  "news",
  "evaluate",
];

const nextConfig: NextConfig = {
  trailingSlash: true,
  // Applications carry a CV (up to 4 MB, lib/apply.ts); Vercel takes request
  // bodies up to 4.5 MB.
  experimental: {
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  // Research posts are MDX pages: app/research/(posts)/<slug>/page.mdx.
  pageExtensions: ["ts", "tsx", "mdx"],
  async redirects() {
    return OLD_SECTIONS.map((section) => ({
      source: `/${section}/:path*`,
      destination: "/",
      permanent: true,
    }));
  },
};

// Plugins are named as strings so Turbopack can load them. GFM gives posts
// footnotes and tables.
const withMDX = createMDX({
  options: { remarkPlugins: ["remark-gfm"] },
});

export default withMDX(nextConfig);
