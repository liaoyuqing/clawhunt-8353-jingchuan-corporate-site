// 重跑单元测试、端到端、audit 与 oracle，并以 UTF-8 + LF 写出 verification/*.log（避免 PowerShell 重定向产生 UTF-16/CRLF）。
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const app = path.join(root, "03_reference_app");
const ver = path.join(root, "verification");
const isWin = process.platform === "win32";
const env = { ...process.env, NO_COLOR: "1", PYTHONIOENCODING: "utf-8" };
const summary = [];
let failed = 0;

function run(name, command, args, cwd, logFile, needles) {
  const result = spawnSync(command, args, { cwd, env, encoding: "utf8", shell: isWin, maxBuffer: 64 * 1024 * 1024 });
  const out = (result.stdout || "") + (result.stderr || "");
  const text = out.replace(/\r\n/g, "\n");
  fs.writeFileSync(logFile, text, "utf8");
  const code = result.status === null ? 1 : result.status;
  const missing = needles.filter((needle) => !text.includes(needle));
  const ok = code === 0 && missing.length === 0;
  if (!ok) failed += 1;
  summary.push(`${ok ? "OK  " : "FAIL"} ${name} exit=${code} bytes=${text.length} log=${path.relative(root, logFile)}` + (missing.length ? ` missing=${missing.join("|")}` : ""));
  console.log(summary[summary.length - 1]);
  return { text, code };
}

const npm = isWin ? "npm.cmd" : "npm";
run("npm test", npm, ["test"], app, path.join(ver, "unit-test.log"), ["Tests  61 passed (61)", "Test Files  6 passed (6)"]);
run("npm run e2e", npm, ["run", "e2e"], app, path.join(ver, "e2e-test.log"), ["E2E_OK", "E2E_SUMMARY total=23 passed=23 failed=0"]);
run("npm run audit", npm, ["run", "audit"], app, path.join(ver, "audit.log"), ["AUDIT_OK"]);
const oracle = run("oracle.py", "python", [path.join("04_rubric", "oracle.py")], root, path.join(ver, "oracle.log"), ["ORACLE_OK checks=28 failed=0", "NEGATIVE CHECK 1", "NEGATIVE CHECK 2"]);
const lines = oracle.text.split("\n").filter((line) => /^(NEGATIVE CHECK|POSITIVE CONTROL)/.test(line));
const neg = ["# 负向校验（2 条）与正向对照 · 证据日志（机器生成）", "# source: python 04_rubric/oracle.py", "# rule: 第4款误入对照 => F3.1 必须 FAIL；询价必填缺一（只填 3/4）=> Q4.2 必须 FAIL", "# 期望负向输出为 FAIL；正向对照为 PASS", "", ...lines, ""].join("\n");
fs.writeFileSync(path.join(ver, "negative-checks.log"), neg, "utf8");
const negOk = lines.length >= 3 && lines.filter((l) => l.startsWith("NEGATIVE CHECK")).every((l) => l.includes("-> FAIL")) && lines.filter((l) => l.startsWith("POSITIVE CONTROL")).every((l) => !l.includes("FAIL"));
if (!negOk) failed += 1;
summary.push(`${negOk ? "OK  " : "FAIL"} negative-checks lines=${lines.length}`);
console.log(summary[summary.length - 1]);
console.log(`EVIDENCE_${failed === 0 ? "OK" : "FAIL"} steps=${summary.length} failed=${failed}`);
process.exit(failed === 0 ? 0 : 1);
