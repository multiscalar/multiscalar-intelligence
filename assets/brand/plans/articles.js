/* Article plans: wide (2:1) drawings for post headers, in the Plans style.
   Needs plans.js loaded first for the helpers and colours. */

const AW = 960, AH = 480;

function wide() {
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", `0 0 ${AW} ${AH}`);
  return s;
}
const note = (p, text) => {
  p.dataset.scale = text;
  if (window.SCALE_IN_DRAWING !== false) T(p, 24, AH - 20, text, { "text-anchor": "start" });
};
// A smooth line through points (Catmull-Rom as cubic Béziers).
function smooth(pts) {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1.map((v) => v.toFixed(1)).join(" ")} ${c2.map((v) => v.toFixed(1)).join(" ")} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

/* ---------- Cheque, 152.40 × 69.85 mm (ANSI X9.100-160, personal) ----------
   For "Can AI agents be trusted with money?": the signature is the orange
   part, the moment someone is trusted to pay. */
function cheque() {
  const s = wide();
  const k = 3.1, w = 152.4 * k, h = 69.85 * k;
  const x0 = (AW - w) / 2 - 20, y0 = 118;
  const X = (mm) => x0 + mm * k, Y = (mm) => y0 + mm * k;
  R(s, x0, y0, w, h, { "stroke-width": 1.2 });
  const bar = (x, y, ww, hh = 1.7) => R(s, X(x), Y(y), ww * k, hh * k, { "stroke-width": 0.6 });
  const rule = (x1, x2, y) => L(s, X(x1), Y(y), X(x2), Y(y), INK, 0.8);
  // Payer, cheque number, date.
  bar(7, 6, 34); bar(7, 9.6, 26); bar(7, 13.2, 21);
  bar(135, 6, 10);
  bar(100, 15.2, 7); rule(109, 145, 17.4);
  // Pay to the order of, and the amount box.
  bar(7, 23, 17); rule(26, 116, 25.4);
  R(s, X(121), Y(19.6), 24 * k, 7 * k, { "stroke-width": 0.8 });
  // The amount in words.
  rule(7, 132, 33.4); bar(134, 31.4, 11);
  // The bank.
  bar(7, 39, 24); bar(7, 42.6, 17);
  // Memo and signature lines.
  bar(7, 48.2, 7); rule(16, 64, 50.4);
  rule(84, 145, 50.4);
  // The signature, the moment someone is trusted to pay.
  const sig = [];
  for (let a = 0; a <= 9.3 * Math.PI; a += 0.1) {
    const cap = a < 2 * Math.PI, env = cap ? 4.2 : 2.1 + 0.5 * Math.sin(a * 0.9);
    sig.push([88 + 0.78 * a - 1.5 * Math.sin(a), 46.4 - env * Math.cos(a) - (cap ? 2 : 0) - 0.07 * a]);
  }
  const [ex, ey] = sig[sig.length - 1];
  sig.push([ex + 4, ey + 1.6], [ex + 12, ey + 1.2], [ex + 20, ey - 1.2]);
  el(s, "path", { d: smooth(sig.map(([x, y]) => [X(x), Y(y)])), fill: "none", stroke: ORANGE, "stroke-width": 1.6, "stroke-linecap": "round", "stroke-linejoin": "round" });
  // The MICR line, inside its clear band: routing, account, cheque number.
  const band = 69.85 - 15.875;
  dashed(L(s, x0, Y(band), x0 + w, Y(band), RULE, 0.8));
  [[22, 30], [57, 34], [96, 13]].forEach(([x, ww]) => bar(x, 60.2, ww, 2.9));
  dimH(s, x0, x0 + w, y0 + h, y0 + h + 30, "152.40");
  dimV(s, Y(band), y0 + h, x0 + w, x0 + w + 22, "15.88");
  dimV(s, y0, y0 + h, x0 + w, x0 + w + 52, "69.85");
  note(s, "1:1");
  return s;
}

/* ---------- A colocation hall, 24 × 10.8 m, on 600 mm tiles ----------
   For "Why companies should own their models": one cage in a shared hall,
   its fence and door in orange, the way a title plan edges what you own. */
function colo() {
  const s = wide();
  const k = 3.1 / 100, t = 600 * k, cols = 40, rows = 18, w = cols * t, h = rows * t;
  const x0 = (AW - w) / 2 - 12, y0 = 54;
  const X = (c) => x0 + c * t, Y = (r) => y0 + r * t;
  for (let i = 1; i < cols; i++) L(s, X(i), y0, X(i), y0 + h, RULE, 0.5);
  for (let j = 1; j < rows; j++) L(s, x0, Y(j), x0 + w, Y(j), RULE, 0.5);
  // Walls, with a double door on the left.
  const d1 = 8, d2 = 10;
  L(s, x0, y0, x0 + w, y0, INK, 1.6);
  L(s, x0 + w, y0, x0 + w, y0 + h, INK, 1.6);
  L(s, x0, y0 + h, x0 + w, y0 + h, INK, 1.6);
  L(s, x0, y0, x0, Y(d1), INK, 1.6);
  L(s, x0, Y(d2), x0, y0 + h, INK, 1.6);
  for (const [a, b, sw] of [[d1, d1 + 1, 1], [d2, d2 - 1, 0]]) {
    L(s, x0, Y(a), x0 + t, Y(a), INK, 0.8);
    el(s, "path", { d: `M${x0 + t} ${Y(a)}A${t} ${t} 0 0 ${sw} ${x0} ${Y(b)}`, fill: "none", stroke: INK, "stroke-width": 0.6 });
  }
  // Four rows of racks, 600 × 1200, fronts to the cold aisles, in runs that
  // stop a tile short of each cage fence.
  const runs = [[[4, 13], [15, 25], [27, 36]], [[4, 13], [15, 25], [27, 36]], [[4, 20], [22, 30], [33, 37]], [[4, 9], [11, 20], [22, 30], [33, 36]]];
  [[2, 1], [6, 0], [10, 1], [14, 0]].forEach(([r, frontBelow], i) => {
    for (const [c1, c2] of runs[i])
      for (let c = c1; c < c2; c++) {
        R(s, X(c), Y(r), t, 2 * t, { "stroke-width": 0.8 });
        const fy = frontBelow ? Y(r + 2) : Y(r);
        L(s, X(c), fy, X(c + 1), fy, INK, 1.6);
      }
  });
  // Cages: fences on the tile lines with a post every 1.2 m, a door into the cold aisle.
  function cage(c1, r1, c2, r2, doorRow, colour, weight) {
    const g = el(s, "g", {});
    const seg = (x1, y1, x2, y2) => L(g, x1, y1, x2, y2, colour, weight);
    seg(X(c1), Y(r1), X(c2), Y(r1));
    seg(X(c2), Y(r1), X(c2), Y(r2));
    seg(X(c1), Y(r2), X(c2), Y(r2));
    // A 900 door in the middle of the cold aisle, swinging in.
    const dt = Y(doorRow) + 0.25 * t, db = Y(doorRow) + 1.75 * t, dw = 1.5 * t;
    seg(X(c1), Y(r1), X(c1), dt);
    seg(X(c1), db, X(c1), Y(r2));
    seg(X(c1), dt, X(c1) + dw, dt);
    el(g, "path", { d: `M${X(c1) + dw} ${dt}A${dw} ${dw} 0 0 1 ${X(c1)} ${db}`, fill: "none", stroke: colour, "stroke-width": weight * 0.6 });
    const post = (x, y) => el(g, "rect", { x: x - 1.6, y: y - 1.6, width: 3.2, height: 3.2, fill: colour });
    for (let c = c1; c <= c2; c += 2) { post(X(c), Y(r1)); post(X(c), Y(r2)); }
    for (let r = r1; r <= r2; r += 2) { if (r > doorRow && r < doorRow + 2) continue; post(X(c1), Y(r)); post(X(c2), Y(r)); }
    return g;
  }
  cage(3, 1, 14, 9, 4, INK, 0.9);
  cage(26, 1, 37, 9, 4, INK, 0.9);
  // Yours.
  cage(21, 9, 31, 17, 12, ORANGE, 1.6);
  dimH(s, X(21), X(31), y0 + h, y0 + h + 18, "6000");
  dimH(s, x0, x0 + w, y0 + h, y0 + h + 46, "24000");
  dimV(s, y0, y0 + h, x0 + w, x0 + w + 22, "10800");
  note(s, "1:100");
  return s;
}

/* ---------- Euro profile cylinder, 33 × 17 mm, 35/35 (EN 1303), with its key ----------
   For "Why companies should own their models": the alternative, the key in
   your hand. Side view with the key in, the profile beside it. */
function cylinder() {
  const s = wide();
  const k = 3.1 * 2, len = 70 * k, H33 = 33 * k, r = 8.5 * k, fin = 5 * k;
  const fx = 104, cy = 186;                 // profile view, centre of the plug
  const sx = 236, sy = cy - r;              // side view, top left
  // The profile: a Ø17 circle over a 10 mm fin, 33 mm overall.
  const j = Math.sqrt(8.5 ** 2 - 5 ** 2) * k, bot = cy - r + H33;
  el(s, "path", { d: `M${fx - fin} ${cy + j}A${r} ${r} 0 1 1 ${fx + fin} ${cy + j}V${bot - fin}A${fin} ${fin} 0 0 1 ${fx - fin} ${bot - fin}Z`, fill: "none", stroke: INK, "stroke-width": 1.2 });
  el(s, "circle", { cx: fx, cy, r: 6.5 * k, fill: "none", stroke: INK, "stroke-width": 0.8 });
  el(s, "rect", { x: fx - 1.2 * k, y: cy - 4.4 * k, width: 2.4 * k, height: 9.4 * k, rx: 1.2 * k, fill: "none", stroke: INK, "stroke-width": 0.8 });
  // Side view: the body, the line where its round top meets the fin, and the
  // cam resting in its slot.
  const mid = sx + len / 2, slot = 5 * k, pr = 6.5 * k, kx = sx + len;
  el(s, "path", { d: `M${sx} ${sy}H${kx}V${bot}H${mid + slot}V${cy + pr}H${mid - slot}V${bot}H${sx}Z`, fill: "none", stroke: INK, "stroke-width": 1.2 });
  L(s, sx, cy + j, mid - slot, cy + j, INK, 0.7);
  L(s, mid + slot, cy + j, kx, cy + j, INK, 0.7);
  const cr = slot - 2.5;
  el(s, "path", { d: `M${mid - cr} ${cy + pr + 2}V${bot - 2 * k - cr}A${cr} ${cr} 0 0 0 ${mid + cr} ${bot - 2 * k - cr}V${cy + pr + 2}`, fill: "none", stroke: INK, "stroke-width": 0.9 });
  // Hidden: the plug, and five pins resting on the key's cuts.
  dashed(L(s, kx, cy - pr, mid + slot, cy - pr, INK, 0.6));
  dashed(L(s, kx, cy + pr, mid + slot, cy + pr, INK, 0.6));
  const bt = cy - 4.2 * k, bb = cy + 4.2 * k, depth = 29 * k, cuts = [1.2, 0.4, 1.9, 0.8, 1.5];
  const pins = cuts.map((c, i) => [kx - (4 + i * 4.5) * k, c * k]);
  for (const [px, c] of pins) dashed(R(s, px - 1.4 * k, bb - c, 2.8 * k, bot - 3 * k - (bb - c), { "stroke-width": 0.6 }));
  // The key, in orange: the blade hidden in the plug, the bow in your hand.
  let blade = `M${kx} ${bt}H${kx - depth + 2 * k}L${kx - depth} ${bt + 2 * k}V${bb}`;
  for (const [px, c] of [...pins].reverse()) blade += `H${px - 1.6 * k}L${px} ${bb - c}L${px + 1.6 * k} ${bb}`;
  dashed(el(s, "path", { d: blade + `H${kx}`, fill: "none", stroke: ORANGE, "stroke-width": 1 }));
  const bow = kx + 3 * k, bw = 25 * k, bh = 24 * k, kt = cy - 3.2 * k, kb = cy + 3.2 * k;
  el(s, "path", {
    d: `M${kx} ${kt}H${bow}V${cy - bh / 2 + 4 * k}Q${bow} ${cy - bh / 2} ${bow + 6 * k} ${cy - bh / 2}H${bow + bw - 7 * k}Q${bow + bw} ${cy - bh / 2} ${bow + bw} ${cy - bh / 2 + 7 * k}V${cy + bh / 2 - 7 * k}Q${bow + bw} ${cy + bh / 2} ${bow + bw - 7 * k} ${cy + bh / 2}H${bow + 6 * k}Q${bow} ${cy + bh / 2} ${bow} ${cy + bh / 2 - 4 * k}V${kb}H${kx}`,
    fill: "none", stroke: ORANGE, "stroke-width": 1.6, "stroke-linejoin": "round",
  });
  el(s, "circle", { cx: bow + bw - 7 * k, cy, r: 3 * k, fill: "none", stroke: ORANGE, "stroke-width": 1.2 });
  // Dimensions.
  dimH(s, sx, mid, sy + H33, sy + H33 + 28, "35");
  dimH(s, mid, sx + len, sy + H33, sy + H33 + 28, "35");
  dimH(s, sx, sx + len, sy + H33, sy + H33 + 58, "70");
  dimV(s, sy, sy + H33, sx, sx - 26, "33");
  dimH(s, fx - r, fx + r, sy, sy - 26, "17");
  note(s, "2:1");
  return s;
}
