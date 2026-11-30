import type { NextConfig } from "next";

// Sections of earlier versions of the site that no longer exist. They send
// visitors to the closest page instead of a 404.
const REDIRECTS: [string, string][] = [
  ["/evals/:path*", "/research/"],
  ["/open-science/:path*", "/research/"],
  ["/results/:path*", "/research/"],
  ["/news/:path*", "/research/"],
  ["/blacksmith/:path*", "/"],
  ["/data/:path*", "/research/econsec/"],
  ["/evaluate/:path*", "/research/econsec/"],
  ["/work-with-us/:path*", "/contact/"],
  ["/careers/:path*", "/contact/"],
  ["/about/:path*", "/company/"],
  ["/team/:path*", "/contact/"],
  ["/blog/:slug/", "/research/:slug/"],
  ["/blog/:path*", "/research/"],
  ["/unlock/:path*", "/"],
  ["/privacy/:path*", "/"],
  ["/terms/:path*", "/"],
];

const nextConfig: NextConfig = {
  trailingSlash: true,
  async redirects() {
    return REDIRECTS.map(([source, destination]) => ({ source, destination, permanent: false }));
  },
};

export default nextConfig;
