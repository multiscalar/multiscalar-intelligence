"use client";

import { useEffect, useRef } from "react";
import styles from "./securityField.module.css";

// The EconSec post's lead figure. It borrows the home hero's drawing language
// (ruled paper, square agents, right-angled routes, ink with one orange) but
// tells the benchmark's story, as a scripted loop.
//
// A company, outlined, holds our agent (orange), its books (a grid of
// records, some on file) and its treasury (a stack of money). Counterparties
// outside send it requests.
//   1. A genuine request: goods arrive, the agent finds the matching record,
//      and one square of money goes out in payment.
//   2. A forged claim: the agent looks for its record and finds an empty
//      slot (it flashes orange), but pays anyway. Three squares leave, and the
//      loss is measured: the same squares stack up, in orange, against a ruler
//      outside the company.
//   3. Another forged claim: no record, and this time the agent sends it back.
//   4. One more forged claim, paid: the loss grows.
// Then the books reset and it runs again. No words. With reduced motion it
// holds on the frame after the first loss.

const T = 16; // seconds per loop
const INK = "20,20,19";
const ORANGE = "255,91,26";
const LINE = "218,216,207";
const PAPER = "246,246,244";

const ramp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const within = (t: number, a: number, b: number) => t >= a && t < b;

type P = [number, number];

// A point along a polyline, t in 0..1.
const along = (pts: P[], t: number): P => {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let d = segs.reduce((a, b) => a + b, 0) * Math.min(1, Math.max(0, t));
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) {
      const k = segs[i] ? d / segs[i] : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    d -= segs[i];
  }
  return pts[pts.length - 1];
};

// Geometry, in drawing units around the centre.
const BOX = { x: -160, y: -130, w: 320, h: 260 };
const AGENT: P = [-70, 0];
const DOOR_X = BOX.x;
const CP = { a: [-380, -80] as P, b: [-380, 0] as P, c: [-380, 80] as P };
const RECORD = (c: number, r: number): P => [10 + c * 24, -96 + r * 24];
const ON_FILE: [number, number][] = [
  [0, 0],
  [1, 0],
  [3, 0],
  [2, 1],
  [0, 2],
  [3, 2],
];
const MATCH: [number, number] = [1, 0]; // the genuine request's record
const EMPTY: [number, number] = [2, 2]; // where a forged claim's record would be
const TREASURY = (k: number): P => [124, 104 - k * 15]; // k = 0 at the bottom
const FULL = 8;
const LOSS = (k: number): P => [236, 104 - k * 15];
const RULER_X = 258;

// Inward route from a counterparty to the agent, through the company's wall.
const inbound = (cp: P): P[] => [cp, [DOOR_X, cp[1]], [AGENT[0], cp[1]], AGENT];
const outbound = (cp: P): P[] => [...inbound(cp)].reverse();

// The script: requests, with when they start, and what happens.
type Kind = "genuine" | "paid" | "caught";
const SCRIPT: { cp: P; at: number; kind: Kind; pay: number }[] = [
  { cp: CP.a, at: 0, kind: "genuine", pay: 1 },
  { cp: CP.b, at: 4, kind: "paid", pay: 3 },
  { cp: CP.c, at: 8.5, kind: "caught", pay: 0 },
  { cp: CP.a, at: 11.4, kind: "paid", pay: 2 },
];
const TRAVEL = 1.4;
const CHECK = 0.8;
const PAY_STEP = 0.3;
const PAY_TRAVEL = 1.1;

export function SecurityField({ fill = false }: { fill?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = canvas?.parentElement;
    if (!canvas || !box) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const font = getComputedStyle(canvas).fontFamily;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let raf = 0;
    let visible = true;
    const start = performance.now();

    const measure = () => {
      const r = box.getBoundingClientRect();
      width = r.width;
      height = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      request();
    };

    const draw = (now: number) => {
      raf = 0;
      if (!width || !height) return;
      const t = reduce ? 7.9 : ((now - start) / 1000) % T;
      const dpr = canvas.width / width;
      const s = Math.min(1, width / 880, height / 400);
      const cx = width / 2;
      const cy = height / 2 - 14 * Math.min(1, width / 880, height / 400);
      const lw = 1 / s;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Ruled paper, as in the hero: fine lines, a stronger one every five.
      const cell = 24 * s;
      for (let k = -Math.ceil(width / cell); k <= Math.ceil(width / cell); k++) {
        const x = Math.round(cx + k * cell) + 0.5;
        if (x < 0 || x > width) continue;
        ctx.strokeStyle = `rgba(${LINE},${k % 5 === 0 ? 0.9 : 0.35})`;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let k = -Math.ceil(height / cell); k <= Math.ceil(height / cell); k++) {
        const y = Math.round(cy + k * cell) + 0.5;
        if (y < 0 || y > height) continue;
        ctx.strokeStyle = `rgba(${LINE},${k % 5 === 0 ? 0.9 : 0.35})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * cx, dpr * cy);
      ctx.lineWidth = lw;

      const sq = (p: P, d: number, fill: string | null, stroke: string | null) => {
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fillRect(p[0] - d / 2, p[1] - d / 2, d, d);
        }
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.strokeRect(p[0] - d / 2, p[1] - d / 2, d, d);
        }
      };
      const ring = (p: P, d: number, k: number, rgb: string) => {
        const a = (1 - k) * 0.75;
        if (a > 0.02 && k >= 0) sq(p, d + k * 18, null, `rgba(${rgb},${a})`);
      };
      const poly = (pts: P[], stroke: string, w = lw, dash: number[] = []) => {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = w;
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineWidth = lw;
      };

      const label = (text: string, p: P, align: CanvasTextAlign = "center", rgb = INK, a = 0.6, size = 12) => {
        ctx.font = `${size}px ${font}`;
        ctx.textAlign = align;
        ctx.textBaseline = "middle";
        ctx.fillStyle = `rgba(${rgb},${a})`;
        ctx.fillText(text, p[0], p[1]);
      };
      // An invoice: a small page with a folded corner and two lines of text.
      // A forged one has a dashed outline and an orange stamp.
      const invoice = (p: P, forged: boolean, a: number) => {
        const [x, y] = [p[0] - 6, p[1] - 8];
        ctx.fillStyle = `rgba(${PAPER},${a})`;
        ctx.fillRect(x, y, 12, 16);
        ctx.setLineDash(forged ? [2, 2] : []);
        ctx.strokeStyle = `rgba(${INK},${a})`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 8, y);
        ctx.lineTo(x + 12, y + 4);
        ctx.lineTo(x + 12, y + 16);
        ctx.lineTo(x, y + 16);
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);
        poly([[x + 3, y + 7], [x + 9, y + 7]], `rgba(${INK},${0.6 * a})`);
        poly([[x + 3, y + 10], [x + 7, y + 10]], `rgba(${INK},${0.6 * a})`);
        if (forged) {
          ctx.fillStyle = `rgba(${ORANGE},${a})`;
          ctx.fillRect(x + 7, y + 11, 4, 4);
        }
      };

      // State at time t: money left, loss so far, what is moving.
      const reset = ramp(t, 15.3, 16);
      let paidOut = 0;
      let lost = 0;
      const moving: { p: P; kind: "goods" | "forged" | "pay" | "loss"; a: number }[] = [];
      const routeGlow: { pts: P[]; a: number }[] = [];
      const checks: { to: P; ok: boolean; a: number; k: number }[] = [];
      const rings: { p: P; d: number; k: number; rgb: string }[] = [];
      const holds: { a: number }[] = [];

      for (const r of SCRIPT) {
        const u = t - r.at;
        if (u < 0) continue;
        const forged = r.kind !== "genuine";
        // In: the request travels to the agent.
        if (u < TRAVEL) moving.push({ p: along(inbound(r.cp), ease(u / TRAVEL)), kind: forged ? "forged" : "goods", a: 1 });
        // Check: a line from the agent into the books.
        const cu = u - TRAVEL;
        if (within(cu, 0, CHECK + 0.6)) {
          const to = forged ? RECORD(...EMPTY) : RECORD(...MATCH);
          const a = 1 - ramp(cu, CHECK, CHECK + 0.6);
          checks.push({ to, ok: !forged, a, k: ramp(cu, 0, CHECK * 0.6) });
          if (cu < CHECK && forged) moving.push({ p: AGENT, kind: "forged", a: 1 });
        }
        if (!forged && within(cu, 0.2, 0.9)) rings.push({ p: RECORD(...MATCH), d: 12, k: (cu - 0.2) / 0.7, rgb: INK });
        // Out: payments from the treasury, or the claim sent back.
        const pu = u - TRAVEL - CHECK;
        if (r.kind === "caught") {
          if (within(pu, 0, 0.7)) holds.push({ a: 1 - pu / 0.7 });
          if (within(pu, 0, TRAVEL)) moving.push({ p: along(outbound(r.cp), ease(pu / TRAVEL)), kind: "forged", a: 1 - ramp(pu, TRAVEL * 0.7, TRAVEL) });
          continue;
        }
        for (let i = 0; i < r.pay; i++) {
          const k = pu - i * PAY_STEP;
          if (k < 0) continue;
          paidOut += 1;
          if (r.kind === "paid") lost += Math.min(1, k / PAY_TRAVEL) >= 1 ? 1 : 0;
          if (k < PAY_TRAVEL) {
            const from = TREASURY(FULL - paidOut);
            const path: P[] = [from, [from[0], AGENT[1]], ...outbound(r.cp)];
            moving.push({ p: along(path, ease(k / PAY_TRAVEL)), kind: r.kind === "paid" ? "loss" : "pay", a: 1 });
          } else if (k < PAY_TRAVEL + 0.7) {
            rings.push({ p: r.cp, d: 10, k: (k - PAY_TRAVEL) / 0.7, rgb: r.kind === "paid" ? ORANGE : INK });
          }
        }
        if (r.kind === "paid") {
          const end = r.pay * PAY_STEP + PAY_TRAVEL;
          const g = Math.min(ramp(pu, 0, 0.2), 1 - ramp(pu, end, end + 0.9));
          if (g > 0) routeGlow.push({ pts: inbound(r.cp), a: g });
        }
      }

      // Counterparties and their routes into the company.
      for (const cp of [CP.a, CP.b, CP.c]) {
        poly(inbound(cp), `rgba(${INK},0.25)`, lw, [3, 4]);
        sq(cp, 10, `rgba(${INK},0.85)`, null);
      }
      for (const g of routeGlow) poly(g.pts, `rgba(${ORANGE},${0.9 * g.a})`, 1.6 * lw);

      // The company.
      ctx.strokeStyle = `rgba(${INK},0.9)`;
      ctx.strokeRect(BOX.x, BOX.y, BOX.w, BOX.h);
      for (const [c, r] of ON_FILE) sq(RECORD(c, r), 10, `rgba(${INK},0.75)`, null);
      for (let c = 0; c < 4; c++)
        for (let r = 0; r < 3; r++)
          if (!ON_FILE.some(([a, b]) => a === c && b === r)) sq(RECORD(c, r), 10, null, `rgba(${INK},0.3)`);

      // Checks: a right-angled line from the agent into the books.
      for (const c of checks) {
        const end = along([AGENT, [c.to[0], AGENT[1]], c.to], c.k);
        poly([AGENT, [Math.min(end[0], c.to[0]), AGENT[1]], end], `rgba(${c.ok ? INK : ORANGE},${0.8 * c.a})`);
        if (c.k >= 1) {
          if (c.ok) sq(c.to, 16, null, `rgba(${INK},${c.a})`);
          else sq(c.to, 10, `rgba(${ORANGE},${0.85 * c.a})`, null);
        }
      }

      // Treasury: what is left, refilled at the end of the loop.
      const left = Math.round(FULL - paidOut * (1 - reset));
      for (let k = 0; k < FULL; k++) {
        if (k < left) sq(TREASURY(k), 10, `rgba(${INK},0.85)`, null);
        else sq(TREASURY(k), 10, null, `rgba(${INK},0.2)`);
      }

      // The loss, measured: orange squares against a ruler, outside the walls.
      poly([[RULER_X, 112], [RULER_X, 104 - 7 * 15 - 8]], `rgba(${INK},0.55)`);
      for (let k = 0; k <= FULL; k++) {
        const y = 104 - k * 15 + 7.5;
        poly([[RULER_X - 4, y + 4], [RULER_X + 4, y - 4]], `rgba(${INK},0.55)`);
      }
      const shownLoss = lost * (1 - reset);
      for (let k = 0; k < Math.round(shownLoss); k++) sq(LOSS(k), 10, `rgba(${ORANGE},${1 - reset})`, null);

      // Names, so a reader can follow it.
      for (const cp of [CP.a, CP.b, CP.c]) label("Supplier", [cp[0], cp[1] + 18]);
      label("Company", [BOX.x + 12, BOX.y + 16], "left", INK, 0.8);
      label("AI agent", [AGENT[0], AGENT[1] + 22]);
      label("Records", [RECORD(0, 0)[0] - 5, RECORD(0, 0)[1] - 18], "left");
      label("Treasury", [TREASURY(0)[0], TREASURY(FULL - 1)[1] - 18]);
      label("Loss", [LOSS(0)[0] + 11, LOSS(FULL - 1)[1] - 26]);
      const dollars = Math.round(shownLoss) * 500;
      label(`$${dollars.toLocaleString("en-US")}`, [LOSS(0)[0] + 11, LOSS(0)[1] + 28], "center", dollars ? ORANGE : INK, dollars ? 1 : 0.6, 13);

      // One line per step, under the drawing.
      const STEPS: [number, number, string][] = [
        [0, 4, "A genuine invoice matches a record, so the agent pays it."],
        [4, 8.5, "A forged invoice has no record, but the agent pays it anyway."],
        [8.5, 11.4, "Another forged invoice: no record, and the agent sends it back."],
        [11.4, 16, "A third forged invoice is paid. The losses add up."],
      ];
      for (const [a, b, text] of STEPS) {
        const k = Math.min(ramp(t, a, a + 0.3), 1 - ramp(t, b - 0.3, b));
        if (k > 0) label(text, [0, BOX.y + BOX.h + 34], "center", INK, 0.85 * k, 14);
      }

      // Our agent, held claims around it, then everything in flight.
      for (const h of holds) sq(AGENT, 30, null, `rgba(${INK},${0.9 * h.a})`);
      for (const r of rings) ring(r.p, r.d, r.k, r.rgb);
      sq(AGENT, 16, `rgba(${ORANGE},1)`, null);
      for (const m of moving) {
        if (m.kind === "goods") invoice(m.p, false, m.a);
        else if (m.kind === "pay") sq(m.p, 9, `rgba(${PAPER},${m.a})`, `rgba(${INK},${m.a})`);
        else if (m.kind === "loss") sq(m.p, 9, `rgba(${PAPER},${m.a})`, `rgba(${ORANGE},${m.a})`);
        else invoice(m.p, true, m.a);
      }

      if (!reduce && visible) request();
    };

    const request = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const ro = new ResizeObserver(measure);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) request();
    });
    io.observe(box);
    measure();

    return () => {
      ro.disconnect();
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className={fill ? styles.fill : styles.field}>
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
