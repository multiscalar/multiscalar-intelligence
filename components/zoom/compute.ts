import type { Layer, Stop, World } from "./engine";
import { type P, M, at, box, circle, inside, line, n, path, poly, rect, seeded, smooth } from "./draw";
import { EUR, GB, IRL, type LL, earth, globeBase } from "./earth";

// The compute world the zoom runs through (engine.ts): one GPU, out to the
// economy it works for. The die, its module, the eight-GPU server, a row of
// racks, the data hall, the campus at Slough, the region round London, Britain,
// and the world. One plan, drawn once in metres in the Plans style; the one
// orange part is the die.
//
// At every scale the work leaves: pulses run from the GPUs to the server's
// ports, along the racks' trays, down the hall's spine to its network room,
// out of the campus on the fibre, into the City, across Britain, and over the
// sea to the world's markets. All of them run outward, from the die.

// ---------- Where things are (metres; x east, y south; the die at 0, 0) ----------

// The die, about 26 by 33 mm, and the module it sits on, upright.
const DIE = { w: 0.0255, h: 0.0325 };
const MOD = { w: 0.078, h: 0.142 };
const MARK = {
  d: `M${n(-DIE.w / 2)} ${n(-DIE.h / 2)}h${DIE.w}v${DIE.h}h${-DIE.w}Z`,
  cx: 0,
  cy: 0,
  size: DIE.h,
};

// The server, from its back left corner: 447 wide, 900 deep, its front to the
// south. Eight modules on the baseboard in two rows of four; ours is the
// second in the back row.
const SRV = { w: 0.447, h: 0.9 };
const COLX = [0, 1, 2, 3].map((i) => 0.012 + (0.423 * (2 * i + 1)) / 8);
const ROWY = [0.42, 0.7];
const SW_Y = 0.56; // the NVLink switches, between the rows
const S: P = [-COLX[1], -ROWY[0]];

// The rack, 600 by 1200, its front to the south; the server near its front.
const RACK = { w: 0.6, h: 1.2 };
const SIN: P = [(RACK.w - SRV.w) / 2, 0.25];
const RACKS = 20; // a row's racks; a network rack closes its east end
const OUR_RACK = 7;
// Row A's back west corner. Facing it across the cold aisle, row B.
const ROW: P = [S[0] - SIN[0] - OUR_RACK * RACK.w, S[1] - SIN[1]];
const TRAY_A = 0.25; // the trays over the rows' backs, from row A's back
const TRAY_B = 3.35;
const ROW_END = 13.5; // where the trays meet the hall's spine

// The hall, 50 by 40: three columns of rows, seven pairs of rows in each.
// Each pair: a hot aisle, row A facing south, the cold aisle, row B.
const HALL = { w: 50, h: 40 };
const HCOLX = [3, 19, 35];
const PAIRS = 7;
const PAIR = 4.8;
const pairY = (p: number) => 3 + p * PAIR;
const H: P = [ROW[0] - HCOLX[1], ROW[1] - (pairY(3) + 1.2)];
const MMR: P = [25, -6]; // the network room, in the building's front block

// The campus: three buildings, each two halls behind a front block; ours is
// the first hall of the middle building.
const BW = 124;
const BH = 60;
const bx = (b: number) => -330 + 200 * b;
const BY = -60;
const HALL_IN: P = [6, 16];
const C: P = [H[0] - bx(1) - HALL_IN[0], H[1] - BY - HALL_IN[1]];

// The campus is on the Slough Trading Estate; the Earth is centred on it.
const E = earth(51.5215, -0.6245);
const { G, route } = E;

// ---------- The stops the camera rests at ----------

const STOPS: Stop[] = [
  { name: "GPU", x: 0, y: -0.002, w: 0.075 },
  { name: "Server", x: S[0] + SRV.w / 2, y: S[1] + SRV.h / 2 + 0.02, w: 1.3 },
  { name: "Racks", x: ROW[0] + OUR_RACK * RACK.w + 1.6, y: ROW[1] + 1.8, w: 9 },
  { name: "Data hall", x: H[0] + 25, y: H[1] + 17, w: 78 },
  { name: "Campus", x: C[0] + 20, y: C[1] - 10, w: 820 },
  { name: "Region", x: 17000, y: 1500, w: 68000 },
  { name: "Britain", x: -110000, y: -280000, w: 1150000 },
  { name: "World", x: 0, y: 0, w: 14500000 },
];

// ---------- Text, dimensions and pulses ----------

// Text at a stop: 11px on a 720px-wide view of it, whatever the scale.
function text(stop: number, x: number, y: number, s: string) {
  const k = STOPS[stop].w / 720;
  return `<text data-stop="${stop}" transform="translate(${n(x)} ${n(y)}) scale(${n(k)})" text-anchor="middle">${s}</text>`;
}

// A dimension line, shown only near its stop: ticks at both ends, the figure above.
function dim(stop: number, x1: number, y: number, x2: number, label: string) {
  const t = (STOPS[stop].w / 720) * 4;
  return `<g data-stop="${stop}">${
    line(x1, y, x2, y, "r") +
    line(x1, y - t, x1, y + t, "r") +
    line(x2, y - t, x2, y + t, "r") +
    text(stop, (x1 + x2) / 2, y - t * 1.4, label)
  }</g>`;
}

// A pulse: an ink dot running along a path, over and over, fading in as it
// leaves and out as it arrives. Sized for its stop (about 2.4px there).
function pulse(stop: number, d: string, dur: number, begin: number) {
  const r = (STOPS[stop].w / 720) * 2.4;
  const t = `begin="${n(-begin)}s" dur="${n(dur)}s" repeatCount="indefinite"`;
  return (
    `<circle r="${n(r)}" class="f" opacity="0"><animateMotion ${t} path="${d}"/>` +
    `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" ${t}/></circle>`
  );
}
const D = (p: P[]) => "M" + p.map(M).join("L");

// ---------- The die: its floorplan, over the orange ----------

function dieFloorplan(): string {
  const hw = DIE.w / 2;
  const hh = DIE.h / 2;
  let s = rect(-hw, -hh, DIE.w, DIE.h, "e2");
  // The memory interfaces down the long sides, facing the HBM stacks.
  for (const sx of [-1, 1]) {
    s += line(sx * (hw - 0.0013), -hh + 0.001, sx * (hw - 0.0013), hh - 0.001, "e");
    for (let y = -hh + 0.0014; y < hh - 0.001; y += 0.0009)
      s += line(sx * (hw - 0.0013), y, sx * (hw - 0.0004), y, "e");
  }
  // The L2 cache across the middle.
  const cw = DIE.w - 0.005;
  s += rect(-cw / 2, -0.0017, cw, 0.0034, "e");
  for (let x = -cw / 2 + 0.0017; x < cw / 2; x += 0.0017) s += line(x, -0.0017, x, 0.0017, "e");
  // Eight processing clusters, four above the cache and four below, each a
  // column of streaming multiprocessors in pairs.
  const gw = cw / 4;
  for (const [y0, y1] of [
    [-hh + 0.0011, -0.0024],
    [0.0024, hh - 0.0011],
  ]) {
    for (let g = 0; g < 4; g++) {
      const x0 = -cw / 2 + g * gw + 0.0002;
      const w = gw - 0.0004;
      s += rect(x0, y0, w, y1 - y0, "e");
      const rows = 9;
      const rh = (y1 - y0 - 0.0008) / rows;
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < 2; c++)
          s += rect(
            x0 + 0.0003 + (c * (w - 0.0006)) / 2,
            y0 + 0.0004 + r * rh,
            (w - 0.0006) / 2 - 0.0002,
            rh - 0.0002,
            "e",
          );
    }
  }
  return s;
}

// ---------- The module, close: what only shows near the die ----------

const HBM_X = DIE.w / 2 + 0.001 + 0.0039;
const HBM: P[] = [-1, 1].flatMap((sx) => [-0.011, 0, 0.011].map((y): P => [sx * HBM_X, y]));

function packageFine(): string {
  let s = "";
  // Each HBM stack: its top die, inset, and the line of its edge.
  for (const [x, y] of HBM)
    s += box(x, y, 0.0064, 0.0088, "r") + line(x - 0.0032, y + 0.0028, x + 0.0032, y + 0.0028, "r");
  // Capacitors round the edge of the substrate.
  for (let x = -0.0245; x <= 0.0245; x += 0.0021) {
    s += box(x, -0.0258, 0.001, 0.0005, "t") + box(x, 0.0258, 0.001, 0.0005, "t");
  }
  for (let y = -0.0225; y <= 0.0225; y += 0.0021) {
    s += box(-0.0258, y, 0.0005, 0.001, "t") + box(0.0258, y, 0.0005, 0.001, "t");
  }
  // The power stages' inductors, each with its winding.
  for (const sy of [-1, 1])
    for (let i = 0; i < 7; i++)
      for (const r of [0.037, 0.0485]) s += circle(-0.0255 + i * 0.0085, sy * r, 0.0017, "r");
  // The mounting holes' pads.
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) s += circle(sx * 0.033, sy * 0.064, 0.0011, "r");
  // The die, measured.
  s += dim(0, -DIE.w / 2, -0.0305, DIE.w / 2, "25.5");
  return s;
}

// ---------- The server ----------

// A module: its board, the package, the interposer, the six HBM stacks, the
// die (ink, unless it's ours: that one is the orange part), the power
// stages, and the connectors underneath, hidden.
function gpuModule(ours: boolean): string {
  let s = box(0, 0, MOD.w, MOD.h, "p");
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) s += circle(sx * 0.033, sy * 0.064, 0.0022, "d");
  for (const sy of [-1, 1]) s += box(0, sy * 0.058, 0.032, 0.008, "h");
  for (const sy of [-1, 1])
    for (let i = 0; i < 7; i++)
      for (const r of [0.037, 0.0485]) s += box(-0.0255 + i * 0.0085, sy * r, 0.0062, 0.0062, "r");
  s += box(0, 0, 0.055, 0.055, "p") + box(0, 0, 0.047, 0.036, "d");
  for (const [x, y] of HBM) s += box(x, y, 0.0078, 0.0102, "p");
  if (!ours) s += box(0, 0, DIE.w, DIE.h, "f");
  return s;
}

const PORT_X = (k: number) => 0.033 + k * 0.035;

function serverLayer(): [string, string] {
  const rnd = seeded(7);
  let s = rect(0, 0, SRV.w, SRV.h, "p") + rect(0, 0, SRV.w, SRV.h, "k");
  let f = "";
  // At the back: eight network ports, one per GPU, and two power supplies.
  for (let k = 0; k < 8; k++)
    s +=
      rect(PORT_X(k) - 0.013, 0.012, 0.026, 0.03, "p") +
      line(PORT_X(k) - 0.008, 0.02, PORT_X(k) + 0.008, 0.02, "r");
  for (const x of [0.322, 0.382]) {
    s += rect(x, 0.012, 0.052, 0.2, "p") + circle(x + 0.026, 0.045, 0.019, "r");
    for (let y = 0.08; y < 0.2; y += 0.012) s += line(x + 0.008, y, x + 0.044, y, "r");
  }
  // The host: two processors with their memory either side.
  for (const cx of [0.09, 0.25]) {
    s += box(cx, 0.17, 0.065, 0.065, "p") + box(cx, 0.17, 0.045, 0.045, "r");
    for (let k = 0; k < 6; k++)
      for (const sx of [-1, 1])
        s += line(cx + sx * (0.04 + k * 0.005), 0.1, cx + sx * (0.04 + k * 0.005), 0.24, "r");
  }
  s += line(0.006, 0.28, SRV.w - 0.006, 0.28, "d");
  // The baseboard, its switches, and the links between every GPU and every switch.
  s += rect(0.012, 0.325, 0.423, 0.47, "d");
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 4; k++)
        s += line(COLX[i], j ? 0.629 : 0.491, COLX[k], j ? SW_Y + 0.015 : SW_Y - 0.015, "r");
  for (const x of COLX) s += box(x, SW_Y, 0.03, 0.03, "p") + box(x, SW_Y, 0.018, 0.018, "r");
  // Each GPU's own cable to its port, run under the host board: hidden.
  const uplink = (i: number, j: number): P[] => {
    const k = i * 2 + j;
    const y = 0.292 + k * 0.004;
    const x = j ? COLX[i] + 0.053 : COLX[i];
    const pts: P[] = j
      ? [
          [COLX[i] + 0.039, ROWY[1]],
          [x, ROWY[1]],
          [x, y],
        ]
      : [
          [x, ROWY[0] - MOD.h / 2],
          [x, y],
        ];
    return [...pts, [PORT_X(k), y], [PORT_X(k), 0.042]];
  };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) s += poly(uplink(i, j), "h");
  // The modules.
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++) s += at(COLX[i], ROWY[j], 0, gpuModule(i === 1 && j === 0));
  // At the front: the fan wall, and the handles.
  for (let k = 0; k < 5; k++) {
    const x = 0.045 + k * 0.089;
    s += box(x, 0.85, 0.082, 0.082, "r") + circle(x, 0.85, 0.037, "d") + circle(x, 0.85, 0.009, "p");
    for (let a = 0; a < 5; a++) {
      const t = (a * 2 * Math.PI) / 5;
      s += line(
        x + Math.cos(t) * 0.011,
        0.85 + Math.sin(t) * 0.011,
        x + Math.cos(t + 0.5) * 0.034,
        0.85 + Math.sin(t + 0.5) * 0.034,
        "r",
      );
    }
  }
  for (const x of [0.008, SRV.w - 0.038]) s += rect(x, 0.884, 0.03, 0.012, "d");
  // The work leaving: over NVLink to the switches, and out of each port.
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++) {
      const k = (i + 1 + j) % 4;
      const from: P = [COLX[i], j ? 0.629 : 0.491];
      f += pulse(1, D([from, [COLX[k], j ? SW_Y + 0.015 : SW_Y - 0.015]]), 1.1, rnd() * 1.1);
      f += pulse(1, D([...uplink(i, j), [PORT_X(i * 2 + j), -0.3]]), 2.2, rnd() * 2.2);
    }
  return [
    at(S[0], S[1], 0, s) + dim(1, S[0], S[1] + SRV.h + 0.06, S[0] + SRV.w, "447"),
    at(S[0], S[1], 0, f),
  ];
}

// ---------- The racks ----------

// A rack, from above, cut at the server: its frame, the server, the modules
// in it, the fan wall, and the door. From its back left corner, front +y.
function rackPlan(): string {
  let s = rect(0, 0, RACK.w, RACK.h, "p") + rect(0, 0, RACK.w, RACK.h, "d");
  for (const [x, y] of [
    [0.03, 0.03],
    [0.57, 0.03],
    [0.03, 1.17],
    [0.57, 1.17],
  ])
    s += box(x, y, 0.03, 0.03, "d");
  s += rect(SIN[0], SIN[1], SRV.w, SRV.h, "r");
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++) s += box(SIN[0] + COLX[i], SIN[1] + ROWY[j], MOD.w, MOD.h, "t");
  s += line(SIN[0], SIN[1] + 0.81, SIN[0] + SRV.w, SIN[1] + 0.81, "r");
  s += line(0.02, RACK.h - 0.025, RACK.w - 0.02, RACK.h - 0.025, "r");
  return s;
}

function networkRack(): string {
  let s = rect(0, 0, RACK.w, RACK.h, "t") + rect(0, 0, RACK.w, RACK.h, "d");
  for (let y = 0.15; y < 1.1; y += 0.07) s += line(0.08, y, 0.52, y, "r");
  return s;
}

function racksLayer(): [string, string] {
  const rnd = seeded(19);
  const plan = rackPlan();
  const net = networkRack();
  let s = "";
  let f = "";
  // Row A, facing south; row B across the cold aisle, facing north.
  for (let i = 0; i <= RACKS; i++) {
    s += at(i * RACK.w, 0, 0, i < RACKS ? plan : net);
    s += at((i + 1) * RACK.w, 2 * RACK.h + RACK.h, 180, i < RACKS ? plan : net);
  }
  // The cold aisle's floor tiles, the perforated ones in front of each rack,
  // and its doors at both ends.
  const y0 = RACK.h;
  for (let x = 0; x <= (RACKS + 1) * RACK.w + 0.001; x += 0.6) s += line(x, y0, x, y0 + RACK.h, "r");
  s += line(0, y0 + 0.6, (RACKS + 1) * RACK.w, y0 + 0.6, "r");
  for (let i = 0; i < RACKS; i++)
    for (const y of [y0, y0 + 0.6]) s += box(i * 0.6 + 0.3, y + 0.3, 0.48, 0.48, "r");
  for (const x of [0, (RACKS + 1) * RACK.w]) s += line(x, y0, x, y0 + RACK.h, "k");
  // The cable trays over the rows' backs, overhead: hidden lines, out to the
  // hall's spine.
  for (const y of [TRAY_A, TRAY_B])
    for (const dy of [-0.1, 0.1]) s += line(-0.6, y + dy, ROW_END, y + dy, "h");
  for (const dx of [-0.1, 0.1]) s += line(ROW_END + dx, -1.2, ROW_END + dx, 4.8, "h");
  // The work leaving each rack along the trays, ours among them.
  const racks = [OUR_RACK, 2, 4, 11, 13, 16, 18];
  racks.forEach((i, k) => {
    for (const y of [TRAY_A, TRAY_B]) {
      if (y === TRAY_B && i === OUR_RACK) continue;
      const x = i * RACK.w + 0.3;
      const pts: P[] =
        y === TRAY_A
          ? [
              [x, SIN[1]],
              [x, y],
              [ROW_END, y],
              [ROW_END, -1.2],
            ]
          : [
              [x, y],
              [ROW_END, y],
              [ROW_END, -1.2],
            ];
      f += pulse(2, D(pts), 2.4 + (k % 3) * 0.3, rnd() * 2.4);
    }
  });
  return [
    at(ROW[0], ROW[1], 0, s) +
      dim(2, ROW[0] + OUR_RACK * RACK.w, ROW[1] - 0.35, ROW[0] + (OUR_RACK + 1) * RACK.w, "600"),
    at(ROW[0], ROW[1], 0, f),
  ];
}

// ---------- The data hall ----------

function hallLayer(): [string, string] {
  const rnd = seeded(29);
  let s = rect(0, 0, HALL.w, HALL.h, "c");
  let f = "";
  // The rows: racks, the network rack at each row's end.
  for (const cx of HCOLX)
    for (let p = 0; p < PAIRS; p++)
      for (const y of [pairY(p) + 1.2, pairY(p) + 3.6]) {
        s += rect(cx, y, RACKS * RACK.w, RACK.h, "p") + rect(cx + RACKS * RACK.w, y, RACK.w, RACK.h, "t");
        s += rect(cx, y, (RACKS + 1) * RACK.w, RACK.h, "d");
        for (let i = 1; i <= RACKS; i++) s += line(cx + i * RACK.w, y, cx + i * RACK.w, y + RACK.h, "r");
      }
  // The trays: along each row, down each column's spine, across to the
  // network room.
  const spine = (cx: number) => cx + ROW_END;
  for (const cx of HCOLX) {
    for (let p = 0; p < PAIRS; p++)
      for (const t of [TRAY_A, TRAY_B])
        s += line(cx - 0.6, pairY(p) + 1.2 + t, spine(cx), pairY(p) + 1.2 + t, "h");
    s += line(spine(cx), 1.2, spine(cx), HALL.h - 2, "h");
  }
  s += line(HCOLX[0] + ROW_END, 1.2, HCOLX[2] + ROW_END, 1.2, "h");
  // Structural columns, in the gaps between the columns of rows.
  for (const x of [17.3, 33.3]) for (let y = 1.5; y < HALL.h; y += 9) s += box(x, y, 0.5, 0.5, "f");
  // The walls, and the doors through to the front block.
  s += rect(-0.4, -0.4, HALL.w + 0.8, HALL.h + 0.8, "k") + rect(0, 0, HALL.w, HALL.h, "d");
  for (const x of [8, 42]) {
    s += rect(x, -0.5, 1.2, 1, "c");
    s += line(x, 0, x, -1.2, "d") + path(`M${M([x, -1.2])}A1.2 1.2 0 0 1 ${M([x + 1.2, 0])}`, "r");
  }
  // The cooling units in their galleries along both sides.
  for (const gx of [-5.6, HALL.w + 0.4]) {
    s += rect(gx, 0, 5.2, HALL.h, "d");
    for (let y = 1.5; y < HALL.h - 2; y += 4) {
      s += rect(gx + 1.3, y, 2.6, 1.1, "p") + rect(gx + 1.3, y, 2.6, 1.1, "d");
      s += circle(gx + 2, y + 0.55, 0.36, "r") + circle(gx + 3.2, y + 0.55, 0.36, "r");
    }
  }
  // The network room, where every row's cables end, and the fibre leaves.
  s += rect(MMR[0] - 5, -11, 10, 9.4, "p") + rect(MMR[0] - 5, -11, 10, 9.4, "d");
  for (let k = 0; k < 6; k++) s += rect(MMR[0] - 4 + k * 1.3, -9.5, 0.6, 1.2, "t");
  s += line(HCOLX[1] + ROW_END, 1.2, HCOLX[1] + ROW_END, -1, "h");
  // The work arriving at the network room, from every column.
  for (const [cx, p, t] of [
    [HCOLX[1], 3, TRAY_A],
    [HCOLX[0], 1, TRAY_A],
    [HCOLX[0], 5, TRAY_B],
    [HCOLX[1], 0, TRAY_B],
    [HCOLX[1], 6, TRAY_A],
    [HCOLX[2], 2, TRAY_A],
    [HCOLX[2], 4, TRAY_B],
    [HCOLX[2], 6, TRAY_A],
    [HCOLX[0], 3, TRAY_B],
  ] as [number, number, number][]) {
    const y = pairY(p) + 1.2 + t;
    const pts: P[] = [
      [cx + 6, y],
      [spine(cx), y],
      [spine(cx), 1.2],
      [MMR[0], 1.2],
      [MMR[0], MMR[1]],
    ];
    f += pulse(3, D(pts), 3.2, rnd() * 3.2);
  }
  return [
    at(H[0], H[1], 0, s) + dim(3, H[0], H[1] + HALL.h + 2.5, H[0] + HALL.w, "50 m"),
    at(H[0], H[1], 0, f),
  ];
}

// ---------- The campus ----------

function campusLayer(): [string, string] {
  const rnd = seeded(37);
  let s = "";
  let f = "";
  // The fence, and the road round the buildings.
  s += rect(-440, -210, 900, 440, "h");
  s += rect(-400, -175, 820, 365, "road", 18) + rect(-393, -168, 806, 351, "road", 12);
  // The way in, from the public road.
  s += line(-4, 183, -4, 330, "road") + line(4, 183, 4, 330, "road");
  s += line(-2200, 330, 3200, 330, "road") + line(-2200, 340, 3200, 340, "road");
  s += box(-16, 205, 10, 6, "p") + box(-16, 205, 10, 6, "d");
  for (let b = 0; b < 3; b++) {
    const x0 = bx(b);
    // Cooling: dry coolers in two rows north of the building, a gap for the
    // pipes and the fibre.
    for (const y of [BY - 44, BY - 21])
      for (let x = x0 + 3; x < x0 + BW - 2; x += 3.6) {
        if (x > x0 + 56 && x < x0 + 68) continue;
        s += rect(x, y, 2.3, 11, "p") + rect(x, y, 2.3, 11, "r");
        for (let k = 0; k < 5; k++) s += circle(x + 1.15, y + 1.3 + k * 2.1, 0.8, "r");
      }
    s += line(x0 + 59, BY - 46, x0 + 59, BY, "d") + line(x0 + 61, BY - 46, x0 + 61, BY, "d");
    // The building: its front block of rooms, its two halls.
    s += rect(x0, BY, BW, BH, "p") + rect(x0, BY, BW, BH, "k");
    s += line(x0, BY + 14, x0 + BW, BY + 14, "d");
    for (let x = x0 + 12; x < x0 + BW; x += 12) s += line(x, BY, x, BY + 14, "r");
    for (const hx of [x0 + HALL_IN[0], x0 + HALL_IN[0] + 62]) {
      s += rect(hx, BY + HALL_IN[1], HALL.w, HALL.h, "d");
      if (b === 1 && hx === x0 + HALL_IN[0]) continue; // ours, drawn in full
      for (const cx of HCOLX)
        for (let p = 0; p < PAIRS; p++)
          for (const y of [pairY(p) + 1.8, pairY(p) + 4.2])
            s += line(hx + cx, BY + HALL_IN[1] + y, hx + cx + 12.6, BY + HALL_IN[1] + y, "r");
    }
    // Generators along the south side, each with its exhaust.
    for (let x = x0 + 4; x < x0 + BW - 3; x += 7.2) {
      s += rect(x, BY + 70, 3, 12.2, "p") + rect(x, BY + 70, 3, 12.2, "d");
      s += line(x, BY + 79, x + 3, BY + 79, "r") + circle(x + 1.5, BY + 73, 0.5, "f");
    }
  }
  // The substation, fenced, its transformers off the busbar.
  s += rect(255, -150, 150, 110, "h");
  s += line(270, -120, 390, -120, "k");
  for (let k = 0; k < 4; k++) {
    const x = 285 + k * 30;
    s += line(x, -120, x, -82, "d") + box(x, -120, 4, 4, "f");
    s += box(x, -72, 12, 9, "p") + box(x, -72, 12, 9, "d");
    for (let r = -4; r <= 4; r += 2) s += line(x + r, -76.5, x + r, -67.5, "r");
  }
  // Power to the buildings, underground; the line in, overhead.
  s += poly(
    [
      [285, -60],
      [285, 32],
      [bx(0) + 62, 32],
    ],
    "h",
  );
  for (let b = 0; b < 3; b++) s += line(bx(b) + 62, 32, bx(b) + 62, BY + BH, "h");
  s += poly(
    [
      [390, -120],
      [430, -160],
      [3600, -2900],
    ],
    "rail",
  );
  // The car park, half full.
  for (let r = 0; r < 4; r++) {
    const y = 70 + r * 22;
    s += line(-330, y, -120, y, "r");
    for (let x = -330; x <= -120; x += 2.6) {
      s += line(x, y - 5, x, y + 5, "r");
      if (x < -122 && rnd() < 0.55) s += box(x + 1.3, y + (rnd() < 0.5 ? -2.5 : 2.5), 1.8, 4.3, "t");
    }
  }
  // The fibre: two routes out of our network room, east and west.
  const mmr: P = [bx(1) + HALL_IN[0] + MMR[0], BY + HALL_IN[1] + MMR[1]];
  const east: P[] = [mmr, [bx(1) + 64, mmr[1]], [bx(1) + 64, -125], [3200, -125]];
  const west: P[] = [mmr, [bx(1) + 64, mmr[1]], [bx(1) + 64, -132], [-3200, -132]];
  s += poly(east, "tie") + poly(west, "tie");
  for (let k = 0; k < 3; k++) {
    f += pulse(4, D(east), 3.6, k * 1.2);
    f += pulse(4, D(west), 3.6, k * 1.2 + 0.6);
  }
  return [
    at(C[0], C[1], 0, s) + dim(4, C[0] + bx(1), C[1] + BY + 112, C[0] + bx(1) + BW, "124 m"),
    at(C[0], C[1], 0, f),
  ];
}

// ---------- The region round London ----------

const ll = (p: LL[]) => p.map(([la, lo]) => G(la, lo));

const THAMES: LL[] = [
  [51.567, -0.776],
  [51.523, -0.7],
  [51.507, -0.69],
  [51.487, -0.607],
  [51.484, -0.58],
  [51.46, -0.575],
  [51.44, -0.56],
  [51.433, -0.515],
  [51.41, -0.49],
  [51.39, -0.46],
  [51.39, -0.42],
  [51.403, -0.34],
  [51.41, -0.307],
  [51.43, -0.32],
  [51.457, -0.306],
  [51.483, -0.29],
  [51.48, -0.25],
  [51.467, -0.215],
  [51.482, -0.16],
  [51.487, -0.125],
  [51.5, -0.122],
  [51.509, -0.104],
  [51.507, -0.088],
  [51.505, -0.074],
  [51.503, -0.05],
  [51.507, -0.03],
  [51.497, -0.012],
  [51.487, -0.005],
  [51.5, 0.008],
  [51.497, 0.03],
  [51.495, 0.07],
  [51.51, 0.11],
  [51.48, 0.18],
  [51.465, 0.24],
  [51.47, 0.3],
  [51.45, 0.4],
];

// Greater London's edge, and the towns round the campus, with radii.
const LONDON: LL[] = [
  [51.65, -0.42],
  [51.68, -0.22],
  [51.67, -0.02],
  [51.63, 0.14],
  [51.57, 0.26],
  [51.49, 0.24],
  [51.41, 0.14],
  [51.33, 0.04],
  [51.32, -0.14],
  [51.36, -0.29],
  [51.4, -0.4],
  [51.47, -0.44],
  [51.56, -0.46],
];
const TOWNS: [LL, number][] = [
  [[51.512, -0.59], 3200],
  [[51.482, -0.612], 1600],
  [[51.522, -0.72], 2400],
  [[51.546, -0.479], 1800],
  [[51.433, -0.51], 1600],
  [[51.656, -0.39], 2600],
  [[51.628, -0.748], 2800],
  [[51.455, -0.97], 4000],
];
const CITY: LL = [51.5134, -0.089];
const WHARF: LL = [51.5054, -0.0235];

function regionLayer(): [string, string] {
  const rnd = seeded(43);
  let s = "";
  let f = "";
  // The river, sampled finely, to keep the town's dots off it.
  const river = ll(THAMES);
  const fine: P[] = [];
  for (let i = 0; i < river.length - 1; i++)
    for (let t = 0; t < 1; t += 0.25)
      fine.push([
        river[i][0] + (river[i + 1][0] - river[i][0]) * t,
        river[i][1] + (river[i + 1][1] - river[i][1]) * t,
      ]);
  const wet = (x: number, y: number) => fine.some(([a, b]) => Math.hypot(a - x, b - y) < 700);
  // The airport: its fence, two runways, the terminals between.
  const LHR = G(51.4706, -0.4614);
  const inAirport = (x: number, y: number) => ((x - LHR[0]) / 3000) ** 2 + ((y - LHR[1]) / 1500) ** 2 < 1;
  // London and the towns, as fields of dots, a kilometre apart.
  const edge = ll(LONDON);
  for (let x = -60000; x < 70000; x += 1000)
    for (let y = -30000; y < 30000; y += 1000) {
      const xx = x + (Math.floor(y / 1000) % 2 ? 500 : 0);
      if (Math.hypot(xx, y) < 1600 || wet(xx, y) || inAirport(xx, y)) continue;
      const town = TOWNS.some(([[la, lo], r]) => {
        const [tx, ty] = G(la, lo);
        return Math.hypot(xx - tx, y - ty) < r;
      });
      if (town || inside([xx, y], edge)) s += circle(xx, y, 150, "dot");
    }
  s += path(smooth(river, false), "water");
  s += path(
    smooth([
      [LHR[0] - 3000, LHR[1]],
      [LHR[0], LHR[1] - 1500],
      [LHR[0] + 3000, LHR[1]],
      [LHR[0], LHR[1] + 1500],
    ]),
    "r",
  );
  for (const [la, a, b] of [
    [51.4775, -0.4875, -0.4339],
    [51.4647, -0.482, -0.4337],
  ]) {
    const p = G(la, a);
    const q = G(la, b);
    s += rect(p[0], p[1] - 30, q[0] - p[0], 60, "f");
  }
  s += box(LHR[0], LHR[1], 1700, 600, "d");
  // The motorways: the M25 round London, the M4 and the M40 west.
  s += path(
    smooth(
      ll([
        [51.7, -0.35],
        [51.72, -0.2],
        [51.7, 0.0],
        [51.66, 0.1],
        [51.6, 0.22],
        [51.5, 0.26],
        [51.43, 0.2],
        [51.33, 0.15],
        [51.28, 0.0],
        [51.29, -0.15],
        [51.31, -0.35],
        [51.37, -0.5],
        [51.47, -0.52],
        [51.55, -0.5],
        [51.63, -0.48],
      ]),
    ),
    "road",
  );
  s += path(
    smooth(
      ll([
        [51.455, -1.0],
        [51.505, -0.86],
        [51.513, -0.7],
        [51.505, -0.6],
        [51.495, -0.5],
        [51.488, -0.42],
        [51.487, -0.33],
        [51.49, -0.27],
      ]),
      false,
    ),
    "road",
  );
  s += path(
    smooth(
      ll([
        [51.55, -0.49],
        [51.585, -0.56],
        [51.62, -0.67],
        [51.66, -0.8],
      ]),
      false,
    ),
    "road",
  );
  // The other data centres round Slough.
  for (const [x, y] of [
    [-1500, -400],
    [-900, 700],
    [900, -800],
    [1700, 300],
    [-300, -1500],
    [2300, -300],
    [400, 1300],
    [-2300, 200],
  ])
    s += box(x, y, 320, 200, "f");
  // Power: the 400 kV line in from the north west, and the grid substation.
  s += path(
    smooth(
      [
        ...ll([
          [51.68, -1.0],
          [51.6, -0.82],
          [51.55, -0.7],
        ]),
        [3600, -2900],
        [430, -160],
      ],
      false,
    ),
    "rail",
  );
  // The City and Canary Wharf: where the work goes.
  for (const [p, r] of [
    [CITY, 1100],
    [WHARF, 750],
  ] as [LL, number][]) {
    const [x, y] = G(p[0], p[1]);
    s += circle(x, y, r, "city") + circle(x, y, r * 0.42, "f");
  }
  // The fibre, two routes into the City, and on to the Wharf.
  const south = [
    [0, 0] as P,
    ...ll([
      [51.506, -0.56],
      [51.495, -0.47],
      [51.49, -0.36],
      [51.49, -0.26],
      [51.497, -0.18],
      [51.507, -0.13],
      CITY,
      WHARF,
    ]),
  ];
  const north = [[0, 0] as P, ...ll([[51.55, -0.53], [51.555, -0.4], [51.545, -0.27], [51.53, -0.16], CITY])];
  s += path(smooth(south, false), "tie") + path(smooth(north, false), "tie");
  for (let k = 0; k < 4; k++) {
    f += pulse(5, smooth(south, false), 4.2, k * 1.05 + rnd() * 0.3);
    f += pulse(5, smooth(north, false), 3.8, k * 0.95 + rnd() * 0.3);
  }
  return [s, f];
}

// ---------- Britain ----------

const CITIES: [LL, number][] = [
  [[52.49, -1.89], 9000],
  [[53.48, -2.24], 9000],
  [[53.8, -1.55], 8000],
  [[55.86, -4.25], 8000],
  [[55.95, -3.19], 6000],
  [[51.45, -2.58], 6000],
  [[54.97, -1.61], 6000],
  [[53.41, -2.98], 6000],
  [[52.95, -1.15], 5000],
  [[51.48, -3.18], 5000],
  [[52.2, 0.12], 3500],
  [[51.75, -1.26], 3500],
];

// Where the subsea cables come ashore, and where they go.
const LANDINGS: [LL, LL][] = [
  [
    [50.83, -4.55],
    [40.7, -74.0],
  ], // Bude, to New York
  [
    [50.83, -4.55],
    [43.3, -8.4],
  ], // Bude, to Spain
  [
    [51.22, -3.0],
    [44.6, -63.6],
  ], // Highbridge, to Halifax
  [
    [52.47, 1.75],
    [52.2, 4.42],
  ], // Lowestoft, to the Netherlands
  [
    [51.38, 1.42],
    [51.23, 2.92],
  ], // Broadstairs, to Belgium
  [
    [54.98, -1.4],
    [56.5, 8.1],
  ], // Newcastle, to Denmark
];

function britainLayer(): [string, string] {
  const rnd = seeded(53);
  let s = "";
  let f = "";
  for (const [ring, c] of [
    [EUR, "d"],
    [IRL, "d"],
    [GB, "k"],
  ] as [LL[], string][]) {
    const d = smooth(ll(ring));
    s += path(d, "land") + path(d, c);
  }
  // The trunk fibre out to the cities, and the cities.
  const curve = (b: P) => `M0 0Q${M([b[0] * 0.5 + b[1] * 0.08, b[1] * 0.5 - b[0] * 0.08])} ${M(b)}`;
  CITIES.forEach(([[la, lo], r], i) => {
    const p = G(la, lo);
    s += path(curve(p), "flow") + circle(p[0], p[1], r, "city") + circle(p[0], p[1], r * 0.4, "f");
    if (i < 8) f += pulse(6, curve(p), 3 + rnd() * 1.5, rnd() * 4);
  });
  // To the coast, and over the sea.
  for (const [a, b] of LANDINGS) {
    const p = G(a[0], a[1]);
    const sea = route(a, b)[0] ?? [];
    if (!sea.length) continue;
    s += path(curve(p), "flow") + poly(sea, "tie") + box(p[0], p[1], 7000, 7000, "f");
    f += pulse(6, curve(p) + "L" + sea.map(M).join("L"), 5 + rnd() * 2, rnd() * 5);
  }
  return [s, f];
}

// ---------- The world ----------

// The world's markets, and the links the work takes to them: first from
// London, then on between them.
const MARKETS: LL[] = [
  [40.71, -74.0],
  [43.65, -79.38],
  [41.88, -87.63],
  [-23.55, -46.63],
  [6.45, 3.39],
  [-26.2, 28.05],
  [-1.29, 36.82],
  [30.04, 31.24],
  [25.2, 55.27],
  [19.08, 72.88],
  [50.11, 8.68],
  [59.33, 18.07],
  [40.42, -3.7],
  [41.0, 28.98],
  [24.71, 46.68],
  [4.71, -74.07],
  [19.43, -99.13],
  [45.46, 9.19],
];
const HOME: LL = [51.5215, -0.6245];
const FROM_HOME = [0, 3, 4, 5, 7, 8, 9, 10, 11, 12];
const ONWARD: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 15],
  [0, 16],
  [3, 15],
  [12, 3],
  [4, 5],
  [7, 6],
  [10, 13],
  [13, 8],
  [8, 9],
  [14, 8],
  [10, 17],
  [7, 14],
];

function worldLayer(): [string, string] {
  const rnd = seeded(61);
  let s = globeBase(E);
  let f = "";
  const lane = (a: LL, b: LL) => route(a, b).map((r) => "M" + r.map(M).join("L"));
  for (const i of FROM_HOME)
    for (const d of lane(HOME, MARKETS[i])) {
      s += path(d, "flow");
      for (let k = 0; k < 2; k++) f += pulse(7, d, 4 + rnd() * 2, k * 2.5 + rnd() * 2);
    }
  for (const [a, b] of ONWARD)
    for (const d of lane(MARKETS[a], MARKETS[b])) {
      s += path(d, "flow");
      f += pulse(7, d, 3 + rnd() * 2, rnd() * 5);
    }
  // The markets, each answering now and then with a ring.
  for (const m of MARKETS) {
    const q = E.globe(m[0], m[1]);
    if (!q) continue;
    const t = `dur="3.6s" begin="${n(-rnd() * 3.6)}s" repeatCount="indefinite"`;
    s += circle(q[0], q[1], 70000, "city");
    s += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="70000" class="flow"><animate attributeName="r" values="70000;300000" ${t}/><animate attributeName="opacity" values="0.9;0" ${t}/></circle>`;
  }
  return [s, f];
}

// ---------- The layers, the world ----------

function buildLayers(): Layer[] {
  const near = (k: number, f = 300) => STOPS[k].w / f;
  // Each scale's pulses are a layer of their own, just above its drawing,
  // gone once they'd grow past a few pixels: they belong to their own scale.
  const flow = (k: number) => (STOPS[k].w / 720) * 2.4 * 8;
  const layers: Layer[] = [
    { detail: 0.0007, svg: dieFloorplan() },
    { detail: 0.0022, svg: packageFine() },
  ];
  const scales: [number, number, () => [string, string], number?][] = [
    [1, 0.012, serverLayer],
    [2, 0.08, racksLayer, near(2)],
    [3, 0.6, hallLayer, near(3)],
    [4, 5, campusLayer, near(4)],
    [5, 300, regionLayer, near(5)],
    [6, 8000, britainLayer, near(6)],
    [7, 110000, worldLayer, near(7, 100)],
  ];
  for (const [k, detail, draw, close] of scales) {
    const [svg, pulses] = draw();
    layers.push({ detail, near: flow(k), svg: pulses }, { detail, near: close, svg });
  }
  return layers;
}

export const COMPUTE: World = {
  stops: STOPS,
  layers: buildLayers,
  mark: MARK,
  hold: [1500, 1200, 1000, 1100, 1200, 1400, 1100, 3000],
  move: 1500,
  still: 4,
  label:
    "A zoom out from one GPU's die, through its module, the eight-GPU server, a row of racks, the data hall, the data centre campus at Slough, the region round London and Britain, to the world's markets, with the work moving outward at every scale.",
};
