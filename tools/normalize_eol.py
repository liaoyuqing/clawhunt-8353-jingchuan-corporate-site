#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把仓库内全部文本文件统一为 UTF-8 + LF（.ps1 保留 BOM 以兼容 Windows PowerShell 5.1）。

用途：避免 Windows 上 Python/PowerShell 默认写出的 CRLF 在 git 提交时被转为 LF，导致
MANIFEST.md / PROVENANCE.md 中的 SHA-256 与远端字节不一致。
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SKIP_DIRS = {".git", "node_modules", "dist", ".npm-cache-fresh", "test-results", "playwright-report", "verification-tmp"}
BINARY_EXT = {".png", ".jpg", ".jpeg", ".gif", ".ico", ".woff", ".woff2", ".ttf", ".eot", ".zip", ".gz", ".pdf", ".mp4"}
TEXT_EXT = {".md", ".json", ".yaml", ".yml", ".csv", ".ts", ".tsx", ".css", ".py", ".mjs", ".js", ".ps1", ".html", ".txt", ".svg", ".log", ".gitignore", ".gitattributes"}


def main():
    changed = []
    scanned = 0
    for path in sorted(ROOT.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(ROOT).as_posix()
        if any(part in SKIP_DIRS for part in rel.split("/")):
            continue
        if path.suffix.lower() in BINARY_EXT:
            continue
        if path.suffix.lower() not in TEXT_EXT and path.name not in {".gitignore", ".gitattributes"}:
            continue
        raw = path.read_bytes()
        try:
            text = raw.decode("utf-8-sig")
        except UnicodeDecodeError:
            continue
        scanned += 1
        normalized = text.replace("\r\n", "\n").replace("\r", "\n")
        bom = b""
        if path.suffix.lower() == ".ps1":
            bom = b"\xef\xbb\xbf"
        out = bom + normalized.encode("utf-8")
        if out != raw:
            path.write_bytes(out)
            changed.append(rel)
    print("EOL_NORMALIZED scanned=%d changed=%d" % (scanned, len(changed)))
    for rel in changed:
        print("  changed: " + rel)
    return 0


if __name__ == "__main__":
    sys.exit(main())
