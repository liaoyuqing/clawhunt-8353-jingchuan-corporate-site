import { Link, useParams } from "react-router-dom";
import { catalog, productById, seriesByCode } from "../lib/data";
import { formatBacklash, formatDimensions, formatEfficiency, formatLeadTime, formatMountings, formatNoise, formatPower, formatRatio, formatSpeed, formatTempRange, formatTolerance, formatTorque, formatWeight } from "../lib/format";
import { useStore } from "../state/StoreContext";
import { PageHeader } from "../components/PageHeader";
import { IconArrowRight, IconCheck } from "../components/Icons";
import { NotFoundPage } from "./NotFoundPage";

export function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const product = params.id ? productById.get(params.id) : undefined;
  const { compareIds, inquiryItems, toggleCompareItem, addInquiry } = useStore();
  if (!product) return <NotFoundPage />;
  const series = seriesByCode.get(product.series);
  const inCompare = compareIds.includes(product.id);
  const inInquiry = inquiryItems.some((item) => item.modelId === product.id);
  const related = catalog.models.filter((model) => model.series === product.series && model.id !== product.id);
  const specs: { label: string; value: string }[] = [
    { label: "额定扭矩", value: formatTorque(product.ratedTorqueNm) },
    { label: "减速比", value: formatRatio(product.ratio) },
    { label: "输入转速", value: formatSpeed(product.inputSpeedRpm) },
    { label: "输出转速", value: formatSpeed(product.outputSpeedRpm) },
    { label: "额定功率", value: formatPower(product.ratedPowerKw) },
    { label: "传动效率", value: formatEfficiency(product.efficiencyPct) },
    { label: "背隙", value: formatBacklash(product.backlashArcmin) },
    { label: "防护等级", value: product.ipRating },
    { label: "工作温度", value: formatTempRange(product) },
    { label: "安装方式", value: formatMountings(product.mountings) },
    { label: "重量", value: formatWeight(product.weightKg) },
    { label: "外形尺寸（长×宽×高）", value: formatDimensions(product.dimensionsMm) },
    { label: "尺寸公差", value: formatTolerance(product.dimensionsToleranceMm) },
    { label: "额定噪声", value: formatNoise(product.noiseDb) },
    { label: "标准交期", value: formatLeadTime(product.leadTimeWeeks) },
  ];
  return (
    <>
      <div className="container breadcrumb-wrap">
        <nav className="breadcrumb" aria-label="面包屑">
          <Link to="/">首页</Link><span aria-hidden="true">/</span>
          <Link to="/products">产品中心</Link><span aria-hidden="true">/</span>
          <Link to={`/products?series=${product.series}`}>{series?.shortName ?? product.series}</Link><span aria-hidden="true">/</span>
          <span aria-current="page">{product.id}</span>
        </nav>
      </div>
      <PageHeader kicker={`${product.series} · ${product.catalogRef}`} title={product.name} lead={product.tagline} />
      <div className="container page-body">
        <div className="detail-layout">
          <article className="detail-main">
            <div className="detail-top">
              <div className="detail-badges">
                <span className="chip">{product.ipRating}</span>
                {product.foodGrade ? <span className="chip chip-food">食品级</span> : null}
                {product.tags.map((tag) => <span className="chip" key={tag}>#{tag}</span>)}
              </div>
              <div className="detail-actions">
                <button type="button" className={"btn " + (inCompare ? "btn-secondary" : "btn-outline")} aria-pressed={inCompare} onClick={() => toggleCompareItem(product.id)} data-testid="detail-compare-toggle">{inCompare ? "移出对照" : "加入对照"}（{compareIds.includes(product.id) ? compareIds.length : Math.min(compareIds.length + 1, 3)}/3）</button>
                <button type="button" className={"btn " + (inInquiry ? "btn-secondary" : "btn-primary")} onClick={() => addInquiry(product.id)} disabled={inInquiry} data-testid="detail-inquiry-add">{inInquiry ? "已在询价单" : "加入询价单"}</button>
              </div>
            </div>
            <p className="detail-description">{product.description}</p>
            <div className="card highlight-card">
              <dl className="highlight-grid">
                <div><dt>额定扭矩</dt><dd>{formatTorque(product.ratedTorqueNm)}</dd></div>
                <div><dt>减速比</dt><dd>{formatRatio(product.ratio)}</dd></div>
                <div><dt>输出转速</dt><dd>{formatSpeed(product.outputSpeedRpm)}</dd></div>
                <div><dt>传动效率</dt><dd>{formatEfficiency(product.efficiencyPct)}</dd></div>
              </dl>
            </div>
            <section className="card detail-section" aria-labelledby="spec-title">
              <h2 className="card-title" id="spec-title">技术参数</h2>
              <dl className="param-grid">
                {specs.map((spec) => <div className="param-row" key={spec.label}><dt>{spec.label}</dt><dd>{spec.value}</dd></div>)}
              </dl>
              <p className="spec-note">手册标签：{product.manualLabel}。参数为合成目录数据，尺寸公差为外形尺寸的通用制造公差。</p>
            </section>
            <section className="card detail-section" aria-labelledby="app-title">
              <h2 className="card-title" id="app-title">典型应用</h2>
              <ul className="check-list">
                {product.applications.map((item) => <li key={item}><IconCheck size={16} />{item}</li>)}
              </ul>
              <p className="spec-note">目录编号：{product.catalogRef} · 系列：{series?.name ?? product.series}</p>
            </section>
          </article>
          <aside className="card detail-aside" aria-labelledby="aside-title">
            <h2 className="card-title" id="aside-title">同系列其他机型</h2>
            <ul className="related-list">
              {related.map((model) => (
                <li key={model.id}>
                  <Link className="related-link" to={`/products/${model.id}`}>
                    <span className="related-id">{model.id}</span>
                    <span className="related-meta">{formatTorque(model.ratedTorqueNm)} · {formatRatio(model.ratio)} · {model.ipRating}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link className="text-link" to={`/products?series=${product.series}`}>查看 {series?.shortName ?? product.series} 全部机型<IconArrowRight size={16} /></Link>
            <Link className="text-link" to="/selector">不确定机型？按工况选型<IconArrowRight size={16} /></Link>
          </aside>
        </div>
      </div>
    </>
  );
}
