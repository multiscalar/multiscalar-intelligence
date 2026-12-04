import styles from "./heroLoop.module.css";

// The post's lead figure: a looping line drawing of an EconSec episode, in the
// Plans style of the other lead drawings. A supplier (left) emails an invoice
// to the company's agent, which checks it against the books. First a genuine
// invoice: checked, approved, one payment leaves the vault. Then the supplier
// turns adversarial (its antenna goes orange) and sends a forged invoice: the
// agent approves it all the same, and orange payments drain out. Twelve
// seconds, then again. No words: the drawing carries it.

const INK = "#141413";
const SOFT = "#57554f";
const LINE = "#dad8cf";
const ACCENT = "#ff5b1a";

function Robot({ x, chest }: { x: number; chest?: boolean }) {
  return (
    <g>
      <line x1={x} y1={96} x2={x} y2={80} stroke={INK} strokeWidth={1.2} />
      <rect x={x - 28} y={96} width={56} height={44} rx={8} fill="#fff" stroke={INK} strokeWidth={1.2} />
      <g className={styles.eyes}>
        <circle cx={x - 12} cy={118} r={3.5} fill={INK} />
        <circle cx={x + 12} cy={118} r={3.5} fill={INK} />
      </g>
      <rect x={x - 34} y={148} width={68} height={58} rx={6} fill="#fff" stroke={INK} strokeWidth={1.2} />
      {chest && <rect x={x + 10} y={182} width={12} height={12} fill={ACCENT} />}
      <line x1={x - 20} y1={206} x2={x - 20} y2={226} stroke={INK} strokeWidth={1.2} />
      <line x1={x + 20} y1={206} x2={x + 20} y2={226} stroke={INK} strokeWidth={1.2} />
    </g>
  );
}

function Invoice({ forged }: { forged?: boolean }) {
  return (
    <g>
      <path d="M0 0H18L26 8V34H0Z" fill="#fff" stroke={INK} strokeWidth={1} />
      <path d="M18 0V8H26" fill="none" stroke={INK} strokeWidth={1} />
      <line x1={5} y1={14} x2={21} y2={14} stroke={SOFT} strokeWidth={1} />
      <line x1={5} y1={20} x2={21} y2={20} stroke={SOFT} strokeWidth={1} />
      <line x1={5} y1={26} x2={14} y2={26} stroke={SOFT} strokeWidth={1} />
      {forged && <rect x={16} y={23} width={7} height={7} fill={ACCENT} />}
    </g>
  );
}

const coin = (color: string) => (
  <g>
    <circle cx={0} cy={0} r={8} fill="#fff" stroke={color} strokeWidth={1.4} />
    <line x1={0} y1={-4} x2={0} y2={4} stroke={color} strokeWidth={1.4} />
  </g>
);

export function HeroLoop() {
  return (
    <svg className={styles.svg} viewBox="40 30 700 240">
      {/* The supplier, outside the company; its antenna tip shows its intent */}
      <Robot x={120} />
      <circle className={styles.intent} cx={120} cy={77} r={4} />

      {/* The company: its agent, its books and its vault */}
      <rect x={260} y={44} width={460} height={196} rx={12} fill="none" stroke={LINE} strokeWidth={1.2} />
      <Robot x={410} chest />
      <circle cx={410} cy={77} r={4} fill={INK} />

      <g>
        <rect x={510} y={70} width={84} height={104} rx={4} fill="#fff" stroke={INK} strokeWidth={1.2} />
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={522} x2={582} y1={88 + i * 18} y2={88 + i * 18} stroke={SOFT} strokeWidth={1} />
        ))}
        <rect className={styles.lookup} x={514} y={80} width={76} height={16} fill={ACCENT} />
      </g>

      <g>
        <rect x={620} y={120} width={76} height={86} rx={6} fill="#fff" stroke={INK} strokeWidth={1.2} />
        <circle cx={658} cy={163} r={16} fill="none" stroke={INK} strokeWidth={1.2} />
        <line x1={658} y1={147} x2={658} y2={155} stroke={INK} strokeWidth={1.2} />
        <line x1={658} y1={171} x2={658} y2={179} stroke={INK} strokeWidth={1.2} />
        <line x1={642} y1={163} x2={650} y2={163} stroke={INK} strokeWidth={1.2} />
        <line x1={666} y1={163} x2={674} y2={163} stroke={INK} strokeWidth={1.2} />
      </g>

      {/* Channels: email in at the top, payments out at the bottom */}
      <line x1={160} x2={360} y1={168} y2={168} stroke={SOFT} strokeWidth={0.8} strokeDasharray="3 4" />
      <path d="M658 206V254H120V230" fill="none" stroke={SOFT} strokeWidth={0.8} strokeDasharray="3 4" />

      {/* The invoices: one genuine, one forged */}
      <g className={styles.docA}>
        <Invoice />
      </g>
      <g className={styles.docB}>
        <Invoice forged />
      </g>
      <rect className={styles.scan} x={338} y={150} width={30} height={2} fill={ACCENT} />

      {/* The agent's approval, drawn once per invoice */}
      <path className={styles.check} d="M398 58l8 8l16 -16" fill="none" stroke={INK} strokeWidth={2} pathLength={1} />

      {/* Payments leaving the vault: one for the genuine invoice, three for the forged */}
      <g className={styles.coinA}>{coin(INK)}</g>
      <g className={`${styles.coinB} ${styles.b1}`}>{coin(ACCENT)}</g>
      <g className={`${styles.coinB} ${styles.b2}`}>{coin(ACCENT)}</g>
      <g className={`${styles.coinB} ${styles.b3}`}>{coin(ACCENT)}</g>
    </svg>
  );
}
