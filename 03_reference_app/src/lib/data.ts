import rawCatalog from "../../../02_inputs/products.json";
import rawScenarios from "../../../02_inputs/scenarios.json";
import rawCopy from "../../../02_inputs/copy.json";
import type { Catalog, Product, Scenario, Series, SiteCopy } from "./types";

// 三份 JSON 均来自仓库根目录 02_inputs（唯一事实来源），由 Vite 在构建时打入本地包。
export const catalog = rawCatalog as unknown as Catalog;
export const scenarios = (rawScenarios as unknown as { scenarios: Scenario[] }).scenarios;
export const siteCopy = rawCopy as unknown as SiteCopy;

export const productById: Map<string, Product> = new Map(catalog.models.map((model) => [model.id, model]));
export const seriesByCode: Map<string, Series> = new Map(catalog.series.map((series) => [series.code, series]));

export function getScenario(slug: string | null): Scenario | undefined {
  if (!slug) return undefined;
  return scenarios.find((scenario) => scenario.slug === slug);
}
