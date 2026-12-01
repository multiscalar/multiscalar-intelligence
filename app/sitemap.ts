import type { MetadataRoute } from "next";
import { POSTS, SITE_URL } from "@/lib/posts";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/research/`, changeFrequency: "weekly", priority: 0.8 },
    ...POSTS.map((p) => ({ url: `${SITE_URL}/research/${p.slug}/`, lastModified: p.date, priority: 0.7 })),
  ];
}
