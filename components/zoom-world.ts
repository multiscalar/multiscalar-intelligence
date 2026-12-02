// The world the hero zooms through (components/Zoom.tsx): one parcel's label,
// on a carton, on a pallet, in a 40 ft container, in a yard block, on a
// container terminal, in a port. Everything is drawn once, in metres, at true
// size and in true position, in the Plans style: ink lines, dashed hidden
// lines, one orange part (the label).
//
// The drawing is split into layers by the size of their finest detail, so the
// camera can fade a layer out once its lines would crowd closer than a couple
// of pixels. Text is set per stop, at a fixed size on screen.

// ---------- Where things are (metres; x east, y south; the quay is y = 0) ----------

const BAY = 12.8; // a 40 ft container slot along a block
const ROWP = 2.8; // container rows across a block
const ROWS = 7;
const BAYS = 20;
const BL = BAYS * BAY; // block length, 256 m
const BW = ROWS * ROWP; // block width, 19.6 m
const COLS = 5;
const BROWS = 9;
const bx = (c: number) => 20 + c * (BL + 20);
const by = (r: number) => 120 + r * (BW + 30);

// The block, container, pallet, carton and label the zoom follows.
const HOME = { c: 1, r: 4, bay: 9, row: 3 };
const CW = 12.192; // container, outside
const CH = 2.438;
const cx = bx(HOME.c) + HOME.bay * BAY + 0.3;
const cy = by(HOME.r) + HOME.row * ROWP + 0.18;
const palletX = (i: number) => cx + 0.08 + i * 1.2;
const palletY = (j: number) => cy + 0.15 + j * 1.1;
const px = palletX(6);
const py = palletY(1);
const kx = px + 0.6; // carton (1, 0) on that pallet
const ky = py;
const LW = 0.15; // the label, A6 landscape
const LH = 0.1;
const lx = kx + 0.36;
const ly = ky + 0.33;

export const LABEL = { x: lx, y: ly, w: LW, h: LH };

// ---------- The stops the camera rests at ----------

export type Stop = { name: string; x: number; y: number; w: number };

export const STOPS: Stop[] = [
  { name: "Shipping label", x: kx + 0.3, y: ky + 0.27, w: 0.9 },
  { name: "Pallet", x: px + 0.6, y: py + 0.5, w: 2.6 },
  { name: "40 ft container", x: cx + CW / 2, y: cy + CH / 2, w: 17 },
  { name: "Container yard", x: cx + CW / 2, y: cy + CH / 2, w: 180 },
  { name: "Terminal", x: 700, y: 300, w: 1600 },
  { name: "Port", x: 300, y: -1500, w: 19000 },
];

// ---------- Drawing helpers: markup strings, numbers rounded to the mm ----------

const n = (v: number) => Math.round(v * 1000) / 1000;
type Cls = "k" | "d" | "r" | "h" | "f" | "o" | "s";

const line = (x1: number, y1: number, x2: number, y2: number, c: Cls = "d") =>
  `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" class="${c}"/>`;
const rect = (x: number, y: number, w: number, h: number, c: Cls = "d") =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" class="${c}"/>`;
const poly = (pts: [number, number][], c: Cls = "d", closed = false) =>
  `<${closed ? "polygon" : "polyline"} points="${pts.map(([x, y]) => `${n(x)},${n(y)}`).join(" ")}" class="${c}"/>`;
const arc = (x1: number, y1: number, r: number, x2: number, y2: number, sweep: 0 | 1) =>
  `<path d="M${n(x1)} ${n(y1)}A${n(r)} ${n(r)} 0 0 ${sweep} ${n(x2)} ${n(y2)}" class="h"/>`;
const circle = (x: number, y: number, r: number, c: Cls = "d") =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" class="${c}"/>`;

// Text at a stop: set at 11px on a 720px-wide view of that stop, so it reads at
// one size whatever the scale.
function text(
  stop: number,
  x: number,
  y: number,
  s: string,
  opts: { anchor?: string; rotate?: boolean } = {},
) {
  const k = STOPS[stop].w / 720;
  const rot = opts.rotate ? " rotate(-90)" : "";
  return `<text data-stop="${stop}" transform="translate(${n(x)} ${n(y)}) scale(${k})${rot}" text-anchor="${opts.anchor ?? "middle"}">${s}</text>`;
}

// Dimensions belong to their stop, like text: shown only near it.
const atStop = (stop: number, svg: string) => `<g data-stop="${stop}">${svg}</g>`;

// A dimension line: ticks at both ends, the figure centred above it.
function dim(stop: number, x1: number, y: number, x2: number, label: string) {
  const t = (STOPS[stop].w / 720) * 4;
  return atStop(
    stop,
    line(x1, y, x2, y, "r") +
      line(x1, y - t, x1, y + t, "r") +
      line(x2, y - t, x2, y + t, "r") +
      text(stop, (x1 + x2) / 2, y - t * 1.4, label),
  );
}

function vdim(stop: number, x: number, y1: number, y2: number, label: string) {
  const t = (STOPS[stop].w / 720) * 4;
  return atStop(
    stop,
    line(x, y1, x, y2, "r") +
      line(x - t, y1, x + t, y1, "r") +
      line(x - t, y2, x + t, y2, "r") +
      text(stop, x + t * 1.4, (y1 + y2) / 2, label, { rotate: true }),
  );
}

// A seeded random, so the drawing is the same on every load.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// ---------- The layers, finest first ----------

export type Layer = { detail: number; svg: string };

// The carton top and the label's face: tape, seam, address lines, barcode.
function carton(): string {
  let s = "";
  // The tape over the seam of the two long flaps.
  s += line(kx + 0.005, ky + 0.25, kx + 0.595, ky + 0.25, "r");
  s += line(kx + 0.005, ky + 0.226, kx + 0.595, ky + 0.226, "d");
  s += line(kx + 0.005, ky + 0.274, kx + 0.595, ky + 0.274, "d");
  // The flap creases, hidden under the tape ends.
  s += line(kx + 0.005, ky + 0.012, kx + 0.595, ky + 0.012, "h");
  s += line(kx + 0.005, ky + 0.488, kx + 0.595, ky + 0.488, "h");
  return s;
}

function labelFace(): string {
  const rnd = seeded(7);
  let s = "";
  const x = lx;
  const y = ly;
  // Sender and recipient, as bars.
  [0.052, 0.04, 0.046].forEach((w, i) => (s += rect(x + 0.008, y + 0.009 + i * 0.0075, w, 0.0032)));
  [0.034, 0.028].forEach((w, i) => (s += rect(x + 0.07, y + 0.009 + i * 0.0075, w, 0.0032)));
  // A 2D code in the corner.
  s += rect(x + 0.118, y + 0.008, 0.024, 0.024, "d");
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++)
      if (rnd() > 0.52) s += rect(x + 0.12 + i * 0.0033, y + 0.01 + j * 0.0033, 0.0033, 0.0033, "f");
  s += line(x + 0.006, y + 0.04, x + LW - 0.006, y + 0.04, "d");
  // The barcode: ink bars, in proportion.
  let bxp = x + 0.014;
  while (bxp < x + LW - 0.016) {
    const w = 0.0006 + Math.floor(rnd() * 3) * 0.0007;
    s += rect(bxp, y + 0.05, w, 0.03, "f");
    bxp += w + 0.0006 + Math.floor(rnd() * 3) * 0.0006;
  }
  s += rect(x + 0.045, y + 0.086, 0.06, 0.0032);
  return s;
}

// Every pallet in the container: its four cartons, their tape, the deck
// boards hidden beneath.
function pallets(): string {
  let s = "";
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 2; j++) {
      const x = palletX(i);
      const y = palletY(j);
      for (let a = 0; a < 2; a++)
        for (let b = 0; b < 2; b++) {
          const ox = x + a * 0.6;
          const oy = y + b * 0.5;
          s += rect(ox + 0.006, oy + 0.006, 0.588, 0.488);
          s += line(ox + 0.006, oy + 0.226, ox + 0.594, oy + 0.226, "r");
          s += line(ox + 0.006, oy + 0.274, ox + 0.594, oy + 0.274, "r");
        }
      if (i === 6 && j === 1)
        for (let b = 0; b < 7; b++) s += line(x, y + 0.07 + b * 0.143, x + 1.2, y + 0.07 + b * 0.143, "h");
    }
  s += dim(1, px, py - 0.07, px + 1.2, "1 200");
  s += vdim(1, px + 1.27, py, py + 1.0, "1 000");
  return s;
}

// The container: walls, corrugations, corner castings, doors, and the pallets
// as blocks of four.
function container(): string {
  let s = "";
  s += rect(cx, cy, CW, CH, "k");
  s += rect(cx + 0.05, cy + 0.05, CW - 0.1, CH - 0.1);
  for (let x = cx + 0.4; x < cx + CW - 0.3; x += 0.278) {
    s += line(x, cy, x, cy + 0.05, "r");
    s += line(x, cy + CH - 0.05, x, cy + CH, "r");
  }
  for (const [ox, oy] of [
    [cx, cy],
    [cx + CW - 0.178, cy],
    [cx, cy + CH - 0.162],
    [cx + CW - 0.178, cy + CH - 0.162],
  ])
    s += rect(ox, oy, 0.178, 0.162, "f");
  // The doors at the east end, and their swing.
  const dx = cx + CW;
  s += line(dx, cy + CH / 2, dx + 0.04, cy + CH / 2, "d");
  s += arc(dx, cy + CH / 2, CH / 2, dx + CH / 2, cy, 0);
  s += arc(dx, cy + CH / 2, CH / 2, dx + CH / 2, cy + CH, 1);
  s += line(dx, cy, dx + CH / 2, cy, "h");
  s += line(dx, cy + CH, dx + CH / 2, cy + CH, "h");
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 2; j++) {
      const x = palletX(i);
      const y = palletY(j);
      s += rect(x, y, 1.2, 1.0);
      s += line(x + 0.6, y, x + 0.6, y + 1.0, "r");
      s += line(x, y + 0.5, x + 1.2, y + 0.5, "r");
    }
  s += dim(2, cx, cy - 0.55, cx + CW, "12 192");
  return s;
}

// The home block and its neighbours, container by container, with the
// gantry crane that works them.
function yard(): string {
  let s = "";
  for (let r = HOME.r - 3; r <= HOME.r + 3; r++) {
    for (let bay = 0; bay < BAYS; bay++)
      for (let row = 0; row < ROWS; row++) {
        // Some slots stand empty.
        if ((bay * 7 + row * 3 + r * 5) % 11 === 0 && !(r === HOME.r && bay === HOME.bay)) continue;
        s += rect(bx(HOME.c) + bay * BAY + 0.3, by(r) + row * ROWP + 0.18, CW, CH, "d");
      }
    // A rubber-tyred gantry: two beams across the block, legs at the corners.
    const g = bx(HOME.c) + (((r * 5 + 3) % 14) + 3) * BAY;
    const y0 = by(r) - 3;
    const y1 = by(r) + BW + 3;
    s += line(g, y0, g, y1, "k") + line(g + 8, y0, g + 8, y1, "k");
    s += line(g, y0, g + 8, y0, "d") + line(g, y1, g + 8, y1, "d");
    s += rect(g + 1.5, by(r) + ((r * 3) % 5) * ROWP, 5, 3.2, "d");
  }
  s += text(3, bx(HOME.c) - 4, by(HOME.r) + BW / 2 + 1.2, "B4", {
    anchor: "end",
  });
  return s;
}

// The terminal: quay, cranes, ships at berth, blocks, lanes, gate.
function terminal(): string {
  let s = "";
  s += poly(
    [
      [0, 700],
      [0, 0],
      [1400, 0],
      [1400, 700],
    ],
    "k",
  );
  s += line(0, 8, 1400, 8, "r") + line(0, 38, 1400, 38, "r");
  for (let c = 0; c < COLS; c++)
    for (let r = 0; r < BROWS; r++) {
      s += rect(bx(c), by(r), BL, BW);
      // Each block's gantry, where the yard doesn't draw its own.
      if (c === HOME.c && Math.abs(r - HOME.r) <= 3) continue;
      const g = bx(c) + (((c * 7 + r * 5) % 15) + 2) * BAY;
      s += rect(g, by(r) - 3, 8, BW + 6, "d");
    }
  // Lanes between blocks.
  for (let r = 0; r <= BROWS; r++) s += line(10, by(r) - 15, 1390, by(r) - 15, "h");
  for (let c = 0; c <= COLS; c++) s += line(bx(c) - 10, 90, bx(c) - 10, by(BROWS) - 10, "h");
  // Ships alongside: hull, hatch covers, the bridge.
  const ships: [number, number, number][] = [
    [30, 366, 51],
    [440, 300, 48],
    [790, 334, 45],
  ];
  for (const [x0, L, B] of ships) {
    const yb = -5;
    const yt = yb - B;
    s += poly(
      [
        [x0, yb],
        [x0 + L - 40, yb],
        [x0 + L, (yb + yt) / 2],
        [x0 + L - 40, yt],
        [x0, yt],
      ],
      "k",
      true,
    );
    s += line(x0 + 12, (yb + yt) / 2, x0 + L - 46, (yb + yt) / 2, "r");
    for (let x = x0 + 14; x < x0 + L - 46; x += 25.6) s += line(x, yt + 3, x, yb - 3, "d");
    s += rect(x0 + L * 0.22, yt + 3, 12, B - 6, "f");
  }
  // Ship-to-shore cranes: legs on the rails, booms out over the ships.
  for (let i = 0; i < 12; i++) {
    const x = 70 + i * 104 + (i % 3) * 9;
    s += rect(x, 6, 27, 34, "d");
    s += line(x + 13.5, 6, x + 13.5, -62, "k");
    s += line(x + 13.5, 40, x + 13.5, 62, "k");
    s += rect(x + 10, -38 + (i % 4) * 6, 7, 7, "f");
  }
  // The gate and the road out.
  s += line(0, 612, 1400, 612, "d") + line(0, 640, 1400, 640, "d");
  s += line(0, 626, 1400, 626, "h");
  for (let x = 600; x <= 760; x += 10) s += line(x, 650, x, 690, "d");
  s += rect(596, 648, 168, 44, "d");
  s += dim(4, 0, -95, 1400, "1 400 m");
  return s;
}

// The port: coast, piers, breakwaters, the channel, depth contours, the city.
function port(): string {
  let s = "";
  const rnd = seeded(31);
  const wiggle = (pts: [number, number][], amp: number): [number, number][] =>
    pts.map(([x, y]) => [x + (rnd() - 0.5) * amp, y + (rnd() - 0.5) * amp]);

  // West coast, with a comb of finger piers, up to the terminal.
  const west: [number, number][] = wiggle(
    [
      [-9600, 1000],
      [-8200, 920],
      [-6800, 980],
      [-5400, 880],
      [-4300, 860],
    ],
    90,
  );
  west.push([-3500, 820]);
  for (let i = 0; i < 4; i++) {
    const xa = -3400 + i * 520;
    west.push([xa, 800], [xa, 160], [xa + 170, 160], [xa + 170, 800]);
  }
  west.push([-900, 780], [-300, 740], [0, 700]);
  s += poly(west, "k");
  // The terminal itself, as the coast sees it.
  s += poly(
    [
      [0, 700],
      [0, 0],
      [1400, 0],
      [1400, 700],
    ],
    "k",
  );
  // East of the terminal: a second terminal, then the river mouth.
  s += poly(
    [
      [1400, 700],
      [1900, 740],
      [2200, 740],
      [2200, 230],
      [3300, 230],
      [3300, 760],
      ...wiggle(
        [
          [4100, 800],
          [4700, 830],
        ],
        60,
      ),
      [5150, 860],
      ...wiggle(
        [
          [5300, 2500],
          [5050, 4500],
          [5600, 7000],
        ],
        80,
      ),
      [5450, 9800],
    ],
    "k",
  );
  s += poly(
    [
      [5650, 9800],
      ...wiggle(
        [
          [5800, 7000],
          [5250, 4500],
          [5500, 2500],
        ],
        80,
      ),
      [5340, 850],
      ...wiggle(
        [
          [6300, 760],
          [7100, 560],
          [7800, 100],
          [8300, -500],
          [9000, -1700],
        ],
        120,
      ),
      [9800, -2700],
    ],
    "k",
  );
  // The second terminal's blocks, as a few long rows.
  for (let r = 0; r < 8; r++) s += line(2260, 300 + r * 55, 3240, 300 + r * 55, "r");
  // Breakwaters, with the harbour mouth between them.
  s += poly(
    [
      [-6000, 900],
      [-5750, -900],
      [-4000, -1450],
      [600, -1620],
    ],
    "k",
  );
  s += poly(
    [
      [7700, 40],
      [6300, -1100],
      [3000, -1660],
      [1900, -1660],
    ],
    "k",
  );
  // The dredged channel out to sea, buoyed, and the turning basin.
  s += line(950, -1700, 950, -9800, "h") + line(1550, -1700, 1550, -9800, "h");
  for (let y = -2300; y > -9800; y -= 1300) s += circle(900, y, 40) + circle(1600, y, 40, "f");
  s += `<circle cx="1200" cy="-700" r="520" class="h"/>`;
  // Depth contours.
  for (const [y0, a, p, xEnd] of [
    [-2700, 220, 1900, 8600],
    [-4400, 260, 2300, 9800],
    [-6900, 300, 2700, 9800],
  ]) {
    const pts: [number, number][] = [];
    for (let x = -9600; x <= xEnd; x += 250) pts.push([x, y0 + a * Math.sin(x / p + y0)]);
    s += poly(pts, "h");
  }
  // The city: districts of streets, an avenue to the gate, the railway.
  const districts: [number, number, number, number, number][] = [
    [-9600, 1250, -3500, 5000, 170],
    [-3000, 1150, 4900, 3200, 140],
    [-3000, 3550, 4900, 9800, 210],
    [-9600, 5400, -3500, 9800, 230],
    [6000, 1300, 9800, 9800, 185],
    [8400, -400, 9800, 1000, 160],
  ];
  for (const [x0, y0, x1, y1, step] of districts) {
    for (let x = x0; x <= x1; x += step) s += line(x, y0, x, y1, "s");
    for (let y = y0; y <= y1; y += step) s += line(x0, y, x1, y, "s");
  }
  s += line(700, 700, 700, 9800, "d") + line(-9600, 1080, 9800, 1080, "d");
  s += line(-9000, 9600, 300, 1100, "d");
  const rail: [number, number][] = [
    [1100, 700],
    [4800, 3300],
    [9800, 4200],
  ];
  s += poly(rail, "d");
  for (let i = 0; i < rail.length - 1; i++) {
    const [x1, y1] = rail[i];
    const [x2, y2] = rail[i + 1];
    const L = Math.hypot(x2 - x1, y2 - y1);
    const ux = (x2 - x1) / L;
    const uy = (y2 - y1) / L;
    for (let d = 0; d < L; d += 140)
      s += line(
        x1 + ux * d - uy * 40,
        y1 + uy * d + ux * 40,
        x1 + ux * d + uy * 40,
        y1 + uy * d - ux * 40,
        "d",
      );
  }
  return s;
}

// Each layer fades out once its finest detail (metres) would fall below a few
// pixels; zooming in, coarser layers stay, as the world around.
export function buildLayers(): Layer[] {
  return [
    { detail: 0.004, svg: carton() + labelFace() },
    { detail: 0.05, svg: pallets() },
    { detail: 0.28, svg: container() },
    { detail: 2.8, svg: yard() },
    { detail: 20, svg: terminal() },
    { detail: 150, svg: port() },
  ];
}
