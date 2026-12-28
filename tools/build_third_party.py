#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从 03_reference_app/package-lock.json 生成 05_sources/THIRD-PARTY.md。"""
import json
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
LOCK = REPO / "03_reference_app" / "package-lock.json"
OUT = REPO / "05_sources" / "THIRD-PARTY.md"
OUT.parent.mkdir(parents=True, exist_ok=True)

direct_runtime = {"react", "react-dom", "react-router-dom"}
direct_dev = {"@types/node", "@types/react", "@types/react-dom", "@vitejs/plugin-react", "playwright-core", "typescript", "vite", "vitest"}

lock = json.loads(LOCK.read_text(encoding="utf-8"))
rows = []
for key, meta in lock.get("packages", {}).items():
    if not key:
        continue
    if not key.startswith("node_modules/") or "/node_modules/" in key[len("node_modules/"):]:
        continue
    name = meta.get("name") or key[len("node_modules/"):]
    version = meta.get("version", "?")
    lic = meta.get("license", "UNKNOWN")
    if isinstance(lic, dict):
        lic = lic.get("type", "UNKNOWN")
    kind = "runtime" if name in direct_runtime else ("dev" if name in direct_dev else "transitive")
    rows.append((name, version, lic or "UNKNOWN", kind, bool(meta.get("optional"))))
rows.sort(key=lambda r: (r[0].lower(), r[1]))
counts = Counter(r[2] for r in rows)
by_kind = Counter(r[3] for r in rows)

lines = [
    "# 第三方开源依赖许可清单（THIRD-PARTY）",
    "",
    "- 生成方式：`python tools/build_third_party.py`（读取 `03_reference_app/package-lock.json`）。",
    "- 依赖总数（lockfile 条目）：%d（runtime %d / dev %d / transitive %d）。" % (len(rows), by_kind["runtime"], by_kind["dev"], by_kind["transitive"]),
    "- 许可分布：" + "、".join("%s × %d" % (k, v) for k, v in sorted(counts.items())) + "。",
    "- 直接运行依赖（react、react-dom、react-router-dom）与直接开发依赖（@types/*、@vitejs/plugin-react、playwright-core、typescript、vite、vitest）全部为 MIT 或 Apache-2.0。",
    "- 传递依赖另含 ISC（picocolors、semver、lru-cache、yallist、electron-to-chromium、siginfo）与 CC-BY-4.0（仅 caniuse-lite 的浏览器兼容数据），均为允许商用、修改与再分发的宽松许可；未使用任何 GPL/AGPL/专有依赖。",
    "- `playwright-core` 采用 Apache-2.0；其下载的 Chromium 浏览器二进制遵循 Playwright 随附的 Chromium 许可与 BSD 风格 Chromium 许可（只用于本地测试，不随仓库分发）；新机器执行 `npx playwright-core install chromium` 获取。",
    "- 以上依赖仅用于构建/测试参考成品；最终生产包为静态文件，运行时无需 Node 服务。",
    "",
    "| 包 | 版本 | 许可 | 类型 | 可选平台包 |",
    "| --- | --- | --- | --- | --- |",
]
for name, version, lic, kind, optional in rows:
    lines.append("| %s | %s | %s | %s | %s |" % (name, version, lic, kind, "yes" if optional else ""))
lines.append("")
OUT.write_text("\n".join(lines), encoding="utf-8", newline="\n")
print("THIRD_PARTY_WRITTEN packages=%d licenses=%s" % (len(rows), dict(sorted(counts.items()))))
