import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import tokens from "../../../02_inputs/design_tokens.json";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const tokensCss = fs.readFileSync(path.join(appRoot, "src/styles/tokens.css"), "utf8");
const globalCss = fs.readFileSync(path.join(appRoot, "src/styles/global.css"), "utf8");
const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

function expectedVars(): Record<string, string> {
  const vars: Record<string, string> = {};
  const anyTokens = tokens as unknown as {
    color: Record<string, string>; fontSize: Record<string, string>; fontWeight: Record<string, string>;
    lineHeight: Record<string, string>; space: Record<string, string>; radius: Record<string, string>;
    shadow: Record<string, string>; fontFamily: Record<string, string>; borderWidth: Record<string, string>;
    layout: Record<string, string>; focusRing: { width: string; offset: string; color: string };
  };
  for (const [k, v] of Object.entries(anyTokens.color)) vars["color-" + k] = v;
  for (const [k, v] of Object.entries(anyTokens.fontSize)) vars["font-size-" + k] = v;
  for (const [k, v] of Object.entries(anyTokens.fontWeight)) vars["font-weight-" + k] = v;
  for (const [k, v] of Object.entries(anyTokens.lineHeight)) vars["line-height-" + k] = v;
  for (const [k, v] of Object.entries(anyTokens.space)) vars["space-" + k] = v;
  for (const [k, v] of Object.entries(anyTokens.radius)) vars["radius-" + k] = v;
  for (const [k, v] of Object.entries(anyTokens.shadow)) vars["shadow-" + k] = v;
  for (const [k, v] of Object.entries(anyTokens.fontFamily)) vars["font-" + k] = v;
  for (const [k, v] of Object.entries(anyTokens.borderWidth)) vars["border-" + k] = v;
  for (const [k, v] of Object.entries(anyTokens.layout)) vars["layout-" + kebab(k)] = v;
  vars["focus-width"] = anyTokens.focusRing.width;
  vars["focus-offset"] = anyTokens.focusRing.offset;
  return vars;
}

describe("V2 设计令牌", () => {
  it("tokens.css 与 design_tokens.json 生成的变量逐项相等", () => {
    const parsed: Record<string, string> = {};
    for (const match of tokensCss.matchAll(/^\s*--([a-z0-9-]+):\s*([^;]+);\s*$/gm)) parsed[match[1]] = match[2].trim();
    const expected = expectedVars();
    expect(Object.keys(parsed).sort()).toEqual(Object.keys(expected).sort());
    expect(parsed).toEqual(expected);
    expect(Object.keys(parsed).length).toBe(71);
  });

  it("全局样式只使用颜色令牌，不出现 hex/rgb/hsl 字面量与外部 @import", () => {
    expect(globalCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(globalCss).not.toMatch(/\brgba?\(|\bhsla?\(/);
    expect(globalCss).not.toMatch(/@import|https?:\/\//);
  });

  it("字号/字重/行高/间距/圆角声明全部为 var(--*) 或允许关键字", () => {
    const scanned = ["color", "background-color", "font-size", "font-weight", "line-height", "gap", "row-gap", "column-gap", "padding", "padding-top", "padding-right", "padding-bottom", "padding-left", "margin", "margin-top", "margin-right", "margin-bottom", "margin-left", "border-radius"];
    const allowed = new Set(["0", "auto", "inherit", "initial", "none", "100%", "currentColor", "transparent"]);
    const violations: string[] = [];
    const pattern = /(^|[;{])\s*([a-z-]+)\s*:\s*([^;{}]+);/g;
    for (const match of globalCss.matchAll(pattern)) {
      const prop = match[2];
      const value = match[3].trim();
      if (!scanned.includes(prop)) continue;
      if (value.includes("var(--")) continue;
      if (allowed.has(value)) continue;
      if (prop.startsWith("margin") && /^(0|auto)(\s+(auto|0))?$/.test(value)) continue;
      violations.push(`${prop}: ${value}`);
    }
    expect(violations).toEqual([]);
  });

  it("body 与标题、按钮、提示字号取自令牌 px 值", () => {
    const fontSize = (tokens as unknown as { fontSize: Record<string, string> }).fontSize;
    expect(fontSize.md).toBe("16px");
    expect(fontSize["3xl"]).toBe("36px");
    expect(fontSize.sm).toBe("14px");
    expect(fontSize.xs).toBe("12px");
    expect(globalCss).toContain("body { margin: 0; font-family: var(--font-sans); font-size: var(--font-size-md);");
    expect(globalCss).toContain(".page-title { font-size: var(--font-size-3xl);");
  });

  it("源文件（tsx/ts/css）除 tokens.css 外不出现颜色字面量", () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(tsx?|css)$/.test(entry.name) && !full.endsWith("tokens.css")) files.push(full);
      }
    };
    walk(path.join(appRoot, "src"));
    const hits: string[] = [];
    for (const file of files) {
      const text = fs.readFileSync(file, "utf8");
      const match = text.match(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/);
      if (match) hits.push(path.relative(appRoot, file) + ": " + match[0]);
    }
    expect(hits).toEqual([]);
    expect(files.length).toBeGreaterThan(20);
  });
});

describe("V3 对比度（WCAG 2.x 复算）", () => {
  const anyTokens = tokens as unknown as { color: Record<string, string>; contrastPairs: { body: [string, string][]; ui: [string, string][] }; fontSize: Record<string, string> };
  const channel = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const luminance = (hex: string) => {
    const digits = hex.replace("#", "");
    const [r, g, b] = [0, 2, 4].map((i) => channel(parseInt(digits.slice(i, i + 2), 16) / 255));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a: string, b: string) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  for (const group of ["body", "ui"] as const) {
    it(`tokens.contrastPairs.${group} 全部 ≥ 4.5:1`, () => {
      for (const [fg, bg] of anyTokens.contrastPairs[group]) {
        const value = ratio(anyTokens.color[fg], anyTokens.color[bg]);
        expect(value, `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  it("报告最小值：正文 ink-500 on canvas = 6.07，交互 accent-700 on accent-100 = 5.35", () => {
    const bodyValues = anyTokens.contrastPairs.body.map(([fg, bg]) => ratio(anyTokens.color[fg], anyTokens.color[bg]));
    const uiValues = anyTokens.contrastPairs.ui.map(([fg, bg]) => ratio(anyTokens.color[fg], anyTokens.color[bg]));
    expect(Math.min(...bodyValues)).toBeCloseTo(6.07, 2);
    expect(Math.min(...uiValues)).toBeCloseTo(5.35, 2);
    expect(ratio(anyTokens.color["ink-500"], anyTokens.color["canvas"])).toBeCloseTo(6.07, 2);
    expect(ratio(anyTokens.color["accent-700"], anyTokens.color["accent-100"])).toBeCloseTo(5.35, 2);
  });
});
