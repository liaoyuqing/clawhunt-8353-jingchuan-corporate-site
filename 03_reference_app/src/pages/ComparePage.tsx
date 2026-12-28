import { Link } from "react-router-dom";
import { COMPARE_LIMIT } from "../lib/compare";
import { productById, siteCopy } from "../lib/data";
import { COMPARE_FIELDS } from "../lib/format";
import type { Product } from "../lib/types";
import { useStore } from "../state/StoreContext";
import { PageHeader } from "../components/PageHeader";

export function ComparePage() {
  const copy = siteCopy.comparePage;
  const { compareIds, removeCompare, clearCompare } = useStore();
  const models = compareIds.map((id) => productById.get(id)).filter((item): item is Product => Boolean(item));
  return (
    <>
      <PageHeader kicker="对照工具" title={copy.title} lead={copy.lead} />
      <div className="container page-body">
        {models.length === 0 ? (
          <div className="empty-state card" data-testid="compare-empty">
            <h2 className="empty-title">{copy.emptyTitle}</h2>
            <p className="muted">{copy.emptyBody}</p>
            <Link className="btn btn-primary" to="/products">去产品中心挑选机型</Link>
          </div>
        ) : (
          <section className="card compare-card" aria-labelledby="compare-title">
            <div className="compare-head">
              <h2 className="card-title" id="compare-title">参数对照（{models.length}/{COMPARE_LIMIT}）</h2>
              <div className="compare-head-actions">
                <Link className="btn btn-outline btn-sm" to="/products">继续添加机型</Link>
                <button type="button" className="btn btn-ghost btn-sm" onClick={clearCompare} data-testid="compare-clear">清空对照</button>
              </div>
            </div>
            <div className="compare-table-wrap">
              <table className="compare-table" data-testid="compare-table">
                <caption className="visually-hidden">已选机型参数逐项对照</caption>
                <thead>
                  <tr>
                    <th scope="col">参数</th>
                    {models.map((model) => (
                      <th scope="col" key={model.id} data-testid={`compare-col-${model.id}`}>
                        <Link className="compare-model-link" to={`/products/${model.id}`}>{model.name}</Link>
                        <button type="button" className="compare-remove" onClick={() => removeCompare(model.id)} data-testid={`compare-remove-${model.id}`} aria-label={`从对照中移除 ${model.id}`}>移除</button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARE_FIELDS.map((field) => (
                    <tr key={field.key} data-field={field.key}>
                      <th scope="row">{field.label}</th>
                      {models.map((model) => <td key={model.id} data-testid={`compare-cell-${field.key}-${model.id}`}>{field.value(model)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="spec-note">对照表数值、单位与公差全部由 02_inputs/products.json 经统一格式函数生成；尺寸公差为外形尺寸通用制造公差。</p>
          </section>
        )}
        {models.length > 0 && models.length < COMPARE_LIMIT ? (
          <p className="compare-hint muted">还可以再加 {COMPARE_LIMIT - models.length} 款机型。返回<Link className="text-link" to="/products">产品中心</Link>继续挑选。</p>
        ) : null}
      </div>
    </>
  );
}
