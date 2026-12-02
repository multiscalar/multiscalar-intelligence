"use client";

import { useEffect, useRef } from "react";

// The port (public/port.webp) drawn as a quadtree: a square splits into four
// only where the picture has detail, so open quay stays as large quiet
// squares and the container stacks break into small orange ones. Every square
// is outlined in a hairline, so the drawing is its own grid.
//
// On load the square splits level by level, once. Around the pointer the
// squares split finer, down to 4px. With reduced motion the finished drawing
// appears at once (the pointer still works: it answers the visitor).

const SRC = "/port.webp";
const QUAY = 0.5; // the photo's left half is quay; the right half is sea
const STEP = 2; // sample spacing, CSS px
const MIN = 6; // smallest square at rest
const MIN_NEAR = 4; // smallest square near the pointer
const SPLIT = 0.19; // brightness spread that earns a split
const REACH = 110; // half the side of the square lens around the pointer, CSS px
const LEVEL_MS = 110; // intro: time per level
const FILL = 0.32; // mean brightness a square needs to be filled

const ORANGE = "255,91,26";
const INK = "#141716";
const LINE = "#d8dbd7"; // matches --line in site.module.css
const BUCKETS = 10;

type Grid = {
  n: number; // samples per side
  sum: Float64Array; // summed-area tables, (n+1)^2
  sq: Float64Array;
  cream: Float64Array;
};

function sample(img: HTMLImageElement, size: number): Grid {
  const n = Math.ceil(size / STEP);
  const c = document.createElement("canvas");
  c.width = n;
  c.height = n;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.imageSmoothingQuality = "high";
  x.fillStyle = "#000";
  x.fillRect(0, 0, n, n);
  // Only the quay, mirrored so its waterline faces the copy on the left.
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const s = Math.max(n / (iw * QUAY), n / ih);
  x.save();
  x.translate(n, 0);
  x.scale(-1, 1);
  x.drawImage(img, 0, (n - ih * s) / 2, iw * s, ih * s);
  x.restore();
  const px = x.getImageData(0, 0, n, n).data;

  const w = n + 1;
  const sum = new Float64Array(w * w);
  const sq = new Float64Array(w * w);
  const cream = new Float64Array(w * w);
  for (let r = 0; r < n; r++) {
    let rs = 0;
    let rq = 0;
    let rc = 0;
    for (let col = 0; col < n; col++) {
      const i = (r * n + col) * 4;
      // The photo runs black to orange: red carries the brightness.
      const v = Math.min(1, Math.max(0, ((px[i] - 10) / 204 - 0.03) / 0.7));
      rs += v;
      rq += v * v;
      rc += px[i + 1] > 165 ? 1 : 0;
      const k = (r + 1) * w + col + 1;
      sum[k] = sum[k - w] + rs;
      sq[k] = sq[k - w] + rq;
      cream[k] = cream[k - w] + rc;
    }
  }
  return { n, sum, sq, cream };
}

const area = (t: Float64Array, w: number, x0: number, y0: number, x1: number, y1: number) =>
  t[y1 * w + x1] - t[y0 * w + x1] - t[y1 * w + x0] + t[y0 * w + x0];

type Leaf = { x: number; y: number; s: number; mean: number; ink: boolean };

function leaves(g: Grid, size: number, depthLimit: number, px: number, py: number): Leaf[] {
  const out: Leaf[] = [];
  const w = g.n + 1;
  const walk = (x: number, y: number, s: number, depth: number) => {
    const x0 = Math.min(g.n - 1, Math.floor(x / STEP));
    const y0 = Math.min(g.n - 1, Math.floor(y / STEP));
    const x1 = Math.max(x0 + 1, Math.min(g.n, Math.round((x + s) / STEP)));
    const y1 = Math.max(y0 + 1, Math.min(g.n, Math.round((y + s) / STEP)));
    const count = (x1 - x0) * (y1 - y0);
    const mean = area(g.sum, w, x0, y0, x1, y1) / count;
    const spread = Math.sqrt(Math.max(0, area(g.sq, w, x0, y0, x1, y1) / count - mean * mean));

    // The lens is a square too: a cell is near when it overlaps the square of
    // side 2 × REACH centred on the pointer.
    const near =
      Math.abs(x + s / 2 - px) < REACH + s / 2 && Math.abs(y + s / 2 - py) < REACH + s / 2;
    const min = near ? MIN_NEAR : MIN;
    const split = near ? SPLIT * 0.45 : SPLIT;

    if (depth < depthLimit && s / 2 >= min && spread > split) {
      const h = s / 2;
      walk(x, y, h, depth + 1);
      walk(x + h, y, h, depth + 1);
      walk(x, y + h, h, depth + 1);
      walk(x + h, y + h, h, depth + 1);
      return;
    }
    const cream = area(g.cream, w, x0, y0, x1, y1) / count;
    out.push({ x, y, s, mean, ink: cream > 0.5 && s <= 16 });
  };
  walk(0, 0, size, 0);
  return out;
}

export default function QuadField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const box = canvas?.parentElement;
    if (!canvas || !box) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let img: HTMLImageElement | null = null;
    let grid: Grid | null = null;
    let size = 0;
    let depth = reduce ? 99 : 0;
    let pointer = { x: -1e4, y: -1e4 };
    let raf = 0;
    let introTimer = 0;

    const draw = () => {
      raf = 0;
      if (!grid) return;
      const list = leaves(grid, size, depth, pointer.x, pointer.y);
      ctx.clearRect(0, 0, size, size);

      // Fills first, inset by a pixel so the hairlines read between squares.
      const fills = Array.from({ length: BUCKETS }, () => new Path2D());
      const ink = new Path2D();
      const lines = new Path2D();
      for (const l of list) {
        lines.rect(l.x + 0.5, l.y + 0.5, l.s, l.s);
        if (l.ink) {
          ink.rect(l.x + 1, l.y + 1, l.s - 1, l.s - 1);
        } else if (l.mean > FILL) {
          // Only the strong containers take colour; the rest stays line.
          const t = (l.mean - FILL) / (1 - FILL);
          const a = Math.min(BUCKETS - 1, Math.floor((0.45 + 0.55 * t) * BUCKETS));
          fills[a].rect(l.x + 1, l.y + 1, l.s - 1, l.s - 1);
        }
      }
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1;
      ctx.stroke(lines);
      ctx.fillStyle = `rgb(${ORANGE})`;
      fills.forEach((p, i) => {
        ctx.globalAlpha = (i + 1) / BUCKETS;
        ctx.fill(p);
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = INK;
      ctx.fill(ink);
    };

    const request = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const resize = () => {
      size = box.getBoundingClientRect().width;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (img) grid = sample(img, size);
      request();
    };

    const intro = () => {
      if (reduce) return;
      depth = 0;
      const tick = () => {
        depth += 1;
        request();
        if (depth < 9) introTimer = window.setTimeout(tick, LEVEL_MS);
        else depth = 99;
      };
      introTimer = window.setTimeout(tick, 250);
    };

    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
      request();
    };
    const onLeave = () => {
      pointer = { x: -1e4, y: -1e4 };
      request();
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 120);
    };

    const image = new Image();
    image.decoding = "async";
    image.src = SRC;
    image.onload = () => {
      img = image;
      resize();
      canvas.dataset.ready = "";
      intro();
    };

    window.addEventListener("resize", onResize);
    box.addEventListener("pointermove", onMove, { passive: true });
    box.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(introTimer);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      box.removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden />;
}
