// Inner-page header: type only. The graphic language lives in the home hero
// and inside cards, so inner pages open straight on their content.
export default function PageHead({
  title,
  lede,
  children,
}: {
  title: React.ReactNode;
  lede?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="phead">
      <div className="wrap">
        <h1 className="display">{title}</h1>
        {lede ? <p className="lede">{lede}</p> : null}
        {children}
      </div>
    </header>
  );
}
