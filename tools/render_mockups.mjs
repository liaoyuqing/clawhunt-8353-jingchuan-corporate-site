// 把 02_inputs/mockups/*.svg 按 SVG 原始宽高渲染为 PNG（playwright-core headless chromium）。
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..");
const mockups = path.join(repoRoot, "02_inputs", "mockups");
const appRoot = path.join(repoRoot, "03_reference_app");
const { chromium } = createRequire(path.join(appRoot, "package.json"))("playwright-core");
const browser = await chromium.launch({ headless: true });
let count = 0;
for (const name of fs.readdirSync(mockups).filter((n) => n.endsWith(".svg")).sort()) {
  const svgPath = path.join(mockups, name);
  const svg = fs.readFileSync(svgPath, "utf8");
  const wm = /width="(\d+)"/.exec(svg);
  const hm = /height="(\d+)"/.exec(svg);
  if (!wm || !hm) throw new Error("SVG missing width/height: " + name);
  const width = Number(wm[1]);
  const height = Number(hm[1]);
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(svgPath).href, { waitUntil: "load" });
  await page.waitForTimeout(150);
  const out = svgPath.replace(/\.svg$/, ".png");
  await page.screenshot({ path: out });
  await page.close();
  count += 1;
  console.log("RENDERED", name, "->", path.basename(out), width + "x" + height, fs.statSync(out).size + " bytes");
}
await browser.close();
console.log("MOCKUP_PNG_RENDERED count=" + count);
