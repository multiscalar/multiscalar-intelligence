import type { Layer, Stop, World } from "./engine";
import { type P, M, at, box, circle, inside, line, n, path, poly, rect, seeded, smooth } from "./draw";
import { EUR, GB, IRL, type LL, earth, globeBase } from "./earth";

// The market world the zoom runs through (engine.ts): one price, out to the
// world market. A price tag on an apple, the trader's stall, the covered
// market by London Bridge, the city round it, Britain, and the world's trade.
// One plan, drawn once in metres, in the Plans style; the one orange part is
// the price tag. Everything sits on a globe centred on the market, so the
// city, the country and the world line up (near the middle, the projection
// is flat and in metres).

// Everything sits on the globe, centred on the market, by London Bridge.
const EARTH = earth(51.5055, -0.091);
const { globe, G, route } = EARTH;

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

function country(): string {
  const rnd = seeded(23);
  let s = "";
  const proj = (p: LL[]) => p.map(([la, lo]) => G(la, lo));
  // The coasts, and the continent across the Channel.
  s += path(smooth(proj(EUR)), "land") + path(smooth(proj(EUR)), "d");
  s += path(smooth(proj(IRL)), "land") + path(smooth(proj(IRL)), "d");
  s += path(smooth(proj(GB)), "land") + path(smooth(proj(GB)), "k");
  // Farmland, as the scatter of fields, kept inside the coast.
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
  let s = globeBase(EARTH);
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
