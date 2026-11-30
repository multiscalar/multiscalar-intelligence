// The MI monogram: rounded pixels on a 7 x 5 grid. One pixel, the point of
// the M, is orange. Everything else is ink.
const S = 120;
const G = 14;
const STEP = S + G;

const CELLS: [number, number][] = [
  ...[0, 1, 2, 3, 4].map((r) => [0, r] as [number, number]),
  [1, 1],
  [2, 2],
  [3, 1],
  ...[0, 1, 2, 3, 4].map((r) => [4, r] as [number, number]),
  ...[0, 1, 2, 3, 4].map((r) => [6, r] as [number, number]),
];

const W = 6 * STEP + S;
const H = 4 * STEP + S;

export default function Mark({
  className,
  title,
  ink = "#0b0b0b",
}: {
  className?: string;
  title?: string;
  ink?: string;
}) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${W} ${H}`}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      {CELLS.map(([c, r]) => (
        <rect
          key={`${c}-${r}`}
          x={c * STEP}
          y={r * STEP}
          width={S}
          height={S}
          rx={30}
          fill={c === 2 && r === 2 ? "#ff5b1a" : ink}
        />
      ))}
    </svg>
  );
}

export const MARK_RATIO = W / H;
