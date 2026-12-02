import type { Layer, Stop, World } from "./engine";

// The market world the zoom runs through (engine.ts): one price, out to the
// world market. A price tag on an apple, the trader's stall, the covered
// market by London Bridge, the city round it, Britain, and the world's trade.
// One plan, drawn once in metres, in the Plans style; the one orange part is
// the price tag. Everything sits on a globe centred on the market, so the
// city, the country and the world line up (near the middle, the projection
// is flat and in metres).

// ---------- Helpers: markup strings in metres ----------

const n = (v: number) => Number(v.toPrecision(7));
type P = [number, number];
const M = (p: P) => `${n(p[0])} ${n(p[1])}`;
const line = (x1: number, y1: number, x2: number, y2: number, c = "d") =>
  `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" class="${c}"/>`;
const rect = (x: number, y: number, w: number, h: number, c = "d", r = 0) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r ? ` rx="${n(r)}"` : ""} class="${c}"/>`;
const box = (cx: number, cy: number, w: number, h: number, c = "d", r = 0) => rect(cx - w / 2, cy - h / 2, w, h, c, r);
const circle = (x: number, y: number, r: number, c = "d") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" class="${c}"/>`;
const ellipse = (x: number, y: number, rx: number, ry: number, c = "d") =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" class="${c}"/>`;
const path = (d: string, c = "d") => `<path d="${d}" class="${c}"/>`;
const poly = (p: P[], c = "d", closed = false) => path("M" + p.map(M).join("L") + (closed ? "Z" : ""), c);
const at = (x: number, y: number, deg: number, svg: string) =>
  `<g transform="translate(${n(x)} ${n(y)})${deg ? ` rotate(${n(deg)})` : ""}">${svg}</g>`;

function smooth(p: P[], closed = true): string {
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

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// ---------- The globe: everything is placed on it ----------

const R = 6371000;
const LAT0 = (51.5055 * Math.PI) / 180; // the market, by London Bridge
const LON0 = (-0.091 * Math.PI) / 180;

// Orthographic, centred on the market: metres east and south of it; null on
// the far side of the Earth.
function globe(lat: number, lon: number): P | null {
  const p = (lat * Math.PI) / 180;
  const l = (lon * Math.PI) / 180 - LON0;
  const c = Math.sin(LAT0) * Math.sin(p) + Math.cos(LAT0) * Math.cos(p) * Math.cos(l);
  if (c < 0) return null;
  return [R * Math.cos(p) * Math.sin(l), -R * (Math.cos(LAT0) * Math.sin(p) - Math.sin(LAT0) * Math.cos(p) * Math.cos(l))];
}
const G = (lat: number, lon: number): P => globe(lat, lon) ?? [0, 0];

// ---------- People: dots ----------

// A person, from above, as one ink dot.
const person = () => circle(0, 0, 0.15, "f");

// ---------- The price: a tag on an apple ----------

// The tag: 36 by 22 mm, a hole for its string, clipped corners.
const TW = 0.036;
const TH = 0.022;
const TAG: P[] = [
  [-TW / 2 + 0.005, -TH / 2],
  [TW / 2, -TH / 2],
  [TW / 2, TH / 2],
  [-TW / 2 + 0.005, TH / 2],
  [-TW / 2, 0.005],
  [-TW / 2, -0.005],
];
const MARK = { d: "M" + TAG.map(M).join("L") + "Z", cx: 0, cy: 0, size: TW };

// The apple the tag hangs from, up and to the left; the crate's other apples.
const APPLE: P = [-0.042, -0.028];
const AR = 0.037;

// An apple: a clean circle, its stalk a dot.
const apple = (x: number, y: number, r: number) => circle(x, y, r, "p") + circle(x, y - r * 0.12, r * 0.09, "f");

// The tag's face (over the orange) and its string to the stalk.
function priceTag(): string {
  let s = "";
  s += path("M" + TAG.map(M).join("L") + "Z", "e2");
  s += circle(-TW / 2 + 0.0045, 0, 0.0016, "c") + circle(-TW / 2 + 0.0045, 0, 0.0016, "e2");
  s += path(`M${M([-TW / 2 + 0.0045, 0])}C${M([-0.03, -0.004])} ${M([-0.033, -0.02])} ${M([APPLE[0] + 0.004, APPLE[1] + 0.003])}`, "k");
  const k = 0.0105 / 11;
  s += `<text transform="translate(${n(0.0025)} ${n(0.0038)}) scale(${n(k)})" text-anchor="middle" class="price">£0.40</text>`;
  s += line(-0.011, 0.0068, 0.016, 0.0068, "e");
  return s;
}

// ---------- The stall ----------

// The crate the apple sits in, on the stall's front edge; the stall's table.
const CRATE: P = [0.005, -0.06]; // its centre
const CW = 0.5;
const CH = 0.36;
const TABLE = { x0: -1.5, y0: -0.75, x1: 1.5, y1: 0.24 };

// A crate, and its produce as a pattern of dots: each kind its own size and
// tone, so the stall reads as a field of patterns.
function crate(cx: number, cy: number, fill: string): string {
  let s = box(cx, cy, CW, CH, "p", 0.01);
  const x0 = cx - CW / 2 + 0.03;
  const y0 = cy - CH / 2 + 0.03;
  const w = CW - 0.06;
  const h = CH - 0.06;
  const grid = (cols: number, rows: number, draw: (x: number, y: number) => string) => {
    let g = "";
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const x = x0 + ((i + 0.5) * w) / cols + (j % 2 ? w / cols / 4 : -w / cols / 4);
        const y = y0 + ((j + 0.5) * h) / rows;
        if (Math.hypot(x - APPLE[0], y - APPLE[1]) < 0.05) continue; // the tagged apple's place
        g += draw(x, y);
      }
    return g;
  };
  switch (fill) {
    case "apples":
      return s + grid(6, 4, (x, y) => apple(x, y, AR * 0.94));
    case "oranges":
      return s + grid(6, 4, (x, y) => circle(x, y, 0.035, "t"));
    case "lemons":
      return s + grid(9, 6, (x, y) => circle(x, y, 0.02, "t") + circle(x, y, 0.02, "r"));
    case "greens":
      return s + grid(3, 2, (x, y) => circle(x, y, 0.066, "t") + circle(x, y, 0.04, "r"));
    case "potatoes":
      return s + grid(12, 8, (x, y) => circle(x, y, 0.012, "f"));
    default:
      return s + grid(16, 11, (x, y) => circle(x, y, 0.007, "f")); // berries
  }
}

const FILLS = ["apples", "oranges", "lemons", "greens", "potatoes", "berries", "apples", "oranges"];

function stall(cx: number, cy: number, ours: boolean): string {
  let s = "";
  // The table, its canopy posts.
  s += rect(cx + TABLE.x0, cy + TABLE.y0, TABLE.x1 - TABLE.x0, TABLE.y1 - TABLE.y0, "t2");
  for (const [dx, dy] of [
    [TABLE.x0, TABLE.y0],
    [TABLE.x1, TABLE.y0],
    [TABLE.x0, TABLE.y1],
    [TABLE.x1, TABLE.y1],
  ])
    s += circle(cx + dx, cy + dy, 0.03, "f");
  // Crates, five along the front, three behind.
  for (let i = 0; i < 5; i++) if (!(ours && i === 2)) s += crate(cx - 1.08 + i * 0.54, cy - 0.06, FILLS[(i + (ours ? 0 : 3)) % FILLS.length]);
  for (let i = 0; i < 3; i++) s += crate(cx - 0.9 + i * 0.6, cy - 0.5, FILLS[(i + 5) % FILLS.length]);
  // The scale and the till.
  s += circle(cx + 1.22, cy - 0.5, 0.1, "p") + circle(cx + 1.22, cy - 0.5, 0.015, "f");
  s += box(cx - 1.26, cy - 0.5, 0.2, 0.15, "p", 0.01);
  // The trader behind, customers in front.
  s += at(cx + 0.35, cy - 1.0, 0, person());
  s += at(cx - 0.55, cy + 0.68, 0, person()) + at(cx + 0.6, cy + 0.72, 0, person());
  return s;
}

// The crate with the apple and its tag, and the stall round it.
function produceLayer(): string {
  let s = stall(0, 0, true);
  s += crate(CRATE[0], CRATE[1], "apples");
  s += apple(APPLE[0], APPLE[1], AR);
  return s;
}

// ---------- The market hall ----------

// Stalls in rows across the hall; ours is in the middle of the third row.
const HALL = { x0: -24, y0: -18, x1: 30, y1: 20 };
const STALLS: P[] = (() => {
  const out: P[] = [];
  for (let row = 0; row < 5; row++)
    for (let k = 0; k < 13; k++) {
      const x = -19 + k * 3.6 - (row === 2 ? 0 : 0);
      const y = -13 + row * 6.5 + (row % 2) * 1.8;
      out.push([x, y]);
    }
  return out;
})();
const OURS = STALLS.findIndex(([x, y]) => x === -19 + 5 * 3.6 && y === -13 + 2 * 6.5);
const SHIFT: P = [-STALLS[OURS][0], -STALLS[OURS][1]]; // so our stall is at the origin

function hallLayer(): string {
  const rnd = seeded(11);
  const [sx, sy] = SHIFT;
  const X = (v: number) => v + sx;
  const Y = (v: number) => v + sy;
  let s = "";
  // The ground, the streets round the hall, the railway viaduct over one end.
  s += rect(X(HALL.x0), Y(HALL.y0), HALL.x1 - HALL.x0, HALL.y1 - HALL.y0, "c");
  for (let k = 0; k < 9; k++) s += box(X(HALL.x1 + 6), Y(-16 + k * 4.4), 3, 4, "p") + box(X(HALL.x1 + 6), Y(-16 + k * 4.4), 3, 4, "d");
  s += rect(X(HALL.x1 + 4), Y(HALL.y0 - 4), 4, HALL.y1 - HALL.y0 + 8, "d");
  for (let y = HALL.y0 - 4; y < HALL.y1 + 4; y += 0.8) s += line(X(HALL.x1 + 4.6), Y(y), X(HALL.x1 + 7.4), Y(y), "r");
  // The hall's walls, its iron columns, the lines of its roof trusses.
  s += rect(X(HALL.x0), Y(HALL.y0), HALL.x1 - HALL.x0, HALL.y1 - HALL.y0, "k");
  s += rect(X(HALL.x0 + 0.3), Y(HALL.y0 + 0.3), HALL.x1 - HALL.x0 - 0.6, HALL.y1 - HALL.y0 - 0.6, "d");
  for (let x = HALL.x0 + 4.5; x < HALL.x1; x += 9) {
    s += line(X(x), Y(HALL.y0), X(x), Y(HALL.y1), "h");
    for (let y = HALL.y0 + 5; y < HALL.y1; y += 7.6) s += circle(X(x), Y(y), 0.22, "f");
  }
  // Openings to the street.
  for (const [x, y, w] of [
    [-6, HALL.y0, 6],
    [14, HALL.y0, 5],
    [-2, HALL.y1, 7],
  ])
    s += rect(X(x), Y(y - 0.4), w, 0.8, "c");
  // The stalls: tables of crates, a trader behind each.
  STALLS.forEach(([x, y], i) => {
    if (i === OURS) return;
    s += rect(X(x - 1.5), Y(y - 0.75), 3, 1, "t2") + rect(X(x - 1.5), Y(y - 0.75), 3, 1, "d");
    for (let c = 0; c < 5; c++) s += box(X(x - 1.08 + c * 0.54), Y(y - 0.25), 0.5, 0.36, "p");
    for (let c = 0; c < 3; c++) s += box(X(x - 0.9 + c * 0.6), Y(y - 0.6), 0.5, 0.3, "p");
    s += at(X(x + (rnd() - 0.5)), Y(y - 1.0), 0, person());
  });
  // Shoppers in the aisles.
  for (let k = 0; k < 150; k++) {
    const row = Math.floor(rnd() * 5);
    const x = HALL.x0 + 2 + rnd() * (HALL.x1 - HALL.x0 - 4);
    const y = -13 + row * 6.5 + (row % 2) * 1.8 + 1.2 + rnd() * 2.6;
    if (Math.abs(X(x)) < 2 && Math.abs(Y(y)) < 2) continue;
    s += at(X(x), Y(y), 0, person());
  }
  return s;
}

// ---------- The city round the market ----------

// The Thames by London Bridge, by latitude and longitude, with half-widths.
const THAMES: [number, number, number][] = [
  [51.5008, -0.1219, 125],
  [51.5062, -0.1203, 125],
  [51.509, -0.1155, 125],
  [51.5096, -0.1043, 125],
  [51.5085, -0.0925, 125],
  [51.5072, -0.0835, 130],
  [51.5055, -0.0754, 130],
  [51.5038, -0.0655, 135],
  [51.5048, -0.0555, 140],
  [51.5083, -0.042, 150],
];

function riverBanks(): { north: P[]; south: P[]; mid: P[] } {
  const pts = THAMES.map(([la, lo, w]) => ({ p: G(la, lo), w }));
  const mid: P[] = [];
  const north: P[] = [];
  const south: P[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)].p;
    const b = pts[Math.min(pts.length - 1, i + 1)].p;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const L = Math.hypot(dx, dy);
    const [x, y] = pts[i].p;
    mid.push([x, y]);
    north.push([x + (dy / L) * pts[i].w, y - (dx / L) * pts[i].w]);
    south.push([x - (dy / L) * pts[i].w, y + (dx / L) * pts[i].w]);
  }
  return { north, south, mid };
}

function cityLayer(): string {
  const rnd = seeded(41);
  const { north, south, mid } = riverBanks();
  // The river's middle line, to keep blocks off the water.
  const riverDist = (x: number, y: number) => Math.min(...mid.map(([mx, my]) => Math.hypot(mx - x, my - y)));
  let s = "";
  // Districts of blocks, each with its own grid.
  const DISTRICTS = Array.from({ length: 10 }, () => ({
    x: (rnd() - 0.5) * 4200,
    y: (rnd() - 0.5) * 3000,
    a: (rnd() - 0.5) * 0.9,
    bw: 70 + rnd() * 50,
    bh: 50 + rnd() * 35,
  }));
  const nearest = (x: number, y: number) => {
    let k = 0;
    DISTRICTS.forEach((d, i) => Math.hypot(d.x - x, d.y - y) < Math.hypot(DISTRICTS[k].x - x, DISTRICTS[k].y - y) && (k = i));
    return k;
  };
  DISTRICTS.forEach((d, k) => {
    const c = Math.cos(d.a);
    const sn = Math.sin(d.a);
    for (let i = -40; i <= 40; i++)
      for (let j = -50; j <= 50; j++) {
        const x = d.x + i * d.bw * c - j * d.bh * sn;
        const y = d.y + i * d.bw * sn + j * d.bh * c;
        if (Math.abs(x) > 2600 || Math.abs(y) > 1900 || nearest(x, y) !== k) continue;
        if (riverDist(x, y) < 210 || Math.hypot(x, y) < 70) continue;
        const hw = d.bw / 2 - 7;
        const hh = d.bh / 2 - 6;
        const corner = (u: number, v: number): P => [x + u * c - v * sn, y + u * sn + v * c];
        s += poly([corner(-hw, -hh), corner(hw, -hh), corner(hw, hh), corner(-hw, hh)], "t", true);
        const iw = hw - 10;
        const ih = hh - 9;
        if (rnd() < 0.75 && iw > 6 && ih > 5) s += poly([corner(-iw, -ih), corner(iw, -ih), corner(iw, ih), corner(-iw, ih)], "c", true);
      }
  });
  // The market itself, solid.
  s += rect(HALL.x0 + SHIFT[0], HALL.y0 + SHIFT[1], HALL.x1 - HALL.x0, HALL.y1 - HALL.y0, "f");
  // The river and its bridges.
  s += path(smooth(north, false), "k") + path(smooth(south, false), "k");
  for (const [la, lo] of [
    [51.5079, -0.0877],
    [51.5085, -0.0925],
    [51.5093, -0.0985],
    [51.5096, -0.1043],
    [51.5055, -0.0754],
  ]) {
    const [x, y] = G(la, lo);
    s += line(x - 4, y - 170, x - 4, y + 170, "d") + line(x + 4, y - 170, x + 4, y + 170, "d");
  }
  // Railway viaducts into London Bridge station.
  for (const [ax, ay, bx, by] of [
    [60, 60, 2600, 900],
    [40, 90, 2600, 1500],
    [-30, 40, -2600, 600],
  ]) {
    s += path(`M${M([ax, ay])}Q${M([(ax + bx) / 2, (ay + by) / 2 - 300])} ${M([bx, by])}`, "rail");
  }
  // Delivery vans on their way in.
  for (let k = 0; k < 26; k++) {
    const a = rnd() * Math.PI * 2;
    const r = 180 + rnd() * 1400;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (riverDist(x, y) < 160) continue;
    s += at(x, y, (a * 180) / Math.PI + 90, box(0, 0, 2.2, 5.5, "f") + box(0, -2, 2, 1.2, "c"));
  }
  return s;
}

// ---------- Britain ----------

type LL = [number, number];
const GB: LL[] = [
  [50.0, -5.6], [50.3, -4.2], [50.6, -3.4], [50.7, -2.0], [50.8, -0.8], [50.8, 0.3], [51.1, 1.3], [51.4, 1.4],
  [51.8, 1.0], [52.3, 1.7], [52.9, 1.6], [53.0, 0.3], [53.6, 0.1], [54.1, -0.2], [54.6, -1.1], [55.6, -1.6],
  [56.0, -2.6], [56.3, -2.7], [57.0, -2.0], [57.6, -1.8], [57.7, -3.5], [58.6, -3.1], [58.6, -5.0], [57.6, -5.8],
  [56.8, -5.9], [56.0, -5.6], [55.4, -5.6], [55.0, -5.0], [54.7, -3.6], [54.2, -3.2], [53.4, -3.0], [53.3, -4.6],
  [52.8, -4.7], [52.1, -4.4], [51.7, -5.2], [51.6, -4.0], [51.4, -3.2], [51.2, -4.2], [50.6, -4.8],
];
const IRL: LL[] = [
  [51.5, -9.8], [52.1, -6.4], [53.4, -6.1], [54.1, -6.0], [55.3, -6.4], [55.2, -7.6], [54.6, -8.7], [53.5, -10.1], [52.6, -9.9],
];

function country(): string {
  const rnd = seeded(23);
  let s = "";
  const proj = (p: LL[]) => p.map(([la, lo]) => G(la, lo));
  // The coasts, and the continent across the Channel.
  const EUR: LL[] = [
    [49.5, -1.9], [49.7, -1.0], [50.0, 1.4], [51.0, 2.0], [51.4, 3.4], [52.3, 4.5], [53.2, 5.0], [53.5, 6.5], [53.8, 8.2],
    [55.0, 8.3], [56.5, 8.2], [57.6, 10.0], [56.1, 12.4], [54.5, 13.5], [54.2, 18.0], [47.0, 18.0], [47.0, -2.0], [48.6, -4.6], [48.7, -1.6],
  ];
  s += path(smooth(proj(EUR)), "land") + path(smooth(proj(EUR)), "d");
  s += path(smooth(proj(IRL)), "land") + path(smooth(proj(IRL)), "d");
  s += path(smooth(proj(GB)), "land") + path(smooth(proj(GB)), "k");
  // Farmland, as the scatter of fields, kept inside the coast.
  const inside = (p: P, ring: P[]) => {
    let c = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  const gb = proj(GB);
  for (let k = 0; k < 1600; k++) {
    const p: P = [-450000 + rnd() * 700000, -820000 + rnd() * 920000];
    if (!inside(p, gb) || Math.hypot(p[0], p[1]) < 30000) continue;
    s += line(p[0] - 2500, p[1], p[0] + 2500, p[1] + (rnd() - 0.5) * 2000, "r");
  }
  // Cities, motorways out of London, the container ports.
  const CITIES: [LL, number][] = [
    [[52.49, -1.89], 9000], [[53.48, -2.24], 9000], [[53.8, -1.55], 8000], [[55.86, -4.25], 8000], [[55.95, -3.19], 6000],
    [[51.45, -2.58], 6000], [[54.97, -1.61], 6000], [[53.41, -2.98], 6000], [[52.95, -1.15], 5000], [[51.48, -3.18], 5000],
    [[50.9, -1.4], 4500], [[51.96, 1.35], 4000], [[51.12, 1.31], 3500], [[52.2, 0.12], 3500], [[51.75, -1.26], 3500],
  ];
  for (const [[la, lo]] of CITIES.slice(0, 11)) {
    const [x, y] = G(la, lo);
    s += path(`M${M([0, 0])}Q${M([x * 0.5 + y * 0.06, y * 0.5 - x * 0.06])} ${M([x, y])}`, "road");
  }
  for (const [[la, lo], r] of CITIES) {
    const [x, y] = G(la, lo);
    s += circle(x, y, r, "city") + circle(x, y, r * 0.4, "f");
  }
  // London, larger, round the market.
  s += circle(0, 0, 22000, "city");
  // Sea lanes from the ports.
  for (const [[la, lo], [tla, tlo]] of [
    [[51.96, 1.35], [52.5, 4.0]],
    [[50.9, -1.4], [49.9, -3.5]],
    [[51.12, 1.31], [50.97, 1.85]],
  ] as [LL, LL][]) {
    const a = G(la, lo);
    const b = G(tla, tlo);
    s += line(a[0], a[1], b[0], b[1], "tie");
  }
  return s;
}

// ---------- The world ----------

// Continents, roughly, by latitude and longitude: enough to read as the
// Earth when drawn as a field of dots.
const LANDS: LL[][] = [
  // North America
  [[70,-165],[71,-156],[70,-141],[69,-130],[70,-120],[68,-110],[68,-98],[72,-95],[69,-85],[66,-87],[63,-90],[58,-94],[55,-82],[58,-77],[62,-78],[60,-70],[58,-62],[53,-56],[47,-53],[45,-61],[44,-66],[42,-70],[41,-72],[39,-74],[35,-76],[32,-80],[30,-81],[26,-80],[25,-81],[29,-83],[30,-88],[29,-94],[26,-97],[22,-98],[19,-96],[18,-94],[21,-90],[21,-87],[18,-88],[15,-84],[11,-84],[9,-79],[8,-77],[7,-78],[8,-80],[9,-85],[13,-88],[16,-95],[20,-105],[23,-106],[31,-113],[29,-112],[23,-110],[28,-115],[32,-117],[35,-121],[40,-124],[46,-124],[49,-125],[55,-131],[58,-136],[60,-142],[60,-147],[57,-154],[55,-162],[59,-158],[61,-165],[64,-165],[66,-168]],
  // South America
  [[12,-72],[11,-64],[10,-61],[8,-60],[5,-53],[2,-50],[-1,-48],[-3,-40],[-5,-35],[-8,-35],[-13,-39],[-18,-39],[-23,-42],[-25,-48],[-29,-49],[-34,-53],[-35,-57],[-39,-58],[-41,-63],[-46,-67],[-50,-69],[-55,-68],[-53,-74],[-46,-75],[-38,-73],[-30,-71],[-18,-70],[-14,-76],[-6,-81],[-2,-80],[1,-79],[7,-77],[9,-76],[11,-74]],
  // Africa
  [[35,-6],[37,10],[33,11],[31,19],[32,24],[31,32],[22,37],[15,39],[12,43],[11,51],[2,46],[-4,40],[-10,40],[-16,41],[-24,35],[-26,33],[-34,26],[-35,20],[-34,18],[-29,16],[-22,14],[-17,12],[-12,14],[-6,12],[-1,9],[4,9],[4,6],[6,2],[5,-2],[4,-8],[7,-12],[11,-16],[15,-17],[21,-17],[26,-15],[28,-13],[31,-10],[34,-7]],
  // Madagascar
  [[-12,49],[-16,50],[-25,47],[-25,44],[-17,44],[-15,47]],
  // Eurasia
  [[36,-6],[37,-9],[43,-9],[43.5,-2],[46,-1],[48.5,-4.5],[49.5,-1],[51,2],[53.5,6],[55,8],[57,8.5],[56,10.5],[54.5,10.5],[54,14],[55,19],[57,21.5],[59.5,23],[60.5,28],[60,22],[63,21],[65.5,25],[65.5,22],[63,18.5],[60,18.8],[58.5,16.5],[56,13],[58,11.5],[59,10],[58,7],[59,5.5],[62,5],[64,10],[67,14],[69.5,18],[70.7,25],[70,30],[69,36],[67,41],[66.5,34],[64,35],[64.5,40],[66,44],[68,44],[68.5,54],[70,58],[68,66],[72,69],[73,73],[72,80],[74,87],[76,98],[77.5,105],[74,112],[73,127],[72,140],[71,152],[70,160],[69,170],[66,180],[62,176],[60,170],[59,163],[56,162],[51,157],[56,156],[59,155],[62,164],[59,143],[54,141],[48,140],[43,135],[40,129],[35,129],[35,127],[37,126],[39,125],[39,122],[40,121],[37,122],[35,119],[32,122],[30,122],[25,119],[22,114],[21,110],[20,106],[17,107],[13,109],[10,106],[9,105],[11,103],[13,100],[8,98],[3,101],[1,104],[4,103],[7,100],[14,98],[16,95],[20,93],[22,90],[21,87],[16,82],[13,80],[8,77],[10,76],[16,73],[21,72],[22,69],[25,67],[25,62],[26,57],[24,57],[22,59],[17,55],[13,45],[17,42],[22,39],[28,35],[30,32.5],[31,34.5],[33,35],[36,36],[36.5,32],[36,28],[37,27],[39,26.5],[40.5,26],[40,23],[38,24],[37,22],[38.5,21],[40,20],[42,19],[44,15],[45.5,13.5],[44,12.5],[42,14.5],[40,18.5],[38,16],[38,15.6],[40,15.5],[41,13],[42.5,11],[44,8.5],[43.3,5.5],[43.5,3.5],[41.5,3],[40,0],[38,-0.5],[36.7,-2]],
  // Britain, Ireland, Iceland, Greenland, Japan
  GB,
  IRL,
  [[63.4,-20],[64,-14],[65.5,-13.5],[66.5,-16],[66,-23],[64.8,-24],[64,-22.5]],
  [[60,-43],[61,-48],[64,-52],[68,-53],[70,-54.5],[75,-58],[77,-70],[78,-72],[80,-67],[82,-60],[83,-40],[82,-22],[80,-17],[76,-19],[72,-22],[70,-23],[68,-29],[66,-35],[65,-40],[61,-42]],
  [[31,131],[34,130],[35,133],[36,136],[38,139],[41,140],[43,141],[45,142],[43,145],[42,143],[40,142],[37,141],[35,140],[34,137],[33,135]],
];

function onLand(lat: number, lon: number): boolean {
  for (const ring of LANDS) {
    let c = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [yi, xi] = ring[i];
      const [yj, xj] = ring[j];
      if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c;
    }
    if (c) return true;
  }
  return false;
}

// A great circle between two places, sampled, as visible runs.
function route(a: LL, b: LL): P[][] {
  const toV = ([la, lo]: LL) => {
    const p = (la * Math.PI) / 180;
    const l = (lo * Math.PI) / 180;
    return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
  };
  const va = toV(a);
  const vb = toV(b);
  const w = Math.acos(Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
  const out: P[][] = [];
  let cur: P[] = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const k1 = Math.sin((1 - t) * w) / Math.sin(w);
    const k2 = Math.sin(t * w) / Math.sin(w);
    const v = [k1 * va[0] + k2 * vb[0], k1 * va[1] + k2 * vb[1], k1 * va[2] + k2 * vb[2]];
    const q = globe((Math.atan2(v[2], Math.hypot(v[0], v[1])) * 180) / Math.PI, (Math.atan2(v[1], v[0]) * 180) / Math.PI);
    if (q) cur.push(q);
    else if (cur.length) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out.filter((r) => r.length > 2);
}

// Trade routes: London to the world's ports, and between them.
const PORTS: LL[] = [
  [51.5, 0.5], [51.9, 4.1], [53.5, 9.9], [40.6, -74.0], [32.1, -81.1], [29.7, -95.0], [-23.9, -46.3], [-12.9, -38.5],
  [6.4, 3.4], [-33.9, 18.4], [-29.9, 31.0], [29.9, 32.5], [25.0, 55.1], [18.9, 72.8], [43.3, 5.4], [36.1, -5.4], [44.6, -63.6], [64.1, -21.9],
];
const LANES: [number, number][] = [
  [0, 3], [1, 3], [0, 15], [15, 11], [11, 12], [12, 13], [15, 8], [8, 9], [9, 10], [1, 6], [6, 7], [3, 4], [4, 5], [2, 16], [0, 17], [14, 11], [1, 2], [5, 6],
];

function world(): string {
  const rnd = seeded(61);
  let s = circle(0, 0, R * 1.03, "r") + circle(0, 0, R, "land") + circle(0, 0, R, "k");
  // The land as a field of dots, a degree and a half apart.
  for (let lat = -80; lat <= 84; lat += 1.5) {
    const step = 1.5 / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    for (let lon = -180; lon < 180; lon += step) {
      if (!onLand(lat, lon)) continue;
      const q = globe(lat, lon);
      if (q) s += circle(q[0], q[1], 42000, "dot");
    }
  }
  // The equator and the tropics, faint.
  for (const lat of [0, 23.44, -23.44]) {
    const pts = Array.from({ length: 121 }, (_, i) => globe(lat, -180 + i * 3)).filter((q): q is P => !!q);
    s += poly(pts, lat ? "r" : "h");
  }
  // Shipping lanes, and ships moving along them.
  LANES.forEach(([a, b]) => {
    for (const r of route(PORTS[a], PORTS[b])) {
      const d = "M" + r.map(M).join("L");
      s += path(d, "flow");
      const dur = 5 + rnd() * 5;
      s += `<circle r="38000" class="f"><animateMotion dur="${n(dur)}s" begin="${n(-rnd() * dur)}s" repeatCount="indefinite" path="${d}"/></circle>`;
    }
  });
  for (const [la, lo] of PORTS.slice(1)) {
    const q = globe(la, lo);
    if (q) s += circle(q[0], q[1], 60000, "city");
  }
  return s;
}

// ---------- The stops, the layers, the world ----------

const STOPS: Stop[] = [
  { name: "Price", x: -0.02, y: -0.012, w: 0.2 },
  { name: "Stall", x: 0, y: -0.15, w: 3.6 },
  { name: "Market", x: SHIFT[0] + 3, y: SHIFT[1] + 1, w: 62 },
  { name: "City", x: 0, y: 0, w: 3800 },
  { name: "Country", x: -120000, y: -330000, w: 1150000 },
  { name: "World", x: 0, y: 0, w: 14500000 },
];

function buildLayers(): Layer[] {
  const near = (k: number, f = 300) => STOPS[k].w / f;
  return [
    { detail: 0.0012, svg: priceTag() },
    { detail: 0.025, svg: produceLayer() },
    { detail: 0.4, near: near(2), svg: hallLayer() },
    { detail: 30, near: near(3), svg: cityLayer() },
    { detail: 6000, near: near(4), svg: country() },
    // The globe's dots are 80 km across: gone before the country's view.
    { detail: 110000, near: near(5, 100), svg: world() },
  ];
}

export const MARKET: World = {
  stops: STOPS,
  layers: buildLayers,
  mark: MARK,
  hold: [1500, 1200, 1200, 1200, 1300, 2600],
  move: 1500,
  still: 2,
  label:
    "A zoom out from one price tag on an apple, to the trader's stall, the covered market by London Bridge, the city round it, Britain with its roads and ports, and the world's shipping lanes.",
};
