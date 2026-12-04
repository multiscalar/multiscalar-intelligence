"use client";

import { useEffect, useRef } from "react";
import styles from "./securityField.module.css";

// The EconSec post's lead figure, in the home hero's language (EconomyField):
// ruled paper, agents as small squares, trades along right-angled routes,
// goods as filled squares, payments as hollow ones, a square ring when a
// trade settles. Our agent is the orange one at the centre.
//
// The economy around it trades on its own, faintly. Our agent trades with a
// few counterparties. Most are honest: the goods arrive, our agent settles
// and pays. Now and then a counterparty sends a forged claim instead (an
// empty square, struck through). Sometimes our agent checks it and it stops
// at the agent's edge. Sometimes it pays anyway: the payment goes out with
// nothing in return, and the route burns orange. No words; it loops forever.
// With reduced motion it holds still.

const CELL = 28;
const INK = "20,20,19";
const ORANGE = "255,91,26";
const LINE = "218,216,207";

const hash = (a: number, b: number, c = 0) => {
  let h = Math.imul(a ^ 0x9e3779b9, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
};
const unit = (h: number) => h / 4294967296;
const frac = (v: number) => v - Math.floor(v);
const ramp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Agent = { i: number; j: number; d: number };
type Link = { a: Agent; b: Agent; phase: number; speed: number };

// Where our counterparties sit, in cells from our agent.
const COUNTERPARTIES: [number, number][] = [
  [-5, -2],
  [4, -3],
  [7, 1],
  [-4, 3],
  [2, 4],
  [-9, 0],
  [10, -2],
];

export function SecurityField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = canvas?.parentElement;
    if (!canvas || !box) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let clock = reduce ? 4.2 : 0;

    let agents: Agent[] = [];
    let background: Link[] = [];
    let ours: Link[] = [];
    const me: Agent = { i: 0, j: 0, d: 11 };

    const build = () => {
      const ci = Math.ceil(width / CELL / 2) + 1;
      const cj = Math.ceil(height / CELL / 2) + 1;
      const cps = new Map<string, Agent>();
      for (const [i, j] of COUNTERPARTIES) {
        if (Math.abs(i) < ci - 1 && Math.abs(j) < cj - 1) cps.set(`${i},${j}`, { i, j, d: 6 });
      }
      agents = [];
      const at = new Map<string, Agent>();
      for (let j = -cj; j <= cj; j++) {
        for (let i = -ci; i <= ci; i++) {
          if (i === 0 && j === 0) continue;
          const key = `${i},${j}`;
          const cp = cps.get(key);
          if (cp) {
            agents.push(cp);
            continue;
          }
          const s = hash(i + 5000, j + 5000);
          if (unit(s) > 0.22) continue;
          const a = { i, j, d: 2 + Math.pow(unit(hash(s, 1)), 2) * 5 };
          agents.push(a);
          at.set(key, a);
        }
      }
      background = [];
      for (const a of at.values()) {
        const s = hash(a.i + 5000, a.j + 5000, 7);
        if (unit(s) > 0.3) continue;
        const b = at.get(`${a.i + ((s % 7) - 3)},${a.j + (((s >>> 4) % 7) - 3)}`);
        if (!b || b === a) continue;
        background.push({ a, b, phase: unit(hash(s, 2)), speed: 0.6 + unit(hash(s, 3)) * 0.6 });
      }
      ours = [...cps.values()].map((b, k) => ({
        a: me,
        b,
        phase: unit(hash(k, 11)),
        speed: 0.75 + unit(hash(k, 12)) * 0.4,
      }));
    };

    const measure = () => {
      const r = box.getBoundingClientRect();
      width = r.width;
      height = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      request();
    };

    const draw = (now: number) => {
      raf = 0;
      if (!width || !height) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduce) clock += dt;

      const cx = Math.round(width / 2);
      const cy = Math.round(height / 2);
      const X = (a: Agent) => cx + a.i * CELL;
      const Y = (a: Agent) => cy + a.j * CELL;

      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;

      // Ruled paper: a major line every five cells, through our agent.
      for (let k = -Math.ceil(width / CELL); k <= Math.ceil(width / CELL); k++) {
        const x = cx + k * CELL + CELL / 2 + 0.5;
        if (x < 0 || x > width) continue;
        ctx.strokeStyle = `rgba(${LINE},${(k + 1000) % 5 === 2 ? 0.95 : 0.4})`;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let k = -Math.ceil(height / CELL); k <= Math.ceil(height / CELL); k++) {
        const y = cy + k * CELL + CELL / 2 + 0.5;
        if (y < 0 || y > height) continue;
        ctx.strokeStyle = `rgba(${LINE},${(k + 1000) % 5 === 2 ? 0.95 : 0.4})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const route = (l: Link) => {
        const ax = X(l.a);
        const ay = Y(l.a);
        const bx = X(l.b);
        const by = Y(l.b);
        const dx = bx - ax;
        const dy = by - ay;
        const len = Math.abs(dx) + Math.abs(dy);
        // From a (t = 0) to b (t = 1): along x first, then y.
        const at = (t: number): [number, number] => {
          const along = t * len;
          return along <= Math.abs(dx)
            ? [ax + Math.sign(dx) * along, ay]
            : [bx, ay + Math.sign(dy) * (along - Math.abs(dx))];
        };
        return { ax, ay, bx, by, at };
      };

      const square = (x: number, y: number, d: number, fill: string | null, stroke: string | null) => {
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fillRect(x - d / 2, y - d / 2, d, d);
        }
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.strokeRect(Math.round(x - d / 2) + 0.5, Math.round(y - d / 2) + 0.5, Math.round(d) - 1, Math.round(d) - 1);
        }
      };
      const ring = (x: number, y: number, d: number, k: number, rgb: string, a: number) => {
        const alpha = a * (1 - k) * 0.7;
        if (alpha > 0.02) square(x, y, d + k * 16, null, `rgba(${rgb},${alpha})`);
      };

      // The economy around us: faint, honest trade.
      for (const l of background) {
        const r = route(l);
        ctx.strokeStyle = `rgba(${INK},0.1)`;
        ctx.beginPath();
        ctx.moveTo(r.ax, r.ay);
        ctx.lineTo(r.bx, r.ay);
        ctx.lineTo(r.bx, r.by);
        ctx.stroke();
        const u = frac(clock * l.speed * 0.1 + l.phase) * 3.6;
        if (u < 1) {
          const [x, y] = r.at(ease(u));
          square(x, y, 3, `rgba(${INK},0.45)`, null);
        } else if (u < 1.7) ring(r.bx, r.by, 4, (u - 1) / 0.7, INK, 0.4);
        else if (u < 2.7) {
          const [x, y] = r.at(1 - ease(u - 1.7));
          square(x, y, 4, null, `rgba(${INK},0.45)`);
        } else if (u < 3.4) ring(r.ax, r.ay, 4, (u - 2.7) / 0.7, INK, 0.4);
      }

      for (const a of agents) square(X(a), Y(a), a.d, `rgba(${INK},0.72)`, null);

      // Our trades. Each round a counterparty is honest or not, and a forged
      // claim is either caught or paid.
      for (const [k, l] of ours.entries()) {
        const r = route(l);
        const v = clock * l.speed * 0.1 + l.phase;
        const round = Math.floor(v);
        const u = frac(v) * 3.6;
        const forged = unit(hash(k, round, 21)) < 0.38;
        const paid = forged && unit(hash(k, round, 22)) < 0.6;
        const burning = paid && u >= 1.7 && u < 3.4;
        const burn = burning ? Math.min(ramp(u, 1.7, 1.9), 1 - ramp(u, 3.0, 3.4)) : 0;

        ctx.strokeStyle = `rgba(${INK},0.28)`;
        ctx.beginPath();
        ctx.moveTo(r.ax, r.ay);
        ctx.lineTo(r.bx, r.ay);
        ctx.lineTo(r.bx, r.by);
        ctx.stroke();
        if (burn > 0) {
          ctx.strokeStyle = `rgba(${ORANGE},${0.85 * burn})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.lineWidth = 1;
        }

        if (u < 1) {
          // In from the counterparty: goods, or a forged claim.
          const [x, y] = r.at(1 - ease(u));
          if (forged) {
            square(x, y, 7, `rgba(246,246,244,1)`, `rgba(${INK},0.9)`);
            ctx.strokeStyle = `rgba(${INK},0.9)`;
            ctx.beginPath();
            ctx.moveTo(x - 3, y + 3);
            ctx.lineTo(x + 3, y - 3);
            ctx.stroke();
          } else square(x, y, 6, `rgba(${INK},0.9)`, null);
        } else if (u < 1.7) {
          // Our agent checks what arrived.
          const k2 = (u - 1) / 0.7;
          if (forged && !paid) {
            // Caught: the claim holds at the agent's edge and goes.
            const a = 1 - ramp(k2, 0.3, 1);
            const [x, y] = r.at(0.0);
            const off = 14;
            const dirx = Math.sign(r.bx - r.ax) || 0;
            const diry = dirx === 0 ? Math.sign(r.by - r.ay) : 0;
            square(x + dirx * off, y + diry * off, 7, `rgba(246,246,244,${a})`, `rgba(${INK},${0.9 * a})`);
            square(x, y, me.d + 8, null, `rgba(${INK},${0.8 * (1 - k2)})`);
          } else ring(r.ax, r.ay, me.d, k2 / 0.6 > 1 ? 1 : k2 / 0.6, ORANGE, 1);
        } else if (u < 2.7) {
          // Out to the counterparty: our payment, unless the claim was caught.
          if (!forged || paid) {
            const [x, y] = r.at(ease(u - 1.7));
            square(x, y, 7, null, `rgba(${ORANGE},1)`);
          }
        } else if (u < 3.4) {
          if (!forged || paid) ring(r.bx, r.by, l.b.d, Math.min(1, (u - 2.7) / 0.42), ORANGE, paid ? 1 : 0.8);
        }
      }

      // Our agent, last, on top.
      square(cx, cy, me.d, `rgba(${ORANGE},1)`, null);

      if (!reduce && visible) request();
    };

    const request = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const ro = new ResizeObserver(measure);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        last = performance.now();
        request();
      }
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
    <div className={styles.field}>
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
