import type { MetadataRoute } from "next";
import { posts } from "@/lib/posts";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/research/", "/research/econsec/", "/company/", "/contact/"];
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}` })),
    ...posts.filter((p) => !p.draft).map((p) => ({ url: `${SITE.url}/research/${p.slug}/`, lastModified: p.date })),
  ];
}
