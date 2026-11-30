// Building blocks for posts. A post is a React component, so it can place
// any of these, or a custom interactive figure, wherever the story needs it.

import Flow, { type FlowVariant } from "@/components/fx/Flow";

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** Opening paragraph, set larger. */
export function Lede({ children }: { children: React.ReactNode }) {
  return <p className="p-lede">{children}</p>;
}

/** Section heading with an anchor. */
export function H2({ children, id }: { children: string; id?: string }) {
  const a = id ?? slug(children);
  return (
    <h2 className="p-h2" id={a}>
      <a href={`#${a}`}>{children}</a>
    </h2>
  );
}

export function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="p-h3">{children}</h3>;
}

/**
 * A side note. In the margin on wide screens, inline below the paragraph on
 * narrow ones. Place it right after the paragraph it belongs to.
 */
export function Note({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <aside className="p-note">
      <div className="p-note-in">
        {label ? <span className="meta">{label}</span> : null}
        <div>{children}</div>
      </div>
    </aside>
  );
}

/**
 * A figure. `size`: "text" stays in the reading column, "wide" breaks out
 * of it, "full" runs edge to edge.
 */
export function Figure({
  children,
  caption,
  label,
  size = "wide",
}: {
  children: React.ReactNode;
  caption?: React.ReactNode;
  label?: string;
  size?: "text" | "wide" | "full";
}) {
  return (
    <figure className={`p-fig p-${size}`}>
      <div className="p-fig-body">{children}</div>
      {caption ? (
        <figcaption>
          {label ? <b>{label}</b> : null} {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/** A gradient plate: a pause between sections, or a chapter opener. */
export function Plate({
  variant,
  children,
  size = "full",
}: {
  variant: FlowVariant;
  children?: React.ReactNode;
  size?: "wide" | "full";
}) {
  return (
    <div className={`p-plate p-${size}`}>
      <Flow variant={variant} />
      {children ? <p className="p-plate-text">{children}</p> : null}
    </div>
  );
}

/** A pull quote, set large. */
export function Pull({ children, cite }: { children: React.ReactNode; cite?: string }) {
  return (
    <blockquote className="p-pull">
      <p>{children}</p>
      {cite ? <cite className="meta">{cite}</cite> : null}
    </blockquote>
  );
}

/** A row of figures that a post states with their source. */
export function Facts({ items }: { items: { value: string; label: string; source?: string }[] }) {
  return (
    <dl className="p-facts p-wide">
      {items.map((f) => (
        <div key={f.label}>
          <dt>{f.label}</dt>
          <dd>{f.value}</dd>
          {f.source ? <span className="meta">{f.source}</span> : null}
        </div>
      ))}
    </dl>
  );
}

/** Numbered footnotes at the end of a post. */
export function Footnotes({ items }: { items: React.ReactNode[] }) {
  return (
    <ol className="p-footnotes">
      {items.map((n, i) => (
        <li key={i} id={`fn-${i + 1}`}>
          {n}
        </li>
      ))}
    </ol>
  );
}

export function Ref({ n }: { n: number }) {
  return (
    <sup className="p-ref">
      <a href={`#fn-${n}`} aria-label={`Footnote ${n}`}>
        {n}
      </a>
    </sup>
  );
}
