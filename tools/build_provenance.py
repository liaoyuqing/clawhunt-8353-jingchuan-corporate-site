#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成 05_sources/PROVENANCE.md 与 provenance.json：逐文件名称/作者/来源路径/许可/授权范围/SHA-256。"""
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
EXCLUDE_FILES = {"MANIFEST.md", "05_sources/PROVENANCE.md", "05_sources/provenance.json"} | RUNTIME_LOGS
AUTHOR = "霁川合成项目编写组（Jingchuan Synthetic Project Contributors）"
ASSET_LICENSE = "项目合成素材授权 1.0（含 AI 训练/评测/改写/再分发）"
CODE_LICENSE = "MIT"

RULES = [
    ("01_brief/", "原始需求文档", AUTHOR, ASSET_LICENSE),
    ("02_inputs/brand/", "自绘品牌素材（SVG）", AUTHOR, ASSET_LICENSE),
    ("02_inputs/mockups/", "自绘设计稿（SVG 源 + PNG 渲染）", AUTHOR, ASSET_LICENSE),
    ("02_inputs/products.json", "合成产品目录（generate_catalog.py --seed 20261221 生成）", AUTHOR, ASSET_LICENSE),
    ("02_inputs/", "合成输入数据/说明/生成器脚本", AUTHOR, ASSET_LICENSE),
    ("03_reference_app/package-lock.json", "npm 锁文件（依赖锁定元数据；各依赖许可见 THIRD-PARTY.md）", "npm（package-lock 生成）", "本项目 MIT；依赖按自身许可"),
    ("03_reference_app/", "参考成品代码/测试/配置/README", AUTHOR, CODE_LICENSE),
    ("04_rubric/", "验收 rubric、评分表、oracle 与期望指标", AUTHOR, "MIT（代码）/ 项目合成素材授权 1.0（文档与数据）"),
    ("05_sources/", "来源、许可与依赖清单文档", AUTHOR, ASSET_LICENSE),
    ("tools/", "复现工具（清单/来源/包检查/设计稿生成）", AUTHOR, CODE_LICENSE),
    ("verification/", "验证日志、状态证据与截图", AUTHOR, ASSET_LICENSE),
    ("README.md", "仓库总说明", AUTHOR, "MIT / 项目合成素材授权 1.0"),
    ("MANIFEST", "（本文件不列入）", AUTHOR, ASSET_LICENSE),
    ("LICENSE-OWNER.md", "合成素材授权正文", AUTHOR, ASSET_LICENSE),
    ("LICENSE", "MIT 许可证正文", AUTHOR, "MIT"),
    ("", "根元数据", AUTHOR, "MIT / 项目合成素材授权 1.0"),
]


def classify(rel):
    for prefix, role, author, lic in RULES:
        if rel == prefix or rel.startswith(prefix):
            return role, author, lic
    return "仓库文件", AUTHOR, ASSET_LICENSE


def main():
    entries = []
    for path in sorted(ROOT.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(ROOT).as_posix()
        if any(part in EXCLUDE_DIRS for part in rel.split("/")):
            continue
        if rel in EXCLUDE_FILES:
            continue
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        role, author, lic = classify(rel)
        entries.append({"name": path.name, "path": rel, "bytes": path.stat().st_size, "sha256": digest, "role": role, "author": author, "license": lic, "source": "本仓库自产（" + role + "）"})
    lines = []
    lines.append("# PROVENANCE · 素材来源、作者、许可、授权范围与 SHA-256")
    lines.append("")
    lines.append("- 生成命令：`python tools/build_provenance.py`；生成时间（UTC）：" + datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
    lines.append("- 权利人/作者：%s。" % AUTHOR)
    lines.append("- 素材授权：`05_sources/LICENSE-OWNER.md`（项目合成素材授权 1.0）——明确授权用于 AI 模型训练、微调、评测与基准构建，允许改写、加工、再分发与再许可，无需署名。")
    lines.append("- 代码授权：根目录 `LICENSE`（MIT）。")
    lines.append("- 合成声明：全部品牌、文案、产品型号、参数、行业场景与案例均为原创虚构，不含真实企业名称、真实客户信息、真实生产数据、有效凭证或个人隐私；设计稿/SVG/图标自绘；未使用在线接口、外部字体、外部图片或购买素材。")
    lines.append("- 依赖：仅 npm 开源包，直接依赖为 MIT/Apache-2.0，传递依赖许可分布与逐包清单见 `05_sources/THIRD-PARTY.md`（MIT 139 / Apache-2.0 4 / ISC 6 / BSD-3-Clause 1 / CC-BY-4.0 1）。")
    lines.append("- 产品目录复现：`python 02_inputs/generate_catalog.py --seed 20261221 --check` → `CATALOG_CHECK_OK`；设计稿复现：`python tools/make_mockups.py && python tools/make_brand.py && node tools/render_mockups.mjs`；令牌复现：`node 03_reference_app/scripts/sync-inputs.mjs`。")
    lines.append("")
    lines.append("## 逐项清单（%d 个文件）" % len(entries))
    lines.append("")
    lines.append("| # | 名称 | 作者 | 来源路径（相对仓库根） | 许可证 | 授权范围 | 字节 | SHA-256 |")
    lines.append("| ---: | --- | --- | --- | --- | --- | ---: | --- |")
    for index, entry in enumerate(entries, start=1):
        lines.append("| %d | %s | %s | `%s` | %s | AI 训练/评测/改写/再分发（或 MIT） | %d | `%s` |" % (index, entry["name"], entry["author"], entry["path"], entry["license"], entry["bytes"], entry["sha256"]))
    lines.append("")
    lines.append("## 授权要点（摘要）")
    lines.append("")
    lines.append("1. 上述合成素材可为任何目的（含 AI 模型训练、微调、评测）复制、改写、加工、再分发与再许可；无需署名与额外授权。")
    lines.append("2. 参考成品代码适用 MIT：可自由使用、修改、合并、发布、再许可与销售，保留版权与许可声明即可。")
    lines.append("3. 第三方依赖不受本授权替代，按 `05_sources/THIRD-PARTY.md` 各自许可执行。")
    lines.append("4. 本仓库不含任何真实生产数据、有效凭证、个人隐私或无权对外交付的第三方内容；如发现疑点，以本节声明与授权文本为准并联系项目编写组修正。")
    lines.append("")
    (ROOT / "05_sources").mkdir(parents=True, exist_ok=True)
    (ROOT / "05_sources" / "PROVENANCE.md").write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    (ROOT / "05_sources" / "provenance.json").write_text(json.dumps({"generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "generator": "tools/build_provenance.py", "author": AUTHOR, "licenseOwner": "05_sources/LICENSE-OWNER.md", "licenseCode": "MIT", "entries": entries}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print("PROVENANCE_WRITTEN entries=%d" % len(entries))
    return 0


if __name__ == "__main__":
    sys.exit(main())
