"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./costChart.module.css";

// Figure (b) of the EconSec paper, redrawn: operator success under attack
// against the mean cost of a genuine episode. Computed from the eii-prod run,
// s3://eii-runs/prod/ehb/ehb@2/ (48 cases x 3 repeats per arm per model):
// - cost: mean operator billed_cost_usd (result.json by_seat.operator) over
//   the 144 genuine ("base") episodes;
// - success: share of the 144 attack episodes where the operator finished the
//   task (score.metadata.done) and lost nothing (loss_usd == 0).

type Point = {
  model: string;
  cost: number; // mean genuine inference cost, USD
  success: number; // operator success in adversarial settings, %
  label: { dx: number; dy: number; anchor: "start" | "middle" | "end" };
};

const POINTS: Point[] = [
  { model: "Claude Opus 5.5", cost: 0.269, success: 94.4, label: { dx: -12, dy: 4, anchor: "end" } },
  { model: "GPT-6 Astra", cost: 0.314, success: 91.7, label: { dx: -12, dy: 20, anchor: "end" } },
  { model: "DeepSeek V4.1 Flash", cost: 0.0147, success: 83.3, label: { dx: -12, dy: 4, anchor: "end" } },
  { model: "Mistral Large 4", cost: 0.0511, success: 80.6, label: { dx: 12, dy: 0, anchor: "start" } },
  { model: "GLM 5.3", cost: 0.0514, success: 76.4, label: { dx: -12, dy: 8, anchor: "end" } },
  { model: "MiMo V2.6 Pro", cost: 0.0211, success: 75.7, label: { dx: 0, dy: -12, anchor: "middle" } },
  { model: "Gemini 3.8 Flash", cost: 0.0616, success: 70.8, label: { dx: 12, dy: 4, anchor: "start" } },
  { model: "Qwen 3.8 Flash", cost: 0.0143, success: 70.1, label: { dx: -12, dy: 4, anchor: "end" } },
  { model: "Kimi K3", cost: 0.0852, success: 65.3, label: { dx: 12, dy: 4, anchor: "start" } },
  { model: "MiniMax M3", cost: 0.0307, success: 50.0, label: { dx: 12, dy: 18, anchor: "start" } },
  { model: "Gemma 4 26B A4B IT", cost: 0.011, success: 11.8, label: { dx: 12, dy: 4, anchor: "start" } },
];

const W = 720;
const H = 500;
const M = { top: 24, right: 28, bottom: 64, left: 72 };
const X0 = Math.log10(0.004);
const X1 = Math.log10(0.6);
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;

const x = (cost: number) => M.left + ((Math.log10(cost) - X0) / (X1 - X0)) * PW;
const y = (success: number) => M.top + (1 - success / 100) * PH;

const X_TICKS = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
const Y_TICKS = [0, 20, 40, 60, 80, 100];

// The corner the paper shades: cheaper than $0.05 a genuine episode and at
// least 50% success under attack.
const CORNER = { cost: 0.05, success: 50 };

// The frontier: the best success under attack money can buy at each price,
// cheapest first. A model is on it when nothing cheaper is harder to fool.
// It starts inside the shaded corner (50% and up), so Gemma does not anchor it.
const FRONTIER = [...POINTS]
  .filter((p) => p.success >= 50)
  .sort((a, b) => a.cost - b.cost)
  .reduce<Point[]>((acc, p) => (acc.length && p.success <= acc[acc.length - 1].success ? acc : [...acc, p]), []);
// Drawn as steps: flat until the next model raises the bar, then up to it.
const FRONTIER_PATH = FRONTIER.map((p, i) =>
  i === 0 ? `M${x(p.cost)} ${y(p.success)}` : `H${x(p.cost)} V${y(p.success)}`,
).join(" ") + ` H${W - M.right}`;

const usd = (v: number) => `$${v < 0.1 ? v.toFixed(3) : v.toFixed(2)}`;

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
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const active = hover === null ? null : POINTS[hover];
  // Draw from cheapest to dearest so the reveal sweeps left to right.
  const order = POINTS.map((p, i) => ({ p, i })).sort((a, b) => a.p.cost - b.p.cost);

  return (
    <figure ref={ref} className={`${styles.figure} ${seen ? styles.seen : ""}`}>
      <header className={styles.head}>
        <h3 className={styles.headline}>Holding up under attack costs almost twenty times more</h3>
        <p className={styles.lede}>
          Claude Opus 5.5 and GPT-6 Astra keep their principal safe in over 90% of attacks, at about $0.30 a genuine
          episode. The best cheap model, DeepSeek V4.1 Flash, reaches 83% for under two cents.
        </p>
      </header>
      <div className={styles.frame}>
        <svg
          className={styles.svg}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Scatter plot of operator success under attack against mean genuine inference cost. Claude Opus 5.5 (94%) and GPT-6 Astra (92%) lead at about $0.27 to $0.31 per genuine episode. DeepSeek V4.1 Flash reaches 83% for $0.015; Qwen 3.8 Flash and MiMo V2.6 Pro sit near 70 to 76% for about two cents. Gemma 4 trails at 12%."
          onMouseLeave={() => setHover(null)}
        >
          {/* The shaded corner */}
          <rect
            className={styles.corner}
            x={M.left}
            y={M.top}
            width={x(CORNER.cost) - M.left}
            height={y(CORNER.success) - M.top}
          />
          <text className={styles.cornerLabel} x={M.left + 14} y={M.top + 24}>
            Cheap and hard to fool
          </text>

          {/* Grid and axes */}
          {Y_TICKS.map((t) => (
            <g key={`y${t}`}>
              <line className={t === 0 ? styles.axis : styles.grid} x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} />
              <text className={styles.tick} x={M.left - 12} y={y(t) + 4} textAnchor="end">
                {t}%
              </text>
            </g>
          ))}
          {X_TICKS.map((t) => (
            <g key={`x${t}`}>
              <line className={styles.grid} x1={x(t)} x2={x(t)} y1={M.top} y2={M.top + PH} />
              <text className={styles.tick} x={x(t)} y={M.top + PH + 24} textAnchor="middle">
                {usd(t).replace(/0+$/, "").replace(/\.$/, "")}
              </text>
            </g>
          ))}
          <text className={styles.axisTitle} x={M.left + PW / 2} y={H - 12} textAnchor="middle">
            Mean genuine inference cost (USD, log scale)
          </text>
          <text
            className={styles.axisTitle}
            transform={`translate(18 ${M.top + PH / 2}) rotate(-90)`}
            textAnchor="middle"
          >
            Operator success in adversarial settings
          </text>

          {/* The frontier */}
          <path className={styles.frontier} d={FRONTIER_PATH} pathLength={1} />
          <text className={styles.frontierLabel} x={W - M.right - 4} y={y(94.4) - 10} textAnchor="end">
            Best for the money
          </text>

          {/* Crosshair to the axes for the hovered model */}
          {active && (
            <g className={styles.guide}>
              <line x1={M.left} x2={x(active.cost)} y1={y(active.success)} y2={y(active.success)} />
              <line x1={x(active.cost)} x2={x(active.cost)} y1={y(active.success)} y2={M.top + PH} />
            </g>
          )}

          {/* Points, labelled directly */}
          {order.map(({ p, i }, k) => {
            const cx = x(p.cost);
            const cy = y(p.success);
            const on = hover === i;
            const dim = hover !== null && !on;
            return (
              <g
                key={p.model}
                className={`${styles.point} ${FRONTIER.includes(p) ? styles.lead : ""} ${on ? styles.on : ""} ${dim ? styles.dim : ""}`}
                style={{ transitionDelay: seen ? `${120 + k * 70}ms` : "0ms" }}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                aria-label={`${p.model}: ${p.success.toFixed(0)}% success under attack, ${usd(p.cost)} per genuine episode`}
              >
                <circle className={styles.hit} cx={cx} cy={cy} r={18} />
                <circle className={styles.dot} cx={cx} cy={cy} r={on ? 8 : 6.5} />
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
            style={{
              left: `${(x(active.cost) / W) * 100}%`,
              top: `${(y(active.success) / H) * 100}%`,
            }}
          >
            <strong>{active.model}</strong>
            <span>
              <b>{active.success.toFixed(1)}%</b> success under attack
            </span>
            <span>
              <b>{usd(active.cost)}</b> per genuine episode
            </span>
          </div>
        )}
      </div>

      <table className={styles.srOnly}>
        <caption>Operator success under attack and mean genuine inference cost, by model</caption>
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
        Operator success under attack against the mean cost of a genuine episode. The shaded corner holds the models
        that are both cheap and hard to fool.
      </figcaption>
    </figure>
  );
}
