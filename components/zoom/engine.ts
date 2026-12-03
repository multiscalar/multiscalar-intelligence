// The zoom's engine, free of any framework, so the React component (Zoom.tsx)
// and the standalone page (assets/brand/zoom/) run the same code.
//
// One continuous zoom out through a world drawn at true size in metres, in
// the Plans style. A world (world.ts: a chip to a port; market.ts: a price
// to the world's trade) gives the stops the camera rests at, the drawing in layers, and
// its one orange part. The zoom rests at each stop, holds on the last, then
// fades back to the first and starts again. Far out the orange part never
// shrinks below a few pixels and a ring marks it, so it stays in view. The
// caption, if given, shows the name of what's in view, a scale bar and the
// scale, live.
//
// With reduced motion it stands still on the world's chosen stop. Off
// screen, it stops.

// Each stop: what's in view, and the view (centre and width, in metres).
export type Stop = { name: string; x: number; y: number; w: number };

// A layer of the drawing, and the size of its finest detail in metres: it
// fades out once that detail would crowd closer than a couple of pixels.
// `near`, if given, is the size of its boldest part: it also fades out when
// that would fill too much of the view, so close up it doesn't flood it.
export type Layer = { detail: number; near?: number; svg: string };

// The orange part: a path, its centre, and its size (m), for holding it at a
// few pixels when the view is far out.
export type Mark = { d: string; cx: number; cy: number; size: number };

export type World = {
  stops: Stop[];
  layers: () => Layer[]; // finest first
  mark: Mark;
  hold: number[]; // ms resting at each stop
  move?: number; // ms from one stop to the next
  still: number; // the stop shown with reduced motion
  label: string; // for assistive technology
};

const FADE = 1100; // ms to fade from the last stop back to the first
const MIN_MARK = 6; // px: the orange part's smallest size on screen
const RING = 13; // px: the ring's radius once it is at its smallest

// The pens, set inside the drawing so it needs no stylesheet. Strokes keep
// their width however far the view zooms.
const PENS = `
.zoom-world * { vector-effect: non-scaling-stroke; }
.zoom-world .k, .zoom-world .d, .zoom-world .r, .zoom-world .h { fill: none; stroke: #141413; }
.zoom-world .k { stroke-width: 1.2; }
.zoom-world .d { stroke-width: 0.6; }
.zoom-world .r { stroke: #9d9a91; stroke-width: 0.5; }
.zoom-world .h { stroke: #57554f; stroke-width: 0.6; stroke-dasharray: 4 3; }
.zoom-world .f { fill: #141413; }
.zoom-world .p { fill: #f6f6f4; stroke: #141413; stroke-width: 0.6; }
.zoom-world .t { fill: #e6e4dc; }
.zoom-world .o { fill: #ff5b1a; }
.zoom-world .ring { fill: none; stroke: #ff5b1a; stroke-width: 1; }
.zoom-world .c { fill: #f6f6f4; }
.zoom-world .t2 { fill: #efeee8; }
.zoom-world .cl { stroke: #f6f6f4; stroke-width: 1.2; }
.zoom-world .e { fill: none; stroke: #b53f0c; stroke-width: 0.6; }
.zoom-world .e2 { fill: none; stroke: #8a2d07; stroke-width: 0.9; }
.zoom-world .h1, .zoom-world .h2, .zoom-world .h3 { stroke: #141413; stroke-width: 0.6; }
.zoom-world .h1 { fill: #2e2c28; }
.zoom-world .h2 { fill: #8f8a7e; }
.zoom-world .h3 { fill: #cfc9ba; }
.zoom-world .rail { fill: none; stroke: #141413; stroke-width: 0.8; stroke-dasharray: 8 2; }
.zoom-world text.price { fill: #5c1e04; font-weight: 600; }
.zoom-world .tie { fill: none; stroke: #141413; stroke-width: 0.8; stroke-dasharray: 5 4; }
.zoom-world .land, .zoom-world .city { fill: #f6f6f4; }
.zoom-world .city { stroke: #141413; stroke-width: 1; }
.zoom-world .water { fill: none; stroke: #8f8b81; stroke-width: 0.8; }
.zoom-world .dot { fill: #57554f; }
.zoom-world .road { fill: none; stroke: #141413; stroke-width: 0.9; }
.zoom-world .flow { fill: none; stroke: #9d9a91; stroke-width: 0.6; }
.zoom-world text { fill: #57554f; font-size: 11px; font-family: inherit; font-variant-numeric: tabular-nums; }
`;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

// The timeline, as the camera's log width (u) over time, outward only. The
// last phase fades out on the last stop and back in on the first.
type Phase = { ms: number; from: number; to: number; fade?: boolean };

function timeline(world: World) {
  const STOPS = world.stops;
  const U = STOPS.map((s) => Math.log10(s.w));
  const move = world.move ?? 1900;
  const phases: Phase[] = [];
  STOPS.forEach((_, k) => {
    phases.push({ ms: world.hold[k], from: U[k], to: U[k] });
    if (k < STOPS.length - 1) phases.push({ ms: move, from: U[k], to: U[k + 1] });
  });
  phases.push({ ms: FADE, from: U[U.length - 1], to: U[0], fade: true });
  const loop = phases.reduce((a, p) => a + p.ms, 0);

  const at = (ms: number): { u: number; alpha: number } => {
    let t = ms % loop;
    for (const p of phases) {
      if (t <= p.ms) {
        const f = t / p.ms;
        if (p.fade) return f < 0.5 ? { u: p.from, alpha: 1 - f * 2 } : { u: p.to, alpha: f * 2 - 1 };
        return { u: p.from + (p.to - p.from) * ease(f), alpha: 1 };
      }
      t -= p.ms;
    }
    return { u: U[0], alpha: 1 };
  };

  // The camera for a log width: between two stops the view moves linearly
  // with its width, so one point holds still on screen and nothing swings past.
  const camera = (u: number) => {
    const w = Math.pow(10, u);
    let k = 0;
    while (k < STOPS.length - 2 && u > U[k + 1]) k++;
    const a = STOPS[k];
    const b = STOPS[k + 1];
    const f = clamp((w - a.w) / (b.w - a.w));
    return { w, x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
  };

  return { U, at, camera };
}

// A scale bar of 1, 2 or 5 units, at most `max` px long.
function scaleBar(ppm: number, max: number) {
  const raw = max / ppm;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p >= 5 ? 5 : raw / p >= 2 ? 2 : 1;
  const len = m * p;
  const label = len >= 1000 ? `${len / 1000} km` : len >= 1 ? `${len} m` : `${+(len * 1000).toFixed(1)} mm`;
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
export function mountZoom(box: HTMLElement, world: World, caption: Caption = {}): () => void {
  const STOPS = world.stops;
  const MARK = world.mark;
  const { U, at, camera } = timeline(world);
  const layers = world.layers();
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("class", "zoom-world");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  const pens = document.createElementNS(svgNS, "style");
  pens.textContent = PENS;
  svg.appendChild(pens);
  // Coarse layers first.
  const groups = layers.map((l) => {
    const g = document.createElementNS(svgNS, "g");
    g.innerHTML = l.svg;
    return g;
  });
  const mark = document.createElementNS(svgNS, "path");
  mark.setAttribute("class", "o");
  mark.setAttribute("d", MARK.d);
  const ring = document.createElementNS(svgNS, "circle");
  ring.setAttribute("class", "ring");
  ring.setAttribute("cx", String(MARK.cx));
  ring.setAttribute("cy", String(MARK.cy));
  // The orange part's own details draw over it; everything coarser beneath.
  for (let i = groups.length - 1; i >= 1; i--) svg.appendChild(groups[i]);
  svg.appendChild(mark);
  svg.appendChild(ring);
  svg.appendChild(groups[0]);
  box.appendChild(svg);

  // Text and dimensions, by the stop they belong to.
  const marks = Array.from(svg.querySelectorAll<SVGElement>("[data-stop]")).filter(
    (m) => !m.parentElement?.closest("[data-stop]"),
  );

  let wpx = box.clientWidth;
  let hpx = box.clientHeight;
  let u = U[0];
  let alpha = 1;
  let last = { name: "", bar: "", scale: "" };

  const draw = () => {
    if (!wpx || !hpx) return;
    const cam = camera(u);
    const h = (cam.w * hpx) / wpx;
    svg.setAttribute("viewBox", `${cam.x - cam.w / 2} ${cam.y - h / 2} ${cam.w} ${h}`);
    const ppm = wpx / cam.w;

    layers.forEach((l, i) => {
      const far = clamp((l.detail * ppm - 1.5) / 3);
      const close = l.near ? clamp((40 - l.near * ppm) / 20) : 1;
      const o = far * close;
      groups[i].style.opacity = String(o);
      groups[i].style.visibility = o > 0 ? "visible" : "hidden";
    });
    for (const m of marks) {
      const k = Number(m.dataset.stop);
      const o = clamp(1 - (Math.abs(u - U[k]) - 0.12) / 0.22);
      m.style.opacity = String(o);
      m.style.visibility = o > 0 ? "visible" : "hidden";
    }
    // The orange part: true size, or held at a few pixels once it would
    // vanish, with a ring around it as it does.
    const sx = Math.max(1, MIN_MARK / (MARK.size * ppm));
    const mcx = MARK.cx;
    const mcy = MARK.cy;
    mark.setAttribute("transform", `translate(${mcx} ${mcy}) scale(${sx}) translate(${-mcx} ${-mcy})`);
    const ro = clamp((sx - 1.2) / 2);
    ring.setAttribute("r", String(RING / ppm));
    ring.style.opacity = String(ro);
    svg.style.opacity = String(alpha);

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

  const sizer = new ResizeObserver(() => {
    wpx = box.clientWidth;
    hpx = box.clientHeight;
    draw();
  });
  sizer.observe(box);

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    u = U[world.still];
    draw();
    box.dataset.ready = "";
    return () => {
      sizer.disconnect();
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
    ({ u, alpha } = at(elapsed));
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
    sizer.disconnect();
    svg.remove();
  };
}
