// Voxel scenes for the manifesto: cubes as 3D pixels, like the MI mark.
// Three scenes, one subject at three scales: one decision, one business,
// one economy. Motion is slow CSS (styles/home.css); still with reduced motion.

type Pt = [number, number];
type Tone = { top: string; left: string; right: string };

const T = {
  slab: { top: "#2f2925", left: "#231e1b", right: "#1c1816" },
  cream: { top: "#f3ebe1", left: "#d6ccbf", right: "#bfb3a5" },
  ink: { top: "#4a433e", left: "#2b2623", right: "#211d1a" },
  orange: { top: "#ff8048", left: "#ff5b1a", right: "#d64810" },
} satisfies Record<string, Tone>;

type Cube = { x: number; y: number; z: number; tone: Tone; cls?: string; style?: React.CSSProperties };

function project(S: number, cx: number, cy: number) {
  return (x: number, y: number, z: number): Pt => [cx + (x - y) * S * 0.866, cy + (x + y) * S * 0.5 - z * S];
}
const pts = (a: Pt[]) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

function Cubes({ cubes, S, cx, cy, gap = 0.08 }: { cubes: Cube[]; S: number; cx: number; cy: number; gap?: number }) {
  const P = project(S, cx, cy);
  // Back to front: larger x + y is nearer, then lower z first.
  const sorted = [...cubes].sort((a, b) => a.x + a.y - (b.x + b.y) || a.z - b.z);
  return (
    <>
      {sorted.map((c, i) => {
        const a = c.x + gap;
        const b = c.y + gap;
        const w = 1 - 2 * gap;
        const h = 1 - gap;
        const z = c.z;
        const top = [P(a, b, z + h), P(a + w, b, z + h), P(a + w, b + w, z + h), P(a, b + w, z + h)];
        const left = [P(a, b + w, z), P(a + w, b + w, z), P(a + w, b + w, z + h), P(a, b + w, z + h)];
        const right = [P(a + w, b, z), P(a + w, b + w, z), P(a + w, b + w, z + h), P(a + w, b, z + h)];
        return (
          <g key={i} className={c.cls} style={c.style}>
            <polygon points={pts(left)} fill={c.tone.left} />
            <polygon points={pts(right)} fill={c.tone.right} />
            <polygon points={pts(top)} fill={c.tone.top} />
          </g>
        );
      })}
    </>
  );
}

function Slab({ n, S, cx, cy }: { n: number; S: number; cx: number; cy: number }) {
  const P = project(S, cx, cy);
  const z = -0.35;
  const top = [P(0, 0, 0), P(n, 0, 0), P(n, n, 0), P(0, n, 0)];
  const left = [P(0, n, z), P(n, n, z), P(n, n, 0), P(0, n, 0)];
  const right = [P(n, 0, z), P(n, n, z), P(n, n, 0), P(n, 0, 0)];
  return (
    <g>
      <polygon points={pts(left)} fill={T.slab.left} />
      <polygon points={pts(right)} fill={T.slab.right} />
      <polygon points={pts(top)} fill={T.slab.top} />
    </g>
  );
}

// Deterministic pseudo-random values, so server and client render the same.
const rnd = (i: number, j: number) => {
  const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

type Scene = { cubes: Cube[]; n: number; S: number };

function decision(): Scene {
  // One agent (cream), one counterparty (ink), the money between them.
  const cubes: Cube[] = [];
  for (let z = 0; z < 3; z++)
    for (const [x, y] of [[0, 2], [1, 2], [0, 3], [1, 3]]) if (z < 2 || (x === 0 && y === 2)) cubes.push({ x, y, z, tone: T.cream });
  for (let z = 0; z < 2; z++) for (const [x, y] of [[4, 2], [5, 2], [4, 3], [5, 3]]) cubes.push({ x, y, z, tone: T.ink });
  cubes.push({ x: 2, y: 2.5, z: 0, tone: T.orange, cls: "vx-token", style: { "--dx": "52px", "--dy": "30px" } as React.CSSProperties });
  return { cubes, n: 6, S: 30 };
}

function business(): Scene {
  // A small firm: departments of different sizes, one under attack.
  const cubes: Cube[] = [];
  const n = 10;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const r = rnd(i, j);
      if (r < 0.42) continue;
      const h = 1 + Math.floor(rnd(j, i) * 3);
      const hot = i === 6 && j === 3;
      for (let z = 0; z < h; z++)
        cubes.push({ x: i, y: j, z, tone: hot ? T.orange : r > 0.86 ? T.cream : T.ink, cls: hot && z === h - 1 ? "vx-blink" : undefined });
    }
  return { cubes, n, S: 18 };
}

function economy(): Scene {
  // Many firms; a few results lit in orange.
  const cubes: Cube[] = [];
  const n = 18;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const r = rnd(i + 3, j + 7);
      if (r < 0.3) continue;
      const h = 1 + Math.floor(rnd(j + 5, i + 1) * 2.4);
      const lit = r > 0.95;
      for (let z = 0; z < h; z++)
        cubes.push({
          x: i,
          y: j,
          z,
          tone: lit && z === h - 1 ? T.orange : r > 0.85 ? T.cream : T.ink,
          cls: lit && z === h - 1 ? "vx-lit" : undefined,
          style: lit ? ({ "--i": (i * 7 + j) % 9 } as React.CSSProperties) : undefined,
        });
    }
  return { cubes, n, S: 10.5 };
}

export type SceneVariant = "decision" | "business" | "economy";

export default function IsoScene({ variant }: { variant: SceneVariant }) {
  const { cubes, n, S } = variant === "decision" ? decision() : variant === "business" ? business() : economy();
  const W = 400;
  const H = 300;
  const cx = W / 2;
  const cy = H / 2 - n * S * 0.5 + 18;
  const id = `vx-${variant}`;
  return (
    <svg className={`vx vx-${variant}`} viewBox={`0 0 ${W} ${H}`} aria-hidden>
      <defs>
        <filter id={id} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="n" />
          <feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.5 0" result="a" />
          <feComposite in="SourceGraphic" in2="a" operator="in" result="g" />
          <feBlend in="SourceGraphic" in2="g" mode="multiply" />
        </filter>
      </defs>
      <g filter={`url(#${id})`}>
        <Slab n={n} S={S} cx={cx} cy={cy} />
        <Cubes cubes={cubes} S={S} cx={cx} cy={cy} />
      </g>
    </svg>
  );
}
