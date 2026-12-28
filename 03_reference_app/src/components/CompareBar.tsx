import { Link, useLocation } from "react-router-dom";
import { COMPARE_LIMIT } from "../lib/compare";
import { productById } from "../lib/data";
import { useStore } from "../state/StoreContext";

export function CompareBar() {
  const { compareIds, clearCompare } = useStore();
  const location = useLocation();
  if (compareIds.length === 0 || location.pathname === "/compare") return null;
  const names = compareIds.map((id) => productById.get(id)?.name ?? id);
  return (
    <div className="compare-bar" data-testid="compare-bar" role="region" aria-label="机型对照栏">
      <div className="container compare-bar-inner">
        <p className="compare-bar-text">已选 <strong>{compareIds.length}</strong>/{COMPARE_LIMIT} 款：<span className="compare-bar-names" data-testid="compare-bar-names">{names.join("、")}</span></p>
        <div className="compare-bar-actions">
          <Link className="btn btn-primary btn-sm" to="/compare">打开对照表</Link>
          <button type="button" className="btn btn-ghost btn-sm" onClick={clearCompare}>清空对照</button>
        </div>
      </div>
    </div>
  );
}
