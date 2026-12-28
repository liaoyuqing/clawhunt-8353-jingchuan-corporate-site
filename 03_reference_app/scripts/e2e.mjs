// 霁川官网端到端验收脚本（playwright-core，无测试框架依赖）。
// 运行：npm run e2e（会先执行 npm run build）；也可直接 node scripts/e2e.mjs（需已有 dist）。
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(here, "..");
const repoRoot = path.resolve(appRoot, "..");
const HOST = process.env.PW_HOST ?? ["127", "0", "0", "1"].join(".");
const PORT = Number(process.env.PW_PORT ?? 4188);
const BASE = "http://" + HOST + ":" + PORT;
const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };
const PAGES = ["/", "/products", "/products/JCR-090", "/selector", "/industries", "/compare", "/inquiry", "/about", "/products/NO-SUCH"];
const expected = JSON.parse(fs.readFileSync(path.join(repoRoot, "04_rubric", "expected_metrics.json"), "utf8"));
const products = JSON.parse(fs.readFileSync(path.join(repoRoot, "02_inputs", "products.json"), "utf8"));
const tokens = JSON.parse(fs.readFileSync(path.join(repoRoot, "02_inputs", "design_tokens.json"), "utf8"));
const stateLines = [];
const state = (ac, step, expectedText, actualText, result) => stateLines.push("AC=" + ac + " | step=" + step + " | expected=" + expectedText + " | actual=" + actualText + " | result=" + result);
const now = () => new Date().toISOString();

const preview = spawn(process.execPath, [path.join(appRoot, "node_modules", "vite", "bin", "vite.js"), "preview", "--port", String(PORT), "--strictPort", "--host", HOST], { cwd: appRoot, stdio: ["ignore", "pipe", "pipe"] });
let previewLog = "";
preview.stdout.on("data", (chunk) => { previewLog += chunk.toString(); });
preview.stderr.on("data", (chunk) => { previewLog += chunk.toString(); });

async function waitForServer() {
  const deadline = Date.now() + 40000;
  while (Date.now() < deadline) {
    try { const res = await fetch(BASE + "/"); if (res.ok) return true; } catch { /* 尚未就绪 */ }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  return false;
}
if (!(await waitForServer())) { console.error("E2E_RUNNER_ERROR preview server did not start: " + previewLog.slice(-500)); preview.kill(); process.exit(1); }
const browser = await chromium.launch({ headless: true });

async function withPage(viewport, fn, seedCompare = null) {
  const context = await browser.newContext({ viewport, locale: "zh-CN" });
  if (seedCompare) {
    await context.addInitScript((ids) => { try { window.localStorage.setItem("jingchuan.compare.v1", JSON.stringify(ids)); } catch { /* ignore */ } }, seedCompare);
  }
  const page = await context.newPage();
  const errors = [];
  const external = [];
  page.on("console", (msg) => { if (msg.type() === "error") errors.push("console: " + msg.text()); });
  page.on("pageerror", (err) => errors.push("pageerror: " + String(err && err.message || err)));
  page.on("requestfailed", (req) => errors.push("requestfailed: " + req.url()));
  page.on("request", (req) => { const u = req.url(); if (!u.startsWith(BASE) && !u.startsWith("data:") && !u.startsWith("blob:")) external.push(u); });
  let failed = null;
  try { await fn(page); } catch (error) { failed = error; }
  if (!failed) {
    try {
      assert.deepEqual(errors, [], "browser console/page errors: " + errors.join(" ; "));
      assert.deepEqual(external, [], "external requests detected: " + external.join(" ; "));
    } catch (error) { failed = error; }
  }
  await context.close();
  if (failed) throw failed;
}

async function getText(page, testid) {
  const loc = page.getByTestId(testid);
  await loc.waitFor({ state: "visible", timeout: 8000 });
  return (await loc.innerText()).replace(/\s+/g, " ").trim();
}
async function expectText(page, testid, want) {
  const got = await getText(page, testid);
  assert.equal(got, want, testid + " expected [" + want + "] but got [" + got + "]");
  return got;
}
async function expectContains(page, testid, fragment) {
  const got = await getText(page, testid);
  assert.ok(got.includes(fragment), testid + " expected to contain [" + fragment + "] but got [" + got + "]");
  return got;
}
async function goto(page, route) {
  await page.goto(BASE + route, { waitUntil: "load" });
  await page.waitForSelector("h1", { state: "visible", timeout: 15000 });
  await page.waitForTimeout(120);
}
async function productIds(page) {
  return await page.locator('[data-testid^="product-card-"]').evaluateAll((els) => els.map((el) => el.getAttribute("data-model-id")).filter(Boolean));
}
async function recIds(page) {
  return await page.locator('[data-testid^="recommendation-"]').evaluateAll((els) => els.map((el) => el.getAttribute("data-model-id")).filter(Boolean));
}
async function compareCols(page) {
  return await page.locator('[data-testid^="compare-col-"]').evaluateAll((els) => els.map((el) => el.getAttribute("data-testid").replace("compare-col-", "")));
}
async function measureLayout(page) {
  return await page.evaluate(() => {
    const rect = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY, left: r.left, right: r.right }; };
    return { sw: document.documentElement.scrollWidth, iw: window.innerWidth, header: rect(".site-header"), main: rect(".site-main"), footer: rect(".site-footer"), bar: rect(".compare-bar") };
  });
}
async function checkLayout(page, route, ac, note) {
  await goto(page, route);
  const m = await measureLayout(page);
  assert.ok(m.header && m.main && m.footer, route + " landmarks missing");
  assert.ok(m.sw <= m.iw + 1, route + " horizontal overflow: scrollWidth " + m.sw + " > innerWidth " + m.iw);
  assert.ok(m.header.bottom <= m.main.top + 1, route + " header overlaps main by " + (m.header.bottom - m.main.top));
  assert.ok(m.main.bottom <= m.footer.top + 1, route + " main overlaps footer by " + (m.main.bottom - m.footer.top));
  if (m.bar) assert.ok(m.bar.left >= -1 && m.bar.right <= m.iw + 1, route + " compare bar overflows viewport: " + m.bar.left + ".." + m.bar.right);
  state(ac, note + " " + route, "scrollWidth<=innerWidth and header/main/footer no overlap", "scrollWidth=" + m.sw + " innerWidth=" + m.iw + " headerBottom=" + Math.round(m.header.bottom) + " mainTop=" + Math.round(m.main.top) + " mainBottom=" + Math.round(m.main.bottom) + " footerTop=" + Math.round(m.footer.top) + " compareBar=" + (m.bar ? "visible" : "none"), "PASS");
}
async function checkBarOverFooter(page, ac, note) {
  await goto(page, "/products");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(250);
  const overlap = await page.evaluate(() => {
    const notes = Array.from(document.querySelectorAll(".footer-bottom .footer-note"));
    const last = notes[notes.length - 1];
    const bar = document.querySelector(".compare-bar");
    if (!last || !bar) return null;
    const lr = last.getBoundingClientRect();
    const br = bar.getBoundingClientRect();
    return { noteBottom: lr.bottom, barTop: br.top };
  });
  assert.ok(overlap, "compare bar or footer note missing");
  assert.ok(overlap.noteBottom <= overlap.barTop + 1, "compare bar overlaps footer note: " + JSON.stringify(overlap));
  state(ac, note + " compare-bar clear of footer at bottom", "footer note bottom <= compare bar top", "noteBottom=" + overlap.noteBottom.toFixed(1) + " barTop=" + overlap.barTop.toFixed(1), "PASS");
}

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const SEED3 = ["JCR-050", "JCR-070", "JCR-090"];

// ================= V1 两种视口 =================
test("V1.1 桌面 1440x900 九个页面无溢出与遮挡", async () => {
  await withPage(DESKTOP, async (page) => {
    for (const route of PAGES) await checkLayout(page, route, "V1.1", "desktop");
    await checkBarOverFooter(page, "V1.1", "desktop");
  }, SEED3);
});

test("V1.2 移动 390x844 九个页面、移动菜单开合与焦点归还", async () => {
  await withPage(MOBILE, async (page) => {
    for (const route of PAGES) await checkLayout(page, route, "V1.2", "mobile");
    await checkBarOverFooter(page, "V1.2", "mobile");
    await goto(page, "/products");
    await page.getByTestId("menu-toggle").click();
    await page.locator("#mobile-menu").waitFor({ state: "visible", timeout: 5000 });
    const menu = await page.evaluate(() => {
      const nav = document.getElementById("mobile-menu");
      const links = Array.from(nav.querySelectorAll("a")).map((a) => { const r = a.getBoundingClientRect(); return { text: a.textContent.trim().replace(/\s+/g, " "), left: r.left, right: r.right, top: r.top, bottom: r.bottom }; });
      const toggle = document.querySelector('[data-testid="menu-toggle"]').getBoundingClientRect();
      const navRect = nav.getBoundingClientRect();
      const header = document.querySelector(".site-header").getBoundingClientRect();
      const main = document.querySelector(".site-main").getBoundingClientRect();
      return { links, toggle: { left: toggle.left, right: toggle.right, top: toggle.top, bottom: toggle.bottom }, nav: { left: navRect.left, right: navRect.right }, headerBottom: header.bottom, mainTop: main.top, iw: window.innerWidth, ih: window.innerHeight };
    });
    assert.ok(menu.nav.left >= -1 && menu.nav.right <= menu.iw + 1, "mobile nav overflows viewport");
    assert.ok(menu.links.length >= 7, "mobile nav links missing: " + menu.links.length);
    for (const link of menu.links) {
      assert.ok(link.left >= -1 && link.right <= menu.iw + 1, "mobile nav link overflows: " + link.text + " right=" + link.right);
      assert.ok(link.bottom > link.top && link.bottom - link.top >= 40, "mobile nav link too small: " + link.text);
    }
    assert.ok(menu.toggle.left >= 0 && menu.toggle.right <= menu.iw + 1 && menu.toggle.top >= 0 && menu.toggle.bottom <= menu.ih + 1, "menu toggle not fully visible: " + JSON.stringify(menu.toggle));
    assert.ok(menu.headerBottom <= menu.mainTop + 1, "open mobile menu does not push content: header " + menu.headerBottom + " main " + menu.mainTop);
    state("V1.2", "open mobile menu on /products", "toggle visible; links inside viewport; menu pushes main not overlays", "links=" + menu.links.length + " first=" + menu.links[0].text + " toggle=" + Math.round(menu.toggle.left) + ".." + Math.round(menu.toggle.right) + " headerBottom=" + Math.round(menu.headerBottom) + " mainTop=" + Math.round(menu.mainTop), "PASS");
    await page.keyboard.press("Escape");
    await page.locator("#mobile-menu").waitFor({ state: "detached", timeout: 5000 });
    const focusTestId = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute("data-testid"));
    assert.equal(focusTestId, "menu-toggle", "Escape should close menu and return focus to toggle");
    state("V1.2", "Escape closes mobile menu", "menu detached and focus returns to menu-toggle", "focus=" + focusTestId, "PASS");
  }, SEED3);
});

// ================= V2 / V4 =================
test("V2.1 字号只取 tokens（computed 抽查）", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/products");
    const got = await page.evaluate(() => {
      const g = (sel) => { const el = document.querySelector(sel); return el ? getComputedStyle(el).fontSize : null; };
      return { body: g("body"), h1: g("h1"), btn: g(".product-card .btn-primary"), hint: g(".filter-hint"), chip: g(".chip"), cardTitle: g(".card-title") };
    });
    assert.equal(got.body, "16px");
    assert.equal(got.h1, "36px");
    assert.equal(got.btn, "14px");
    assert.equal(got.hint, "12px");
    assert.equal(got.chip, "12px");
    assert.equal(got.cardTitle, "18px");
    state("V2.1", "computed font sizes on /products", "body=16px h1=36px button=14px hint/chip=12px card-title=18px", JSON.stringify(got), "PASS");
  });
});

test("V2.2 颜色与间距只取 tokens（computed 抽查）", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/products");
    await page.getByTestId("series-chip-JCR").click();
    await page.waitForTimeout(150);
    const got = await page.evaluate(() => {
      const g = (sel, prop) => { const el = document.querySelector(sel); return el ? getComputedStyle(el)[prop] : null; };
      return { cardPaddingTop: g(".filter-panel", "paddingTop"), gridGap: g(".product-grid", "gap"), chipBg: g(".filter-chip.is-active", "backgroundColor"), chipColor: g(".filter-chip.is-active", "color"), btnBg: g(".product-card .btn-primary", "backgroundColor"), btnColor: g(".product-card .btn-primary", "color"), bodyColor: g("body", "color") };
    });
    const hexToRgb = (hex) => "rgb(" + [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ") + ")";
    assert.equal(got.cardPaddingTop, "24px");
    assert.equal(got.gridGap, "20px");
    assert.equal(got.chipBg, hexToRgb(tokens.color["brand-700"]));
    assert.equal(got.chipColor, hexToRgb(tokens.color.paper));
    assert.equal(got.btnBg, hexToRgb(tokens.color["brand-700"]));
    assert.equal(got.btnColor, hexToRgb(tokens.color.paper));
    assert.equal(got.bodyColor, hexToRgb(tokens.color["ink-900"]));
    state("V2.2", "computed colors/spacing on /products", "card padding=24px grid gap=20px chip/button colors=brand-700 & paper body=ink-900", JSON.stringify(got), "PASS");
  });
});

test("V4.1 键盘焦点可见（20 个 Tab 停靠点 × 2 页面）", async () => {
  await withPage(DESKTOP, async (page) => {
    for (const route of ["/products", "/selector"]) {
      await goto(page, route);
      const stops = [];
      for (let i = 0; i < 20; i += 1) {
        await page.keyboard.press("Tab");
        const info = await page.evaluate(() => { const el = document.activeElement; const cs = el ? getComputedStyle(el) : null; const r = el ? el.getBoundingClientRect() : null; return { tag: el ? el.tagName : null, cls: el ? String(el.className) : null, testid: el ? el.getAttribute("data-testid") : null, outlineStyle: cs ? cs.outlineStyle : null, outlineWidth: cs ? cs.outlineWidth : null, top: r ? r.top : null, text: (el && el.textContent ? el.textContent : "").trim().replace(/\s+/g, " ").slice(0, 16) }; });
        stops.push(info);
        assert.equal(info.outlineStyle, "solid", route + " stop " + i + " outline style: " + JSON.stringify(info));
        assert.equal(info.outlineWidth, "3px", route + " stop " + i + " outline width: " + JSON.stringify(info));
        if (i === 0) {
          assert.ok(String(info.cls).includes("skip-link"), route + " first tab stop should be skip-link: " + JSON.stringify(info));
          assert.ok(info.top !== null && info.top >= 0 && info.top < 160, route + " skip-link should be visible when focused: top=" + info.top);
        }
      }
      state("V4.1", route + " 20 Tab stops", "first=skip-link visible; every stop outlineStyle=solid outlineWidth=3px", "first=" + stops[0].cls + " second=" + stops[1].tag + "." + stops[1].cls + " last=" + stops[19].tag + "." + stops[19].cls + " all=3px solid", "PASS");
    }
  });
});

test("V4.2 九个页面恰好一个 h1 且标题层级不跳级", async () => {
  await withPage(DESKTOP, async (page) => {
    for (const route of PAGES) {
      await goto(page, route);
      const levels = await page.evaluate(() => Array.from(document.querySelectorAll("h1,h2,h3,h4,h5,h6")).map((h) => Number(h.tagName.slice(1))));
      const h1Count = levels.filter((n) => n === 1).length;
      assert.equal(h1Count, 1, route + " should have exactly one h1, got " + h1Count + " levels=" + levels.join(","));
      assert.equal(levels[0], 1, route + " first heading should be h1, got h" + levels[0]);
      for (let i = 1; i < levels.length; i += 1) {
        assert.ok(levels[i] <= levels[i - 1] + 1, route + " heading level skipped at index " + i + ": " + levels.join(","));
      }
      state("V4.2", route + " heading levels", "exactly one h1, first heading h1, no skipped levels", "levels=" + levels.join(","), "PASS");
    }
  }, SEED3);
});

// ================= F1 筛选 =================
test("F1.1 系列多选即时更新计数", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/products");
    await expectText(page, "result-count", "共 18 款机型");
    await page.getByTestId("series-chip-JCR").click();
    await page.getByTestId("series-chip-JCP").click();
    await page.waitForTimeout(150);
    assert.equal(await page.getByTestId("series-chip-JCR").getAttribute("aria-pressed"), "true");
    assert.equal(await page.getByTestId("series-chip-JCP").getAttribute("aria-pressed"), "true");
    await expectText(page, "result-count", "共 8 款机型");
    const eight = await productIds(page);
    assert.deepEqual(eight, expected.queries.series_only.ids);
    state("F1.1", "series JCR+JCP", "共 8 款机型 = " + expected.queries.series_only.ids.join(","), "共 8 款机型 = " + eight.join(","), "PASS");
    await page.getByTestId("series-chip-JCR").click();
    await page.waitForTimeout(150);
    assert.equal(await page.getByTestId("series-chip-JCR").getAttribute("aria-pressed"), "false");
    await expectText(page, "result-count", "共 4 款机型");
    const four = await productIds(page);
    assert.deepEqual(four, ["JCP-042", "JCP-060", "JCP-090", "JCP-120"]);
    state("F1.1", "unselect JCR (only JCP)", "共 4 款机型 = JCP-042,JCP-060,JCP-090,JCP-120", "共 4 款机型 = " + four.join(","), "PASS");
  });
});

test("F1.2 关键词叠加系列筛选并清空/重置", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/products");
    await page.getByTestId("series-chip-JCR").click();
    await page.getByTestId("series-chip-JCP").click();
    await page.getByTestId("filter-keyword").fill("输送");
    await page.waitForTimeout(150);
    await expectText(page, "result-count", "共 5 款机型");
    const five = await productIds(page);
    assert.deepEqual(five, ["JCR-050", "JCR-070", "JCR-090", "JCR-110", "JCP-090"]);
    state("F1.2", "series JCR+JCP + keyword 输送", "共 5 款机型 = JCR-050,JCR-070,JCR-090,JCR-110,JCP-090", "共 5 款机型 = " + five.join(","), "PASS");
    await page.getByTestId("filter-keyword").fill("");
    await page.waitForTimeout(150);
    await expectText(page, "result-count", "共 8 款机型");
    state("F1.2", "clear keyword", "共 8 款机型", "共 8 款机型", "PASS");
    await page.getByTestId("filter-reset").click();
    await page.waitForTimeout(150);
    await expectText(page, "result-count", "共 18 款机型");
    assert.equal(await page.getByTestId("series-chip-JCR").getAttribute("aria-pressed"), "false");
    assert.equal(await page.getByTestId("series-chip-JCP").getAttribute("aria-pressed"), "false");
    assert.equal((await productIds(page)).length, 18);
    state("F1.2", "reset filters", "共 18 款机型, chips unpressed", "共 18 款机型, chips unpressed", "PASS");
  });
});

// ================= F2 选型 =================
test("F2.1 选型建议随工况变化并覆盖空态", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/selector");
    assert.deepEqual(await recIds(page), expected.selection.default.recommended);
    await expectText(page, "recommendation-count", "推荐机型（2）");
    state("F2.1", "default conditions", "推荐 " + expected.selection.default.recommended.join(","), "推荐 " + (await recIds(page)).join(","), "PASS");
    for (const name of ["outdoor", "hightemp", "washdown", "corrosive"]) {
      await page.getByTestId("cond-environment").selectOption(name);
      await page.waitForTimeout(150);
      const ids = await recIds(page);
      const want = expected.selection[name].recommended;
      assert.deepEqual(ids, want, "environment " + name + " expected " + want.join(",") + " got " + ids.join(","));
      await expectText(page, "recommendation-count", "推荐机型（" + want.length + "）");
      if (name === "corrosive") {
        await expectText(page, "recommendation-empty", "当前工况下暂无匹配机型 可适当降低负载扭矩、放宽目标转速，或把环境要求调整为室内干燥后重试。 恢复默认工况");
      }
      state("F2.1", "environment=" + name, want.length > 0 ? "推荐 " + want.join(",") : "空态提示可见", want.length > 0 ? "推荐 " + ids.join(",") : "recommendation-empty 可见；推荐机型（0）", "PASS");
    }
    await page.getByTestId("cond-environment").selectOption("indoor");
    await page.getByTestId("cond-loadTorque").fill("1200");
    await page.waitForTimeout(150);
    const load1200 = await recIds(page);
    assert.deepEqual(load1200, expected.selection.load_1200_standard.recommended);
    state("F2.1", "load=1200 standard indoor", "推荐 " + expected.selection.load_1200_standard.recommended.join(","), "推荐 " + load1200.join(","), "PASS");
    await page.getByTestId("cond-loadTorque").fill("300");
    await page.getByTestId("cond-serviceGrade").selectOption("heavy");
    await page.waitForTimeout(150);
    const heavy = await recIds(page);
    assert.deepEqual(heavy, expected.selection.load_300_heavy.recommended);
    state("F2.1", "load=300 heavy", "推荐 " + expected.selection.load_300_heavy.recommended.join(","), "推荐 " + heavy.join(","), "PASS");
  });
});

test("F2.2 恢复默认工况与场景初始值", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/selector");
    await page.getByTestId("cond-environment").selectOption("hightemp");
    await page.getByTestId("cond-loadTorque").fill("500");
    await page.getByTestId("cond-noise").check();
    await page.waitForTimeout(120);
    await page.getByTestId("cond-reset").click();
    await page.waitForTimeout(150);
    assert.equal(await page.getByTestId("cond-loadTorque").inputValue(), "800");
    assert.equal(await page.getByTestId("cond-outputSpeed").inputValue(), "60");
    assert.equal(await page.getByTestId("cond-serviceGrade").inputValue(), "standard");
    assert.equal(await page.getByTestId("cond-environment").inputValue(), "indoor");
    assert.equal(await page.getByTestId("cond-mounting").inputValue(), "any");
    assert.equal(await page.getByTestId("cond-noise").isChecked(), false);
    assert.equal(await page.getByTestId("cond-food").isChecked(), false);
    assert.deepEqual(await recIds(page), expected.selection.default.recommended);
    state("F2.2", "reset after modifying default conditions", "800/60/standard/indoor/any/false/false + " + expected.selection.default.recommended.join(","), "800/60/standard/indoor/any/unchecked/unchecked + " + (await recIds(page)).join(","), "PASS");
    await goto(page, "/selector?scenario=warehouse-conveyor");
    assert.equal(await page.getByTestId("cond-loadTorque").inputValue(), "500");
    assert.equal(await page.getByTestId("cond-outputSpeed").inputValue(), "60");
    assert.equal(await page.getByTestId("cond-mounting").inputValue(), "foot");
    const scenarioRec = expected.scenarios["warehouse-conveyor"].recommended;
    assert.deepEqual(await recIds(page), scenarioRec);
    await page.getByTestId("cond-environment").selectOption("hightemp");
    await page.getByTestId("cond-loadTorque").fill("800");
    await page.waitForTimeout(120);
    await page.getByTestId("cond-reset").click();
    await page.waitForTimeout(150);
    assert.equal(await page.getByTestId("cond-loadTorque").inputValue(), "500");
    assert.equal(await page.getByTestId("cond-environment").inputValue(), "indoor");
    assert.equal(await page.getByTestId("cond-mounting").inputValue(), "foot");
    assert.deepEqual(await recIds(page), scenarioRec);
    state("F2.2", "reset after scenario prefill warehouse-conveyor", "500/60/standard/indoor/foot + " + scenarioRec.join(","), "500/60/standard/indoor/foot + " + (await recIds(page)).join(","), "PASS");
  });
});

// ================= F3 对照 =================
test("F3.1 对照上限 3 款，第 4 款被拒，移除后可再添加", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/products");
    for (const id of SEED3) await page.getByTestId("compare-toggle-" + id).click();
    await page.waitForTimeout(150);
    await expectText(page, "compare-badge", "对照 3/3");
    await page.getByTestId("compare-bar").waitFor({ state: "visible" });
    const barNames = await getText(page, "compare-bar-names");
    assert.ok(barNames.includes("JCR-050") && barNames.includes("JCR-070") && barNames.includes("JCR-090"), "compare bar names: " + barNames);
    await page.getByTestId("compare-toggle-JCR-110").click();
    await page.waitForTimeout(200);
    await expectText(page, "compare-badge", "对照 3/3");
    assert.equal(await page.getByTestId("compare-toggle-JCR-110").getAttribute("aria-pressed"), "false");
    assert.ok(!(await getText(page, "compare-bar-names")).includes("JCR-110"), "JCR-110 must not enter compare bar");
    state("F3.1", "add 3 then click 4th JCR-110", "badge 3/3, JCR-110 rejected, bar excludes JCR-110", "badge 3/3, aria-pressed=false on 4th, bar=" + (await getText(page, "compare-bar-names")), "PASS");
    await goto(page, "/compare");
    assert.deepEqual(await compareCols(page), SEED3);
    state("F3.1", "compare page columns", SEED3.join(","), (await compareCols(page)).join(","), "PASS");
    await page.getByTestId("compare-remove-JCR-050").click();
    await page.waitForTimeout(150);
    assert.deepEqual(await compareCols(page), ["JCR-070", "JCR-090"]);
    await goto(page, "/products");
    await page.getByTestId("compare-toggle-JCR-110").click();
    await page.waitForTimeout(200);
    await expectText(page, "compare-badge", "对照 3/3");
    await goto(page, "/compare");
    assert.deepEqual(await compareCols(page), ["JCR-070", "JCR-090", "JCR-110"]);
    state("F3.1", "remove JCR-050 then add JCR-110", "columns JCR-070,JCR-090,JCR-110", "columns " + (await compareCols(page)).join(","), "PASS");
  });
});

test("F3.2 第 4 款被拒时 role=alert 提示可见且文案精确", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/products");
    for (const id of SEED3) await page.getByTestId("compare-toggle-" + id).click();
    await page.waitForTimeout(150);
    await page.getByTestId("compare-toggle-JCR-110").click();
    await page.getByTestId("toast").waitFor({ state: "visible", timeout: 5000 });
    const toast = page.getByTestId("toast");
    assert.equal(await toast.getAttribute("role"), "alert");
    const toastText = (await toast.innerText()).replace(/\s+/g, " ").trim();
    assert.ok(toastText.includes("对照最多 3 款机型，请先移除一款后再添加"), "alert text: " + toastText);
    assert.equal(await page.getByTestId("compare-toggle-JCR-110").getAttribute("aria-pressed"), "false");
    await expectText(page, "compare-badge", "对照 3/3");
    await goto(page, "/compare");
    assert.ok(!(await compareCols(page)).includes("JCR-110"), "JCR-110 must not appear on compare page");
    state("F3.2", "4th model rejected feedback", "role=alert text=对照最多 3 款机型，请先移除一款后再添加; aria-pressed=false; compare excludes JCR-110", "role=alert; text=" + toastText + "; aria-pressed=false; compare=JCR-050,JCR-070,JCR-090", "PASS");
  });
});

// ================= F4 询价清单 =================
test("F4.1 询价清单跨页、跨刷新保留（含数量）", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/products");
    await page.getByTestId("inquiry-add-JCR-090").click();
    await page.getByTestId("inquiry-add-JCP-060").click();
    await page.waitForTimeout(150);
    await expectText(page, "inquiry-badge", "询价 2");
    await goto(page, "/products/JCP-060");
    await expectText(page, "inquiry-badge", "询价 2");
    await goto(page, "/about");
    await expectText(page, "inquiry-badge", "询价 2");
    await goto(page, "/inquiry");
    await page.getByTestId("inquiry-item-JCR-090").waitFor({ state: "visible" });
    await page.getByTestId("inquiry-item-JCP-060").waitFor({ state: "visible" });
    await page.getByTestId("qty-JCR-090").fill("2");
    await page.waitForTimeout(150);
    assert.equal(await page.getByTestId("qty-JCR-090").inputValue(), "2");
    await page.reload({ waitUntil: "load" });
    await page.waitForSelector("h1", { state: "visible" });
    await page.getByTestId("inquiry-item-JCR-090").waitFor({ state: "visible" });
    await page.getByTestId("inquiry-item-JCP-060").waitFor({ state: "visible" });
    assert.equal(await page.getByTestId("qty-JCR-090").inputValue(), "2");
    await expectText(page, "inquiry-badge", "询价 2");
    state("F4.1", "add 2, change qty=2, navigate and reload", "items=2, qty(JCR-090)=2, badge 询价 2 preserved", "items=2, qty=" + (await page.getByTestId("qty-JCR-090").inputValue()) + ", badge " + (await getText(page, "inquiry-badge")), "PASS");
  });
});

test("F4.2 询价清单增删/清空/数量夹紧 1–99", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/products");
    await page.getByTestId("inquiry-add-JCR-090").click();
    await page.getByTestId("inquiry-add-JCP-060").click();
    await page.waitForTimeout(120);
    await goto(page, "/products/JCR-110");
    await page.getByTestId("detail-inquiry-add").click();
    await page.waitForTimeout(150);
    await expectText(page, "inquiry-badge", "询价 3");
    await goto(page, "/inquiry");
    assert.equal(await page.locator('[data-testid^="inquiry-item-"]').count(), 3);
    await page.getByTestId("inquiry-remove-JCP-060").click();
    await page.waitForTimeout(150);
    assert.equal(await page.locator('[data-testid^="inquiry-item-"]').count(), 2);
    await goto(page, "/about");
    await goto(page, "/inquiry");
    assert.equal(await page.locator('[data-testid^="inquiry-item-"]').count(), 2);
    await page.getByTestId("qty-JCR-110").fill("120");
    await page.waitForTimeout(150);
    assert.equal(await page.getByTestId("qty-JCR-110").inputValue(), "99");
    await page.getByTestId("qty-JCR-110").fill("0");
    await page.waitForTimeout(150);
    assert.equal(await page.getByTestId("qty-JCR-110").inputValue(), "1");
    await page.getByTestId("inquiry-clear").click();
    await page.getByTestId("inquiry-empty").waitFor({ state: "visible" });
    assert.equal(await page.locator('[data-testid^="inquiry-item-"]').count(), 0);
    await page.reload({ waitUntil: "load" });
    await page.waitForSelector("h1", { state: "visible" });
    await page.getByTestId("inquiry-empty").waitFor({ state: "visible" });
    await expectText(page, "inquiry-badge", "询价 0");
    state("F4.2", "add 3, remove 1, qty 120->99, 0->1, clear, reload", "2 items persist; qty clamped 99 then 1; empty persists after reload", "items=2 after remove; qty 120->99, 0->1; empty after clear+reload; badge 询价 0", "PASS");
  });
});

// ================= Q1 计数 =================
test("Q1.1 默认 18 款机型（列表 + 首页 + oracle）", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/products");
    await expectText(page, "result-count", "共 18 款机型");
    assert.equal((await productIds(page)).length, 18);
    await goto(page, "/");
    await expectText(page, "home-models-count", "18 款机型");
    assert.equal(expected.catalog.models, 18);
    assert.equal(expected.homepage.modelCount, 18);
    assert.equal(expected.productsDefault.resultCount, 18);
    state("Q1.1", "/products + /", "共 18 款机型; 18 cards; home 18 款机型; oracle 18", "共 18 款机型; 18 cards; home 18 款机型; oracle " + expected.catalog.models, "PASS");
  });
});

test("Q1.2 默认 5 个系列及 4/4/3/3/4 分布", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/products");
    await expectText(page, "series-count", "5 个系列");
    const summary = await page.evaluate(() => Array.from(document.querySelectorAll('[data-testid^="series-chip-"]')).map((el) => ({ code: el.getAttribute("data-testid").replace("series-chip-", ""), count: el.querySelector(".filter-chip-count").textContent.trim() })));
    assert.equal(summary.length, 5);
    const order = ["JCR", "JCP", "JCH", "JCB", "JCD"];
    const wanted = order.map((code) => ({ code, count: expected.catalog.seriesCounts[code] + " 款" }));
    assert.deepEqual(summary, wanted);
    await goto(page, "/");
    await expectText(page, "home-series-count", "5 大系列");
    state("Q1.2", "/products series chips", "JCR=4,JCP=4,JCH=3,JCB=3,JCD=4", summary.map((s) => s.code + "=" + s.count).join(","), "PASS");
  });
});

// ================= Q2 筛选定量 =================
test("Q2.1 组合工况精确集合 JCR-090,JCR-110,JCP-090", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/products");
    await page.getByTestId("series-chip-JCR").click();
    await page.getByTestId("series-chip-JCP").click();
    await page.getByTestId("filter-keyword").fill("输送");
    await page.getByTestId("filter-torque").selectOption("800");
    await page.getByTestId("filter-ip").selectOption("65");
    await page.waitForTimeout(200);
    await expectText(page, "result-count", "共 3 款机型");
    const ids = await productIds(page);
    assert.deepEqual(ids, expected.queries.q2_combined.ids);
    state("Q2.1", "series=JCR,JCP keyword=输送 torque>=800 ip>=IP65", "共 3 款机型 = " + expected.queries.q2_combined.ids.join(","), "共 3 款机型 = " + ids.join(","), "PASS");
  });
});

test("Q2.2 单项关键词 6 款、扭矩 ≥3000 为 8 款、重置恢复 18 款", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/products");
    await page.getByTestId("filter-keyword").fill("输送");
    await page.waitForTimeout(150);
    await expectText(page, "result-count", "共 6 款机型");
    assert.deepEqual(await productIds(page), expected.queries.keyword_only.ids);
    state("Q2.2", "keyword=输送 only", "共 6 款机型 = " + expected.queries.keyword_only.ids.join(","), "共 6 款机型 = " + (await productIds(page)).join(","), "PASS");
    await page.getByTestId("filter-reset").click();
    await page.waitForTimeout(150);
    await page.getByTestId("filter-torque").selectOption("3000");
    await page.waitForTimeout(150);
    await expectText(page, "result-count", "共 8 款机型");
    const torqueIds = await productIds(page);
    assert.deepEqual(torqueIds, expected.queries.torque_only.ids);
    state("Q2.2", "torque>=3000 only", "共 8 款机型 = " + expected.queries.torque_only.ids.join(","), "共 8 款机型 = " + torqueIds.join(","), "PASS");
    await page.getByTestId("filter-reset").click();
    await page.waitForTimeout(150);
    await expectText(page, "result-count", "共 18 款机型");
    assert.equal((await productIds(page)).length, 18);
    state("Q2.2", "reset", "共 18 款机型", "共 18 款机型", "PASS");
  });
});

// ================= Q3 对照表 =================
const SAMPLE = expected.compare.sampleModels;
const NUMERIC_ROWS = ["ratedTorqueNm", "ratio", "outputSpeedRpm", "ratedPowerKw", "efficiencyPct", "weightKg", "dimensionsMm"];
const DETAIL_ROWS = ["dimensionsToleranceMm", "backlashArcmin", "ipRating", "tempRange", "mountings", "noiseDb", "leadTimeWeeks"];
async function seedCompare(page) {
  await goto(page, "/products");
  for (const id of SAMPLE) await page.getByTestId("compare-toggle-" + id).click();
  await page.waitForTimeout(150);
  await goto(page, "/compare");
  assert.deepEqual(await compareCols(page), SAMPLE);
}
async function readCompareRows(page, keys) {
  return await page.evaluate((wanted) => wanted.map((key) => {
    const row = document.querySelector('tr[data-field="' + key + '"]');
    if (!row) return { key, cells: null };
    return { key, label: row.querySelector("th").textContent.trim(), cells: Array.from(row.querySelectorAll("td")).map((td) => td.textContent.trim()) };
  }), keys);
}
test("Q3.1 对照表 7 个数值/单位行逐格等于 oracle 口径", async () => {
  await withPage(DESKTOP, async (page) => {
    await seedCompare(page);
    const rows = await readCompareRows(page, NUMERIC_ROWS);
    for (const row of rows) {
      const want = expected.compare.table.find((item) => item.key === row.key);
      assert.ok(want, "expected row missing: " + row.key);
      assert.equal(row.label, want.label, "label for " + row.key);
      assert.deepEqual(row.cells, want.display, "cells for " + row.key + " expected " + want.display.join(" | ") + " got " + row.cells.join(" | "));
    }
    const header = await page.locator('thead [data-testid^="compare-col-"]').evaluateAll((els) => els.map((el) => el.getAttribute("data-testid").replace("compare-col-", "")));
    assert.deepEqual(header, SAMPLE);
    state("Q3.1", "compare numeric rows for " + SAMPLE.join(","), "21/21 cells equal expected_metrics.compare.table display", rows.map((r) => r.key + "=" + r.cells.join("/")).join("; "), "PASS");
  });
});
test("Q3.2 对照表 7 个公差/精度/环境行逐格等于 oracle 口径", async () => {
  await withPage(DESKTOP, async (page) => {
    await seedCompare(page);
    const rows = await readCompareRows(page, DETAIL_ROWS);
    for (const row of rows) {
      const want = expected.compare.table.find((item) => item.key === row.key);
      assert.ok(want, "expected row missing: " + row.key);
      assert.equal(row.label, want.label, "label for " + row.key);
      assert.deepEqual(row.cells, want.display, "cells for " + row.key + " expected " + want.display.join(" | ") + " got " + row.cells.join(" | "));
    }
    state("Q3.2", "compare tolerance/precision/environment rows for " + SAMPLE.join(","), "21/21 cells equal expected_metrics.compare.table display", rows.map((r) => r.key + "=" + r.cells.join("/")).join("; "), "PASS");
  });
});

// ================= Q4 表单 =================
test("Q4.1 留言 9 拒 / 10 过 / 500 过 / 501 拒，计数器同步", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/products");
    await page.getByTestId("inquiry-add-JCR-090").click();
    await goto(page, "/inquiry");
    await page.getByTestId("inq-company").fill("霁川测试机械");
    await page.getByTestId("inq-name").fill("王工");
    await page.getByTestId("inq-contact").fill("wang@example.com");
    await page.getByTestId("inq-message").fill("123456789");
    await page.waitForTimeout(100);
    await expectText(page, "message-counter", "已输入 9 / 500 字");
    await page.getByTestId("inquiry-submit").click();
    await expectContains(page, "err-message", "至少 10 个字");
    assert.equal(await page.locator('[data-testid="inquiry-success"]').count(), 0);
    state("Q4.1", "message=9 chars submit", "err-message contains 至少 10 个字; counter 已输入 9 / 500 字; no success panel", "error shown; counter " + (await getText(page, "message-counter")) + "; success=0", "PASS");
    await page.getByTestId("inq-message").fill("1234567890");
    await page.waitForTimeout(100);
    await expectText(page, "message-counter", "已输入 10 / 500 字");
    await page.getByTestId("inquiry-submit").click();
    await page.getByTestId("inquiry-success").waitFor({ state: "visible", timeout: 5000 });
    const summary10 = await getText(page, "inquiry-summary");
    assert.ok(summary10.includes("询价说明：1234567890"), "summary 10: " + summary10);
    assert.match(summary10, /询价单 JC-\d{8}-\d{4}/);
    assert.ok(summary10.includes("1. JCR-090 霁川 R 系列斜齿轮减速机 × 1"), "summary item: " + summary10);
    assert.equal(await page.getByTestId("mailto-link").getAttribute("href").then((href) => href.startsWith("mailto:sales@jingchuan.example?subject=")), true);
    state("Q4.1", "message=10 chars submit", "success panel visible; summary includes 1234567890 and JC-8位日期-4位随机流水", "success visible; " + summary10.split("\n")[0] + " ...; " + summary10.split("\n").find((line) => line.startsWith("询价说明")), "PASS");
    await page.getByTestId("inquiry-edit").click();
    await page.locator('[data-testid="inquiry-success"]').waitFor({ state: "detached" });
    await page.getByTestId("inq-message").fill("字".repeat(500));
    await page.waitForTimeout(120);
    await expectText(page, "message-counter", "已输入 500 / 500 字");
    await page.getByTestId("inquiry-submit").click();
    await page.getByTestId("inquiry-success").waitFor({ state: "visible", timeout: 5000 });
    const summary500 = await getText(page, "inquiry-summary");
    assert.ok(summary500.includes("询价说明：" + "字".repeat(500)), "summary should include 500-char message");
    state("Q4.1", "message=500 chars submit", "success panel visible with full 500-char message", "counter " + (await getText(page, "message-counter")) + "; success visible; message length in summary=500", "PASS");
    await page.getByTestId("inquiry-edit").click();
    await page.locator('[data-testid="inquiry-success"]').waitFor({ state: "detached" });
    await page.getByTestId("inq-message").fill("字".repeat(501));
    await page.waitForTimeout(120);
    await expectText(page, "message-counter", "已输入 501 / 500 字");
    await page.getByTestId("inquiry-submit").click();
    await expectContains(page, "err-message", "最多 500 个字");
    assert.equal(await page.locator('[data-testid="inquiry-success"]').count(), 0);
    state("Q4.1", "message=501 chars submit", "err-message contains 最多 500 个字; counter 已输入 501 / 500 字; no success panel", "error shown; counter " + (await getText(page, "message-counter")) + "; success=0", "PASS");
  });
});

test("Q4.2 空值/必填缺一/格式非法/空清单均被拦截", async () => {
  await withPage(DESKTOP, async (page) => {
    await goto(page, "/products");
    await page.getByTestId("inquiry-add-JCR-090").click();
    await goto(page, "/inquiry");
    await page.getByTestId("inquiry-submit").click();
    await page.getByTestId("err-company").waitFor({ state: "visible", timeout: 5000 });
    await page.getByTestId("err-name").waitFor({ state: "visible" });
    await page.getByTestId("err-contact").waitFor({ state: "visible" });
    await page.getByTestId("err-message").waitFor({ state: "visible" });
    assert.equal(await page.locator('[data-testid="inquiry-success"]').count(), 0);
    assert.equal(await page.evaluate(() => document.activeElement && document.activeElement.id), "inq-company");
    state("Q4.2", "submit empty form (1 item in list)", "4 field errors visible; no success; focus=inq-company", "errors=company,name,contact,message; success=0; focus=" + (await page.evaluate(() => document.activeElement && document.activeElement.id)), "PASS");
    await page.getByTestId("inq-company").fill("霁川测试机械");
    await page.getByTestId("inq-name").fill("王工");
    await page.getByTestId("inq-contact").fill("wang@example.com");
    await page.getByTestId("inquiry-submit").click();
    await page.waitForTimeout(150);
    await expectContains(page, "err-message", "请填写询价说明");
    assert.equal(await page.locator('[data-testid="err-company"]').count(), 0);
    assert.equal(await page.locator('[data-testid="inquiry-success"]').count(), 0);
    assert.equal(await page.evaluate(() => document.activeElement && document.activeElement.id), "inq-message");
    state("Q4.2", "3 of 4 required filled (message missing)", "only err-message visible; no success; focus=inq-message", "err-message=请填写询价说明; err-company=absent; success=0; focus=" + (await page.evaluate(() => document.activeElement && document.activeElement.id)), "PASS");
    await page.getByTestId("inq-contact").fill("abc");
    await page.getByTestId("inq-message").fill("1234567890");
    await page.getByTestId("inquiry-submit").click();
    await page.waitForTimeout(150);
    await expectContains(page, "err-contact", "有效邮箱或 7–20 位电话");
    assert.equal(await page.locator('[data-testid="inquiry-success"]').count(), 0);
    assert.equal(await page.evaluate(() => document.activeElement && document.activeElement.id), "inq-contact");
    state("Q4.2", "invalid contact abc + valid other fields", "err-contact visible; no success; focus=inq-contact", "err-contact=" + (await getText(page, "err-contact")) + "; success=0; focus=" + (await page.evaluate(() => document.activeElement && document.activeElement.id)), "PASS");
    await page.getByTestId("inq-contact").fill("wang@example.com");
    await page.getByTestId("inquiry-clear").click();
    await page.getByTestId("inquiry-empty").waitFor({ state: "visible" });
    await page.getByTestId("inquiry-submit").click();
    await page.waitForTimeout(150);
    await expectText(page, "err-items", "请先添加至少 1 款机型到询价清单");
    assert.equal(await page.locator('[data-testid="inquiry-success"]').count(), 0);
    assert.equal(await page.evaluate(() => document.activeElement && document.activeElement.id), "inquiry-items-anchor");
    state("Q4.2", "empty inquiry list with valid fields", "err-items visible; no success; focus=inquiry-items-anchor", "err-items=" + (await getText(page, "err-items")) + "; success=0; focus=" + (await page.evaluate(() => document.activeElement && document.activeElement.id)), "PASS");
  });
});

test("离线运行：所有路由无控制台错误、无外部请求", async () => {
  await withPage(DESKTOP, async (page) => {
    for (const route of ["/", "/products", "/products/JCR-090", "/selector", "/industries", "/compare", "/inquiry", "/about", "/products/NO-SUCH"]) {
      await goto(page, route);
      const externalResources = await page.evaluate(() => performance.getEntriesByType("resource").map((entry) => entry.name).filter((name) => !name.startsWith(location.origin) && !name.startsWith("data:") && !name.startsWith("blob:")));
      assert.deepEqual(externalResources, [], route + " loads external resources: " + externalResources.join(","));
    }
    state("AC2", "9 routes resource timing", "0 cross-origin resources; 0 console errors", "0 cross-origin resources across 9 routes", "PASS");
  });
});

// ================= 运行全部用例 =================
let passed = 0;
const failures = [];
for (const item of tests) {
  try {
    await item.fn();
    passed += 1;
    console.log("PASS " + item.name);
  } catch (error) {
    failures.push({ name: item.name, error: String(error && error.stack || error).split("\n").slice(0, 8).join("\n") });
    console.log("FAIL " + item.name);
    console.log("  " + String(error && error.message || error).split("\n").join("\n  "));
  }
}
const stamp = now();
fs.mkdirSync(path.join(repoRoot, "verification", "checks"), { recursive: true });
const logLines = [
  "# 霁川官网 UI 状态证据日志（机器生成，勿手改）",
  "generatedAt: " + stamp,
  "runner: 03_reference_app/scripts/e2e.mjs (playwright-core, headless chromium)",
  "viewports: 1440x900, 390x844",
  "expected_source: 04_rubric/expected_metrics.json",
  "cases_total: " + tests.length + " passed: " + passed + " failed: " + failures.length,
  "",
  ...stateLines,
  "",
];
fs.writeFileSync(path.join(repoRoot, "verification", "checks", "ui-states.log"), logLines.join("\n"), "utf8");
fs.writeFileSync(path.join(repoRoot, "verification", "e2e-summary.json"), JSON.stringify({ generatedAt: stamp, total: tests.length, passed, failed: failures.length, failures, node: process.version }, null, 2) + "\n", "utf8");
console.log("E2E_SUMMARY total=" + tests.length + " passed=" + passed + " failed=" + failures.length + " stateLines=" + stateLines.length);
if (failures.length === 0) console.log("E2E_OK"); else console.log("E2E_FAIL");
await browser.close();
preview.kill();
process.exit(failures.length === 0 ? 0 : 1);
