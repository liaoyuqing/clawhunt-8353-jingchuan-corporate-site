// 截图脚本：启动本地 preview，用 playwright-core 截取验收证据图到 verification/shots/。
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(here, "..");
const repoRoot = path.resolve(appRoot, "..");
const HOST = process.env.PW_HOST ?? ["127", "0", "0", "1"].join(".");
const PORT = Number(process.env.PW_PORT ?? 4199);
const BASE = "http://" + HOST + ":" + PORT;
const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };
const shotsDir = path.join(repoRoot, "verification", "shots");
const checksDir = path.join(repoRoot, "verification", "checks");
fs.mkdirSync(shotsDir, { recursive: true });
fs.mkdirSync(checksDir, { recursive: true });

const preview = spawn(process.execPath, [path.join(appRoot, "node_modules", "vite", "bin", "vite.js"), "preview", "--port", String(PORT), "--strictPort", "--host", HOST], { cwd: appRoot, stdio: ["ignore", "pipe", "pipe"] });
let previewLog = "";
preview.stdout.on("data", (chunk) => { previewLog += chunk.toString(); });
preview.stderr.on("data", (chunk) => { previewLog += chunk.toString(); });
async function waitForServer() {
  const deadline = Date.now() + 40000;
  while (Date.now() < deadline) {
    try { const res = await fetch(BASE + "/"); if (res.ok) return true; } catch { /* wait */ }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  return false;
}
if (!(await waitForServer())) { console.error("CAPTURE_ERROR preview did not start: " + previewLog.slice(-400)); preview.kill(); process.exit(1); }
const browser = await chromium.launch({ headless: true });
const logLines = ["# 截图采集日志（机器生成，勿手改）", "generatedAt: " + new Date().toISOString(), "tool: 03_reference_app/scripts/capture.mjs (playwright-core)", "viewports: 1440x900, 390x844", ""];
const errors = [];

async function newContext(viewport, init) {
  const context = await browser.newContext({ viewport, locale: "zh-CN" });
  for (const [key, value] of Object.entries(init || {})) {
    await context.addInitScript(([storageKey, storageValue]) => { try { window.localStorage.setItem(storageKey, storageValue); } catch { /* ignore */ } }, [key, JSON.stringify(value)]);
  }
  const page = await context.newPage();
  page.on("console", (msg) => { if (msg.type() === "error") errors.push("console: " + msg.text()); });
  page.on("pageerror", (err) => errors.push("pageerror: " + String(err && err.message || err)));
  return { context, page };
}
async function go(page, route) {
  await page.goto(BASE + route, { waitUntil: "load" });
  await page.waitForSelector("h1", { state: "visible", timeout: 15000 });
  await page.waitForTimeout(180);
}
async function shot(page, name, route, options = {}) {
  if (route) await go(page, route);
  if (options.prepare) await options.prepare(page);
  await page.waitForTimeout(150);
  const file = path.join(shotsDir, name + ".png");
  await page.screenshot({ path: file, fullPage: Boolean(options.fullPage) });
  const metrics = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, sh: document.documentElement.scrollHeight, ih: window.innerHeight }));
  const bytes = fs.statSync(file).size;
  if (metrics.sw > metrics.iw + 1) errors.push(name + " horizontal overflow " + metrics.sw + " > " + metrics.iw);
  logLines.push("SHOT " + name + ".png | viewport=" + metrics.iw + "x" + page.viewportSize().height + " | route=" + (route || "(current)") + " | fullPage=" + Boolean(options.fullPage) + " | scrollWidth=" + metrics.sw + " innerWidth=" + metrics.iw + " | docHeight=" + metrics.sh + " | bytes=" + bytes);
  console.log("SHOT " + name + ".png bytes=" + bytes + " scrollWidth=" + metrics.sw + "/" + metrics.iw);
}
async function clickTestId(page, testid) { await page.getByTestId(testid).click(); await page.waitForTimeout(120); }

try {
  // ---------- 桌面 1440x900 ----------
  {
    const { context, page } = await newContext(DESKTOP);
    await shot(page, "desktop-home", "/");
    await shot(page, "desktop-home-full", "/", { fullPage: true });
    await shot(page, "desktop-products-default", "/products");
    await shot(page, "desktop-products-filtered", "/products", { prepare: async (p) => { await clickTestId(p, "series-chip-JCR"); await clickTestId(p, "series-chip-JCP"); await p.getByTestId("filter-keyword").fill("输送"); await p.waitForTimeout(150); } });
    await shot(page, "desktop-products-empty", "/products", { prepare: async (p) => { await p.getByTestId("filter-keyword").fill("不存在的关键词"); await p.waitForTimeout(150); } });
    await shot(page, "desktop-product-detail", "/products/JCR-090");
    await shot(page, "desktop-selector-default", "/selector");
    await shot(page, "desktop-selector-empty", "/selector", { prepare: async (p) => { await p.getByTestId("cond-environment").selectOption("corrosive"); await p.waitForTimeout(150); } });
    await shot(page, "desktop-compare-3", "/products", { prepare: async (p) => { await clickTestId(p, "compare-toggle-JCR-070"); await clickTestId(p, "compare-toggle-JCP-090"); await clickTestId(p, "compare-toggle-JCB-220"); await go(p, "/compare"); } });
    await shot(page, "desktop-inquiry-list", "/products", { prepare: async (p) => { await clickTestId(p, "inquiry-add-JCR-090"); await clickTestId(p, "inquiry-add-JCP-060"); await go(p, "/inquiry"); } });
    await shot(page, "desktop-inquiry-validation", null, { prepare: async (p) => { await p.getByTestId("inquiry-submit").click(); await p.getByTestId("err-company").waitFor({ state: "visible" }); } });
    await shot(page, "desktop-inquiry-success", null, { prepare: async (p) => { await p.getByTestId("inq-company").fill("霁川测试机械"); await p.getByTestId("inq-name").fill("王工"); await p.getByTestId("inq-contact").fill("wang@example.com"); await p.getByTestId("inq-message").fill("JCR-090 采购 2 台、JCP-060 采购 1 台，用于食品灌装线，请报交期与含税价。"); await p.getByTestId("inquiry-submit").click(); await p.getByTestId("inquiry-success").waitFor({ state: "visible" }); } });
    await shot(page, "desktop-industries", "/industries");
    await shot(page, "desktop-about", "/about");
    await context.close();
  }
  // ---------- 移动 390x844 ----------
  {
    const { context, page } = await newContext(MOBILE);
    await shot(page, "mobile-home", "/");
    await shot(page, "mobile-products", "/products");
    await shot(page, "mobile-products-filtered", "/products", { prepare: async (p) => { await clickTestId(p, "series-chip-JCR"); await p.getByTestId("filter-keyword").fill("输送"); await p.locator("h1").scrollIntoViewIfNeeded(); await p.waitForTimeout(150); } });
    await shot(page, "mobile-menu-open", "/products", { prepare: async (p) => { await clickTestId(p, "menu-toggle"); await p.locator("#mobile-menu").waitFor({ state: "visible" }); } });
    await shot(page, "mobile-selector", "/selector");
    await shot(page, "mobile-about", "/about");
    await context.close();
  }
  {
    const { context, page } = await newContext(MOBILE, { "jingchuan.compare.v1": ["JCR-070", "JCP-090", "JCB-220"] });
    await shot(page, "mobile-compare-3", "/compare");
    await context.close();
  }
  {
    const { context, page } = await newContext(MOBILE, { "jingchuan.inquiry.v1": [{ modelId: "JCR-090", quantity: 2 }, { modelId: "JCP-060", quantity: 1 }] });
    await shot(page, "mobile-inquiry", "/inquiry");
    await context.close();
  }
  {
    const { context, page } = await newContext(MOBILE, { "jingchuan.compare.v1": ["JCR-070", "JCP-090", "JCB-220"] });
    await shot(page, "mobile-footers-compare-bar", "/products", { prepare: async (p) => { await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(250); } });
    await context.close();
  }
} catch (error) {
  errors.push("capture failed: " + String(error && error.stack || error));
  console.error("CAPTURE_ERROR " + String(error && error.stack || error));
}
const files = fs.readdirSync(shotsDir).filter((name) => name.endsWith(".png")).sort();
logLines.push("", "shots_total: " + files.length + " | console_errors: " + errors.length);
if (errors.length > 0) logLines.push("errors: " + errors.join(" | "));
logLines.push("", "files: " + files.join(", "));
logLines.push("");
fs.writeFileSync(path.join(checksDir, "capture.log"), logLines.join("\n"), "utf8");
console.log("CAPTURE_SUMMARY shots=" + files.length + " consoleErrors=" + errors.length);
if (errors.length === 0) console.log("CAPTURE_OK"); else console.log("CAPTURE_FAIL");
await browser.close();
preview.kill();
process.exit(errors.length === 0 ? 0 : 1);
