"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// A nav link that marks itself as the current page.
export default function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const current = usePathname()?.startsWith(href.replace(/\/$/, "")) ?? false;
  return (
    <Link href={href} aria-current={current ? "page" : undefined}>
      {children}
    </Link>
  );
}
