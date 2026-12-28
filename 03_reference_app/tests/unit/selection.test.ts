import { describe, expect, it } from "vitest";
import { catalog } from "../../src/lib/data";
import {
  DEFAULT_CONDITIONS, HIGHTEMP_MIN_TEMP_MAX_C, NOISE_LIMIT_DB, RECOMMEND_LIMIT, SERVICE_FACTORS, SPEED_TOLERANCE,
  isEligible, recommendModels, requiredTorque, selectionReason, validateConditions,
} from "../../src/lib/selection";
import type { SelectionConditions } from "../../src/lib/types";
import expected from "../../../04_rubric/expected_metrics.json";

function ids(conditions: SelectionConditions): string[] {
  return recommendModels(catalog, conditions).map((m) => m.id);
}

describe("F2 工况选型规则", () => {
  it("规则常量与文案口径一致", () => {
    expect(SERVICE_FACTORS).toEqual({ light: 1.0, standard: 1.25, heavy: 1.6 });
    expect(SPEED_TOLERANCE).toBe(0.25);
    expect(NOISE_LIMIT_DB).toBe(68);
    expect(HIGHTEMP_MIN_TEMP_MAX_C).toBe(70);
    expect(RECOMMEND_LIMIT).toBe(3);
  });

  for (const [name, entry] of Object.entries(expected.selection)) {
    it(`工况 ${name} 的推荐集合与 expected_metrics.json 一致`, () => {
      if (name === "zero_load") {
        expect(ids(entry.conditions as SelectionConditions)).toEqual([]);
        return;
      }
      expect(ids(entry.conditions as SelectionConditions)).toEqual(entry.recommended);
      expect(requiredTorque(entry.conditions as SelectionConditions)).toBeCloseTo(entry.requiredTorqueNm as number, 6);
    });
  }

  it("默认工况推荐 JCR-090 与 JCB-180，效率高者在前", () => {
    expect(ids(DEFAULT_CONDITIONS)).toEqual(["JCR-090", "JCB-180"]);
    expect(requiredTorque(DEFAULT_CONDITIONS)).toBe(1000);
  });

  it("环境过滤：户外/IP65、高温/耐温 70°C、食品冲洗/食品级、腐蚀/IP66", () => {
    expect(ids({ ...DEFAULT_CONDITIONS, environment: "outdoor" })).toEqual(["JCR-090"]);
    expect(ids({ ...DEFAULT_CONDITIONS, environment: "hightemp" })).toEqual(["JCB-180"]);
    expect(ids({ ...DEFAULT_CONDITIONS, environment: "washdown" })).toEqual(["JCR-090"]);
    expect(ids({ ...DEFAULT_CONDITIONS, environment: "corrosive" })).toEqual([]);
    expect(ids({ ...DEFAULT_CONDITIONS, foodContact: true })).toEqual(["JCR-090"]);
    expect(ids({ ...DEFAULT_CONDITIONS, noiseSensitive: true })).toEqual(["JCR-090"]);
    expect(ids({ ...DEFAULT_CONDITIONS, mounting: "shaft" })).toEqual([]);
    expect(ids({ ...DEFAULT_CONDITIONS, mounting: "flange" })).toHaveLength(2);
  });

  it("负载与工况系数：1200 常规需 1500 N·m 只剩 JCB-180；300 重载按效率与裕度排序取前 3", () => {
    expect(ids({ ...DEFAULT_CONDITIONS, loadTorqueNm: 1200 })).toEqual(["JCB-180"]);
    expect(ids({ ...DEFAULT_CONDITIONS, loadTorqueNm: 300, serviceGrade: "heavy" })).toEqual(["JCR-090", "JCR-070", "JCB-180"]);
    expect(ids({ ...DEFAULT_CONDITIONS, loadTorqueNm: 300, serviceGrade: "light" })).toEqual(["JCR-090", "JCR-070", "JCB-180"]);
  });

  it("最多返回 3 款；零值/负值/NaN 条件不返回结果并给出错误提示", () => {
    const many = ids({ ...DEFAULT_CONDITIONS, loadTorqueNm: 160, serviceGrade: "light", outputSpeedRpm: 300, mounting: "flange", environment: "indoor" });
    expect(many.length).toBeLessThanOrEqual(3);
    expect(many).toEqual(["JCP-042"]);
    expect(ids({ ...DEFAULT_CONDITIONS, loadTorqueNm: 0 })).toEqual([]);
    expect(ids({ ...DEFAULT_CONDITIONS, outputSpeedRpm: 0 })).toEqual([]);
    expect(ids({ ...DEFAULT_CONDITIONS, loadTorqueNm: Number.NaN })).toEqual([]);
    expect(validateConditions({ ...DEFAULT_CONDITIONS, loadTorqueNm: 0 })).toContain("负载扭矩");
    expect(validateConditions({ ...DEFAULT_CONDITIONS, outputSpeedRpm: -1 })).toContain("输出转速");
    expect(validateConditions(DEFAULT_CONDITIONS)).toBeNull();
  });

  it("推荐理由引用扭矩、转速与环境参数", () => {
    const jcr090 = catalog.models.find((m) => m.id === "JCR-090")!;
    const reason = selectionReason(jcr090, DEFAULT_CONDITIONS);
    expect(reason).toContain("额定扭矩 1450 N·m ≥ 所需 1000 N·m");
    expect(reason).toContain("±25%");
    expect(reason).toContain("IP65");
    expect(isEligible(jcr090, DEFAULT_CONDITIONS)).toBe(true);
    expect(isEligible(jcr090, { ...DEFAULT_CONDITIONS, environment: "corrosive" })).toBe(false);
  });
});
