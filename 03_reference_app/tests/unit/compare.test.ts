import { describe, expect, it } from "vitest";
import { COMPARE_LIMIT, COMPARE_LIMIT_MESSAGE, sanitizeCompareIds, toggleCompare } from "../../src/lib/compare";
import { siteCopy } from "../../src/lib/data";

const valid = new Set(["JCR-050", "JCR-070", "JCR-090", "JCR-110", "JCP-090"]);

describe("F3 对照上限 3 款", () => {
  it("依次加入 3 款成功，第 4 款被拒且原列表不变", () => {
    let current: string[] = [];
    for (const id of ["JCR-050", "JCR-070", "JCR-090"]) {
      const result = toggleCompare(current, id, valid);
      expect(result.added).toBe(true);
      expect(result.rejected).toBe(false);
      current = result.next;
    }
    expect(current).toEqual(["JCR-050", "JCR-070", "JCR-090"]);
    const fourth = toggleCompare(current, "JCR-110", valid);
    expect(fourth.rejected).toBe(true);
    expect(fourth.added).toBe(false);
    expect(fourth.next).toEqual(current);
    expect(fourth.next).toHaveLength(COMPARE_LIMIT);
  });

  it("再次点击已选型号可移出；移出后可加入第 4 款", () => {
    const current = ["JCR-050", "JCR-070", "JCR-090"];
    const removed = toggleCompare(current, "JCR-070", valid);
    expect(removed.removed).toBe(true);
    expect(removed.next).toEqual(["JCR-050", "JCR-090"]);
    const added = toggleCompare(removed.next, "JCR-110", valid);
    expect(added.added).toBe(true);
    expect(added.next).toEqual(["JCR-050", "JCR-090", "JCR-110"]);
  });

  it("不存在的型号不会进入列表，也不触发拒绝提示", () => {
    const result = toggleCompare(["JCR-050"], "NO-SUCH", valid);
    expect(result).toEqual({ next: ["JCR-050"], added: false, removed: false, rejected: false });
  });

  it("本地存储清洗：去重、去未知、截断到 3 款", () => {
    expect(sanitizeCompareIds(["JCR-050", "JCR-050", "bad", 3, null], valid)).toEqual(["JCR-050"]);
    expect(sanitizeCompareIds(["JCR-050", "JCR-070", "JCR-090", "JCR-110"], valid)).toEqual(["JCR-050", "JCR-070", "JCR-090"]);
    expect(sanitizeCompareIds("oops", valid)).toEqual([]);
    expect(sanitizeCompareIds(null, valid)).toEqual([]);
  });

  it("拒绝提示文案与 copy.json 的 comparePage.limitNotice 一致", () => {
    expect(COMPARE_LIMIT_MESSAGE).toBe("对照最多 3 款机型，请先移除一款后再添加");
    expect(COMPARE_LIMIT_MESSAGE).toBe(siteCopy.comparePage.limitNotice);
    expect(COMPARE_LIMIT).toBe(3);
  });
});
