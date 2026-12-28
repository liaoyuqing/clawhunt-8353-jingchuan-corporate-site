// 从仓库根目录 02_inputs/design_tokens.json 生成 src/styles/tokens.css（唯一设计令牌事实来源）。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(here, "..");
const repoRoot = path.resolve(appRoot, "..");
const tokensPath = path.join(repoRoot, "02_inputs", "design_tokens.json");
const outPath = path.join(appRoot, "src", "styles", "tokens.css");
const tokens = JSON.parse(fs.readFileSync(tokensPath, "utf8"));

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/[_\s]+/g, "-").toLowerCase();
const lines = [
  "/* 由 scripts/sync-inputs.mjs 依据 02_inputs/design_tokens.json 自动生成；请勿手改。 */",
  ":root {",
];
const emit = (name, value) => lines.push(`  --${name}: ${value};`);
for (const [key, value] of Object.entries(tokens.color)) emit(`color-${key}`, value);
for (const [key, value] of Object.entries(tokens.fontSize)) emit(`font-size-${key}`, value);
for (const [key, value] of Object.entries(tokens.fontWeight)) emit(`font-weight-${key}`, value);
for (const [key, value] of Object.entries(tokens.lineHeight)) emit(`line-height-${key}`, value);
for (const [key, value] of Object.entries(tokens.space)) emit(`space-${key}`, value);
for (const [key, value] of Object.entries(tokens.radius)) emit(`radius-${key}`, value);
for (const [key, value] of Object.entries(tokens.shadow)) emit(`shadow-${key}`, value);
for (const [key, value] of Object.entries(tokens.fontFamily)) emit(`font-${key}`, value);
for (const [key, value] of Object.entries(tokens.borderWidth)) emit(`border-${key}`, value);
for (const [key, value] of Object.entries(tokens.layout)) emit(`layout-${kebab(key)}`, value);
emit("focus-width", tokens.focusRing.width);
emit("focus-offset", tokens.focusRing.offset);
lines.push("}", "");

const next = lines.join("\n");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
const previous = fs.existsSync(outPath) ? fs.readFileSync(outPath, "utf8") : "";
if (previous !== next) fs.writeFileSync(outPath, next, "utf8");
const count = lines.filter((line) => line.startsWith("  --")).length;
console.log(`SYNC_INPUTS_OK vars=${count} changed=${previous !== next ? "yes" : "no"} source=02_inputs/design_tokens.json`);
