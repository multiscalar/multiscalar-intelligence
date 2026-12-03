// Drawing helpers the zoom's worlds share (market.ts, compute.ts): SVG markup
// as strings, in metres, numbers kept to seven figures (SVG draws in single
// precision, so more would be noise).

export type P = [number, number];

export const n = (v: number) => Number(v.toPrecision(7));
export const M = (p: P) => `${n(p[0])} ${n(p[1])}`;
export const line = (x1: number, y1: number, x2: number, y2: number, c = "d") =>
  `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" class="${c}"/>`;
export const rect = (x: number, y: number, w: number, h: number, c = "d", r = 0) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r ? ` rx="${n(r)}"` : ""} class="${c}"/>`;
export const box = (cx: number, cy: number, w: number, h: number, c = "d", r = 0) =>
  rect(cx - w / 2, cy - h / 2, w, h, c, r);
export const circle = (x: number, y: number, r: number, c = "d") =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" class="${c}"/>`;
export const ellipse = (x: number, y: number, rx: number, ry: number, c = "d") =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" class="${c}"/>`;
export const path = (d: string, c = "d") => `<path d="${d}" class="${c}"/>`;
export const poly = (p: P[], c = "d", closed = false) =>
  path("M" + p.map(M).join("L") + (closed ? "Z" : ""), c);
export const at = (x: number, y: number, deg: number, svg: string) =>
  `<g transform="translate(${n(x)} ${n(y)})${deg ? ` rotate(${n(deg)})` : ""}">${svg}</g>`;

// A smooth closed (or open) curve through points.
export function smooth(p: P[], closed = true): string {
  const k = p.length;
  const get = (i: number) => p[closed ? (i + k) % k : Math.max(0, Math.min(k - 1, i))];
  let d = `M${M(p[0])}`;
  for (let i = 0; i < (closed ? k : k - 1); i++) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    d += `C${M([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${M([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${M(p2)}`;
  }
  return d + (closed ? "Z" : "");
}

// A repeatable random sequence.
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// Whether a point is inside a ring.
export function inside(p: P, ring: P[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
