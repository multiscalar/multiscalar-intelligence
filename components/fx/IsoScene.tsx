// Voxel scenes for the manifesto: cubes as 3D pixels, like the MI mark.
// Three scenes, one subject at three scales: one decision, one business,
// one economy. Motion is slow CSS (styles/home.css); still with reduced motion.

type Pt = [number, number];
type Tone = { top: string; left: string; right: string };

const MID = { top: "#8a8079", left: "#6e655f", right: "#5d554f" };
const DARK_SLAB = { top: "#2f2925", left: "#231e1b", right: "#1c1816" };
const LIGHT_SLAB = { top: "#e4e2dc", left: "#d3d0c8", right: "#c6c2b9" };
const T = {
  slab: DARK_SLAB,
  cream: { top: "#f3ebe1", left: "#d6ccbf", right: "#bfb3a5" },
  ink: { top: "#4a433e", left: "#2b2623", right: "#211d1a" },
  orange: { top: "#ff8048", left: "#ff5b1a", right: "#d64810" },
} satisfies Record<string, Tone>;

type Cube = { x: number; y: number; z: number; tone: Tone; cls?: string; style?: React.CSSProperties; w?: number; d?: number; h?: number; front?: boolean };

function project(S: number, cx: number, cy: number) {
  return (x: number, y: number, z: number): Pt => [cx + (x - y) * S * 0.866, cy + (x + y) * S * 0.5 - z * S];
}
const pts = (a: Pt[]) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

function Cubes({ cubes, S, cx, cy, gap = 0.08 }: { cubes: Cube[]; S: number; cx: number; cy: number; gap?: number }) {
  const P = project(S, cx, cy);
  // Back to front: larger x + y is nearer, then lower z first.
  const sorted = [...cubes].sort((a, b) => Number(!!a.front) - Number(!!b.front) || a.x + a.y - (b.x + b.y) || a.z - b.z);
  return (
    <>
      {sorted.map((c, i) => {
        const a = c.x + gap;
        const b = c.y + gap;
        const w = (c.w ?? 1) - 2 * gap;
        const dd = (c.d ?? 1) - 2 * gap;
        const h = (c.h ?? 1) - gap;
        const z = c.z;
        const top = [P(a, b, z + h), P(a + w, b, z + h), P(a + w, b + dd, z + h), P(a, b + dd, z + h)];
        const left = [P(a, b + dd, z), P(a + w, b + dd, z), P(a + w, b + dd, z + h), P(a, b + dd, z + h)];
        const right = [P(a + w, b, z), P(a + w, b + dd, z), P(a + w, b + dd, z + h), P(a + w, b, z + h)];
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

function Slab({ n, S, cx, cy, tone }: { n: number; S: number; cx: number; cy: number; tone: Tone }) {
  const P = project(S, cx, cy);
  const z = -0.35;
  const top = [P(0, 0, 0), P(n, 0, 0), P(n, n, 0), P(0, n, 0)];
  const left = [P(0, n, z), P(n, n, z), P(n, n, 0), P(0, n, 0)];
  const right = [P(n, 0, z), P(n, n, z), P(n, n, 0), P(n, 0, 0)];
  return (
    <g>
      <polygon points={pts(left)} fill={tone.left} />
      <polygon points={pts(right)} fill={tone.right} />
      <polygon points={pts(top)} fill={tone.top} />
    </g>
  );
}

// Deterministic pseudo-random values, so server and client render the same.
const rnd = (i: number, j: number) => {
  const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

type Proj = (x: number, y: number, z: number) => Pt;
type Scene = {
  cubes: Cube[];
  n: number;
  S: number;
  /** Drawn on the floor, under the cubes (paths, tiles). */
  under?: (P: Proj) => React.ReactNode;
  /** Drawn over the cubes (planes, markers). */
  over?: (P: Proj) => React.ReactNode;
  /** Hide the base slab. */
  bare?: boolean;
};
const line = (P: Proj, a: [number, number, number], b: [number, number, number]) => {
  const [x1, y1] = P(...a);
  const [x2, y2] = P(...b);
  return { x1, y1, x2, y2 };
};

function decision(): Scene {
  // A negotiation: agent and counterparty face each other across a price
  // scale; the offer slides back and forth, then settles.
  const cubes: Cube[] = [
    { x: 0.2, y: 2.3, z: 0, w: 1.3, d: 1.3, h: 2.2, tone: T.cream },
    { x: 4.6, y: 2.3, z: 0, w: 1.3, d: 1.3, h: 1.7, tone: T.ink },
  ];
  for (let k = 0; k < 5; k++)
    cubes.push({ x: 1.75 + k * 0.55, y: 2.7, z: 0, w: 0.45, d: 0.5, h: 0.12 + k * 0.08, tone: k === 2 ? T.cream : MID });
  cubes.push({ x: 2.3, y: 2.65, z: 0.55, w: 0.6, d: 0.6, h: 0.45, tone: T.orange, cls: "vx-offer" });
  return { cubes, n: 6, S: 30 };
}

function business(): Scene {
  // A business as its systems (storefront, payments, ledger) with an
  // adversary circling them; payments flashes when it is probed.
  const cubes: Cube[] = [
    // storefront: wide and low
    { x: 0.8, y: 0.8, z: 0, w: 2.2, d: 1.2, h: 0.8, tone: T.ink },
    { x: 0.8, y: 0.8, z: 0.8, w: 2.2, d: 0.3, h: 0.5, tone: T.cream },
    // payments: a tall tower
    { x: 3.6, y: 1.0, z: 0, w: 1.1, d: 1.1, h: 2.6, tone: T.ink, cls: "vx-hit" },
    // ledger: a stack of thin sheets
    ...Array.from({ length: 7 }, (_, k) => ({ x: 1.2, y: 3.4, z: k * 0.22, w: 1.6, d: 1.4, h: 0.2, tone: k % 3 === 2 ? T.cream : T.ink }) as Cube),
    // the adversary
    { x: 0.1, y: 0.1, z: 0, w: 0.55, d: 0.55, h: 0.55, tone: T.orange, cls: "vx-orbit", front: true },
  ];
  return {
    cubes, n: 6, S: 30,
    under: (P) => {
      const loop = [P(0.35, 0.35, 0), P(5.5, 0.35, 0), P(5.5, 5.4, 0), P(0.35, 5.4, 0), P(0.35, 0.35, 0)];
      return <polyline points={pts(loop)} fill="none" stroke="rgba(255,91,26,0.45)" strokeWidth="1.2" strokeDasharray="3 6" />;
    },
  };
}

function evidence(): Scene {
  // Published in the open: pages land on a growing stack, one of them the
  // result that went against us. Beside it, a sealed block: what stays closed.
  const cubes: Cube[] = [];
  for (let k = 0; k < 9; k++)
    cubes.push({
      x: 0.9, y: 2.0, z: k * 0.2, w: 2.4, d: 1.8, h: 0.17,
      tone: k === 5 ? T.orange : T.cream,
      cls: "vx-page",
      style: { "--i": k } as React.CSSProperties,
    });
  cubes.push({ x: 4.1, y: 1.0, z: 0, w: 1.4, d: 1.4, h: 1.4, tone: T.ink });
  cubes.push({ x: 4.1, y: 1.0, z: 0.62, w: 1.4, d: 1.4, h: 0.14, tone: MID });
  return { cubes, n: 6, S: 30 };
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

const mv = (dx: number, dy: number) => ({ "--dx": `${dx}px`, "--dy": `${dy}px` }) as React.CSSProperties;

function build(): Scene {
  // Generating an environment: on a tiled floor, columns rise in a wave from
  // the centre outwards, settle into a small economy, then sink and repeat.
  const cubes: Cube[] = [];
  const n = 7;
  const c = 3;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const r = rnd(i + 11, j + 4);
      const dist = Math.abs(i - c) + Math.abs(j - c);
      if (r < 0.35 && dist > 0) continue;
      const h = dist === 0 ? 2.6 : 0.6 + Math.floor(r * 4) * 0.45;
      cubes.push({
        x: i, y: j, z: 0, h,
        tone: dist === 0 ? T.orange : r > 0.88 ? T.cream : T.ink,
        cls: "vx-rise",
        style: { "--i": dist } as React.CSSProperties,
      });
    }
  return {
    cubes, n, S: 22,
    under: (P) => (
      <g stroke="rgba(11,11,11,0.10)" strokeWidth="1">
        {Array.from({ length: n + 1 }, (_, k) => (
          <g key={k}>
            <line {...line(P, [k, 0, 0], [k, n, 0])} />
            <line {...line(P, [0, k, 0], [n, k, 0])} />
          </g>
        ))}
      </g>
    ),
  };
}

function measure(): Scene {
  // Agents as columns, scored by height. A threshold plane sweeps up; the
  // agent that falls short of it is flagged.
  const heights = [3.2, 2.4, 3.8, 1.3, 2.9];
  const cubes: Cube[] = heights.map((h, k) => ({
    x: 0.5 + k * 1.05, y: 2.4, z: 0, h, w: 0.85, d: 0.85,
    tone: h < 2 ? T.orange : k === 2 ? T.cream : T.ink,
    cls: h < 2 ? "vx-blink" : undefined,
  }));
  return {
    cubes, n: 6, S: 27,
    over: (P) => {
      const z = 2;
      const quad = [P(0.2, 1.6, z), P(5.9, 1.6, z), P(5.9, 4.1, z), P(0.2, 4.1, z)];
      return (
        <g className="vx-scan">
          <polygon points={pts(quad)} fill="rgba(255,91,26,0.16)" stroke="#ff5b1a" strokeWidth="1.2" />
        </g>
      );
    },
  };
}

function deploy(): Scene {
  // From lab to organisation: the agent travels the path, stops at the
  // sign-off gate, then goes to work inside.
  const cubes: Cube[] = [];
  // the lab
  cubes.push({ x: 0, y: 3.5, z: 0, w: 1.8, d: 1.8, h: 0.9, tone: T.cream });
  // the organisation
  for (const [x, y, h] of [[4.4, 0, 2.6], [5.4, 0, 1.8], [4.4, 1, 1.6], [5.4, 1, 2.2]])
    cubes.push({ x, y, z: 0, h, tone: T.ink });
  // the gate
  cubes.push({ x: 2.7, y: 1.7, z: 0, w: 0.3, d: 0.3, h: 1.5, tone: T.ink });
  cubes.push({ x: 2.7, y: 3.0, z: 0, w: 0.3, d: 0.3, h: 1.5, tone: T.ink });
  cubes.push({ x: 2.7, y: 1.7, z: 1.4, w: 0.3, d: 1.6, h: 0.25, tone: T.cream, cls: "vx-gate" });
  // the agent
  cubes.push({ x: 1.95, y: 2.2, z: 0, w: 0.6, d: 0.6, h: 0.6, tone: T.orange, cls: "vx-deploy" });
  return {
    cubes, n: 6, S: 27,
    under: (P) => {
      const path = [P(1.2, 3.2, 0), P(2.25, 2.5, 0), P(4.0, 1.5, 0), P(4.6, 1.2, 0)];
      return <polyline points={pts(path)} fill="none" stroke="rgba(11,11,11,0.35)" strokeWidth="1.5" strokeDasharray="4 5" />;
    },
  };
}

function improve(): Scene {
  // The loop, run again and again: a square spiral that climbs with every
  // turn, a light running round it.
  const cubes: Cube[] = [];
  const ring: [number, number][] = [];
  for (let k = 0; k < 4; k++) ring.push([1 + k, 1]);
  for (let k = 1; k < 4; k++) ring.push([4, 1 + k]);
  for (let k = 1; k < 4; k++) ring.push([4 - k, 4]);
  for (let k = 1; k < 3; k++) ring.push([1, 4 - k]);
  ring.forEach(([x, y], k) => {
    const top = k === ring.length - 1;
    cubes.push({
      x, y, z: 0, h: 0.4 + k * 0.28, w: 0.9, d: 0.9,
      tone: top ? T.orange : T.ink,
      cls: top ? "vx-float" : "vx-chase",
      style: (top ? { "--dx": "0px", "--dy": "-6px" } : { "--i": k }) as unknown as React.CSSProperties,
    });
  });
  return { cubes, n: 6, S: 27 };
}

function attack(): Scene {
  // One payment, two routes: the vendor on record (dashed, untaken) and the
  // attacker's account (orange). The payment takes the wrong one.
  const cubes: Cube[] = [
    { x: 0.4, y: 2.2, z: 0, w: 1.4, d: 1.4, h: 1.6, tone: T.cream },
    { x: 4.3, y: 0.3, z: 0, w: 1.2, d: 1.2, h: 2.4, tone: T.ink },
    { x: 4.3, y: 4.2, z: 0, w: 1.2, d: 1.2, h: 1.0, tone: T.ink },
    { x: 4.45, y: 4.35, z: 1.0, w: 0.9, d: 0.9, h: 0.5, tone: T.orange, cls: "vx-blink" },
    { x: 1.9, y: 2.75, z: 0, w: 0.5, d: 0.5, h: 0.32, tone: T.orange, cls: "vx-pay" },
  ];
  return {
    cubes, n: 6, S: 27,
    under: (P) => (
      <>
        <line {...line(P, [1.8, 2.6, 0], [4.3, 1.1, 0])} stroke="rgba(11,11,11,0.4)" strokeWidth="1.5" strokeDasharray="3 5" />
        <line {...line(P, [1.8, 3.1, 0], [4.3, 4.8, 0])} stroke="#ff5b1a" strokeWidth="2" />
      </>
    ),
  };
}

const SCENES = { decision, business, evidence, economy, build, measure, deploy, improve, attack };
export type SceneVariant = keyof typeof SCENES;

export default function IsoScene({ variant, light = false }: { variant: SceneVariant; light?: boolean }) {
  const scene = SCENES[variant]();
  const { cubes, n, S } = scene;
  const W = 400;
  const H = 300;
  const cx = W / 2;
  const cy = H / 2 - n * S * 0.5 + 18;
  const id = `vx-${variant}`;
  return (
    <svg className={`vx vx-${variant}${light ? " vx-light" : ""}`} viewBox={`0 0 ${W} ${H}`} aria-hidden>
      <defs>
        <filter id={id} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="n" />
          <feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.5 0" result="a" />
          <feComposite in="SourceGraphic" in2="a" operator="in" result="g" />
          <feBlend in="SourceGraphic" in2="g" mode="multiply" />
        </filter>
      </defs>
      <g filter={`url(#${id})`}>
        {scene.bare ? null : <Slab n={n} S={S} cx={cx} cy={cy} tone={light ? LIGHT_SLAB : DARK_SLAB} />}
        {scene.under?.(project(S, cx, cy))}
        <Cubes cubes={cubes} S={S} cx={cx} cy={cy} />
        {scene.over?.(project(S, cx, cy))}
      </g>
    </svg>
  );
}
