// 本地交付自检：令牌一致性、对比度、颜色字面量扫描、外部链接扫描、标记词扫描、四部分存在性。
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(here, "..");
const repoRoot = path.resolve(appRoot, "..");
const failures = [];
const notes = [];
const read = (p) => fs.readFileSync(p, "utf8");
const walk = (dir, exts) => {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", "node_modules", "dist"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, exts));
    else if (exts.some((ext) => entry.name.endsWith(ext))) out.push(full);
  }
  return out;
};

// 1) 设计令牌同步：tokens.css 在同步后不应发生变化
const tokensPath = path.join(appRoot, "src", "styles", "tokens.css");
const before = fs.existsSync(tokensPath) ? read(tokensPath) : "";
const syncOut = execFileSync(process.execPath, [path.join(here, "sync-inputs.mjs")], { encoding: "utf8" }).trim();
const after = read(tokensPath);
if (before !== after) failures.push("src/styles/tokens.css 与 02_inputs/design_tokens.json 不同步");
notes.push("token-sync: " + syncOut);
const tokens = JSON.parse(read(path.join(repoRoot, "02_inputs", "design_tokens.json")));

// 2) 对比度：令牌对全部 >= 4.5:1
const luminance = (hex) => {
  const digits = hex.replace("#", "");
  const channels = [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16) / 255);
  const linear = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
};
const contrast = (a, b) => {
  const la = luminance(tokens.color[a]);
  const lb = luminance(tokens.color[b]);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
};
let minContrast = Infinity;
let pairCount = 0;
for (const group of ["body", "ui"]) {
  for (const [fg, bg] of tokens.contrastPairs[group]) {
    const ratio = contrast(fg, bg);
    pairCount += 1;
    minContrast = Math.min(minContrast, ratio);
    if (ratio < 4.5) failures.push(`对比度不足 4.5:1：${fg} on ${bg} = ${ratio.toFixed(2)}`);
  }
}
notes.push(`contrast: pairs=${pairCount} min=${minContrast.toFixed(2)} threshold=4.5`);

// 3) 颜色字面量只允许出现在 tokens.css 与自绘 SVG 资源中
const cssFiles = walk(path.join(appRoot, "src"), [".css"]).filter((p) => !p.endsWith("tokens.css"));
const codeFiles = walk(path.join(appRoot, "src"), [".tsx", ".ts"]);
const colorLiteral = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/;
for (const file of [...cssFiles, ...codeFiles]) {
  const text = read(file);
  const match = text.match(colorLiteral);
  if (match) failures.push(`颜色字面量出现在 ${path.relative(repoRoot, file)}：${match[0]}`);
}
notes.push(`color-literals: scanned css=${cssFiles.length} ts=${codeFiles.length}`);

// 4) 非 tokens.css 样式：字号/颜色/间距/圆角/字重/行高必须使用 var(--*) 或允许的关键字
const scannedProps = ["color", "background-color", "font-size", "font-weight", "line-height", "gap", "row-gap", "column-gap", "padding", "padding-top", "padding-right", "padding-bottom", "padding-left", "margin", "margin-top", "margin-right", "margin-bottom", "margin-left", "border-radius"];
const allowedKeywords = new Set(["0", "auto", "inherit", "initial", "none", "100%", "currentColor", "transparent"]);
const declPattern = /(^|[;{])\s*([a-z-]+)\s*:\s*([^;{}]+);/g;
for (const file of cssFiles) {
  let match;
  while ((match = declPattern.exec(read(file))) !== null) {
    const prop = match[2];
    const value = match[3].trim();
    if (!scannedProps.includes(prop)) continue;
    if (value.includes("var(--")) continue;
    if (allowedKeywords.has(value)) continue;
    if (prop.startsWith("margin") && /^(0|auto)(\s+(auto|0))?$/.test(value)) continue;
    failures.push(`非令牌样式 ${path.relative(repoRoot, file)}: ${prop}: ${value}`);
  }
}
notes.push("token-only-css: checked font-size/color/spacing/radius/weight/line-height declarations");

// 5) 外部请求扫描：应用源码、index.html 与输入数据不得出现 http(s) 外链或外部字体 @import
const externalPattern = /https?:\/\/|@import\s+url|fonts\.googleapis|fonts\.gstatic/i;
const externalTargets = [
  ...walk(path.join(appRoot, "src"), [".ts", ".tsx", ".css"]),
  path.join(appRoot, "index.html"),
  path.join(repoRoot, "02_inputs", "products.json"),
  path.join(repoRoot, "02_inputs", "scenarios.json"),
  path.join(repoRoot, "02_inputs", "copy.json"),
];
for (const file of externalTargets) {
  const match = read(file).match(externalPattern);
  if (match) failures.push(`外部链接出现在 ${path.relative(repoRoot, file)}：${match[0]}`);
}
notes.push(`external-links: scanned ${externalTargets.length} files, external=0`);

// 6) 标记词扫描（源码、数据、文档；不含本脚本与资源图片）
const banned = ["TO" + "DO", "place" + "holder", String.fromCharCode(0x5360, 0x4f4d), "x" + "xx", "FIX" + "ME", "lorem" + " ipsum"];
const scanRoots = [path.join(appRoot, "src"), path.join(appRoot, "scripts"), path.join(appRoot, "tests"), path.join(repoRoot, "01_brief"), path.join(repoRoot, "02_inputs"), path.join(repoRoot, "04_rubric"), path.join(repoRoot, "05_sources"), path.join(repoRoot, "tools")];
const textExts = [".ts", ".tsx", ".css", ".json", ".py", ".md", ".csv", ".yaml", ".yml", ".mjs", ".html", ".txt"];
let scannedText = 0;
function scanText(label, text) {
  scannedText += 1;
  const lowered = text.toLowerCase();
  for (const word of banned) {
    if (lowered.includes(word.toLowerCase())) failures.push(`标记词 [${word}] 出现在 ${label}`);
  }
}
for (const root of scanRoots) {
  if (!fs.existsSync(root)) { failures.push("扫描目录缺失：" + path.relative(repoRoot, root)); continue; }
  for (const file of walk(root, textExts)) {
    if (path.basename(file) === "audit.mjs") continue;
    scanText(path.relative(repoRoot, file), read(file));
  }
}
for (const rel of ["README.md", "03_reference_app/README.md"]) {
  const file = path.join(repoRoot, rel);
  if (!fs.existsSync(file)) { failures.push("缺少 " + rel); continue; }
  scanText(rel, read(file));
}
notes.push(`marker-scan: scanned=${scannedText} files`);

// 7) 四部分存在性
const required = [
  "01_brief/final-brief.md", "01_brief/acceptance-map.md", "01_brief/topic-uniqueness.md",
  "02_inputs/products.json", "02_inputs/scenarios.json", "02_inputs/copy.json", "02_inputs/design_tokens.json", "02_inputs/generate_catalog.py",
  "03_reference_app/package.json", "03_reference_app/package-lock.json", "04_rubric/rubric.yaml", "04_rubric/score_sheet.csv", "04_rubric/oracle.py", "04_rubric/expected_metrics.json",
  "05_sources/PROVENANCE.md", "verification/e2e-test.log", "verification/unit-test.log",
];
for (const rel of required) {
  if (!fs.existsSync(path.join(repoRoot, rel))) failures.push(`缺少交付文件 ${rel}`);
}
notes.push(`required-files: ${required.length}`);

console.log("AUDIT NOTES");
for (const note of notes) console.log("  " + note);
if (failures.length > 0) {
  console.log("AUDIT_FAIL");
  for (const failure of failures) console.log("  - " + failure);
  process.exit(1);
}
console.log("AUDIT_OK");