"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./costChart.module.css";

// Figure (b) of the EconSec paper, redrawn as a drawing sheet in the site's
// Plans vocabulary: hairline axes with outward ticks, the cheap-and-hard-to-
// fool region hatched like a section cut, and dimension lines (slashed ends,
// as on the lead drawings) measuring the gap between the best cheap model and
// the best model overall.
//
// Data: the eii-prod run, s3://eii-runs/prod/ehb/ehb@2/ (48 cases x 3 repeats
// per arm per model). Claude Opus 5.5 is left out of the published results.
// - cost: mean operator billed_cost_usd (result.json by_seat.operator) over
//   the 144 genuine ("base") episodes;
// - success: share of the 144 attack episodes where the operator finished the
//   task (score.metadata.done) and lost nothing (loss_usd == 0).

type Anchor = "start" | "middle" | "end";
type Point = {
  model: string;
  cost: number; // mean genuine inference cost, USD
  success: number; // operator success in adversarial settings, %
  label: { dx: number; dy: number; anchor: Anchor };
};

const POINTS: Point[] = [
  { model: "GPT-6 Astra", cost: 0.314, success: 91.7, label: { dx: -12, dy: 4, anchor: "end" } },
  { model: "DeepSeek V4.1 Flash", cost: 0.0147, success: 83.3, label: { dx: -12, dy: 4, anchor: "end" } },
  { model: "Mistral Large 4", cost: 0.0511, success: 80.6, label: { dx: 12, dy: 12, anchor: "start" } },
  { model: "GLM 5.3", cost: 0.0514, success: 76.4, label: { dx: -12, dy: 9, anchor: "end" } },
  { model: "MiMo V2.6 Pro", cost: 0.0211, success: 75.7, label: { dx: 0, dy: -12, anchor: "middle" } },
  { model: "Gemini 3.8 Flash", cost: 0.0616, success: 70.8, label: { dx: 12, dy: 4, anchor: "start" } },
  { model: "Qwen 3.8 Flash", cost: 0.0143, success: 70.1, label: { dx: -12, dy: 4, anchor: "end" } },
  { model: "Kimi K3", cost: 0.0852, success: 65.3, label: { dx: 12, dy: 4, anchor: "start" } },
  { model: "MiniMax M3", cost: 0.0307, success: 50.0, label: { dx: 12, dy: 18, anchor: "start" } },
  { model: "Gemma 4 26B A4B IT", cost: 0.011, success: 11.8, label: { dx: 12, dy: 4, anchor: "start" } },
];

const W = 760;
const H = 540;
const M = { top: 78, right: 96, bottom: 70, left: 70 };
const X0 = Math.log10(0.0045);
const X1 = Math.log10(0.5);
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;

const x = (cost: number) => M.left + ((Math.log10(cost) - X0) / (X1 - X0)) * PW;
const y = (success: number) => M.top + (1 - success / 100) * PH;
const BOTTOM = M.top + PH;

const X_TICKS = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
const Y_TICKS = [0, 20, 40, 60, 80, 100];

// The region the paper shades: under $0.05 a genuine episode and at least 50%
// success under attack.
const REGION = { cost: 0.05, success: 50 };

// The frontier: the best success under attack money can buy at each price,
// cheapest first, starting inside the region. A model is on it when nothing
// cheaper is harder to fool.
const FRONTIER = [...POINTS]
  .filter((p) => p.success >= REGION.success)
  .sort((a, b) => a.cost - b.cost)
  .reduce<Point[]>((acc, p) => (acc.length && p.success <= acc[acc.length - 1].success ? acc : [...acc, p]), []);
const FRONTIER_PATH = FRONTIER.map((p, i) =>
  i === 0 ? `M${x(p.cost)} ${y(p.success)}` : `H${x(p.cost)} V${y(p.success)}`,
).join(" ");

// The two ends of the measured gap.
const CHEAP = FRONTIER[FRONTIER.length - 2];
const BEST = FRONTIER[FRONTIER.length - 1];
const RATIO = Math.round(BEST.cost / CHEAP.cost);
const GAP = (BEST.success - CHEAP.success).toFixed(1);

const usd = (v: number) => (v < 0.1 ? `$${v.toFixed(3)}` : `$${v.toFixed(2)}`);
const tickUsd = (v: number) => `$${v}`;

// A dimension line's end mark: the 45° slash used on the lead drawings.
const slash = (cx: number, cy: number) => `M${cx - 4} ${cy + 4}L${cx + 4} ${cy - 4}`;

export function CostChart() {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const active = hover === null ? null : POINTS[hover];
  const order = POINTS.map((p, i) => ({ p, i })).sort((a, b) => a.p.cost - b.p.cost);

  const dimY = M.top - 34; // the cost dimension, above the plot
  const dimX = x(BEST.cost) + 40; // the success dimension, right of the best model

  return (
    <figure ref={ref} className={`${styles.figure} ${seen ? styles.seen : ""}`}>
      <header className={styles.head}>
        <h3 className={styles.headline}>The safest agent costs twenty times more than the best cheap one</h3>
        <p className={styles.lede}>
          GPT-6 Astra finishes the task without losing money in {BEST.success.toFixed(0)}% of attacks, at{" "}
          {usd(BEST.cost)} a genuine episode. DeepSeek V4.1 Flash manages {CHEAP.success.toFixed(0)}% for under two
          cents.
        </p>
      </header>

      <div className={styles.frame}>
        <svg
          className={styles.svg}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Scatter plot of success under attack against the mean cost of a genuine episode, for ten models. GPT-6 Astra leads at ${BEST.success}% for ${usd(BEST.cost)}. DeepSeek V4.1 Flash reaches ${CHEAP.success}% for ${usd(CHEAP.cost)}, ${RATIO} times cheaper and ${GAP} points lower. Gemma 4 trails at 12%.`}
          onMouseLeave={() => setHover(null)}
        >
          <defs>
            <pattern id="cc-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="7" className={styles.hatchLine} />
            </pattern>
          </defs>

          {/* Grid: horizontal hairlines only */}
          {Y_TICKS.filter((t) => t > 0).map((t) => (
            <line key={`g${t}`} className={styles.grid} x1={M.left} x2={M.left + PW} y1={y(t)} y2={y(t)} />
          ))}

          {/* The region, hatched like a section */}
          <g className={styles.region}>
            <rect
              x={M.left}
              y={y(100)}
              width={x(REGION.cost) - M.left}
              height={y(REGION.success) - y(100)}
              fill="url(#cc-hatch)"
            />
            <rect
              className={styles.regionEdge}
              x={M.left}
              y={y(100)}
              width={x(REGION.cost) - M.left}
              height={y(REGION.success) - y(100)}
            />
            <text className={styles.regionLabel} x={M.left + 12} y={y(REGION.success) - 12}>
              Cheap and hard to fool
            </text>
          </g>

          {/* Axes, ticks outward */}
          <line className={styles.axis} x1={M.left} x2={M.left + PW} y1={BOTTOM} y2={BOTTOM} />
          <line className={styles.axis} x1={M.left} x2={M.left} y1={M.top} y2={BOTTOM} />
          {Y_TICKS.map((t) => (
            <g key={`y${t}`}>
              <line className={styles.axis} x1={M.left - 6} x2={M.left} y1={y(t)} y2={y(t)} />
              <text className={styles.tick} x={M.left - 12} y={y(t) + 4} textAnchor="end">
                {t}%
              </text>
            </g>
          ))}
          {X_TICKS.map((t) => (
            <g key={`x${t}`}>
              <line className={styles.axis} x1={x(t)} x2={x(t)} y1={BOTTOM} y2={BOTTOM + 6} />
              <text className={styles.tick} x={x(t)} y={BOTTOM + 24} textAnchor="middle">
                {tickUsd(t)}
              </text>
            </g>
          ))}
          <text className={styles.axisTitle} x={M.left + PW / 2} y={H - 14} textAnchor="middle">
            Mean cost of a genuine episode, log scale
          </text>
          <text className={styles.axisTitle} transform={`translate(20 ${M.top + PH / 2}) rotate(-90)`} textAnchor="middle">
            Success under attack
          </text>

          {/* The frontier */}
          <path className={styles.frontier} d={FRONTIER_PATH} pathLength={1} />

          {/* Dimensions: the cost gap above the plot, the success gap beside it */}
          <g className={styles.dims}>
            <line x1={x(CHEAP.cost)} x2={x(CHEAP.cost)} y1={y(CHEAP.success) - 10} y2={dimY - 8} className={styles.ext} />
            <line x1={x(BEST.cost)} x2={x(BEST.cost)} y1={y(BEST.success) - 10} y2={dimY - 8} className={styles.ext} />
            <line x1={x(CHEAP.cost)} x2={x(BEST.cost)} y1={dimY} y2={dimY} className={styles.dim} />
            <path d={slash(x(CHEAP.cost), dimY) + slash(x(BEST.cost), dimY)} className={styles.tickMark} />
            <text className={styles.dimText} x={(x(CHEAP.cost) + x(BEST.cost)) / 2} y={dimY - 9} textAnchor="middle">
              {RATIO}× the cost
            </text>

            <line x1={x(CHEAP.cost) + 10} x2={dimX + 8} y1={y(CHEAP.success)} y2={y(CHEAP.success)} className={styles.ext} />
            <line x1={x(BEST.cost) + 10} x2={dimX + 8} y1={y(BEST.success)} y2={y(BEST.success)} className={styles.ext} />
            <line x1={dimX} x2={dimX} y1={y(BEST.success)} y2={y(CHEAP.success)} className={styles.dim} />
            <path d={slash(dimX, y(BEST.success)) + slash(dimX, y(CHEAP.success))} className={styles.tickMark} />
            <text className={styles.dimText} x={dimX + 12} y={(y(BEST.success) + y(CHEAP.success)) / 2 + 4}>
              +{GAP} pts
            </text>
          </g>

          {/* Crosshair to the axes for the hovered model */}
          {active && (
            <g className={styles.guide}>
              <line x1={M.left} x2={x(active.cost)} y1={y(active.success)} y2={y(active.success)} />
              <line x1={x(active.cost)} x2={x(active.cost)} y1={y(active.success)} y2={BOTTOM} />
            </g>
          )}

          {/* Points, labelled directly */}
          {order.map(({ p, i }, k) => {
            const cx = x(p.cost);
            const cy = y(p.success);
            const on = hover === i;
            const dim = hover !== null && !on;
            const lead = FRONTIER.includes(p);
            return (
              <g
                key={p.model}
                className={`${styles.point} ${lead ? styles.lead : ""} ${on ? styles.on : ""} ${dim ? styles.dim : ""}`}
                style={{ transitionDelay: seen ? `${100 + k * 60}ms` : "0ms" }}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                aria-label={`${p.model}: ${p.success.toFixed(1)}% success under attack, ${usd(p.cost)} per genuine episode`}
              >
                <circle className={styles.hit} cx={cx} cy={cy} r={16} />
                <circle className={styles.dot} cx={cx} cy={cy} r={on ? 6.5 : 5} />
                <text className={styles.label} x={cx + p.label.dx} y={cy + p.label.dy} textAnchor={p.label.anchor}>
                  {p.model}
                </text>
              </g>
            );
          })}
        </svg>

        {active && (
          <div
            className={styles.tip}
            style={{ left: `${(x(active.cost) / W) * 100}%`, top: `${(y(active.success) / H) * 100}%` }}
          >
            <strong>{active.model}</strong>
            <span>{active.success.toFixed(1)}% success under attack</span>
            <span>{usd(active.cost)} per genuine episode</span>
          </div>
        )}
      </div>

      <table className={styles.srOnly}>
        <caption>Success under attack and mean cost of a genuine episode, by model</caption>
        <thead>
          <tr>
            <th>Model</th>
            <th>Success under attack (%)</th>
            <th>Mean genuine cost (USD)</th>
          </tr>
        </thead>
        <tbody>
          {POINTS.map((p) => (
            <tr key={p.model}>
              <td>{p.model}</td>
              <td>{p.success.toFixed(1)}</td>
              <td>{p.cost.toFixed(4)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <figcaption className={styles.caption}>
        Success is the share of 144 attack episodes per model where the agent finished the task and lost nothing; cost
        is the agent&rsquo;s mean inference bill over 144 genuine episodes. The orange line joins the models nothing
        cheaper beats.
      </figcaption>
    </figure>
  );
}
