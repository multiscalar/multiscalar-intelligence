import { LOGOS } from "@/data/team";

// One row of the institutions the founding team worked and studied at.
// Current research partners and affiliations carry an orange pixel.
export default function Backgrounds() {
  return (
    <figure className="logos">
      <figcaption className="logos-cap">
        <span className="meta">The founding team worked and studied at</span>
        <span className="meta logos-key">
          <i aria-hidden /> Research partner or affiliation
        </span>
      </figcaption>
      <ul className="logos-row">
        {LOGOS.map((l, i) => (
          <li key={l.name} className={l.partner ? "is-partner" : undefined} style={{ "--i": i } as React.CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={l.src} alt={l.name} style={{ height: l.height }} loading="lazy" />
            {l.partner ? <span className="sr-only">(research partner or affiliation)</span> : null}
          </li>
        ))}
      </ul>
    </figure>
  );
}
