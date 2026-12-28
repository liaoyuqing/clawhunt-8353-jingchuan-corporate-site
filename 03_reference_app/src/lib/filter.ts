import type { Catalog, Mounting, Product } from "./types";

export interface ProductFilter {
  series: string[];
  keyword: string;
  minTorqueNm: number | null;
  minIp: number | null;
  mounting: Mounting | "any";
}

export const EMPTY_FILTER: ProductFilter = { series: [], keyword: "", minTorqueNm: null, minIp: null, mounting: "any" };

// 防护等级按数值排序：IP66 > IP65 > IP55 > IP54。
export function ipRank(ipRating: string): number {
  const matched = /^IP(\d{2})$/.exec(ipRating);
  return matched ? Number(matched[1]) : 0;
}

// 关键词为包含匹配，检索字段固定为：型号、名称、系列名、标签（不区分大小写）。
export function keywordMatches(model: Product, keyword: string): boolean {
  const query = keyword.trim().toLowerCase();
  if (!query) return true;
  const haystack = [model.id, model.name, model.seriesName, ...model.tags].join(" ").toLowerCase();
  return haystack.includes(query);
}

export function filterProducts(catalog: Catalog, filter: ProductFilter): Product[] {
  return catalog.models.filter((model) => {
    if (filter.series.length > 0 && !filter.series.includes(model.series)) return false;
    if (!keywordMatches(model, filter.keyword)) return false;
    if (filter.minTorqueNm !== null && model.ratedTorqueNm < filter.minTorqueNm) return false;
    if (filter.minIp !== null && ipRank(model.ipRating) < filter.minIp) return false;
    if (filter.mounting !== "any" && !model.mountings.includes(filter.mounting)) return false;
    return true;
  });
}

export function seriesCounts(catalog: Catalog): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const series of catalog.series) counts[series.code] = 0;
  for (const model of catalog.models) counts[model.series] = (counts[model.series] ?? 0) + 1;
  return counts;
}

export interface CatalogSummary {
  modelCount: number;
  seriesCount: number;
  seriesCounts: Record<string, number>;
}

export function summarizeCatalog(catalog: Catalog): CatalogSummary {
  return { modelCount: catalog.models.length, seriesCount: catalog.series.length, seriesCounts: seriesCounts(catalog) };
}
