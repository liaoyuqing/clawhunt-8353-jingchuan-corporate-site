import { describe, expect, it } from "vitest";
import { catalog } from "../../src/lib/data";
import { EMPTY_FILTER, filterProducts, ipRank, keywordMatches, seriesCounts } from "../../src/lib/filter";
import expected from "../../../04_rubric/expected_metrics.json";
import type { ProductFilter } from "../../src/lib/filter";

function ids(filter: Partial<ProductFilter>): string[] {
  return filterProducts(catalog, { ...EMPTY_FILTER, ...filter }).map((m) => m.id);
}

describe("F1 产品筛选", () => {
  it("空筛选返回全部 18 款，顺序与目录一致", () => {
    expect(ids({})).toEqual(catalog.models.map((m) => m.id));
    expect(ids({})).toHaveLength(18);
  });

  it("系列可多选（OR）且各系列计数固定为 4/4/3/3/4", () => {
    expect(seriesCounts(catalog)).toEqual({ JCR: 4, JCP: 4, JCH: 3, JCB: 3, JCD: 4 });
    expect(ids({ series: ["JCR"] })).toHaveLength(4);
    expect(ids({ series: ["JCH", "JCB"] })).toHaveLength(6);
    expect(ids({ series: ["JCR", "JCP"] })).toEqual(expected.queries.series_only.ids);
    expect(ids({ series: ["JCR", "JCP"] })).toHaveLength(8);
  });

  it("关键词按型号/名称/系列名/标签做不区分大小写的包含匹配", () => {
    expect(ids({ keyword: "输送" })).toEqual(expected.queries.keyword_only.ids);
    expect(ids({ keyword: " 输送 " })).toHaveLength(6);
    expect(ids({ keyword: "jcr-050" })).toEqual(["JCR-050"]);
    expect(ids({ keyword: "斜齿轮" })).toHaveLength(4);
    expect(ids({ keyword: "食品" })).toEqual(["JCR-090", "JCP-042", "JCP-060", "JCP-090"]);
    expect(ids({ keyword: "不存在的关键词" })).toEqual([]);
    expect(ids({ keyword: "   " })).toHaveLength(18);
  });

  it("系列与关键词叠加为 AND，并支持扭矩/IP/安装方式叠加", () => {
    expect(ids({ series: ["JCR", "JCP"], keyword: "输送" })).toEqual(["JCR-050", "JCR-070", "JCR-090", "JCR-110", "JCP-090"]);
    expect(ids({ series: ["JCR", "JCP"], keyword: "输送", minTorqueNm: 800, minIp: 65 })).toEqual(expected.queries.q2_combined.ids);
    expect(ids({ minTorqueNm: 3000 })).toEqual(expected.queries.torque_only.ids);
    expect(ids({ minIp: 65 })).toEqual(expected.queries.ip_only.ids);
    expect(ids({ mounting: "shaft" })).toEqual(expected.queries.mounting_shaft.ids);
    expect(ids({ minTorqueNm: 800, minIp: 65 })).toEqual(["JCR-090", "JCR-110", "JCP-090", "JCP-120", "JCH-100", "JCB-220", "JCB-260", "JCD-225", "JCD-280", "JCD-340", "JCD-400"]);
  });

  it("防护等级可数值比较，关键词匹配字段不包含描述/应用", () => {
    expect(ipRank("IP54")).toBe(54);
    expect(ipRank("IP66")).toBe(66);
    expect(ipRank("unknown")).toBe(0);
    const jcb180 = catalog.models.find((m) => m.id === "JCB-180");
    expect(jcb180).toBeDefined();
    // JCB-180 的应用里有「重载输送」但标签里没有「输送」：关键词只检索标签，不应命中
    expect(keywordMatches(jcb180!, "输送")).toBe(false);
    expect(jcb180!.applications).toContain("重载输送");
  });

  it("空系列数组等于不筛选；不存在的系列代码返回空集", () => {
    expect(ids({ series: [] })).toHaveLength(18);
    expect(ids({ series: ["ZZZ"] })).toHaveLength(0);
  });
});
