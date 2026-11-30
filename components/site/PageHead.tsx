import Flow, { type FlowVariant } from "@/components/fx/Flow";

export default function PageHead({
  title,
  lede,
  art,
  children,
}: {
  title: React.ReactNode;
  lede?: React.ReactNode;
  art: FlowVariant;
  children?: React.ReactNode;
}) {
  return (
    <header className="phead">
      <div className="phead-art">
        <Flow variant={art} className="phead-flow" />
      </div>
      <div className="wrap">
        <h1 className="display">{title}</h1>
        {lede ? <p className="lede">{lede}</p> : null}
        {children}
      </div>
    </header>
  );
}
