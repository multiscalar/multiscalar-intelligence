import { LABEL, STOPS, buildLayers } from "./world";

// The zoom's engine, free of any framework, so the React component (Zoom.tsx)
// and the standalone page (assets/brand/zoom/) run the same code.
//
// One continuous zoom, from a shipping label out to the port it leaves from,
// through the carton, the pallet, the container, the yard and the terminal,
// all drawn at true size in one world (world.ts). It rests at each, then dives
// back to the label. The label is the one orange part; far out it never
// shrinks below a few pixels, so it stays in view as a single orange square.
// The caption, if given, shows the name of what's in view, a scale bar and
// the scale, live.
//
// With reduced motion it stands still on the terminal. Off screen, it stops.

const HOLD = [1600, 1200, 1200, 1200, 1200, 2200]; // ms resting at each stop
const MOVE = 2300; // ms from one stop to the next
const RETURN = 5200; // ms from the port back to the label
const STILL = 4; // the stop shown with reduced motion
const MIN_LABEL = 7; // px: the label's smallest size on screen

// The pens, set inside the drawing so it needs no stylesheet. Strokes keep
// their width however far the view zooms. Each set is scoped to its class:
// ink on paper, or (inverted) paper on ink. Orange is orange on both.
const pens = (c: string, ink: string, rule: string, soft: string) => `
.${c} * { vector-effect: non-scaling-stroke; }
.${c} .k, .${c} .d, .${c} .r, .${c} .h { fill: none; stroke: ${ink}; }
.${c} .k { stroke-width: 1.2; }
.${c} .d { stroke-width: 0.6; }
.${c} .r { stroke: ${rule}; stroke-width: 0.5; }
.${c} .h { stroke: ${soft}; stroke-width: 0.6; stroke-dasharray: 4 3; }
.${c} .f { fill: ${ink}; }
.${c} .o { fill: #ff5b1a; }
.${c} text { fill: ${soft}; font-size: 11px; font-family: inherit; font-variant-numeric: tabular-nums; }
`;
const PENS = {
  paper: pens("zoom-world", "#141413", "#9d9a91", "#57554f"),
  // On ink, only outlines are full white; detail recedes behind them.
  ink:
    pens("zoom-world-inverted", "#f6f6f4", "#4a4945", "#7a7872") +
    ".zoom-world-inverted .d { stroke: #9a9892; } .zoom-world-inverted .f { fill: #c9c7c0; }",
};

const U = STOPS.map((s) => Math.log10(s.w));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

// The timeline, as the camera's log width (u) over time.
const PHASES: { ms: number; from: number; to: number }[] = [];
STOPS.forEach((_, k) => {
  PHASES.push({ ms: HOLD[k], from: U[k], to: U[k] });
  if (k < STOPS.length - 1) PHASES.push({ ms: MOVE, from: U[k], to: U[k + 1] });
});
PHASES.push({ ms: RETURN, from: U[U.length - 1], to: U[0] });
const LOOP = PHASES.reduce((a, p) => a + p.ms, 0);

function uAt(ms: number) {
  let t = ms % LOOP;
  for (const p of PHASES) {
    if (t <= p.ms) return p.from + (p.to - p.from) * ease(t / p.ms);
    t -= p.ms;
  }
  return U[0];
}

// The camera for a log width: between two stops the view moves linearly with
// its width, so one point holds still on screen and nothing swings past.
function camera(u: number) {
  const w = Math.pow(10, u);
  let k = 0;
  while (k < STOPS.length - 2 && u > U[k + 1]) k++;
  const a = STOPS[k];
  const b = STOPS[k + 1];
  const f = clamp((w - a.w) / (b.w - a.w));
  return { w, x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}

// A scale bar of 1, 2 or 5 units, at most `max` px long.
function scaleBar(ppm: number, max: number) {
  const raw = max / ppm;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p >= 5 ? 5 : raw / p >= 2 ? 2 : 1;
  const len = m * p;
  const label = len >= 1000 ? `${len / 1000} km` : len >= 1 ? `${len} m` : `${Math.round(len * 1000)} mm`;
  return { px: len * ppm, label };
}

// The scale, taking a CSS pixel as 1/96 inch, to two figures.
function ratio(ppm: number) {
  const r = 1 / ppm / (0.0254 / 96); // metres per px, over a px's true size
  const d = Math.pow(10, Math.floor(Math.log10(r)) - 1);
  const v = Math.max(1, Math.round(r / d) * d);
  return `1:${v.toLocaleString("en-GB", { maximumFractionDigits: 1 })}`;
}

export type Caption = {
  name?: HTMLElement | null;
  bar?: HTMLElement | null; // its width is set to the scale bar's length
  barLabel?: HTMLElement | null;
  scale?: HTMLElement | null;
};

// Draws the zoom into `box` (which sets its size) and runs it. Returns a
// function that stops it and removes the drawing.
// The stops are framed for a box about 720 × 600. A wider, shorter box (a
// band) keeps the same height in view and shows more to either side.
const FRAME = 720 / 600;

export type Options = { inverted?: boolean };

export function mountZoom(box: HTMLElement, caption: Caption = {}, options: Options = {}): () => void {
  const layers = buildLayers();
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("class", options.inverted ? "zoom-world-inverted" : "zoom-world");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  const sheet = document.createElementNS(svgNS, "style");
  sheet.textContent = options.inverted ? PENS.ink : PENS.paper;
  svg.appendChild(sheet);
  // Coarse layers first; the label sits under the finest, its own face.
  const groups = layers.map((l) => {
    const g = document.createElementNS(svgNS, "g");
    g.innerHTML = l.svg;
    return g;
  });
  const label = document.createElementNS(svgNS, "rect");
  label.setAttribute("class", "o");
  label.setAttribute("x", String(LABEL.x));
  label.setAttribute("y", String(LABEL.y));
  label.setAttribute("width", String(LABEL.w));
  label.setAttribute("height", String(LABEL.h));
  for (let i = groups.length - 1; i >= 1; i--) svg.appendChild(groups[i]);
  svg.appendChild(label);
  svg.appendChild(groups[0]);
  box.appendChild(svg);

  // Text and dimensions, by the stop they belong to.
  const marks = Array.from(svg.querySelectorAll<SVGElement>("[data-stop]")).filter(
    (m) => !m.parentElement?.closest("[data-stop]"),
  );

  let wpx = box.clientWidth;
  let hpx = box.clientHeight;
  let u = U[0];
  let last = { name: "", bar: "", scale: "" };

  const draw = () => {
    if (!wpx || !hpx) return;
    const cam = camera(u);
    const w = cam.w * Math.max(1, wpx / hpx / FRAME);
    const h = (w * hpx) / wpx;
    svg.setAttribute("viewBox", `${cam.x - w / 2} ${cam.y - h / 2} ${w} ${h}`);
    const ppm = wpx / w;

    layers.forEach((l, i) => {
      const o = clamp((l.detail * ppm - 1.5) / 3);
      groups[i].style.opacity = String(o);
      groups[i].style.visibility = o > 0 ? "visible" : "hidden";
    });
    for (const m of marks) {
      const k = Number(m.dataset.stop);
      const o = clamp(1 - (Math.abs(u - U[k]) - 0.12) / 0.22);
      m.style.opacity = String(o);
      m.style.visibility = o > 0 ? "visible" : "hidden";
    }
    // The label: true size, or a small square once it would vanish.
    const sx = Math.max(1, MIN_LABEL / (LABEL.w * ppm));
    const sy = Math.max(1, MIN_LABEL / (LABEL.h * ppm));
    const lcx = LABEL.x + LABEL.w / 2;
    const lcy = LABEL.y + LABEL.h / 2;
    label.setAttribute("transform", `translate(${lcx} ${lcy}) scale(${sx} ${sy}) translate(${-lcx} ${-lcy})`);

    let k = 0;
    U.forEach((uk, i) => Math.abs(u - uk) < Math.abs(u - U[k]) && (k = i));
    const sb = scaleBar(ppm, 96);
    const now = { name: STOPS[k].name, bar: sb.label, scale: ratio(ppm) };
    if (now.name !== last.name && caption.name) caption.name.textContent = now.name;
    if (now.bar !== last.bar && caption.barLabel) caption.barLabel.textContent = now.bar;
    if (now.scale !== last.scale && caption.scale) caption.scale.textContent = now.scale;
    if (caption.bar) caption.bar.style.width = `${sb.px}px`;
    last = now;
  };

  const ro = new ResizeObserver(() => {
    wpx = box.clientWidth;
    hpx = box.clientHeight;
    draw();
  });
  ro.observe(box);

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    u = U[STILL];
    draw();
    box.dataset.ready = "";
    return () => {
      ro.disconnect();
      svg.remove();
    };
  }

  // Run only while on screen; resume where it left off.
  let raf = 0;
  let elapsed = 0;
  let prev = 0;
  const frame = (t: number) => {
    if (prev) elapsed += Math.min(t - prev, 100);
    prev = t;
    u = uAt(elapsed);
    draw();
    raf = requestAnimationFrame(frame);
  };
  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    prev = 0;
    if (e.isIntersecting) raf = requestAnimationFrame(frame);
  });
  io.observe(box);
  draw();
  box.dataset.ready = "";

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    svg.remove();
  };
}
