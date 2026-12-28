import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { catalog, scenarios, siteCopy, getScenario } from "../lib/data";
import { DEFAULT_CONDITIONS, recommendModels, requiredTorque, selectionReason, SERVICE_FACTORS, validateConditions, RECOMMEND_LIMIT } from "../lib/selection";
import type { Environment, Mounting, SelectionConditions, ServiceGrade } from "../lib/types";
import { ProductCard } from "../components/ProductCard";
import { PageHeader } from "../components/PageHeader";
import { IconRefresh } from "../components/Icons";

function numberValue(value: string): number {
  if (value.trim() === "") return Number.NaN;
  return Number(value);
}

export function SelectorPage() {
  const copy = siteCopy.selectorPage;
  const [searchParams, setSearchParams] = useSearchParams();
  const scenarioSlug = searchParams.get("scenario") ?? "";
  const scenario = getScenario(scenarioSlug);
  const baseConditions: SelectionConditions = scenario ? scenario.defaultConditions : DEFAULT_CONDITIONS;
  const [conditions, setConditions] = useState<SelectionConditions>(() => ({ ...baseConditions }));

  useEffect(() => {
    const nextScenario = getScenario(scenarioSlug);
    setConditions({ ...(nextScenario ? nextScenario.defaultConditions : DEFAULT_CONDITIONS) });
  }, [scenarioSlug]);

  const error = validateConditions(conditions);
  const recommendations = useMemo(() => recommendModels(catalog, conditions), [conditions]);
  const required = requiredTorque(conditions);
  const factor = SERVICE_FACTORS[conditions.serviceGrade];

  const update = <K extends keyof SelectionConditions>(key: K, value: SelectionConditions[K]) => {
    setConditions((previous) => ({ ...previous, [key]: value }));
  };

  const resetConditions = () => setConditions({ ...baseConditions });

  return (
    <>
      <PageHeader kicker="选型工具" title={copy.title} lead={copy.lead} />
      <div className="container page-body">
        <div className="selector-layout">
          <form className="card selector-form" onSubmit={(event) => event.preventDefault()} aria-label="工况条件">
            <h2 className="card-title">工况条件</h2>
            <div className="form-field">
              <label className="filter-label" htmlFor="sel-scenario">从行业场景载入</label>
              <select id="sel-scenario" data-testid="cond-scenario" className="select" value={scenario ? scenario.slug : ""} onChange={(event) => { if (event.target.value) setSearchParams({ scenario: event.target.value }, { replace: true }); else setSearchParams({}, { replace: true }); }}>
                <option value="">自定义工况（默认值）</option>
                {scenarios.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              </select>
            </div>
            <div className="form-row">
              <div className="form-field">
                <label className="filter-label" htmlFor="sel-load">{copy.fields.loadTorqueNm}</label>
                <input id="sel-load" data-testid="cond-loadTorque" className="input" type="number" min="1" step="10" value={Number.isFinite(conditions.loadTorqueNm) ? String(conditions.loadTorqueNm) : ""} onChange={(event) => update("loadTorqueNm", numberValue(event.target.value))} inputMode="decimal" />
              </div>
              <div className="form-field">
                <label className="filter-label" htmlFor="sel-speed">{copy.fields.outputSpeedRpm}</label>
                <input id="sel-speed" data-testid="cond-outputSpeed" className="input" type="number" min="1" step="5" value={Number.isFinite(conditions.outputSpeedRpm) ? String(conditions.outputSpeedRpm) : ""} onChange={(event) => update("outputSpeedRpm", numberValue(event.target.value))} inputMode="decimal" />
              </div>
            </div>
            <div className="form-field">
              <label className="filter-label" htmlFor="sel-grade">{copy.fields.serviceGrade}</label>
              <select id="sel-grade" data-testid="cond-serviceGrade" className="select" value={conditions.serviceGrade} onChange={(event) => update("serviceGrade", event.target.value as ServiceGrade)}>
                {copy.serviceGrades.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label className="filter-label" htmlFor="sel-env">{copy.fields.environment}</label>
              <select id="sel-env" data-testid="cond-environment" className="select" value={conditions.environment} onChange={(event) => update("environment", event.target.value as Environment)}>
                {copy.environments.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label className="filter-label" htmlFor="sel-mount">{copy.fields.mounting}</label>
              <select id="sel-mount" data-testid="cond-mounting" className="select" value={conditions.mounting} onChange={(event) => update("mounting", event.target.value as Mounting | "any")}>
                {siteCopy.productsPage.mountingOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </div>
            <label className="checkbox-field" htmlFor="sel-noise">
              <input id="sel-noise" data-testid="cond-noise" type="checkbox" checked={conditions.noiseSensitive} onChange={(event) => update("noiseSensitive", event.target.checked)} />
              <span>{copy.fields.noiseSensitive}</span>
            </label>
            <label className="checkbox-field" htmlFor="sel-food">
              <input id="sel-food" data-testid="cond-food" type="checkbox" checked={conditions.foodContact} onChange={(event) => update("foodContact", event.target.checked)} />
              <span>{copy.fields.foodContact}</span>
            </label>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={resetConditions} data-testid="cond-reset"><IconRefresh size={16} />{copy.resetLabel}</button>
            </div>
            <p className="formula-note">{copy.formulaNote}</p>
          </form>
          <section className="selector-results" aria-labelledby="recommend-title">
            <div className="results-head">
              <h2 className="card-title" id="recommend-title">推荐结果</h2>
              <p className="results-count" data-testid="recommendation-count" role="status" aria-live="polite">推荐机型（{error ? 0 : recommendations.length}）</p>
            </div>
            {error ? (
              <p className="form-error" role="alert" data-testid="cond-error">{error}</p>
            ) : (
              <div className="required-torque" data-testid="required-torque">所需额定扭矩 = {conditions.loadTorqueNm} N·m × 工况系数 {factor} = <strong>{Number.isFinite(required) ? Number(required.toFixed(2)) : "—"} N·m</strong></div>
            )}
            {!error && recommendations.length === 0 ? (
              <div className="empty-state card" data-testid="recommendation-empty">
                <h3 className="empty-title">{copy.emptyTitle}</h3>
                <p className="muted">{copy.emptyBody}</p>
                <button type="button" className="btn btn-outline" onClick={resetConditions}>{copy.resetLabel}</button>
              </div>
            ) : null}
            {!error && recommendations.length > 0 ? (
              <div className="recommendation-list" data-testid="recommendation-list">
                {recommendations.map((product) => (
                  <div className="recommendation" key={product.id} data-testid={`recommendation-${product.id}`} data-model-id={product.id}>
                    <p className="selection-reason">{selectionReason(product, conditions)}</p>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            ) : null}
            <p className="spec-note">{copy.disclaimer} 最多展示 {RECOMMEND_LIMIT} 款；当前场景：{scenario ? scenario.name : "自定义工况"}。</p>
            <Link className="text-link" to="/compare">把推荐机型放进对照表</Link>
            <p className="visually-hidden" data-testid="recommendation-ids" aria-hidden="true">{recommendations.map((item) => item.id).join(",")}</p>
          </section>
        </div>
      </div>
    </>
  );
}