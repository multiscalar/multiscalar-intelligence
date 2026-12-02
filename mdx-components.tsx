import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import type { ReactNode } from "react";

// How Markdown in research posts maps to HTML. Styling lives with the post
// template (components/post/post.module.css); this only adds what markup
// needs: ids on headings so sections can be linked, and client-side
// navigation for links within the site.

const text = (node: ReactNode): string =>
  typeof node === "string" || typeof node === "number"
    ? String(node)
    : Array.isArray(node)
      ? node.map(text).join("")
      : "";

const slugify = (node: ReactNode) =>
  text(node)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const components: MDXComponents = {
  h2: ({ id, children, ...props }) => (
    <h2 id={id ?? slugify(children)} {...props}>
      {children}
    </h2>
  ),
  a: ({ href = "", ...props }) =>
    href.startsWith("/") ? <Link href={href} {...props} /> : <a href={href} {...props} />,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
