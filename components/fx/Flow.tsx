// Ribbon art for cards, covers, page heads and panels. Each image is drawn by
// the home hero's shader material (scripts/brand/art.html), so every gradient on
// the site is the same grainy material. It drifts slowly and refocuses on hover.

export type FlowVariant = "ribbon" | "threads" | "bloom" | "fields" | "vertical" | "macro";

export default function Flow({
  variant,
  className = "",
  flip = false,
}: {
  variant: FlowVariant;
  className?: string;
  flip?: boolean;
}) {
  return (
    <div className={`flow${flip ? " flip" : ""} ${className}`} aria-hidden>
      <div className="flow-art" style={{ backgroundImage: `url(/art/${variant}.webp)` }} />
    </div>
  );
}
