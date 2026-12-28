#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""交付包完整性自检：四部分存在性、MANIFEST 逐文件哈希、rubric 结构、证据日志、来源表、卫生扫描。

通过时打印 PACKAGE_OK 并以 0 退出；失败打印 PACKAGE_FAIL 与逐条原因并以 1 退出。
本脚本只读；日志由外部重定向写入（verification/package-check.log）。
"""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
EXCLUDE_DIRS = {".git", "node_modules", "dist", "test-results", "playwright-report", ".vite", ".npm-cache-fresh"}
# MANIFEST.md 自身与运行期日志不列入哈希清单（运行期日志在冷启动/最终自检时产生）。
RUNTIME_LOGS = {
    "verification/cold-start.log", "verification/package-check.log", "verification/unit-test.log",
    "verification/e2e-test.log", "verification/e2e-summary.json", "verification/audit.log",
    "verification/oracle.log", "verification/negative-checks.log",
    "verification/checks/ui-states.log", "verification/checks/capture.log",
}
EXCLUDE_FILES = {"MANIFEST.md"} | RUNTIME_LOGS
PROV_EXCLUDE = {"MANIFEST.md", "05_sources/PROVENANCE.md", "05_sources/provenance.json"} | RUNTIME_LOGS
errors = []
notes = []


def err(message):
    errors.append(message)


def read(path):
    return Path(path).read_text(encoding="utf-8")


def sha256(path):
    digest = hashlib.sha256()
    digest.update(Path(path).read_bytes())
    return digest.hexdigest()


def walk(exclude_files):
    out = []
    for path in sorted(ROOT.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(ROOT).as_posix()
        if any(part in EXCLUDE_DIRS for part in rel.split("/")):
            continue
        if rel in exclude_files:
            continue
        out.append((rel, path))
    return out


def need(rel, label="文件"):
    if not (ROOT / rel).exists():
        err("缺少%s：%s" % (label, rel))


def check_required():
    for directory in ("01_brief", "02_inputs", "02_inputs/brand", "02_inputs/mockups", "03_reference_app", "03_reference_app/src", "03_reference_app/src/pages", "03_reference_app/tests/unit", "04_rubric", "05_sources", "tools", "verification", "verification/checks", "verification/shots"):
        if not (ROOT / directory).is_dir():
            err("缺少目录：" + directory)
    for rel in [
        "README.md", "LICENSE", "LICENSE-OWNER.md", "MANIFEST.md", ".gitignore",
        "01_brief/round-01-brand-site.md", "01_brief/round-02-selection-compare.md", "01_brief/round-03-inquiry-a11y.md",
        "01_brief/final-brief.md", "01_brief/acceptance-map.md", "01_brief/topic-uniqueness.md",
        "02_inputs/products.json", "02_inputs/scenarios.json", "02_inputs/copy.json", "02_inputs/design_tokens.json", "02_inputs/component-interaction.md", "02_inputs/generate_catalog.py",
        "02_inputs/brand/logo-mark.svg", "02_inputs/brand/logo-lockup.svg", "02_inputs/brand/color-swatches.svg", "02_inputs/brand/icon-set.svg",
        "02_inputs/mockups/home-desktop.svg", "02_inputs/mockups/products-desktop.svg", "02_inputs/mockups/selector-desktop.svg", "02_inputs/mockups/compare-desktop.svg", "02_inputs/mockups/inquiry-desktop.svg", "02_inputs/mockups/mobile-home.svg", "02_inputs/mockups/mobile-selector.svg", "02_inputs/mockups/design-board.svg",
        "02_inputs/mockups/home-desktop.png", "02_inputs/mockups/products-desktop.png", "02_inputs/mockups/selector-desktop.png", "02_inputs/mockups/compare-desktop.png", "02_inputs/mockups/inquiry-desktop.png", "02_inputs/mockups/mobile-home.png", "02_inputs/mockups/mobile-selector.png", "02_inputs/mockups/design-board.png",
        "03_reference_app/package.json", "03_reference_app/package-lock.json", "03_reference_app/tsconfig.json", "03_reference_app/vite.config.ts", "03_reference_app/vitest.config.ts", "03_reference_app/index.html", "03_reference_app/README.md",
        "03_reference_app/scripts/sync-inputs.mjs", "03_reference_app/scripts/audit.mjs", "03_reference_app/scripts/e2e.mjs", "03_reference_app/scripts/capture.mjs",
        "03_reference_app/src/main.tsx", "03_reference_app/src/App.tsx", "03_reference_app/src/styles/tokens.css", "03_reference_app/src/styles/global.css",
        "03_reference_app/src/lib/filter.ts", "03_reference_app/src/lib/selection.ts", "03_reference_app/src/lib/inquiry.ts", "03_reference_app/src/lib/compare.ts", "03_reference_app/src/lib/format.ts", "03_reference_app/src/lib/data.ts", "03_reference_app/src/lib/types.ts", "03_reference_app/src/lib/storage.ts",
        "03_reference_app/src/state/StoreContext.tsx",
        "03_reference_app/src/pages/HomePage.tsx", "03_reference_app/src/pages/ProductsPage.tsx", "03_reference_app/src/pages/ProductDetailPage.tsx", "03_reference_app/src/pages/SelectorPage.tsx", "03_reference_app/src/pages/IndustriesPage.tsx", "03_reference_app/src/pages/ComparePage.tsx", "03_reference_app/src/pages/InquiryPage.tsx", "03_reference_app/src/pages/AboutPage.tsx", "03_reference_app/src/pages/NotFoundPage.tsx",
        "03_reference_app/tests/unit/catalog.test.ts", "03_reference_app/tests/unit/filter.test.ts", "03_reference_app/tests/unit/selection.test.ts", "03_reference_app/tests/unit/compare.test.ts", "03_reference_app/tests/unit/inquiry.test.ts", "03_reference_app/tests/unit/tokens.test.ts", "03_reference_app/tests/e2e/site.spec.ts",
        "04_rubric/rubric.yaml", "04_rubric/score_sheet.csv", "04_rubric/score_sheet-sample.csv", "04_rubric/oracle.py", "04_rubric/expected_metrics.json", "04_rubric/scoring-example.md", "04_rubric/negative-checks.md",
        "05_sources/PROVENANCE.md", "05_sources/provenance.json", "05_sources/LICENSE-OWNER.md", "05_sources/THIRD-PARTY.md",
        "tools/check_package.py", "tools/make_manifest.py", "tools/build_provenance.py", "tools/build_third_party.py", "tools/make_mockups.py", "tools/make_brand.py", "tools/render_mockups.mjs",
        "verification/cold-start.log", "verification/package-check.log", "verification/unit-test.log", "verification/e2e-test.log", "verification/e2e-summary.json", "verification/audit.log", "verification/oracle.log", "verification/negative-checks.log", "verification/checks/ui-states.log", "verification/checks/capture.log",
    ]:
        need(rel)
    notes.append("required-files %d" % len(list((ROOT / "01_brief").glob("*.md"))))


def check_manifest():
    text = read(ROOT / "MANIFEST.md")
    match = re.search(r"```manifest\n(.*?)```", text, flags=re.S)
    if not match:
        err("MANIFEST.md 缺少 manifest 代码块")
        return 0
    entries = {}
    for line in match.group(1).strip().splitlines():
        parts = line.split("  ", 2)
        if len(parts) != 3 or not re.fullmatch(r"[0-9a-f]{64}", parts[0]) or not parts[1].isdigit():
            err("MANIFEST 行格式错误：" + line[:90])
            continue
        entries[parts[2]] = (parts[0], int(parts[1]))
    files = dict(walk(EXCLUDE_FILES))
    for rel, path in files.items():
        if rel not in entries:
            err("MANIFEST 未列出文件：" + rel)
            continue
        sha, size = entries[rel]
        actual_sha = sha256(path)
        actual_size = path.stat().st_size
        if actual_sha != sha:
            err("MANIFEST 哈希不一致：%s (manifest=%s actual=%s)" % (rel, sha[:12], actual_sha[:12]))
        if actual_size != size:
            err("MANIFEST 字节数不一致：%s (manifest=%d actual=%d)" % (rel, size, actual_size))
    for rel in sorted(set(entries) - set(files)):
        err("MANIFEST 列出的文件不存在：" + rel)
    # 四部分统计
    for part in ("01_brief", "02_inputs", "03_reference_app", "04_rubric"):
        count = sum(1 for rel in entries if rel.startswith(part + "/"))
        if count < 3:
            err("四部分 %s 文件数过少：%d" % (part, count))
        prefix = "| %s | `%s/` |" % (part, part)
        if prefix not in text:
            err("MANIFEST 缺少分组统计行：" + part)
    return len(entries)


def check_rubric():
    text = read(ROOT / "04_rubric/rubric.yaml")
    blocks = re.split(r"^\s{4}- id: ", text, flags=re.M)[1:]
    ids = []
    groups = {}
    evidence_missing = []
    for block in blocks:
        cid = block.split("\n", 1)[0].strip().strip('"')
        ids.append(cid)
        gm = re.search(r'^\s+group: "?(\w+)"?\s*$', block, flags=re.M)
        groups[gm.group(1) if gm else "?"] = groups.get(gm.group(1) if gm else "?", 0) + 1
        for field in ("steps:", "expected:", "evidence:", "binary:"):
            if field not in block:
                err("rubric %s 缺少字段 %s" % (cid, field))
        if "PASS" not in block or "FAIL" not in block:
            err("rubric %s 未写明 PASS/FAIL" % cid)
        if "无部分分" not in block:
            err("rubric %s 未写明无部分分" % cid)
        ev = re.search(r"evidence:\n((?:\s+- .*\n?)+)", block)
        if not ev:
            err("rubric %s 无法解析 evidence" % cid)
            continue
        for raw in re.findall(r'^\s+- "(.*)"\s*$', ev.group(1), flags=re.M):
            rel = raw.split("（")[0].split("::")[0].strip()
            if "*" in rel:
                if not list(ROOT.glob(rel)):
                    evidence_missing.append(cid + " -> " + rel)
            elif not (ROOT / rel).exists():
                evidence_missing.append(cid + " -> " + rel)
    if len(ids) != 24 or len(set(ids)) != 24:
        err("rubric 条目应为 24 且唯一，实际 %d / 唯一 %d" % (len(ids), len(set(ids))))
    if groups != {"visual": 8, "functional": 8, "quantitative": 8}:
        err("rubric 分组应为 8/8/8，实际 %s" % groups)
    for item in evidence_missing:
        err("rubric evidence 路径不存在：" + item)
    rows = []
    import csv
    with (ROOT / "04_rubric/score_sheet.csv").open(encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        for row in reader:
            rows.append(row)
    if len(rows) != 24 or [r["criterion_id"] for r in rows] != ids:
        err("score_sheet.csv 行数或顺序与 rubric 不一致")
    if any((r.get("result") or "").strip() for r in rows):
        err("score_sheet.csv 应为空白评分表（result 列留空）")
    with (ROOT / "04_rubric/score_sheet-sample.csv").open(encoding="utf-8", newline="") as handle:
        sample = list(csv.DictReader(handle))
    if len(sample) != 24 or any(r["result"] != "PASS" for r in sample):
        err("score_sheet-sample.csv 应为 24 行 PASS 样例")
    metrics = json.loads(read(ROOT / "04_rubric/expected_metrics.json"))
    if metrics.get("rubric", {}).get("criteria") != 24 or metrics.get("rubric", {}).get("groups") != {"visual": 8, "functional": 8, "quantitative": 8}:
        err("expected_metrics.json 的 rubric 统计与 24 条不一致")
    if metrics.get("catalog", {}).get("models") != 18 or metrics.get("catalog", {}).get("series") != 5:
        err("expected_metrics.json 的目录计数不是 18 机型 / 5 系列")
    for name in ("oracle.py", "expected_metrics.json", "scoring-example.md", "negative-checks.md", "rubric.yaml"):
        need("04_rubric/" + name, "rubric 文件")
    notes.append("rubric 24 (8/8/8)")
    return groups, len(blocks)


def check_logs():
    checks = [
        ("verification/unit-test.log", ["61 passed", "Test Files  6 passed"], "单元测试日志应为 6 文件 61 条通过"),
        ("verification/e2e-test.log", ["E2E_OK", "E2E_SUMMARY total=23 passed=23 failed=0"], "e2e 日志应有 E2E_OK 与 23/23 通过"),
        ("verification/audit.log", ["AUDIT_OK"], "audit 日志应有 AUDIT_OK"),
        ("verification/oracle.log", ["ORACLE_OK checks=28 failed=0", "NEGATIVE CHECK 1", "NEGATIVE CHECK 2"], "oracle 日志应有 ORACLE_OK 与两条负向校验"),
        ("verification/negative-checks.log", ["NEGATIVE CHECK 1", "NEGATIVE CHECK 2", "POSITIVE CONTROL"], "负向校验日志不完整"),
        ("verification/cold-start.log", ["COLD_START_OK"], "冷启动日志应有 COLD_START_OK"),
    ]
    for rel, needles, message in checks:
        if not (ROOT / rel).exists():
            continue
        text = read(ROOT / rel)
        for needle in needles:
            if needle not in text:
                err("%s：%s（缺 %s）" % (message, rel, needle))
    summary_path = ROOT / "verification/e2e-summary.json"
    if summary_path.exists():
        summary = json.loads(read(summary_path))
        if summary.get("total") != 23 or summary.get("passed") != 23 or summary.get("failed") != 0:
            err("e2e-summary.json 不是 23/23/0")
    ui_path = ROOT / "verification/checks/ui-states.log"
    if ui_path.exists():
        pass_lines = [line for line in read(ui_path).splitlines() if "result=PASS" in line]
        if len(pass_lines) < 60:
            err("ui-states.log 的 PASS 状态行过少：%d" % len(pass_lines))
        notes.append("ui-states PASS lines=%d" % len(pass_lines))
    cap_path = ROOT / "verification/checks/capture.log"
    if cap_path.exists():
        cap = read(cap_path)
        if "console_errors: 0" not in cap:
            err("capture.log 显示存在控制台错误")
        if "horizontal overflow" in cap:
            err("capture.log 显示截图页存在横向溢出")
    shots = sorted((ROOT / "verification/shots").glob("*.png"))
    if len(shots) < 20:
        err("verification/shots 截图不足 20 张：%d" % len(shots))
    for name in ("desktop-home.png", "desktop-products-default.png", "desktop-products-filtered.png", "desktop-product-detail.png", "desktop-selector-default.png", "desktop-selector-empty.png", "desktop-compare-3.png", "desktop-inquiry-list.png", "desktop-inquiry-validation.png", "desktop-inquiry-success.png", "desktop-industries.png", "desktop-about.png", "mobile-home.png", "mobile-products.png", "mobile-menu-open.png", "mobile-selector.png", "mobile-compare-3.png", "mobile-inquiry.png"):
        need("verification/shots/" + name, "必需截图")
    notes.append("shots=%d" % len(shots))


def check_provenance():
    need("05_sources/PROVENANCE.md")
    doc = read(ROOT / "05_sources/PROVENANCE.md")
    for needle in ("LICENSE-OWNER.md", "MIT", "AI 模型训练", "改写", "再分发", "SHA-256"):
        if needle not in doc:
            err("PROVENANCE.md 缺少授权/来源要点：" + needle)
    data = json.loads(read(ROOT / "05_sources/provenance.json"))
    listed = {entry["path"]: (entry["sha256"], entry["bytes"]) for entry in data.get("entries", [])}
    files = dict(walk(PROV_EXCLUDE))
    missing = sorted(set(files) - set(listed))
    extra = sorted(set(listed) - set(files))
    for rel in missing:
        err("PROVENANCE 未列出文件：" + rel)
    for rel in extra:
        err("PROVENANCE 列出的文件不存在：" + rel)
    for rel, path in files.items():
        if rel in listed:
            sha, size = listed[rel]
            if sha256(path) != sha or path.stat().st_size != size:
                err("PROVENANCE 哈希过期：" + rel)
    notes.append("provenance entries=%d" % len(listed))


def check_tools():
    generator = subprocess.run([sys.executable, str(ROOT / "02_inputs/generate_catalog.py"), "--seed", "20261221", "--check"], capture_output=True, text=True, encoding="utf-8")
    if generator.returncode != 0 or "CATALOG_CHECK_OK" not in generator.stdout:
        err("产品目录 --seed 20261221 --check 未通过：" + generator.stdout.strip()[-200:])
    oracle = subprocess.run([sys.executable, str(ROOT / "04_rubric/oracle.py"), "--quiet"], capture_output=True, text=True, encoding="utf-8")
    if oracle.returncode != 0 or "ORACLE_OK" not in oracle.stdout:
        err("oracle.py --quiet 未通过：" + (oracle.stdout + oracle.stderr).strip()[-300:])
    notes.append("oracle+generator crosscheck ok")


def check_hygiene():
    tokens = ["cph" + "_", "gho" + "_", "ghp" + "_", "Authorization: Bearer", "BEGIN PRIVATE KEY", "local" + "host", "127" + ".0.0.1", "TO" + "DO", "place" + "holder", chr(0x5360) + chr(0x4f4d), "x" + "xx", "FIX" + "ME"]
    extensions = {".ts", ".tsx", ".css", ".json", ".py", ".md", ".csv", ".yaml", ".yml", ".mjs", ".html", ".txt", ".svg", ".ps1"}
    scanned = 0
    hits = []
    for rel, path in walk(set(EXCLUDE_FILES) | {"verification/package-check.log"}):
        if rel.startswith("tools/check_package.py"):
            continue
        if rel == "03_reference_app/package-lock.json":
            continue
        if path.suffix.lower() not in extensions:
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        scanned += 1
        lowered = text.lower()
        for token in tokens:
            needle = token
            if needle.lower() in lowered:
                hits.append("%s: %s" % (rel, needle))
    for hit in hits:
        err("卫生扫描命中禁词/凭据特征：" + hit)
    notes.append("hygiene scanned=%d hits=0" % scanned)


def main():
    check_required()
    entries = check_manifest()
    groups, count = check_rubric()
    check_logs()
    check_provenance()
    check_tools()
    check_hygiene()
    if errors:
        print("PACKAGE_FAIL")
        for message in errors:
            print("  - " + message)
        return 1
    print("PACKAGE_OK " + " ".join(notes) + " manifest_entries=%d" % entries)
    return 0


if __name__ == "__main__":
    sys.exit(main())
