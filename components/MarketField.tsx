"use client";

import { useEffect, useRef } from "react";

// A market clearing, drawn in dots (the home hero's drawing). Demand falls from
// the top left, supply rises from the top right, and each is drawn with
// depth lines beside it, sparser the further out, like the levels of an order
// book. The two meet in a V below the copy; where they cross (the
// equilibrium) sits one orange square, the pixel from the logo.
//
// The dots flow along the curves toward the crossing, like orders arriving.
// The curves drift slowly, so the equilibrium moves, and the pointer moves
// the market: up and down shifts demand, left and right shifts supply. The
// field keeps clear of the element passed as `clear` (the copy). With reduced
// motion the field holds still and only answers the pointer.

const INK = "10,10,10";
const ORANGE = "255,91,26";
const FLOW = 14; // dots' speed along the curves, CSS px per second
const HEAT = 54; // radius around the equilibrium where dots turn orange, CSS px

// One curve's lines: its spine, then depth lines on either side.
const LINES = [
  { offset: 0, gap: 7, dot: 3, alpha: 0.62 },
  { offset: 0.05, gap: 10, dot: 2.5, alpha: 0.46 },
  { offset: 0.105, gap: 13, dot: 2.5, alpha: 0.36 },
  { offset: 0.165, gap: 17, dot: 2, alpha: 0.27 },
  { offset: 0.235, gap: 22, dot: 2, alpha: 0.19 },
].flatMap((l, level) =>
  l.offset ? [{ ...l, level }, { ...l, offset: -l.offset, level }] : [{ ...l, level }],
);
const LEVELS = 5;

// A stable pseudo-random value per dot, for the soft edge around the copy.
const hash = (a: number, b: number) => {
  let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

// Demand in screen terms: near the top on the left, falling steeply, then
// flattening. v is the share of the height from the top; K sets the bend.
const K = 2.2;
const bend = (u: number) => (1 - Math.exp(-K * u)) / (1 - Math.exp(-K));

// span: how far down the curves reach at the far side, as a share of the
// height. The crossing sits at about 0.02 + 0.75 × span.
type Market = { demand: number; supply: number; t: number; span: number };

const demandAt = (u: number, m: Market) =>
  0.02 + m.span * bend(u) + m.demand + 0.012 * Math.sin(u * 7 + m.t * 0.9);
const supplyAt = (u: number, m: Market) =>
  0.02 + m.span * bend(1 - u) + m.supply + 0.012 * Math.sin(u * 6 - m.t * 0.7 + 1.3);

// Where the curves cross: demand minus supply rises with u, so bisect.
function equilibrium(m: Market) {
  let lo = 0.05;
  let hi = 0.95;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (demandAt(mid, m) - supplyAt(mid, m) < 0) lo = mid;
    else hi = mid;
  }
  const u = (lo + hi) / 2;
  return { u, v: demandAt(u, m) };
}

type Props = {
  className?: string;
  // An element over the field to keep clear (the copy), if any.
  clear?: React.RefObject<HTMLElement | null>;
  // See Market.span. 1.12 puts the crossing low, under centred copy.
  span?: number;
};

export default function MarketField({ className, clear, span = 1.12 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const box = canvas?.parentElement;
    if (!canvas || !box) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let hole = { cx: -1e4, cy: -1e4, rx: 1, ry: 1 };
    let raf = 0;
    let visible = true;
    const start = performance.now();
    // Where the pointer asks the market to be, and where it is (eased).
    const target = { demand: 0, supply: 0 };
    const market: Market = { demand: 0, supply: 0, t: 0, span };

    const measure = () => {
      const r = box.getBoundingClientRect();
      width = r.width;
      height = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const el = clear?.current;
      if (el) {
        const c = el.getBoundingClientRect();
        hole = {
          cx: c.left - r.left + c.width / 2,
          cy: c.top - r.top + c.height / 2,
          rx: c.width / 2 + 64,
          ry: c.height / 2 + 44,
        };
      }
      request();
    };

    // How far inside the clearing around the copy a point is: below 1 is
    // inside, 1 to 1.35 is the soft edge.
    const clearance = (x: number, y: number) => {
      const qx = (x - hole.cx) / hole.rx;
      const qy = (y - hole.cy) / hole.ry;
      return Math.sqrt(qx * qx + qy * qy);
    };

    const draw = (now: number) => {
      raf = 0;
      if (!width || !height) return;
      if (!reduce) market.t = (now - start) / 1000;
      const ease = reduce ? 1 : 0.06;
      market.demand += (target.demand - market.demand) * ease;
      market.supply += (target.supply - market.supply) * ease;
      // Slow drift on top of the pointer.
      const m: Market = {
        demand: market.demand + (reduce ? 0 : 0.025 * Math.sin(market.t * 0.23)),
        supply: market.supply + (reduce ? 0 : 0.025 * Math.sin(market.t * 0.17 + 2)),
        t: market.t,
        span,
      };

      ctx.clearRect(0, 0, width, height);
      const eq = equilibrium(m);
      const ex = eq.u * width;
      const ey = eq.v * height;
      const travelled = reduce ? 0 : market.t * FLOW;

      const ink = Array.from({ length: LEVELS }, () => new Path2D());
      const heat = new Path2D();
      const spine = new Path2D();

      [demandAt, supplyAt].forEach((at, side) => {
        LINES.forEach((line, id) => {
          // Walk the line toward the crossing (demand left to right, supply
          // right to left), dropping a dot every `gap` px of arc length. The
          // phase moves with time, so the dots flow.
          const dir = side === 0 ? 1 : -1;
          let x = side === 0 ? 0 : width;
          let y = (at(x / width, m) + line.offset) * height;
          // A phase that grows with time moves every dot toward the crossing.
          let arc = travelled % line.gap;
          let n = 0;
          let open = false;
          if (line.offset === 0) spine.moveTo(x, y);
          while (x >= 0 && x <= width) {
            const nx = x + dir * 2;
            const ny = (at(nx / width, m) + line.offset) * height;
            const step = Math.hypot(nx - x, ny - y);
            x = nx;
            y = ny;
            const q = clearance(x, y);
            if (line.offset === 0) {
              if (q < 1.25) open = false;
              else if (open) spine.lineTo(x, y);
              else {
                spine.moveTo(x, y);
                open = true;
              }
            }
            arc -= step;
            if (arc > 0) continue;
            arc += line.gap;
            n += 1;
            if (y < -4 || y > height + 4) continue;
            if (q < 1 || (q < 1.35 && hash(n + id * 997, side) > (q - 1) / 0.35)) continue;
            const s = line.dot;
            if (Math.hypot(x - ex, y - ey) < HEAT) heat.rect(x - s / 2, y - s / 2, s, s);
            else ink[line.level].rect(x - s / 2, y - s / 2, s, s);
          }
        });
      });

      ink.forEach((p, level) => {
        ctx.fillStyle = `rgba(${INK},${LINES.find((l) => l.level === level)!.alpha})`;
        ctx.fill(p);
      });
      ctx.strokeStyle = `rgba(${INK},0.3)`;
      ctx.lineWidth = 1;
      ctx.stroke(spine);
      ctx.fillStyle = `rgba(${ORANGE},0.75)`;
      ctx.fill(heat);

      // The equilibrium: one orange square.
      ctx.fillStyle = `rgb(${ORANGE})`;
      ctx.fillRect(Math.round(ex) - 5, Math.round(ey) - 5, 10, 10);

      const settling =
        Math.abs(target.demand - market.demand) > 1e-4 ||
        Math.abs(target.supply - market.supply) > 1e-4;
      if (visible && (!reduce || settling)) request();
    };

    function request() {
      if (!raf) raf = requestAnimationFrame(draw);
    }

    const zone = box.parentElement ?? box;
    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      // Pointer up lifts demand up the screen; pointer right moves supply,
      // so the crossing slides along the other curve.
      target.demand = py * 0.16;
      target.supply = -px * 0.12;
      request();
    };
    const onLeave = () => {
      target.demand = 0;
      target.supply = 0;
      request();
    };

    // Only animate while the hero is on screen.
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) request();
    });
    seen.observe(box);

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(measure, 80);
    };
    const sizes = new ResizeObserver(onResize);
    sizes.observe(box);
    if (clear?.current) sizes.observe(clear.current);

    measure();
    canvas.dataset.ready = "";
    zone.addEventListener("pointermove", onMove, { passive: true });
    zone.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      seen.disconnect();
      sizes.disconnect();
      zone.removeEventListener("pointermove", onMove);
      zone.removeEventListener("pointerleave", onLeave);
    };
  }, [clear, span]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
