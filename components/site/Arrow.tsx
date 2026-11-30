export default function Arrow({ className = "arrow", dir = "right" }: { className?: string; dir?: "right" | "up-right" | "down" }) {
  const rot = dir === "up-right" ? -45 : dir === "down" ? 90 : 0;
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden style={rot ? { rotate: `${rot}deg` } : undefined}>
      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
