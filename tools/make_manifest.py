#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成 MANIFEST.md：四部分清单、文件数/字节数与逐文件 SHA-256。"""
import hashlib
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
EXCLUDE_DIRS = {".git", "node_modules", "dist", "test-results", "playwright-report", ".vite", ".npm-cache-fresh"}
RUNTIME_LOGS = {
    "verification/cold-start.log", "verification/package-check.log", "verification/unit-test.log",
    "verification/e2e-test.log", "verification/e2e-summary.json", "verification/audit.log",
    "verification/oracle.log", "verification/negative-checks.log",
    "verification/checks/ui-states.log", "verification/checks/capture.log",
}
EXCLUDE_FILES = {"MANIFEST.md"} | RUNTIME_LOGS


def walk_files():
    out = []
    for path in sorted(ROOT.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(ROOT).as_posix()
        if any(part in EXCLUDE_DIRS for part in rel.split("/")):
            continue
        if rel in EXCLUDE_FILES:
            continue
        out.append((rel, path))
    return out


def sha256(path):
    digest = hashlib.sha256()
    digest.update(path.read_bytes())
    return digest.hexdigest()


def main():
    files = [(rel, path, sha256(path), path.stat().st_size) for rel, path in walk_files()]
    parts = [("01_brief", "原始需求"), ("02_inputs", "输入素材"), ("03_reference_app", "参考成品"), ("04_rubric", "验收 rubric")]
    extra = [("05_sources", "来源与授权"), ("verification", "验证证据"), ("tools", "复现工具")]
    lines = []
    lines.append("# MANIFEST · 霁川精密传动企业官网题包")
    lines.append("")
    lines.append("- 生成命令：`python tools/make_manifest.py`（排除 `.git`、`node_modules`、`dist`、测试产物目录、MANIFEST.md 自身与运行期日志）。")
    lines.append("- 运行期日志不纳入哈希清单（在干净 clone 复跑会出现时间戳差异）：`verification/unit-test.log`、`e2e-test.log`、`e2e-summary.json`、`audit.log`、`oracle.log`、`negative-checks.log`、`cold-start.log`、`package-check.log`、`checks/ui-states.log`、`checks/capture.log`；它们的必需标记由 `tools/check_package.py` 校验。截图 `verification/shots/*.png` 已纳入清单。")
    lines.append("- 生成时间（UTC）：" + datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
    lines.append("- 文件总数：%d；总字节数：%d。" % (len(files), sum(f[3] for f in files)))
    lines.append("- 下列每个分组都给出文件数、字节数与分组聚合 SHA-256（按 `sha256  bytes  path` 行排序后再次 sha256）。")
    lines.append("")
    lines.append("## 目录分组统计")
    lines.append("")
    lines.append("| 分组 | 路径 | 说明 | 文件数 | 字节数 | 聚合 SHA-256 |")
    lines.append("| --- | --- | --- | ---: | ---: | --- |")
    for prefix, desc in parts + extra:
        group = [f for f in files if f[0].split("/")[0] == prefix]
        agg = hashlib.sha256()
        for rel, _, sha, size in group:
            agg.update(("%s  %d  %s\n" % (sha, size, rel)).encode("utf-8"))
        lines.append("| %s | `%s/` | %s | %d | %d | `%s` |" % (prefix, prefix, desc, len(group), sum(f[3] for f in group), agg.hexdigest()))
    root_files = [f for f in files if "/" not in f[0]]
    lines.append("| 根文件 | `/` | 说明、许可证与运行入口 | %d | %d | — |" % (len(root_files), sum(f[3] for f in root_files)))
    lines.append("")
    lines.append("## 四部分入口与自检")
    lines.append("")
    lines.append("- 原始需求：`01_brief/final-brief.md`、`01_brief/round-01-brand-site.md`、`round-02-selection-compare.md`、`round-03-inquiry-a11y.md`、`acceptance-map.md`、`topic-uniqueness.md`。")
    lines.append("- 输入素材：`02_inputs/products.json`、`scenarios.json`、`copy.json`、`design_tokens.json`、`component-interaction.md`、`generate_catalog.py`、`brand/*.svg`、`mockups/*.svg|*.png`。")
    lines.append("- 参考成品：`03_reference_app/`（React 18 + TypeScript + Vite；README 给全部命令）。")
    lines.append("- 验收 rubric：`04_rubric/rubric.yaml`（24 条 PASS/FAIL）、`score_sheet.csv`、`score_sheet-sample.csv`、`oracle.py`、`expected_metrics.json`、`scoring-example.md`、`negative-checks.md`。")
    lines.append("- 运行自检：`python tools/check_package.py` → `PACKAGE_OK`（校验本清单全部哈希、四部分存在性、rubric 结构、来源表与证据日志）。")
    lines.append("")
    lines.append("## 逐文件哈希（`sha256  字节数  相对路径`）")
    lines.append("")
    lines.append("```manifest")
    for rel, _, sha, size in files:
        lines.append("%s  %d  %s" % (sha, size, rel))
    lines.append("```")
    lines.append("")
    (ROOT / "MANIFEST.md").write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print("MANIFEST_WRITTEN files=%d bytes=%d" % (len(files), sum(f[3] for f in files)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
