export function SectionIntro({ kicker, title, lead, titleId }: { kicker?: string; title: string; lead?: string; titleId?: string }) {
  return (
    <div className="section-intro">
      {kicker ? <p className="eyebrow">{kicker}</p> : null}
      <h2 className="section-title" id={titleId}>{title}</h2>
      {lead ? <p className="section-lead">{lead}</p> : null}
    </div>
  );
}
