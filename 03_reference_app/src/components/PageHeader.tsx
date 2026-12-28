export function PageHeader({ kicker, title, lead }: { kicker?: string; title: string; lead?: string }) {
  return (
    <div className="page-head">
      <div className="container">
        {kicker ? <p className="eyebrow">{kicker}</p> : null}
        <h1 className="page-title">{title}</h1>
        {lead ? <p className="page-lead">{lead}</p> : null}
      </div>
    </div>
  );
}
