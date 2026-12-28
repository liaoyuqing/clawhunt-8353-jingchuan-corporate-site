import { describe, expect, it } from "vitest";
import { productById } from "../../src/lib/data";
import {
  buildInquirySummary, COMPANY_MAX, COMPANY_MIN, EMAIL_PATTERN, EMPTY_FORM, MESSAGE_MAX, MESSAGE_MIN, NAME_MAX, NAME_MIN,
  PHONE_PATTERN, QUANTITY_MAX, QUANTITY_MIN, REQUIRED_FIELDS, formatDateCompact, formatDateTime,
  generateInquiryNumber, messageLength, sanitizeInquiryItems, validateInquiryForm, validateQuantity,
} from "../../src/lib/inquiry";
import type { InquiryFormValues, InquiryItem } from "../../src/lib/inquiry";
import expected from "../../../04_rubric/expected_metrics.json";

const validValues: InquiryFormValues = {
  company: "霁川测试机械",
  name: "王工",
  contact: "wang@example.com",
  message: "JCR-090 共 2 台，室内输送线，请报交期与含税价。",
};
const validItems: InquiryItem[] = [{ modelId: "JCR-090", quantity: 2 }];
const validIds = new Set(["JCR-090", "JCP-060"]);

describe("Q4 询价留言 10–500 字与必填校验", () => {
  it("边界值与 oracle 常量一致", () => {
    expect(MESSAGE_MIN).toBe(expected.inquiry.messageMin);
    expect(MESSAGE_MAX).toBe(expected.inquiry.messageMax);
    expect(COMPANY_MIN).toBe(2);
    expect(COMPANY_MAX).toBe(40);
    expect(NAME_MIN).toBe(2);
    expect(NAME_MAX).toBe(20);
    expect(QUANTITY_MIN).toBe(1);
    expect(QUANTITY_MAX).toBe(99);
    expect(REQUIRED_FIELDS).toEqual(["company", "name", "contact", "message"]);
  });

  it("留言 9 字被拒，10 字通过；500 字通过，501 字被拒", () => {
    expect(validateInquiryForm({ ...validValues, message: "123456789" }, validItems).message).toContain("至少 10 个字");
    expect(validateInquiryForm({ ...validValues, message: "1234567890" }, validItems)).toEqual({});
    expect(validateInquiryForm({ ...validValues, message: "字".repeat(500) }, validItems)).toEqual({});
    expect(validateInquiryForm({ ...validValues, message: "字".repeat(501) }, validItems).message).toContain("最多 500 个字");
  });

  it("首尾空白不计入字数，但中间字符完整保留", () => {
    expect(messageLength("  123456789  ")).toBe(9);
    expect(validateInquiryForm({ ...validValues, message: "  123456789  " }, validItems).message).toBeDefined();
    expect(validateInquiryForm({ ...validValues, message: "  " + "字".repeat(500) + "  " }, validItems)).toEqual({});
    expect(messageLength("abc de")).toBe(6);
  });

  it("四项必填缺一即报错，缺留言时只报留言", () => {
    const empty = validateInquiryForm(EMPTY_FORM, validItems);
    expect(empty.company).toBe("请填写公司名称");
    expect(empty.name).toBe("请填写联系人");
    expect(empty.contact).toBe("请填写联系方式（邮箱或手机）");
    expect(empty.message).toContain("10–500 字");
    expect(empty.items).toBeUndefined();
    const missingMessage = validateInquiryForm({ ...validValues, message: "" }, validItems);
    expect(Object.keys(missingMessage)).toEqual(["message"]);
    expect(validateInquiryForm(validValues, validItems)).toEqual({});
  });

  it("公司/联系人长度越界被拒", () => {
    expect(validateInquiryForm({ ...validValues, company: "甲" }, validItems).company).toContain("2–40");
    expect(validateInquiryForm({ ...validValues, company: "甲".repeat(41) }, validItems).company).toContain("2–40");
    expect(validateInquiryForm({ ...validValues, name: "王" }, validItems).name).toContain("2–20");
    expect(validateInquiryForm({ ...validValues, name: "王".repeat(21) }, validItems).name).toContain("2–20");
    expect(validateInquiryForm({ ...validValues, name: "王工" }, validItems)).toEqual({});
  });

  it("联系方式接受邮箱与 7–20 位电话，拒绝非法格式", () => {
    expect(EMAIL_PATTERN.test("wang@example.com")).toBe(true);
    expect(EMAIL_PATTERN.test("wang@example")).toBe(false);
    expect(PHONE_PATTERN.test("13800000000")).toBe(true);
    expect(PHONE_PATTERN.test("+86 138-0000-0000")).toBe(true);
    expect(PHONE_PATTERN.test("12345")).toBe(false);
    expect(validateInquiryForm({ ...validValues, contact: "abc" }, validItems).contact).toContain("有效邮箱或 7–20 位电话");
    expect(validateInquiryForm({ ...validValues, contact: "13800000000" }, validItems)).toEqual({});
  });

  it("清单为空时拦截并提示先添加机型", () => {
    const errors = validateInquiryForm(validValues, []);
    expect(errors.items).toBe("请先添加至少 1 款机型到询价清单");
    expect(Object.keys(errors)).toEqual(["items"]);
  });
});

describe("F4 清单与数量规则", () => {
  it("数量夹紧到 1–99 的整数", () => {
    expect(validateQuantity(0)).toBe(1);
    expect(validateQuantity(-5)).toBe(1);
    expect(validateQuantity(120)).toBe(99);
    expect(validateQuantity(99)).toBe(99);
    expect(validateQuantity(1)).toBe(1);
    expect(validateQuantity(2.4)).toBe(2);
    expect(validateQuantity(2.6)).toBe(3);
    expect(validateQuantity("abc")).toBe(1);
    expect(validateQuantity(Number.NaN)).toBe(1);
  });

  it("存储清洗：去未知型号、去重、夹紧数量", () => {
    const raw = [{ modelId: "JCR-090", quantity: 150 }, { modelId: "JCR-090", quantity: 2 }, { modelId: "NO-SUCH", quantity: 1 }, { modelId: "JCP-060", quantity: 0 }, null, "x"];
    expect(sanitizeInquiryItems(raw, validIds)).toEqual([{ modelId: "JCR-090", quantity: 99 }, { modelId: "JCP-060", quantity: 1 }]);
    expect(sanitizeInquiryItems("bad", validIds)).toEqual([]);
  });
});

describe("询价单生成（无后端）", () => {
  const fixedDate = new Date(2026, 11, 28, 17, 30, 0);

  it("询价单号格式为 JC-8位日期-4位随机流水", () => {
    expect(formatDateCompact(fixedDate)).toBe("20261228");
    expect(generateInquiryNumber(fixedDate, () => 0.5)).toBe("JC-20261228-5000");
    expect(generateInquiryNumber(fixedDate, () => 0)).toBe("JC-20261228-0000");
    expect(generateInquiryNumber(new Date(2026, 0, 5, 9, 5), () => 0.1234)).toMatch(/^JC-20260105-\d{4}$/);
    expect(formatDateTime(fixedDate)).toBe("2026-12-28 17:30");
  });

  it("摘要包含编号、时间、联系人、机型数量与留言，并注明尚未发送", () => {
    const summary = buildInquirySummary({ number: "JC-20261228-5000", createdAt: fixedDate, values: validValues, items: validItems, products: productById });
    expect(summary).toContain("【霁川精密传动 · 询价单 JC-20261228-5000】");
    expect(summary).toContain("生成时间：2026-12-28 17:30");
    expect(summary).toContain("公司：霁川测试机械");
    expect(summary).toContain("联系人：王工");
    expect(summary).toContain("联系方式：wang@example.com");
    expect(summary).toContain("1. JCR-090 霁川 R 系列斜齿轮减速机 × 2");
    expect(summary).toContain("询价说明：JCR-090 共 2 台，室内输送线，请报交期与含税价。");
    expect(summary).toContain("尚未发送");
    expect(summary).toContain("sales@jingchuan.example");
    expect(summary.trim().split("\n").length).toBeGreaterThanOrEqual(8);
  });

  it("多机型按清单顺序编号", () => {
    const summary = buildInquirySummary({ number: "JC-20261228-0001", createdAt: fixedDate, values: validValues, items: [{ modelId: "JCR-090", quantity: 2 }, { modelId: "JCP-060", quantity: 3 }], products: productById });
    expect(summary).toContain("1. JCR-090 霁川 R 系列斜齿轮减速机 × 2");
    expect(summary).toContain("2. JCP-060 霁川 P 系列行星齿轮减速机 × 3");
  });
});
