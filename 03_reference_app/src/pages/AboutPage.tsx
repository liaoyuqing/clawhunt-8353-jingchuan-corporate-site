import { siteCopy } from "../lib/data";
import { PageHeader } from "../components/PageHeader";

export function AboutPage() {
  const copy = siteCopy.about;
  return (
    <>
      <PageHeader kicker="关于我们" title={copy.title} lead={copy.lead} />
      <div className="container page-body">
        <div className="about-layout">
          <article className="card about-card">
            <h2 className="card-title">我们的故事</h2>
            {copy.story.map((paragraph) => <p className="about-paragraph" key={paragraph.slice(0, 16)}>{paragraph}</p>)}
          </article>
          <aside className="card about-card">
            <h2 className="card-title">我们相信</h2>
            <ul className="about-values">
              {copy.values.map((value) => (
                <li key={value.title}>
                  <h3 className="value-title">{value.title}</h3>
                  <p className="muted">{value.body}</p>
                </li>
              ))}
            </ul>
          </aside>
        </div>
        <section className="card about-card" aria-labelledby="milestone-title">
          <h2 className="card-title" id="milestone-title">发展历程</h2>
          <ol className="timeline">
            {copy.milestones.map((milestone) => (
              <li className="timeline-item" key={milestone.year}>
                <span className="timeline-year">{milestone.year}</span>
                <p className="timeline-event">{milestone.event}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="card about-card" aria-labelledby="compliance-title">
          <h2 className="card-title" id="compliance-title">素材与合规声明</h2>
          <p className="about-paragraph">本官网的品牌、文案、产品目录、行业场景与设计稿均为合成虚构内容，由项目编写组原创并自绘；不含真实生产数据、有效凭证、个人隐私或无权对外交付的第三方内容。</p>
          <p className="about-paragraph">素材授权覆盖 AI 模型训练与评测，并允许改写加工与再分发；逐项来源、许可证与 SHA-256 见仓库 <code>05_sources/PROVENANCE.md</code>。</p>
        </section>
      </div>
    </>
  );
}
