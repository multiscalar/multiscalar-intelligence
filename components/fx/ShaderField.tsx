"use client";

import { useEffect, useRef, useState } from "react";
import Flow from "./Flow";

/*
  Full-bleed WebGL fields for the hero and graphic bands, in the site's three
  colours on the light ground, with static grain and slow motion.

  - "ribbon": a grainy band of colour, charcoal turning into orange, that
    undulates slowly across the frame (the home hero).
  - "threads": four thin ribbons drifting out of phase (the Company band).
*/

export type ShaderVariant = "ribbon" | "threads";

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const COMMON = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uDpr;
uniform float uIntro;
uniform float uScroll;
uniform vec2 uFocusPt;
const vec3 GROUND = vec3(0.965, 0.965, 0.957);
const vec3 ORANGE = vec3(1.0, 0.357, 0.102);
const vec3 CHARCOAL = vec3(0.17, 0.15, 0.14);
const vec3 INK = vec3(0.043);
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.)) + min(max(q.x,q.y),0.) - r; }
`;

const RIBBON = `${COMMON}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 q = p / uRes;
  float t = uTime;
  float x = q.x;
  // On portrait screens the band stays in the upper half, clear of the text.
  float ys = uRes.x < uRes.y ? 0.6 : 1.0;
  float y0 = 0.30 + 0.16*sin(x*3.2 - t*0.09) + 0.06*sin(x*7.1 + t*0.07) + 0.18*smoothstep(0.2, 1.0, x) - 0.08*uScroll;
  float w = 0.085 + 0.045*sin(x*4.3 + t*0.05) + 0.05*smoothstep(0.5, 1.0, x);
  y0 *= ys;
  w *= mix(1.0, 0.8, step(ys, 0.99));
  float d = (q.y - y0) / w;
  float a = exp(-d*d*1.4);
  float y1 = y0 + 0.11 + 0.05*sin(x*5.0 + t*0.06);
  float a2 = exp(-pow((q.y - y1)/(w*0.55), 2.0)*1.6) * 0.45 * smoothstep(0.25, 0.9, x);
  float k = smoothstep(0.32, 0.78, x + 0.06*sin(t*0.05 + q.y*3.0));
  vec3 c = mix(CHARCOAL, ORANGE, k);
  float fadeIn = smoothstep(-0.05, 0.25, x) * uIntro;
  float n = hash(floor(p));
  float A = clamp((a + a2) * fadeIn, 0., 1.);
  A = clamp(A + (n - 0.5) * 0.45 * A, 0., 1.);
  vec3 col = mix(GROUND, c, A * 0.92);
  col += (n - .5) * 0.018;
  gl_FragColor = vec4(col, 1.);
}`;

// Threads: four thin ribbons, charcoal turning into orange, drifting out of phase.
const THREADS = `${COMMON}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 q = p / uRes;
  float t = uTime;
  float A = 0.; vec3 c = GROUND;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float y0 = 0.5 + (fi - 1.5)*0.06 - 0.1*q.x + (0.16 - 0.02*fi)*sin(q.x*(5.0 + fi*0.5) + fi*0.6 + t*(0.07 + fi*0.01)) - 0.05*uScroll;
    float w = 0.028*(1.0 + 0.4*fi)*(0.85 + 0.3*sin(q.x*4.0 + fi + t*0.04));
    float d = (q.y - y0) / w;
    float a = exp(-d*d*1.4);
    float k = smoothstep(0.25 + fi*0.06, 0.65 + fi*0.06, q.x);
    vec3 ci = mix(CHARCOAL, ORANGE, k);
    c = mix(c, ci, a / (A + a + 1e-4));
    A = max(A, a);
  }
  float n = hash(floor(p));
  A = clamp(A * uIntro, 0., 1.);
  A = clamp(A + (n - 0.5) * 0.45 * A, 0., 1.);
  vec3 col = mix(GROUND, c, A * 0.92);
  col += (n - .5) * 0.018;
  gl_FragColor = vec4(col, 1.);
}`;

const easeOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

export default function ShaderField({ variant, className }: { variant: ShaderVariant; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const el = host.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) {
      setFallback(true);
      return;
    }
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, variant === "threads" ? THREADS : RIBBON));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setFallback(true);
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const u = { res: U("uRes"), time: U("uTime"), dpr: U("uDpr"), intro: U("uIntro"), scroll: U("uScroll"), focus: U("uFocusPt") };

    let h = 1;
    const resize = () => {
      const r = el.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      h = r.height;
      cv.width = Math.max(1, Math.round(r.width * dpr));
      cv.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(u.res, cv.width, cv.height);
      gl.uniform1f(u.dpr, dpr);
    };
    resize();

    const start = performance.now();
    const pointer = { x: 0.74, y: 0.42, tx: 0.74, ty: 0.42 };
    let visible = true;
    let raf = 0;
    const draw = (now: number) => {
      const secs = reduced ? 20 : (now - start) / 1000;
      const intro = reduced ? 1 : easeOut(Math.min(1, secs / 3.2));
      const rect = el.getBoundingClientRect();
      const scroll = Math.min(1, Math.max(0, -rect.top / Math.max(1, h)));
      pointer.x += (pointer.tx - pointer.x) * 0.02;
      pointer.y += (pointer.ty - pointer.y) * 0.02;
      // The focus point wanders slowly on its own and leans towards the pointer.
      const fx = pointer.x + 0.06 * Math.sin(secs * 0.07);
      const fy = pointer.y + 0.08 * Math.cos(secs * 0.05);
      gl.uniform1f(u.time, secs);
      gl.uniform1f(u.intro, intro);
      gl.uniform1f(u.scroll, scroll);
      gl.uniform2f(u.focus, fx, fy);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      draw(now);
      raf = visible && !reduced ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) kick();
    });
    io.observe(el);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      pointer.tx = 0.55 + 0.35 * ((e.clientX - r.left) / r.width);
      pointer.ty = 0.28 + 0.3 * ((e.clientY - r.top) / r.height);
    };
    const onResize = () => {
      resize();
      if (reduced) draw(performance.now());
    };
    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (visible) kick();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);
    if (reduced) draw(performance.now());
    else kick();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [variant]);

  return (
    <div ref={host} className={`ffield ${className ?? ""}`} aria-hidden>
      <canvas ref={canvas} />
      {fallback ? <Flow variant={variant} /> : null}
    </div>
  );
}
