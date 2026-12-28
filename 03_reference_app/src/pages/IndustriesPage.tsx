import { Link } from "react-router-dom";
import { catalog, scenarios } from "../lib/data";
import { recommendModels } from "../lib/selection";
import { formatTorque, formatRatio } from "../lib/format";
import { PageHeader } from "../components/PageHeader";
import { IconArrowRight } from "../components/Icons";

export function IndustriesPage() {
  return (
    <>
      <PageHeader kicker="行业方案" title="把常见工况沉淀成可复用的选型起点" lead="每个场景都给出设计负载、目标输出转速、工况等级与环境条件；点击“按此工况试算”即可带着这些条件进入工况选型。" />
      <div className="container page-body">
        <div className="industry-grid industry-grid-page">
          {scenarios.map((scenario) => {
            const recommended = recommendModels(catalog, scenario.defaultConditions);
            return (
              <article className="card industry-card" key={scenario.slug} id={scenario.slug} data-testid={`scenario-${scenario.slug}`}>
                <p className="eyebrow">{scenario.kicker}</p>
                <h2 className="industry-name">{scenario.name}</h2>
                <p className="muted">{scenario.summary}</p>
                <p className="industry-challenge"><strong>选型难点：</strong>{scenario.challenge}</p>
                <dl className="industry-facts">
                  {scenario.metrics.map((metric) => <div key={metric.label}><dt>{metric.label}</dt><dd>{metric.value}</dd></div>)}
                </dl>
                <h3 className="industry-subtitle">该工况默认条件下的推荐机型（{recommended.length}）</h3>
                {recommended.length > 0 ? (
                  <ul className="industry-recommend">
                    {recommended.map((model) => (
                      <li key={model.id}>
                        <Link to={`/products/${model.id}`}>{model.name}</Link>
                        <span className="industry-recommend-meta">{formatTorque(model.ratedTorqueNm)} · {formatRatio(model.ratio)} · {model.ipRating}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">该工况默认条件暂无匹配机型，进入选型工具调整负载或转速后重试。</p>
                )}
                <Link className="btn btn-primary" to={`/selector?scenario=${scenario.slug}`} data-testid={`scenario-link-${scenario.slug}`}>按此工况试算<IconArrowRight size={16} /></Link>
              </article>
            );
          })}
        </div>
      </div>
    </>
  );
}
