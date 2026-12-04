// The announcement bar (components/Announcement.tsx). Closing it is remembered
// per announcement: give a new one a new id and it shows again to everyone.
// A script in app/layout.tsx hides a closed bar before the first paint, so it
// never flashes in.
//
// The link is the manifesto post in lib/posts.ts, so it follows the post.
// PLACEHOLDER copy: confirm the claim before launch.
import { postHref } from "@/lib/posts";

export const ANNOUNCEMENT = {
  id: "econsec-bench-post",
  text: "EconSec Bench is open source: a benchmark for AI agents that handle money.",
  short: "EconSec Bench is open source.",
  link: "Read the post",
  href: postHref("manifesto"),
};

export const ANNOUNCEMENT_KEY = "announcement-closed";
