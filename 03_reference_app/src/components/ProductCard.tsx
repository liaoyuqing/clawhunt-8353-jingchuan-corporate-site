import { Link } from "react-router-dom";
import { formatEfficiency, formatRatio, formatSpeed, formatTorque, formatWeight } from "../lib/format";
import type { Product } from "../lib/types";
import { useStore } from "../state/StoreContext";

export function ProductCard({ product }: { product: Product }) {
  const { compareIds, inquiryItems, toggleCompareItem, addInquiry } = useStore();
  const inCompare = compareIds.includes(product.id);
  const inInquiry = inquiryItems.some((item) => item.modelId === product.id);
  return (
    <article className="product-card" data-testid={`product-card-${product.id}`} data-model-id={product.id}>
      <div className="product-card-top">
        <span className="chip">{product.series}</span>
        <span className="chip">{product.ipRating}</span>
        {product.foodGrade ? <span className="chip chip-food">食品级</span> : null}
      </div>
      <h3 className="product-card-title">
        <Link className="card-link" to={`/products/${product.id}`}>{product.name}</Link>
      </h3>
      <p className="product-card-tagline">{product.tagline}</p>
      <dl className="spec-grid">
        <div><dt>额定扭矩</dt><dd>{formatTorque(product.ratedTorqueNm)}</dd></div>
        <div><dt>减速比</dt><dd>{formatRatio(product.ratio)}</dd></div>
        <div><dt>输出转速</dt><dd>{formatSpeed(product.outputSpeedRpm)}</dd></div>
        <div><dt>传动效率</dt><dd>{formatEfficiency(product.efficiencyPct)}</dd></div>
        <div><dt>重量</dt><dd>{formatWeight(product.weightKg)}</dd></div>
        <div><dt>防护等级</dt><dd>{product.ipRating}</dd></div>
      </dl>
      <p className="product-card-tags">{product.tags.map((tag) => <span key={tag}>#{tag}</span>)}</p>
      <div className="product-card-actions">
        <Link className="btn btn-ghost btn-sm" to={`/products/${product.id}`}>查看详情</Link>
        <button type="button" className={"btn btn-sm " + (inCompare ? "btn-secondary" : "btn-outline")} aria-pressed={inCompare} onClick={() => toggleCompareItem(product.id)} data-testid={`compare-toggle-${product.id}`}>
          {inCompare ? "移出对照" : "加入对照"}
        </button>
        <button type="button" className={"btn btn-sm " + (inInquiry ? "btn-secondary" : "btn-primary")} onClick={() => addInquiry(product.id)} data-testid={`inquiry-add-${product.id}`} disabled={inInquiry}>
          {inInquiry ? "已在询价单" : "加入询价"}
        </button>
      </div>
    </article>
  );
}
