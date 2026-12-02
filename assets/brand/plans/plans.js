/* The economy's objects, drawn as plans at their real sizes. Scales are
   true: 1:1 is 3.1 px per mm (the payment card), and every drawing uses
   k = 3.1 × its stated scale, so any two can be compared. Fine ink lines,
   dimension lines with architectural ticks and the true measurements, a scale
   note, and one part in orange: where the money moves. */

const W = 480, H = 360;
const INK = "#0a0a0a", DIM = "#57554f", RULE = "#cbc8bf", ORANGE = "#ff5b1a";
const NS = "http://www.w3.org/2000/svg";

function svg() {
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", `0 0 ${W} ${H}`);
  return s;
}
function el(p, tag, a) {
  const e = document.createElementNS(NS, tag);
  for (const k in a) e.setAttribute(k, a[k]);
  p.appendChild(e);
  return e;
}
const L = (p, x1, y1, x2, y2, stroke = INK, w = 1) =>
  el(p, "line", { x1, y1, x2, y2, stroke, "stroke-width": w, "stroke-linecap": "square" });
const R = (p, x, y, w, h, a = {}) =>
  el(p, "rect", { x, y, width: w, height: h, fill: "none", stroke: INK, "stroke-width": 1.1, ...a });
const T = (p, x, y, text, a = {}) => {
  const t = el(p, "text", { x, y, fill: DIM, "font-size": 11, "font-family": "Archivo", "text-anchor": "middle", "font-variant-numeric": "tabular-nums", ...a });
  t.textContent = text;
  return t;
};
const tick = (p, x, y) => L(p, x - 3.5, y + 3.5, x + 3.5, y - 3.5, DIM, 1);

// Horizontal dimension: from x1 to x2, measured off an edge at yEdge.
function dimH(p, x1, x2, yEdge, yDim, label) {
  const dir = Math.sign(yDim - yEdge);
  L(p, x1, yEdge + dir * 4, x1, yDim + dir * 5, DIM, 0.6);
  L(p, x2, yEdge + dir * 4, x2, yDim + dir * 5, DIM, 0.6);
  L(p, x1, yDim, x2, yDim, DIM, 0.6);
  tick(p, x1, yDim);
  tick(p, x2, yDim);
  T(p, (x1 + x2) / 2, dir > 0 ? yDim + 14 : yDim - 6, label);
}
// Vertical dimension: from y1 to y2, measured off an edge at xEdge.
function dimV(p, y1, y2, xEdge, xDim, label) {
  const dir = Math.sign(xDim - xEdge);
  L(p, xEdge + dir * 4, y1, xDim + dir * 5, y1, DIM, 0.6);
  L(p, xEdge + dir * 4, y2, xDim + dir * 5, y2, DIM, 0.6);
  L(p, xDim, y1, xDim, y2, DIM, 0.6);
  tick(p, xDim, y1);
  tick(p, xDim, y2);
  const tx = dir > 0 ? xDim + 8 : xDim - 8;
  T(p, tx, (y1 + y2) / 2, label, { transform: `rotate(-90 ${tx} ${(y1 + y2) / 2})`, dy: dir > 0 ? 8 : 0 });
}
// The scale note: drawn in the corner, unless the page sets it beside the
// title instead (window.SCALE_IN_DRAWING = false). Either way it's recorded on
// the drawing as data-scale.
const scale = (p, text) => {
  p.dataset.scale = text;
  if (window.SCALE_IN_DRAWING !== false) T(p, 24, H - 20, text, { "text-anchor": "start" });
};

/* ---------- Payment card, 85.60 × 53.98 mm ---------- */
function card() {
  const s = svg();
  const k = 3.1, w = 85.6 * k, h = 53.98 * k, x0 = (W - w) / 2 - 14, y0 = 56;
  el(s, "rect", { x: x0, y: y0, width: w, height: h, rx: 3.18 * k, fill: "none", stroke: INK, "stroke-width": 1.2 });
  // The chip, where the payment happens.
  const cx = x0 + 10.25 * k, cy = y0 + 19.2 * k, cw = 11.4 * k, ch = 9.6 * k;
  el(s, "rect", { x: cx, y: cy, width: cw, height: ch, rx: 4, fill: ORANGE, stroke: INK, "stroke-width": 0.8 });
  L(s, cx + cw / 2, cy, cx + cw / 2, cy + ch, INK, 0.7);
  for (const f of [1 / 3, 2 / 3]) {
    L(s, cx, cy + ch * f, cx + cw * 0.36, cy + ch * f, INK, 0.7);
    L(s, cx + cw * 0.64, cy + ch * f, cx + cw, cy + ch * f, INK, 0.7);
  }
  el(s, "rect", { x: cx + cw * 0.36, y: cy + ch * 0.24, width: cw * 0.28, height: ch * 0.52, rx: 2, fill: "none", stroke: INK, "stroke-width": 0.7 });
  // Contactless mark.
  const ax = cx + cw + 7 * k, ay = cy + ch / 2;
  const a = (38 * Math.PI) / 180;
  for (const rr of [1.2, 2.3, 3.4, 4.5].map((v) => v * k * 0.75)) {
    const x1 = ax - 3 * k + rr * Math.cos(-a), y1 = ay + rr * Math.sin(-a);
    const x2 = ax - 3 * k + rr * Math.cos(a), y2 = ay + rr * Math.sin(a);
    el(s, "path", { d: `M${x1.toFixed(1)} ${y1.toFixed(1)}A${rr} ${rr} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`, fill: "none", stroke: INK, "stroke-width": 0.9, "stroke-linecap": "round" });
  }
  // Card number and name, as blocks.
  for (let g = 0; g < 4; g++)
    for (let d = 0; d < 4; d++)
      R(s, x0 + 8 * k + g * 18.3 * k + d * 3.6 * k, y0 + 34.2 * k, 2.6 * k, 3.6 * k, { "stroke-width": 0.7 });
  R(s, x0 + 8 * k, y0 + 44 * k, 30 * k, 2.6 * k, { "stroke-width": 0.7 });
  R(s, x0 + 52 * k, y0 + 44 * k, 9 * k, 2.6 * k, { "stroke-width": 0.7 });
  dimH(s, x0, x0 + w, y0 + h, y0 + h + 26, "85.60");
  dimV(s, y0, y0 + h, x0 + w, x0 + w + 26, "53.98");
  scale(s, "1:1");
  return s;
}

/* ---------- 20 ft container, door end, 2438 × 2591 mm ---------- */
function container() {
  const s = svg();
  const k = 3.1 / 40, w = 2438 * k, h = 2591 * k, x0 = (W - w) / 2 - 12, y0 = 44;
  R(s, x0, y0, w, h, { "stroke-width": 1.3 });
  const post = 150 * k, head = 240 * k, sill = 140 * k;
  // Corner castings.
  for (const [x, y] of [[x0, y0], [x0 + w - 178 * k, y0], [x0, y0 + h - 162 * k], [x0 + w - 178 * k, y0 + h - 162 * k]]) {
    el(s, "rect", { x, y, width: 178 * k, height: 162 * k, fill: INK });
    el(s, "rect", { x: x + 178 * k * 0.3, y: y + 162 * k * 0.3, width: 178 * k * 0.4, height: 162 * k * 0.4, rx: 2, fill: "#fff" });
  }
  const ix = x0 + post, iy = y0 + head, iw = w - 2 * post, ih = h - head - sill;
  R(s, ix, iy, iw, ih, { "stroke-width": 1 });
  L(s, ix + iw / 2, iy, ix + iw / 2, iy + ih, INK, 1);
  // Door panels: faint horizontal ribs.
  for (let r = 1; r < 6; r++) {
    const y = iy + (ih * r) / 6;
    L(s, ix + 3, y, ix + iw / 2 - 3, y, RULE, 0.8);
    L(s, ix + iw / 2 + 3, y, ix + iw - 3, y, RULE, 0.8);
  }
  // Four locking bars with cam keepers and handles.
  const bars = [0.18, 0.39, 0.61, 0.82].map((f) => ix + iw * f);
  bars.forEach((x, i) => {
    L(s, x, iy - 6, x, iy + ih + 6, INK, 1.6);
    el(s, "rect", { x: x - 4, y: iy - 10, width: 8, height: 7, fill: "#fff", stroke: INK, "stroke-width": 0.9 });
    el(s, "rect", { x: x - 4, y: iy + ih + 3, width: 8, height: 7, fill: "#fff", stroke: INK, "stroke-width": 0.9 });
    const hy = iy + ih * 0.62;
    const toward = i < 2 ? 1 : -1;
    el(s, "rect", { x: toward > 0 ? x : x - 26, y: hy - 2.5, width: 26, height: 5, rx: 2, fill: "#fff", stroke: INK, "stroke-width": 0.9 });
  });
  // The seal, on the right door's inner handle.
  const sx = bars[2] - 26 - 3;
  el(s, "rect", { x: sx - 2, y: iy + ih * 0.62 - 8, width: 7, height: 16, rx: 2, fill: ORANGE, stroke: INK, "stroke-width": 0.8 });
  dimH(s, x0, x0 + w, y0 + h, y0 + h + 24, "2438");
  dimV(s, y0, y0 + h, x0 + w, x0 + w + 24, "2591");
  scale(s, "1:40");
  return s;
}

/* ---------- Invoice, A4, 210 × 297 mm ---------- */
function invoice() {
  const s = svg();
  const k = 3.1 / 4, w = 210 * k, h = 297 * k, x0 = (W - w) / 2 - 12, y0 = 32;
  R(s, x0, y0, w, h, { "stroke-width": 1.2 });
  const m = 15 * k;
  const bar = (x, y, ww, hh = 2.6, fill = "none") => el(s, "rect", { x, y, width: ww, height: hh, fill, stroke: fill === "none" ? INK : "none", "stroke-width": 0.6 });
  el(s, "rect", { x: x0 + m, y: y0 + m, width: 12, height: 12, fill: INK });
  bar(x0 + m + 18, y0 + m + 1, 40); bar(x0 + m + 18, y0 + m + 7, 26);
  [0, 6, 12].forEach((dy, i) => bar(x0 + w - m - [34, 28, 30][i], y0 + m + dy, [34, 28, 30][i]));
  [0, 6, 12, 18].forEach((dy, i) => bar(x0 + m, y0 + m + 34 + dy, [46, 58, 38, 30][i]));
  // The table.
  const ty = y0 + m + 74;
  L(s, x0 + m, ty, x0 + w - m, ty, INK, 1);
  for (let r = 0; r < 6; r++) {
    const y = ty + 9 + r * 14;
    bar(x0 + m, y, [70, 54, 82, 48, 64, 58][r]);
    bar(x0 + w - m - 22, y, 22);
    L(s, x0 + m, y + 9, x0 + w - m, y + 9, RULE, 0.6);
  }
  const tot = ty + 9 + 6 * 14 + 6;
  L(s, x0 + w * 0.5, tot, x0 + w - m, tot, INK, 1);
  L(s, x0 + w * 0.5, tot + 2.5, x0 + w - m, tot + 2.5, INK, 1);
  bar(x0 + w * 0.5, tot + 10, 24);
  // The total, where the money moves.
  el(s, "rect", { x: x0 + w - m - 36, y: tot + 8, width: 36, height: 7, fill: ORANGE });
  [0, 6].forEach((dy, i) => bar(x0 + m, y0 + h - m - 8 + dy, [60, 44][i], 2.2));
  dimH(s, x0, x0 + w, y0 + h, y0 + h + 20, "210");
  dimV(s, y0, y0 + h, x0 + w, x0 + w + 26, "297");
  scale(s, "1:4");
  return s;
}

/* ---------- Card terminal, 78 × 165 mm, with a card going in ---------- */
function terminal() {
  const s = svg();
  const k = 3.1 / 2, w = 78 * k, h = 165 * k, x0 = (W - w) / 2 - 14, y0 = 30;
  // The card, inserted chip first; only its end shows below the body.
  const cw = 53.98 * k, out = 22 * k;
  el(s, "path", { d: `M${x0 + (w - cw) / 2} ${y0 + h - 4}V${y0 + h + out - 6}q0 6 6 6H${x0 + (w + cw) / 2 - 6}q6 0 6-6V${y0 + h - 4}`, fill: "#fff", stroke: INK, "stroke-width": 1 });
  el(s, "rect", { x: x0, y: y0, width: w, height: h, rx: 12, fill: "#fff", stroke: INK, "stroke-width": 1.2 });
  L(s, x0 + (w - cw) / 2 - 4, y0 + h - 8, x0 + (w + cw) / 2 + 4, y0 + h - 8, INK, 1.4);
  // Screen with the amount.
  const sx = x0 + 9 * k, sy = y0 + 12 * k, sw = w - 18 * k, sh = 46 * k;
  el(s, "rect", { x: sx, y: sy, width: sw, height: sh, rx: 3, fill: "none", stroke: INK, "stroke-width": 1 });
  el(s, "rect", { x: sx + 8, y: sy + 10, width: sw * 0.38, height: 3, fill: "none", stroke: INK, "stroke-width": 0.6 });
  el(s, "rect", { x: sx + sw - 8 - sw * 0.46, y: sy + sh - 22, width: sw * 0.46, height: 10, fill: INK });
  // Keypad and the three function keys.
  const kw = 17 * k, kh = 10.5 * k, gx = (w - 3 * kw) / 4, ky = sy + sh + 12 * k;
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 3; c++)
      el(s, "rect", { x: x0 + gx + c * (kw + gx), y: ky + r * (kh + 4 * k), width: kw, height: kh, rx: 3, fill: "none", stroke: INK, "stroke-width": 0.9 });
  const fy = ky + 4 * (kh + 4 * k) + 2 * k;
  for (let c = 0; c < 3; c++)
    el(s, "rect", { x: x0 + gx + c * (kw + gx), y: fy, width: kw, height: kh, rx: 3, fill: c === 2 ? ORANGE : "none", stroke: INK, "stroke-width": 0.9 });
  dimH(s, x0, x0 + w, y0, y0 - 16, "78");
  dimV(s, y0, y0 + h, x0 + w, x0 + w + 26, "165");
  scale(s, "1:2");
  return s;
}

/* ---------- £1 coin, 12 sides, 23.43 mm, 2.80 mm thick ---------- */
function coin() {
  const s = svg();
  const k = 3.1 * 2, D = 23.43 * k, cx = 190, cy = 168;
  const Rr = D / 2 / Math.cos(Math.PI / 12); // across flats to corner radius
  const pts = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * 2 * Math.PI + Math.PI / 12;
    return `${(cx + Rr * Math.cos(a)).toFixed(1)},${(cy + Rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  el(s, "polygon", { points: pts, fill: "none", stroke: INK, "stroke-width": 1.2 });
  // Bimetallic: the inner disc.
  el(s, "circle", { cx, cy, r: D * 0.43, fill: "none", stroke: INK, "stroke-width": 0.9 });
  el(s, "circle", { cx, cy, r: D * 0.36, fill: "none", stroke: INK, "stroke-width": 0.6 });
  // The value, struck in the centre.
  el(s, "rect", { x: cx - D * 0.07, y: cy - D * 0.09, width: D * 0.14, height: D * 0.18, fill: ORANGE });
  // Side view, 2.80 thick, with its facets.
  const t = 2.8 * k, sx = cx + Rr + 52;
  R(s, sx, cy - Rr, t, 2 * Rr, { "stroke-width": 1.1 });
  for (let i = 1; i < 6; i++) {
    const a = (i / 6) * Math.PI - Math.PI / 2;
    const y = cy + Rr * Math.sin(a);
    L(s, sx, y, sx + t, y, INK, 0.7);
  }
  dimH(s, cx - D / 2, cx + D / 2, cy + Rr, cy + Rr + 26, "23.43");
  dimH(s, sx, sx + t, cy - Rr, cy - Rr - 16, "2.80");
  L(s, cx - D / 2, cy + D / 2 * Math.tan(Math.PI / 12), cx - D / 2, cy + Rr + 4, DIM, 0.6);
  scale(s, "2:1");
  return s;
}

/* ---------- Rack servers, 1U, 482.6 × 44.45 mm ---------- */
function servers() {
  const s = svg();
  const k = 3.1 / 4, w = 482.6 * k, u = 44.45 * k, x0 = (W - w) / 2 - 8, y0 = 118;
  for (let n = 0; n < 3; n++) {
    const y = y0 + n * u;
    R(s, x0, y, w, u, { "stroke-width": 1.1 });
    // Rack ears with mounting slots.
    for (const ex of [x0, x0 + w - 18]) {
      L(s, ex + (ex === x0 ? 18 : 0), y, ex + (ex === x0 ? 18 : 0), y + u, INK, 0.8);
      for (const f of [0.28, 0.72]) el(s, "rect", { x: ex + 5, y: y + u * f - 2.5, width: 8, height: 5, rx: 2.5, fill: "none", stroke: INK, "stroke-width": 0.8 });
    }
    // Drive bays.
    for (let b = 0; b < 8; b++) {
      const bx = x0 + 44 + b * 30;
      el(s, "rect", { x: bx, y: y + 6, width: 26, height: u - 12, rx: 1.5, fill: "none", stroke: INK, "stroke-width": 0.8 });
      const lit = n === 1 && b === 5;
      el(s, "rect", { x: bx + 3, y: y + u - 13, width: lit ? 7 : 4, height: lit ? 4 : 2, fill: lit ? ORANGE : INK });
    }
    // Vents.
    for (let v = 0; v < 9; v++) L(s, x0 + 300 + v * 6, y + 10, x0 + 300 + v * 6, y + u - 10, INK, 0.8);
    el(s, "circle", { cx: x0 + 30, cy: y + u / 2, r: 4, fill: "none", stroke: INK, "stroke-width": 0.9 });
  }
  dimH(s, x0, x0 + w, y0 + 3 * u, y0 + 3 * u + 26, "482.6");
  dimV(s, y0, y0 + u, x0 + w, x0 + w + 22, "44.45");
  scale(s, "1:4");
  return s;
}

/* ================= Training and AI ================= */

const dashed = (e) => (e.setAttribute("stroke-dasharray", "4 3"), e);

/* ---------- Data hall, on 600 mm floor tiles ---------- */
function dataHall() {
  const s = svg();
  const k = 3.1 / 100, t = 600 * k;
  const cols = 14, rows = 9, w = cols * t, h = rows * t;
  const x0 = (W - w) / 2 - 12, y0 = 60;
  for (let i = 1; i < cols; i++) L(s, x0 + i * t, y0, x0 + i * t, y0 + h, RULE, 0.5);
  for (let j = 1; j < rows; j++) L(s, x0, y0 + j * t, x0 + w, y0 + j * t, RULE, 0.5);
  // Walls, with a door on the left.
  const doorY = y0 + 6 * t, door = 1.5 * t;
  L(s, x0, y0, x0 + w, y0, INK, 1.6);
  L(s, x0 + w, y0, x0 + w, y0 + h, INK, 1.6);
  L(s, x0, y0 + h, x0 + w, y0 + h, INK, 1.6);
  L(s, x0, y0, x0, doorY, INK, 1.6);
  L(s, x0, doorY + door, x0, y0 + h, INK, 1.6);
  L(s, x0, doorY, x0 + door, doorY, INK, 0.8);
  el(s, "path", { d: `M${x0 + door} ${doorY}A${door} ${door} 0 0 1 ${x0} ${doorY + door}`, fill: "none", stroke: INK, "stroke-width": 0.6 });
  // Two rows of racks, fronts facing a cold aisle of perforated tiles.
  for (let c = 2; c < 12; c++) {
    R(s, x0 + c * t, y0 + 2 * t, t, 2 * t, { "stroke-width": 0.9 });
    L(s, x0 + c * t, y0 + 4 * t, x0 + (c + 1) * t, y0 + 4 * t, INK, 1.8);
    R(s, x0 + c * t, y0 + 5 * t, t, 2 * t, { "stroke-width": 0.9 });
    L(s, x0 + c * t, y0 + 5 * t, x0 + (c + 1) * t, y0 + 5 * t, INK, 1.8);
    for (const fx of [0.25, 0.5, 0.75])
      for (const fy of [0.25, 0.5, 0.75]) el(s, "circle", { cx: x0 + (c + fx) * t, cy: y0 + (4 + fy) * t, r: 0.8, fill: INK });
  }
  // One rack training.
  el(s, "rect", { x: x0 + 8 * t + 2, y: y0 + 5 * t + 2, width: t - 4, height: 2 * t - 4, fill: ORANGE });
  dimH(s, x0, x0 + t, y0, y0 - 14, "600");
  dimH(s, x0, x0 + w, y0 + h, y0 + h + 22, "8400");
  dimV(s, y0, y0 + h, x0 + w, x0 + w + 22, "5400");
  scale(s, "1:100");
  return s;
}

/* ---------- 42U rack, front and side, 600 × 1200 × 2000 mm ---------- */
function rack() {
  const s = svg();
  const k = 3.1 / 25, w = 600 * k, h = 2000 * k, d = 1200 * k;
  const x0 = 86, y0 = 36, sx = x0 + w + 70;
  R(s, x0, y0, w, h, { "stroke-width": 1.3 });
  const u = 44.45 * k, top = y0 + ((2000 - 1866.9) / 2) * k;
  const rl = x0 + ((600 - 482.6) / 2) * k, rr = rl + 482.6 * k;
  L(s, rl, top, rl, top + 42 * u, INK, 0.7);
  L(s, rr, top, rr, top + 42 * u, INK, 0.7);
  // What fills it, from the top, in rack units.
  const kit = [[1, "switch"], [1, "switch"], [1, "patch"], [4, "gpu"], [4, "gpu"], [4, "gpu"], [4, "gpu"], [4, "gpu"], [4, "gpu"], [2, "storage"], [2, "storage"], [2, "storage"], [6, "blank"], [3, "ups"]];
  let y = top, gpus = 0;
  for (const [n, kind] of kit) {
    const hh = n * u;
    if (kind !== "blank") R(s, rl + 1, y + 0.5, rr - rl - 2, hh - 1, { "stroke-width": 0.8 });
    if (kind === "gpu") {
      gpus++;
      if (gpus === 3) el(s, "rect", { x: rl + 3, y: y + 2.5, width: rr - rl - 6, height: hh - 5, fill: ORANGE });
      else for (let v = 0; v < 6; v++) L(s, rl + 8 + v * 8, y + 4, rl + 8 + v * 8, y + hh - 4, INK, 0.6);
    }
    if (kind === "switch") for (let p = 0; p < 10; p++) el(s, "rect", { x: rl + 4 + p * 5, y: y + 1.6, width: 3, height: 2.2, fill: INK });
    if (kind === "storage") L(s, rl + 4, y + hh / 2, rr - 4, y + hh / 2, INK, 0.6);
    if (kind === "ups") el(s, "rect", { x: rr - 14, y: y + hh / 2 - 3, width: 8, height: 6, fill: "none", stroke: INK, "stroke-width": 0.8 });
    y += hh;
  }
  for (const fx of [x0 + 4, x0 + w - 12]) el(s, "rect", { x: fx, y: y0 + h, width: 8, height: 5, fill: INK });
  // Side: equipment depths as hidden lines.
  R(s, sx, y0, d, h, { "stroke-width": 1.3 });
  y = top;
  for (const [n, kind] of kit) {
    if (kind !== "blank") {
      const depth = kind === "gpu" ? 1000 : kind === "switch" || kind === "patch" ? 450 : 750;
      dashed(R(s, sx + 40 * k, y + 0.5, depth * k, n * u - 1, { "stroke-width": 0.6 }));
    }
    y += n * u;
  }
  for (const fx of [sx + 4, sx + d - 12]) el(s, "rect", { x: fx, y: y0 + h, width: 8, height: 5, fill: INK });
  dimH(s, x0, x0 + w, y0 + h, y0 + h + 20, "600");
  dimH(s, sx, sx + d, y0 + h, y0 + h + 20, "1200");
  dimV(s, top, top + 42 * u, x0 + w, x0 + w + 24, "1866.9");
  scale(s, "1:25");
  return s;
}

/* ---------- GPU accelerator, PCIe full height, full length, 312 × 111.15 mm ---------- */
function gpu() {
  const s = svg();
  const k = 3.1 / 3, w = 312 * k, h = 111.15 * k;
  const x0 = (W - w) / 2 + 6, y0 = 112;
  // The bracket.
  R(s, x0 - 7, y0 - 8, 5, h + 14, { "stroke-width": 1 });
  L(s, x0 - 19, y0 - 8, x0 - 2, y0 - 8, INK, 1.2);
  for (const f of [0.18, 0.42]) R(s, x0 - 6, y0 + h * f, 3, 14, { "stroke-width": 0.7 });
  // The board, with its edge connector below.
  const cx0 = x0 + 34, fl = 89 * k, notch = cx0 + 11.65 * k;
  el(s, "path", { d: `M${x0} ${y0}H${x0 + w}V${y0 + h}H${cx0 + fl}V${y0 + h + 8}H${notch + 2 * k}V${y0 + h + 2}H${notch}V${y0 + h + 8}H${cx0}V${y0 + h}H${x0}Z`, fill: "none", stroke: INK, "stroke-width": 1.2 });
  for (let x = cx0 + 2; x < cx0 + fl - 1; x += 3) {
    if (x > notch - 1 && x < notch + 2 * k + 1) continue;
    L(s, x, y0 + h + 2, x, y0 + h + 7, INK, 1.2);
  }
  // Shroud and fins.
  R(s, x0 + 10, y0 + 6, w - 16, h - 26, { "stroke-width": 1 });
  for (let x = x0 + w * 0.44; x < x0 + w - 12; x += 4) L(s, x, y0 + 12, x, y0 + h - 26, INK, 0.6);
  // The GPU itself, under the heatsink: drawn as hidden lines, the die in orange.
  const pcx = x0 + w * 0.23, pcy = y0 + 6 + (h - 26) / 2, pk = 55 * k, die = 30 * k;
  dashed(el(s, "rect", { x: pcx - pk / 2, y: pcy - pk / 2, width: pk, height: pk, fill: "none", stroke: INK, "stroke-width": 0.8 }));
  dashed(el(s, "rect", { x: pcx - die / 2, y: pcy - die / 2, width: die, height: die, fill: ORANGE, stroke: INK, "stroke-width": 0.8 }));
  // Power connector.
  R(s, x0 + w - 62, y0 - 7, 24, 7, { "stroke-width": 0.9 });
  dimH(s, x0, x0 + w, y0, y0 - 32, "312");
  dimV(s, y0, y0 + h, x0 + w, x0 + w + 22, "111.15");
  scale(s, "1:3");
  return s;
}

/* ---------- 3.5″ hard drive, cover off, 101.6 × 147 mm, 95 mm platter ---------- */
function hdd() {
  const s = svg();
  const k = 3.1 / 2, w = 101.6 * k, h = 147 * k;
  const x0 = (W - w) / 2 - 18, y0 = 46;
  el(s, "rect", { x: x0, y: y0, width: w, height: h, rx: 4, fill: "none", stroke: INK, "stroke-width": 1.3 });
  el(s, "rect", { x: x0 + 5, y: y0 + 5, width: w - 10, height: h - 10, rx: 3, fill: "none", stroke: INK, "stroke-width": 0.6 });
  for (const [cx, cy] of [[x0 + 11, y0 + 11], [x0 + w - 11, y0 + 11], [x0 + 11, y0 + h - 11], [x0 + w - 11, y0 + h - 11]])
    el(s, "circle", { cx, cy, r: 3, fill: "none", stroke: INK, "stroke-width": 0.8 });
  // The platter and spindle.
  const pcx = x0 + w / 2, pcy = y0 + 52 * k, pr = 47.5 * k;
  el(s, "circle", { cx: pcx, cy: pcy, r: pr, fill: "none", stroke: INK, "stroke-width": 1.1 });
  el(s, "circle", { cx: pcx, cy: pcy, r: pr - 4, fill: "none", stroke: RULE, "stroke-width": 0.6 });
  el(s, "circle", { cx: pcx, cy: pcy, r: 16, fill: "#fff", stroke: INK, "stroke-width": 1 });
  el(s, "circle", { cx: pcx, cy: pcy, r: 6, fill: "none", stroke: INK, "stroke-width": 0.8 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 2 * Math.PI;
    el(s, "circle", { cx: pcx + 11 * Math.cos(a), cy: pcy + 11 * Math.sin(a), r: 1.3, fill: INK });
  }
  // The actuator: magnet, pivot, arm, and the head reading the platter.
  const px = x0 + w - 26, py = y0 + h - 52;
  el(s, "rect", { x: px - 44, y: py + 8, width: 50, height: 30, rx: 8, fill: "none", stroke: INK, "stroke-width": 0.9 });
  const a = (58 * Math.PI) / 180, tx = pcx + 0.6 * pr * Math.cos(a), ty = pcy + 0.6 * pr * Math.sin(a);
  const len = Math.hypot(tx - px, ty - py), ux = (tx - px) / len, uy = (ty - py) / len, nx = -uy, ny = ux;
  el(s, "path", { d: `M${px + nx * 7} ${py + ny * 7}L${tx + nx * 1.8} ${ty + ny * 1.8}L${tx - nx * 1.8} ${ty - ny * 1.8}L${px - nx * 7} ${py - ny * 7}Z`, fill: "#fff", stroke: INK, "stroke-width": 1 });
  el(s, "circle", { cx: px, cy: py, r: 9, fill: "#fff", stroke: INK, "stroke-width": 1 });
  el(s, "circle", { cx: px, cy: py, r: 3, fill: "none", stroke: INK, "stroke-width": 0.8 });
  el(s, "rect", { x: tx - 3.5, y: ty - 3.5, width: 7, height: 7, fill: ORANGE, stroke: INK, "stroke-width": 0.7, transform: `rotate(${(Math.atan2(uy, ux) * 180) / Math.PI} ${tx} ${ty})` });
  // Connectors on the bottom edge.
  R(s, x0 + 14, y0 + h - 13, 46, 7, { "stroke-width": 0.8 });
  R(s, x0 + 64, y0 + h - 13, 22, 7, { "stroke-width": 0.8 });
  dimH(s, x0, x0 + w, y0 + h, y0 + h + 22, "101.6");
  dimV(s, y0, y0 + h, x0 + w, x0 + w + 22, "147");
  scale(s, "1:2");
  return s;
}

/* ---------- M.2 2280 drive, 22 × 80 mm: a model, on hardware you own ---------- */
function m2() {
  const s = svg();
  const k = 3.1, w = 80 * k, h = 22 * k;
  const x0 = (W - w) / 2 - 10, y0 = 136, cy = y0 + h / 2, r = 1.75 * k;
  el(s, "path", { d: `M${x0} ${y0}H${x0 + w}V${cy - r}A${r} ${r} 0 0 0 ${x0 + w} ${cy + r}V${y0 + h}H${x0}Z`, fill: "none", stroke: INK, "stroke-width": 1.2 });
  // Edge connector, with its key.
  for (let y = y0 + 3; y < y0 + h - 3; y += 3.1) {
    if (y > y0 + h * 0.7 && y < y0 + h * 0.7 + 6) continue;
    el(s, "rect", { x: x0 + 1.5, y, width: 9, height: 1.4, fill: INK });
  }
  L(s, x0, y0 + h * 0.7 + 1, x0 + 12, y0 + h * 0.7 + 1, INK, 0.8);
  L(s, x0, y0 + h * 0.7 + 5, x0 + 12, y0 + h * 0.7 + 5, INK, 0.8);
  // Controller, then two flash packages: the model lives on the first.
  const chip = (x, size, fill = "none") => {
    el(s, "rect", { x, y: cy - size[1] / 2, width: size[0], height: size[1], rx: 1.5, fill, stroke: INK, "stroke-width": 0.9 });
    el(s, "circle", { cx: x + 4, cy: cy - size[1] / 2 + 4, r: 1.2, fill: fill === "none" ? INK : "#fff" });
  };
  chip(x0 + 8 * k, [10 * k, 10 * k]);
  chip(x0 + 26 * k, [14 * k, 16 * k], ORANGE);
  chip(x0 + 46 * k, [14 * k, 16 * k]);
  for (let i = 0; i < 6; i++) el(s, "rect", { x: x0 + 20 * k + (i % 2) * 6, y: y0 + 6 + Math.floor(i / 2) * 7, width: 3.5, height: 2, fill: INK });
  for (let i = 0; i < 4; i++) el(s, "rect", { x: x0 + 63 * k + i * 6, y: y0 + h - 10, width: 3.5, height: 2, fill: INK });
  dimH(s, x0, x0 + w, y0 + h, y0 + h + 24, "80");
  dimV(s, y0, y0 + h, x0 + w, x0 + w + 22, "22");
  scale(s, "1:1");
  return s;
}

/* ---------- A research paper, A4, two columns, 210 × 297 mm ---------- */
function paper() {
  const s = svg();
  const k = 3.1 / 4, w = 210 * k, h = 297 * k;
  const x0 = (W - w) / 2 - 12, y0 = 32, m = 18 * k;
  R(s, x0, y0, w, h, { "stroke-width": 1.2 });
  const bar = (x, y, ww, hh = 2.1, fill = "none") =>
    el(s, "rect", { x, y, width: ww, height: hh, fill, stroke: fill === "none" ? INK : "none", "stroke-width": 0.55 });
  // Title, authors, a short abstract.
  bar(x0 + w / 2 - 50, y0 + m, 100, 3.4, INK);
  bar(x0 + w / 2 - 32, y0 + m + 6, 64, 3.4, INK);
  bar(x0 + w / 2 - 38, y0 + m + 15, 76);
  for (let i = 0; i < 3; i++) bar(x0 + m + 12, y0 + m + 26 + i * 6, w - 2 * m - 24 - (i === 2 ? 46 : 0));
  // Two columns of short paragraphs, set with air between the lines.
  const gap = 10, cw = (w - 2 * m - gap) / 2, c1 = x0 + m, c2 = c1 + cw + gap, top = y0 + m + 52;
  const para = (x, y, lines, last) => {
    for (let i = 0; i < lines; i++) bar(x, y + i * 6.5, i === lines - 1 ? last : cw);
    return y + lines * 6.5 + 7;
  };
  bar(c1, top, 28, 2.6, INK);
  let y = para(c1, top + 9, 5, cw * 0.6);
  y = para(c1, y, 4, cw * 0.4);
  bar(c1, y, 22, 2.6, INK);
  para(c1, y + 9, 5, cw * 0.7);
  // The figure, larger, with its caption: the result is what you see first.
  const fy = top, fh = 78;
  R(s, c2, fy, cw, fh, { "stroke-width": 0.8 });
  const ax0 = c2 + 9, ax1 = c2 + cw - 7, ay0 = fy + fh - 9, ay1 = fy + 8;
  L(s, ax0, ay0, ax1, ay0, INK, 0.7);
  L(s, ax0, ay0, ax0, ay1, INK, 0.7);
  const curve = (f, stroke, w2) =>
    el(s, "polyline", { points: Array.from({ length: 28 }, (_, i) => { const t = i / 27; return `${(ax0 + t * (ax1 - ax0)).toFixed(1)},${(ay0 - f(t) * (ay0 - ay1)).toFixed(1)}`; }).join(" "), fill: "none", stroke, "stroke-width": w2 });
  curve((t) => 0.1 + 0.32 * t + 0.035 * Math.sin(t * 17), DIM, 0.8);
  curve((t) => 0.1 + 0.85 * (1 - Math.exp(-4 * t)), ORANGE, 1.8);
  bar(c2, fy + fh + 6, cw, 1.8);
  bar(c2, fy + fh + 11, cw * 0.55, 1.8);
  para(c2, fy + fh + 24, 5, cw * 0.5);
  bar(x0 + w / 2 - 4, y0 + h - m + 2, 8, 1.8);
  dimH(s, x0, x0 + w, y0 + h, y0 + h + 20, "210");
  dimV(s, y0, y0 + h, x0 + w, x0 + w + 24, "297");
  scale(s, "1:4");
  return s;
}
