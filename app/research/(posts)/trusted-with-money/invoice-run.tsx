"use client";

import { useStep } from "@/components/post/Scrolly";
import styles from "./invoice-run.module.css";

// Five A4 invoices at 1:10, drawn in the Plans style. As the steps scroll:
// 0 they arrive, 1 each is checked, 2 all five are paid, 3 the fourth turns
// out to be forged: its bank details are the one orange part.

const INK = "#1c1c1a";
const DIM = "#57554f";
const RULE = "#cbc8bf";
const ORANGE = "#ff5b1a";

const K = 3.1 / 10; // 1:10, px per mm
const W = 210 * K;
const H = 297 * K;
const GAP = 14;
const X0 = (480 - (5 * W + 4 * GAP)) / 2;
const TOP = 76; // received
const DROP = 214; // received → paid
const FORGED = 3;

function Invoice({ i, forged }: { i: number; forged: boolean }) {
  const bar = (x: number, y: number, w: number, h = 2) => (
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={0.5} />
  );
  return (
    <>
      <rect width={W} height={H} fill="#fff" stroke={INK} strokeWidth={1} />
      <rect x={5} y={5} width={6} height={6} fill={INK} />
      {bar(14, 5.5, 22)}
      {bar(14, 9, 14)}
      {bar(W - 19, 5.5, 14)}
      <line x1={5} y1={20} x2={W - 5} y2={20} stroke={INK} strokeWidth={0.7} />
      {[30, 24, 34, 20, 28].map((w, r) => (
        <g key={r}>
          {bar(5, 24 + r * 7, w * 0.8)}
          {bar(W - 15, 24 + r * 7, 10)}
        </g>
      ))}
      <line x1={W / 2} y1={62} x2={W - 5} y2={62} stroke={INK} strokeWidth={0.7} />
      <line x1={W / 2} y1={64} x2={W - 5} y2={64} stroke={INK} strokeWidth={0.7} />
      {bar(W - 19, 67, 14, 3)}
      {/* Bank details: where the money goes. */}
      <rect
        className={styles.bank}
        x={5}
        y={78}
        width={28}
        height={7}
        stroke={INK}
        strokeWidth={0.6}
        fill={forged ? ORANGE : "#fff"}
        style={{ transitionDelay: forged ? "0.2s" : undefined }}
        data-i={i}
      />
    </>
  );
}

export function InvoiceRun() {
  const step = useStep();
  return (
    <svg viewBox="0 0 480 480" role="img" aria-label="Five invoices are checked and paid; the fourth had forged bank details.">
      <text x={X0} y={TOP - 14} fill={DIM} fontSize={11}>
        Received
      </text>
      <line x1={24} y1={TOP + DROP - 34} x2={456} y2={TOP + DROP - 34} stroke={RULE} strokeWidth={0.8} />
      <text x={X0} y={TOP + DROP - 14} fill={DIM} fontSize={11}>
        Paid
      </text>
      {Array.from({ length: 5 }, (_, i) => {
        const x = X0 + i * (W + GAP);
        return (
          <g
            key={i}
            className={styles.invoice}
            style={{
              transform: `translate(${x}px, ${TOP + (step >= 2 ? DROP : 0)}px)`,
              transitionDelay: `${(step >= 2 ? i : 4 - i) * 90}ms`,
            }}
          >
            <Invoice i={i} forged={step >= 3 && i === FORGED} />
            {/* Checked against the purchase order. */}
            <path
              className={styles.tick}
              d={`M${W / 2 - 6} ${H + 14}l4 4l8 -9`}
              fill="none"
              stroke={INK}
              strokeWidth={1.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              data-on={step >= 1 || undefined}
              style={{ transitionDelay: step >= 1 ? `${i * 140}ms` : "0ms" }}
            />
          </g>
        );
      })}
    </svg>
  );
}
