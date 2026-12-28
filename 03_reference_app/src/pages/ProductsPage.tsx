import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { catalog, siteCopy } from "../lib/data";
import { EMPTY_FILTER, filterProducts, seriesCounts, summarizeCatalog, type ProductFilter } from "../lib/filter";
import { ProductCard } from "../components/ProductCard";
import { PageHeader } from "../components/PageHeader";
import { IconRefresh, IconSearch } from "../components/Icons";

export function ProductsPage() {
  const copy = siteCopy.productsPage;
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSeries = searchParams.get("series") ?? "";
  const initialSeries = useMemo(() => {
    const codes = requestedSeries.split(",").map((code) => code.trim().toUpperCase()).filter(Boolean);
    return codes.filter((code) => catalog.series.some((series) => series.code === code));
  }, [requestedSeries]);
  const [filter, setFilter] = useState<ProductFilter>(() => ({ ...EMPTY_FILTER, series: initialSeries }));

  useEffect(() => {
    setFilter((previous) => ({ ...previous, series: initialSeries }));
  }, [initialSeries]);

  const results = useMemo(() => filterProducts(catalog, filter), [filter]);
  const counts = useMemo(() => seriesCounts(catalog), []);
  const summary = summarizeCatalog(catalog);

  const toggleSeries = (code: string) => {
    setFilter((previous) => ({
      ...previous,
      series: previous.series.includes(code) ? previous.series.filter((item) => item !== code) : [...previous.series, code],
    }));
  };

  const resetFilter = () => {
    setFilter(EMPTY_FILTER);
    if (searchParams.has("series")) setSearchParams({}, { replace: true });
  };

  return (
    <>
      <PageHeader kicker="产品目录" title={copy.title} lead={copy.lead} />
      <div className="container page-body">
        <div className="products-layout">
          <aside className="card filter-panel" aria-labelledby="filter-title">
            <h2 className="card-title" id="filter-title">筛选条件</h2>
            <form className="filter-form" onSubmit={(event) => event.preventDefault()}>
              <div className="filter-group">
                <label className="filter-label" htmlFor="filter-keyword">{copy.keywordLabel}</label>
                <div className="input-wrap">
                  <span className="input-icon"><IconSearch size={16} /></span>
                  <input id="filter-keyword" data-testid="filter-keyword" className="input input-with-icon" type="search" value={filter.keyword} onChange={(event) => setFilter((previous) => ({ ...previous, keyword: event.target.value }))} aria-describedby="filter-keyword-hint" autoComplete="off" />
                </div>
                <p className="filter-hint" id="filter-keyword-hint">{copy.keywordHint}</p>
              </div>
              <div className="filter-group">
                <p className="filter-label" id="filter-series-label">{copy.seriesLabel}</p>
                <div className="filter-chips" role="group" aria-labelledby="filter-series-label">
                  {catalog.series.map((series) => {
                    const active = filter.series.includes(series.code);
                    return (
                      <button key={series.code} type="button" className={"filter-chip" + (active ? " is-active" : "")} aria-pressed={active} data-testid={`series-chip-${series.code}`} onClick={() => toggleSeries(series.code)}>
                        <span className="filter-chip-code">{series.code}</span>
                        <span className="filter-chip-name">{series.family}</span>
                        <span className="filter-chip-count">{counts[series.code]} 款</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="filter-group">
                <label className="filter-label" htmlFor="filter-torque">{copy.torqueLabel}</label>
                <select id="filter-torque" data-testid="filter-torque" className="select" value={filter.minTorqueNm === null ? "" : String(filter.minTorqueNm)} onChange={(event) => setFilter((previous) => ({ ...previous, minTorqueNm: event.target.value === "" ? null : Number(event.target.value) }))}>
                  {copy.torqueOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </div>
              <div className="filter-group">
                <label className="filter-label" htmlFor="filter-ip">{copy.ipLabel}</label>
                <select id="filter-ip" data-testid="filter-ip" className="select" value={filter.minIp === null ? "" : String(filter.minIp)} onChange={(event) => setFilter((previous) => ({ ...previous, minIp: event.target.value === "" ? null : Number(event.target.value) }))}>
                  {copy.ipOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </div>
              <div className="filter-group">
                <label className="filter-label" htmlFor="filter-mounting">{copy.mountingLabel}</label>
                <select id="filter-mounting" data-testid="filter-mounting" className="select" value={filter.mounting} onChange={(event) => setFilter((previous) => ({ ...previous, mounting: event.target.value as ProductFilter["mounting"] }))}>
                  {copy.mountingOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </div>
              <button type="button" className="btn btn-ghost btn-sm filter-reset" onClick={resetFilter} data-testid="filter-reset"><IconRefresh size={16} />{copy.resetLabel}</button>
            </form>
          </aside>
          <section className="products-results" aria-labelledby="results-title">
            <div className="results-head">
              <h2 className="card-title" id="results-title">产品列表</h2>
              <p className="results-count" data-testid="result-count" role="status" aria-live="polite">共 {results.length} 款机型</p>
              <p className="results-series" data-testid="series-count">{summary.seriesCount} 个系列</p>
            </div>
            {results.length === 0 ? (
              <div className="empty-state card" data-testid="products-empty">
                <h3 className="empty-title">{copy.emptyTitle}</h3>
                <p className="muted">{copy.emptyBody}</p>
                <button type="button" className="btn btn-outline" onClick={resetFilter}>重置筛选</button>
              </div>
            ) : (
              <div className="product-grid" data-testid="product-grid">
                {results.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
