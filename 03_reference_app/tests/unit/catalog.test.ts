import { describe, expect, it } from "vitest";
import { catalog, productById, scenarios } from "../../src/lib/data";
import { EMPTY_FILTER, filterProducts, seriesCounts, summarizeCatalog } from "../../src/lib/filter";
import { recommendModels, requiredTorque } from "../../src/lib/selection";
import expected from "../../../04_rubric/expected_metrics.json";

describe("合成产品目录（Q1）", () => {
  it("共 5 个系列、18 个机型且型号唯一", () => {
    expect(catalog.models).toHaveLength(18);
    expect(catalog.series).toHaveLength(5);
    expect(new Set(catalog.models.map((m) => m.id)).size).toBe(18);
    expect(catalog.models.map((m) => m.id)).toEqual([
      ...expected.queries.series_only.ids, "JCH-050", "JCH-075", "JCH-100",
      "JCB-180", "JCB-220", "JCB-260", "JCD-225", "JCD-280", "JCD-340", "JCD-400",
    ]);
  });

  it("页面计数口径与 expected_metrics.json 一致", () => {
    const summary = summarizeCatalog(catalog);
    expect(summary.modelCount).toBe(expected.catalog.models);
    expect(summary.seriesCount).toBe(expected.catalog.series);
    expect(summary.modelCount).toBe(expected.homepage.modelCount);
    expect(summary.seriesCount).toBe(expected.homepage.seriesCount);
    expect(summary.modelCount).toBe(expected.productsDefault.resultCount);
    expect(summary.seriesCount).toBe(expected.productsDefault.seriesCount);
    expect(seriesCounts(catalog)).toEqual(expected.catalog.seriesCounts);
  });

  it("目录参数自洽：输出转速 = 输入转速 / 减速比（保留 1 位小数）", () => {
    for (const model of catalog.models) {
      const expectedSpeed = Math.round((model.inputSpeedRpm / model.ratio) * 10) / 10;
      expect(model.outputSpeedRpm, model.id).toBe(expectedSpeed);
      expect(model.ratedTorqueNm).toBeGreaterThan(0);
      expect(model.efficiencyPct).toBeGreaterThan(80);
      expect(model.efficiencyPct).toBeLessThanOrEqual(100);
      expect(model.dimensionsMm.length).toBeGreaterThan(0);
      expect(model.dimensionsToleranceMm).toBeGreaterThan(0);
      expect(model.mountings.length).toBeGreaterThan(0);
      expect(model.tags.length).toBeGreaterThan(0);
      expect(model.catalogRef).toMatch(/^JC26-\d{2}-[0-9A-F]{4}$/);
    }
  });

  it("目录元数据标注合成来源与固定种子", () => {
    expect(catalog.meta.synthetic).toBe(true);
    expect(catalog.meta.seed).toBe(20261221);
    expect(catalog.meta.generator).toBe("02_inputs/generate_catalog.py");
    expect(catalog.meta.modelCount).toBe(18);
    expect(catalog.meta.seriesCount).toBe(5);
    const totalWeight = catalog.models.reduce((sum, m) => sum + m.weightKg, 0);
    expect(totalWeight).toBe(expected.catalog.totalWeightKg);
  });
});

describe("筛选口径与 expected_metrics.json 对齐（Q2）", () => {
  for (const [name, entry] of Object.entries(expected.queries)) {
    it(`query ${name} 得到精确型号集合`, () => {
      const filter = { ...EMPTY_FILTER, ...entry.filter };
      const ids = filterProducts(catalog, filter).map((m) => m.id);
      expect(ids).toEqual(entry.ids);
      expect(ids).toHaveLength(entry.count);
    });
  }
});

describe("行业场景（5 个）", () => {
  it("场景与推荐集合来自同一选型函数", () => {
    expect(scenarios).toHaveLength(5);
    expect(new Set(scenarios.map((s) => s.slug)).size).toBe(5);
    for (const scenario of scenarios) {
      const rec = recommendModels(catalog, scenario.defaultConditions).map((m) => m.id);
      const entry = expected.scenarios[scenario.slug as keyof typeof expected.scenarios];
      expect(rec, scenario.slug).toEqual(entry.recommended);
      expect(requiredTorque(scenario.defaultConditions)).toBeCloseTo(entry.requiredTorqueNm, 6);
      expect(scenario.metrics.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("每个机型的系列名与该系列名称一致", () => {
    for (const model of catalog.models) {
      const series = catalog.series.find((s) => s.code === model.series);
      expect(series, model.id).toBeDefined();
      expect(model.seriesName).toBe(series?.name);
      expect(productById.get(model.id)?.name).toBe(model.name);
    }
  });
});
