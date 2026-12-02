// The announcement bar (components/Announcement.tsx). Closing it is remembered
// per announcement: give a new one a new id and it shows again to everyone.
// A script in app/layout.tsx hides a closed bar before the first paint, so it
// never flashes in.
//
// PLACEHOLDER copy: confirm the claim and the link before launch.
export const ANNOUNCEMENT = {
  id: "econsec-open-source",
  text: "EconSec Bench is open source: a benchmark for AI agents that handle money.",
  short: "EconSec Bench is open source.",
  link: "See it on GitHub",
  href: "https://github.com/multiscalar",
};

export const ANNOUNCEMENT_KEY = "announcement-closed";
