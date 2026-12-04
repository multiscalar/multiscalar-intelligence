"use client";

import { useEffect, useRef } from "react";
import styles from "./site.module.css";

// The machine economy, scaling (the home hero's drawing). One orange agent,
// the pixel from the logo, sits at the centre. Now and then the view pulls
// back one level:
// the agent turns out to be one cell of a five-by-five economy of agents
// trading with each other, and that economy is one cell of a larger one, and
// so on without end. Every scale is drawn on the same ruled paper, its grid
// lines fading in as they open up, so several scales trade at once: small
// packets between small agents inside large cells whose own agents trade.
//
// The world is self-similar: each cell splits into 5 × 5, and the view pulls
// back around the centre, which is the centre of the centre cell at every
// scale. After one level (×5) the root moves up one, so the drawing never
// repeats and never runs out.
//
// Each trade is an exchange: the goods (a filled square) travel to the
// buyer, a ring marks it settled, the payment (a hollow square) travels back,
// and the seller settles too. Agents arrive and leave over time. Pointing at
// an agent lights up its routes and its counterparties.
//
// The motion is kept calm: the view holds still most of the time, then takes
// one slow, eased step back, never a constant zoom. Trades are few and slow.
// Pointing at the drawing slows it further. With reduced motion it holds
// still.

const N = 5; // cells per side at each level
const CENTRE = 2; // the centre cell's index
const HOLD_S = 9; // seconds the view rests at each level
const MOVE_S = 5; // seconds to step back one level
const LEVEL_S = HOLD_S + MOVE_S;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const INK = "20,20,19";
const ORANGE = "255,91,26";
const LINE = "218,216,207"; // the site's --line

const ramp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const frac = (v: number) => v - Math.floor(v);
// In fast, hold, out slowly: for receipts.
const fade = (k: number) => ramp(k, 0, 0.12) * (1 - ramp(k, 0.7, 1));

const hash = (a: number, b: number, c = 0) => {
  let h = Math.imul(a ^ 0x9e3779b9, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
};
const unit = (h: number) => h / 4294967296;

// Not every cell holds an agent, and agents differ in size: a few large ones
// among many small, as in any economy. The spine is always occupied.
const occupied = (seed: number, spine: boolean) => spine || unit(hash(seed, 5, 5)) < 0.58;
const wealth = (seed: number) => Math.pow(unit(hash(seed, 6, 6)), 2.2);
const childSeed = (seed: number, i: number, j: number) => hash(seed, i, j);

// What businesses, run by agents, sell each other: everyday trade, with a
// typical price in dollars.
const GOODS: [string, number][] = [
  ["wholesale order", 840],
  ["freight", 320],
  ["invoice", 1250],
  ["insurance cover", 96],
  ["ad placement", 45],
  ["legal review", 180],
  ["raw materials", 2400],
  ["payroll run", 60],
  ["electricity", 38],
  ["office lease", 3200],
  ["hotel booking", 140],
  ["spare parts", 75],
  ["translation", 0.03],
  ["market data", 12],
  ["inference", 0.002],
  ["delivery slot", 9],
];
const ROLES = [
  "Retailer",
  "Wholesaler",
  "Manufacturer",
  "Freight carrier",
  "Bank",
  "Insurer",
  "Law firm",
  "Ad agency",
  "Utility",
  "Accountant",
  "Travel agency",
  "Repair shop",
  "Marketplace",
  "Compute provider",
];
const dollars = (v: number) =>
  `$${v < 0.01 ? v.toFixed(4) : v < 1 ? v.toFixed(3) : v < 100 ? v.toFixed(2) : Math.round(v).toLocaleString("en")}`;

type Link = {
  a: number;
  b: number;
  phase: number;
  speed: number;
  back: boolean;
  good: string;
  price: string;
  receipt: boolean; // whether this trade shows its receipts
};

// The trades inside one cell: links between some of its 25 agents, each
// carrying a packet back and forth. On the spine (the cells holding the
// centre agent), the centre agent always trades.
function linksOf(seed: number, spine: boolean): Link[] {
  const n = 4 + (seed % 3);
  const live = (c: number) => {
    const i = c % N;
    const j = Math.floor(c / N);
    const centre = spine && i === CENTRE && j === CENTRE;
    return occupied(centre ? 0 : childSeed(seed, i, j), centre);
  };
  const out: Link[] = [];
  for (let k = 0; k < n; k++) {
    const h1 = hash(seed, k, 1);
    const h2 = hash(seed, k, 2);
    const a = spine && k < 2 ? CENTRE * N + CENTRE : h1 % (N * N);
    const ai = a % N;
    const aj = Math.floor(a / N);
    // A partner one to three cells away, not itself.
    const bi = Math.min(N - 1, Math.max(0, ai + ((h2 % 7) - 3)));
    const bj = Math.min(N - 1, Math.max(0, aj + (((h2 >>> 3) % 7) - 3)));
    const b = bj * N + bi;
    if (b === a || !live(a) || !live(b)) continue;
    const [good, base] = GOODS[hash(seed, k, 5) % GOODS.length];
    out.push({
      a,
      b,
      phase: unit(hash(seed, k, 3)),
      speed: 0.7 + unit(hash(seed, k, 4)) * 0.6,
      back: (h2 & 64) > 0,
      good,
      price: dollars(base * (0.5 + unit(hash(seed, k, 6)) * 1.2)),
      receipt: (spine && k < 2) || unit(hash(seed, k, 7)) < 0.45,
    });
  }
  return out;
}

export default function EconomyField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = canvas?.parentElement;
    if (!canvas || !box) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const font = getComputedStyle(canvas).fontFamily;
    let width = 0;
    let height = 0;
    let raf = 0;
    let visible = true;
    let last = performance.now();

    // The clock runs slower while pointed at; `rate` eases toward `want`.
    let clock = 0;
    let rate = 1;
    let want = 1;
    let depth = 0;
    let level = 0; // seconds into the current level
    // Seeds down the spine: spine[0] is the root, spine[k + 1] its centre
    // child. Moving the root up one level puts a new seed in front.
    const spine: number[] = [hash(7, 7, 7)];
    const spineSeed = (k: number) => {
      while (spine.length <= k) spine.push(hash(spine[spine.length - 1], CENTRE, CENTRE));
      return spine[k];
    };

    // Agents come and go: each is present for most of a long cycle of its
    // own, fading in (with a ring) and out. The spine's agent stays.
    const CHURN_S = 46;
    const cycleOf = (seed: number) => frac(clock / CHURN_S + unit(hash(seed, 8, 8)));
    const life = (seed: number, onSpine: boolean) => {
      if (onSpine || reduce) return 1;
      const t = cycleOf(seed);
      return ramp(t, 0, 0.03) * (1 - ramp(t, 0.8, 0.84));
    };
    // How far through its arrival ring a new agent is, or -1.
    const arrival = (seed: number, onSpine: boolean) => {
      if (onSpine || reduce) return -1;
      const t = cycleOf(seed);
      return t < 0.05 ? t / 0.05 : -1;
    };
    let pointer: { x: number; y: number } | null = null;

    const measure = () => {
      const r = box.getBoundingClientRect();
      width = r.width;
      height = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      request();
    };

    const draw = (now: number) => {
      raf = 0;
      if (!width || !height) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduce) {
        rate += (want - rate) * Math.min(1, dt * 4);
        clock += dt * rate;
        level += dt * rate;
        if (level >= LEVEL_S) {
          level -= LEVEL_S;
          // The root moves up: a new parent whose centre child is the old root.
          spine.unshift(hash(spine[0], depth + 1, 99));
          if (spine.length > 8) spine.length = 8;
          depth += 1;
        }
      }

      // 0 while holding, then eased 0 → 1 across the step back.
      const p = reduce ? 0.45 : level < HOLD_S ? 0 : ease((level - HOLD_S) / MOVE_S);
      const L = Math.max(width, height);
      // The root's size on screen: from 5L (its centre cell fills the view)
      // down to L (the whole root fills it).
      const root = L * Math.pow(N, 1 - p);
      const cx = width / 2;
      const cy = height / 2;

      ctx.clearRect(0, 0, width, height);

      const ALPHAS = 8;
      const paths = () => Array.from({ length: ALPHAS }, () => new Path2D());
      const grid = paths();
      const dots = paths();
      const routes = paths();
      const goods = paths(); // filled: what is sold
      const coins = paths(); // hollow: the payment coming back
      const rings = paths(); // a settled trade, or an agent arriving
      const bucket = (a: number) => Math.min(ALPHAS - 1, Math.floor(a * ALPHAS));
      const hotRoutes = new Path2D();
      const hotAgents = new Path2D();
      const orange: { x: number; y: number; d: number; a: number; hollow?: boolean }[] = [];
      // Receipts beside a settling trade: what the buyer got, or what the
      // seller was paid.
      const receipts: { x: number; y: number; text: string; a: number; mine: boolean }[] = [];
      // The agent nearest the pointer, for its card.
      let near: { x: number; y: number; d: number; seed: number; dist: number; mine: boolean } | null = null;

      // An expanding hollow square: a trade settling, or an agent arriving.
      const ring = (x: number, y: number, d: number, k: number, a: number, mine: boolean) => {
        const r = d + k * 14;
        const alpha = a * (1 - k) * 0.7;
        if (alpha < 0.02) return;
        if (mine) orange.push({ x, y, d: r, a: alpha, hollow: true });
        else rings[bucket(alpha)].rect(x - r / 2, y - r / 2, r, r);
      };

      const visit = (k: number, x: number, y: number, c: number, seed: number, onSpine: boolean) => {
        if (x > width || y > height || x + c < 0 || y + c < 0) return;
        const child = c / N;

        // The cell's own agent, while the cell is small enough to read as one.
        if (c >= 7 && c < 110 && occupied(seed, onSpine)) {
          const live = life(seed, onSpine);
          const a = ramp(c, 7, 16) * (1 - ramp(c, 48, 110)) * live;
          if (a > 0.02) {
            const w = onSpine ? 0.7 : wealth(seed);
            const d = Math.min(14, Math.max(2, c * (0.08 + 0.16 * w)));
            const ax = x + c / 2;
            const ay = y + c / 2;
            if (onSpine) orange.push({ x: ax, y: ay, d, a });
            else dots[bucket(a)].rect(ax - d / 2, ay - d / 2, d, d);
            if (pointer && a > 0.5 && c >= 20) {
              const dist = Math.hypot(pointer.x - ax, pointer.y - ay);
              if (dist < Math.max(16, c * 0.35) && (!near || dist < near.dist))
                near = { x: ax, y: ay, d, seed, dist, mine: onSpine };
            }
            // A new agent arrives with a ring.
            const born = arrival(seed, onSpine);
            if (born >= 0 && c >= 20) ring(ax, ay, d, born, a, false);
          }
        }

        if (child < 7) return;

        // The ruled lines between its children.
        if (child >= 16) {
          const a = ramp(child, 16, 90);
          const path = grid[bucket(a)];
          for (let i = 1; i < N; i++) {
            const gx = Math.round(x + i * child) + 0.5;
            const gy = Math.round(y + i * child) + 0.5;
            path.moveTo(gx, Math.max(0, y));
            path.lineTo(gx, Math.min(height, y + c));
            path.moveTo(Math.max(0, x), gy);
            path.lineTo(Math.min(width, x + c), gy);
          }
        }

        // The trades between its children, while they are a readable size.
        if (child >= 16 && child < 320) {
          const shown = ramp(child, 16, 36) * (1 - ramp(child, 180, 320));
          if (shown > 0.02) {
            const d = Math.min(6, Math.max(2.5, child * 0.06));
            const seedOf = (idx: number) => {
              const i = idx % N;
              const j = Math.floor(idx / N);
              const centre = onSpine && i === CENTRE && j === CENTRE;
              return { s: centre ? spineSeed(k + 1) : childSeed(seed, i, j), centre };
            };
            const reach = Math.max(18, child * 0.4);
            for (const l of linksOf(seed, onSpine)) {
              const A = seedOf(l.a);
              const B = seedOf(l.b);
              const both = Math.min(life(A.s, A.centre), life(B.s, B.centre));
              if (both < 0.3) continue;
              const a = shown * ramp(both, 0.3, 1);
              const ax = x + ((l.a % N) + 0.5) * child;
              const ay = y + (Math.floor(l.a / N) + 0.5) * child;
              const bx = x + ((l.b % N) + 0.5) * child;
              const by = y + (Math.floor(l.b / N) + 0.5) * child;
              const dx = bx - ax;
              const dy = by - ay;
              const len = Math.abs(dx) + Math.abs(dy);
              // A point along the route, t = 0 at A and 1 at B: across, then down.
              const at = (t: number): [number, number] => {
                const along = t * len;
                return along <= Math.abs(dx)
                  ? [ax + Math.sign(dx) * along, ay]
                  : [bx, ay + Math.sign(dy) * (along - Math.abs(dx))];
              };

              const hot =
                pointer !== null &&
                (Math.hypot(pointer.x - ax, pointer.y - ay) < reach ||
                  Math.hypot(pointer.x - bx, pointer.y - by) < reach);
              const route = hot ? hotRoutes : routes[bucket(a)];
              route.moveTo(ax, ay);
              route.lineTo(bx, ay);
              route.lineTo(bx, by);
              if (hot) {
                hotAgents.rect(ax - d - 3, ay - d - 3, 2 * d + 6, 2 * d + 6);
                hotAgents.rect(bx - d - 3, by - d - 3, 2 * d + 6, 2 * d + 6);
              }

              // One exchange: the goods go from seller to buyer, the trade
              // settles, the payment comes back, the seller settles; a rest.
              // Phases: goods out 0–1, buyer settles 1–1.7, payment back
              // 1.7–2.7, seller settles 2.7–3.4, a rest to 3.6.
              const u = frac(clock * l.speed * 0.1 + l.phase) * 3.6;
              const say = l.receipt && child >= 26;
              const fromA = !l.back; // A sells
              const sell = (t: number) => at(fromA ? t : 1 - t);
              const buyer: [number, number] = fromA ? [bx, by] : [ax, ay];
              const seller: [number, number] = fromA ? [ax, ay] : [bx, by];
              const mine = onSpine && (l.a === CENTRE * N + CENTRE || l.b === CENTRE * N + CENTRE);
              const ga = hot ? 1 : a;
              if (u < 1) {
                const [px, py] = sell(ease(u));
                if (mine) orange.push({ x: px, y: py, d, a: ga });
                else goods[bucket(ga)].rect(px - d / 2, py - d / 2, d, d);
              } else if (u < 1.7) {
                const k2 = (u - 1) / 0.7;
                if (k2 < 0.6) ring(buyer[0], buyer[1], d, k2 / 0.6, ga, mine);
                if (say) receipts.push({ x: buyer[0], y: buyer[1], text: l.good, a: ga * fade(k2), mine });
              } else if (u < 2.7) {
                const [px, py] = sell(1 - ease(u - 1.7));
                if (mine) orange.push({ x: px, y: py, d, a: ga, hollow: true });
                else coins[bucket(ga)].rect(px - d / 2 + 0.5, py - d / 2 + 0.5, d - 1, d - 1);
              } else if (u < 3.4) {
                const k2 = (u - 2.7) / 0.7;
                if (k2 < 0.6) ring(seller[0], seller[1], d, k2 / 0.6, ga, mine);
                if (say) receipts.push({ x: seller[0], y: seller[1], text: `+${l.price}`, a: ga * fade(k2), mine });
              }
            }
          }
        }

        for (let j = 0; j < N; j++) {
          for (let i = 0; i < N; i++) {
            const centre = onSpine && i === CENTRE && j === CENTRE;
            visit(
              k + 1,
              x + i * child,
              y + j * child,
              child,
              centre ? spineSeed(k + 1) : childSeed(seed, i, j),
              centre,
            );
          }
        }
      };

      visit(0, cx - root / 2, cy - root / 2, root, spineSeed(0), true);

      const level8 = (i: number) => (i + 0.5) / ALPHAS;
      ctx.lineWidth = 1;
      grid.forEach((path, i) => {
        ctx.strokeStyle = `rgba(${LINE},${level8(i)})`;
        ctx.stroke(path);
      });
      routes.forEach((path, i) => {
        ctx.strokeStyle = `rgba(${INK},${level8(i) * 0.22})`;
        ctx.stroke(path);
      });
      ctx.strokeStyle = `rgba(${INK},0.6)`;
      ctx.stroke(hotRoutes);
      ctx.strokeStyle = `rgba(${INK},0.45)`;
      ctx.stroke(hotAgents);
      dots.forEach((path, i) => {
        ctx.fillStyle = `rgba(${INK},${level8(i) * 0.78})`;
        ctx.fill(path);
      });
      goods.forEach((path, i) => {
        ctx.fillStyle = `rgba(${INK},${level8(i) * 0.9})`;
        ctx.fill(path);
      });
      coins.forEach((path, i) => {
        ctx.strokeStyle = `rgba(${INK},${level8(i) * 0.9})`;
        ctx.stroke(path);
      });
      rings.forEach((path, i) => {
        ctx.strokeStyle = `rgba(${INK},${level8(i)})`;
        ctx.stroke(path);
      });
      // Receipts: small type on a paper patch, beside the agent.
      ctx.font = `11px ${font}`;
      ctx.textBaseline = "middle";
      for (const r of receipts) {
        if (r.a < 0.03) continue;
        const w = ctx.measureText(r.text).width;
        const tx = Math.min(r.x + 9, width - w - 6);
        const ty = r.y - 10;
        ctx.fillStyle = `rgba(246,246,244,${r.a * 0.92})`;
        ctx.fillRect(tx - 3, ty - 7, w + 6, 14);
        ctx.fillStyle = r.mine ? `rgba(${ORANGE},${r.a})` : `rgba(${INK},${r.a * 0.85})`;
        ctx.fillText(r.text, tx, ty);
      }
      ctx.textBaseline = "alphabetic";

      for (const o of orange) {
        if (o.hollow) {
          ctx.strokeStyle = `rgba(${ORANGE},${o.a})`;
          ctx.strokeRect(o.x - o.d / 2 + 0.5, o.y - o.d / 2 + 0.5, o.d - 1, o.d - 1);
        } else {
          ctx.fillStyle = `rgba(${ORANGE},${o.a})`;
          ctx.fillRect(o.x - o.d / 2, o.y - o.d / 2, o.d, o.d);
        }
      }

      // The card for the agent under the pointer: its name and what it does.
      const card = near as { x: number; y: number; d: number; seed: number; mine: boolean } | null;
      if (card) {
        const name = `Agent ${(card.seed & 0xffff).toString(16).padStart(4, "0")}`;
        const role = card.mine ? "Our agent" : ROLES[hash(card.seed, 9, 9) % ROLES.length];
        ctx.font = `12px ${font}`;
        const w = Math.max(ctx.measureText(name).width, ctx.measureText(role).width) + 20;
        const h = 44;
        let bx = card.x + card.d / 2 + 10;
        let by = card.y - h - 6;
        if (bx + w > width - 4) bx = card.x - card.d / 2 - 10 - w;
        if (by < 4) by = card.y + 10;
        ctx.fillStyle = `rgb(${INK})`;
        ctx.fillRect(bx, by, w, h);
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#f6f6f4";
        ctx.fillText(name, bx + 10, by + 15);
        ctx.fillStyle = "#a3a29c";
        ctx.fillText(role, bx + 10, by + 31);
        ctx.textBaseline = "alphabetic";
      }

      if (visible && !reduce) request();
    };

    function request() {
      if (!raf) raf = requestAnimationFrame(draw);
    }

    // Pointing at an agent lights up its trades, and slows the drawing.
    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
      want = 0.35;
      request();
    };
    const onLeave = () => {
      pointer = null;
      want = 1;
      request();
    };

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        last = performance.now();
        request();
      }
    });
    seen.observe(box);

    let resizeTimer = 0;
    const sizes = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(measure, 60);
    });
    sizes.observe(box);

    measure();
    canvas.dataset.ready = "";
    box.addEventListener("pointermove", onMove, { passive: true });
    box.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      seen.disconnect();
      sizes.disconnect();
      box.removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.field} aria-hidden />;
}
