#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成 02_inputs/brand/ 下的自绘品牌素材（SVG）：标识、横向组合、色板与图标集。"""
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "02_inputs" / "brand"
OUT.mkdir(parents=True, exist_ok=True)

COLORS = {
    "brand-900": "#0F3B3A", "brand-700": "#14615C", "brand-600": "#17736D", "brand-500": "#1F8A80",
    "brand-100": "#D7EFEA", "brand-050": "#EEF7F5", "ink-900": "#10201F", "ink-700": "#2C3E3C",
    "ink-500": "#4E6260", "ink-400": "#5F7471", "paper": "#FFFFFF", "canvas": "#F5F8F7",
    "line": "#D5E0DD", "accent-700": "#9A4A0B", "accent-500": "#C66A1E", "accent-100": "#FBEBD8",
    "success-700": "#1C6B3F", "success-050": "#E6F4EC", "danger-700": "#A32222",
}

def mark(x, y, s):
    return ('<g transform="translate(%s,%s) scale(%s)">' % (x, y, s / 40) +
            '<rect x="1" y="1" width="38" height="38" rx="11" fill="#14615C"/>' +
            '<circle cx="20" cy="20" r="12.2" fill="none" stroke="#D7EFEA" stroke-width="2"/>' +
            '<circle cx="20" cy="20" r="3.6" fill="#FFFFFF"/>' +
            '<circle cx="20" cy="10.8" r="2.2" fill="#FFFFFF"/>' +
            '<circle cx="27.9" cy="24.6" r="2.2" fill="#FFFFFF"/>' +
            '<circle cx="12.1" cy="24.6" r="2.2" fill="#FFFFFF"/>' +
            '<path d="M7.5 11.5a14 14 0 0 1 25 0" fill="none" stroke="#C66A1E" stroke-width="2.2" stroke-linecap="round"/>' +
            "</g>")

def write(name, svg):
    (OUT / name).write_text(svg + "\n", encoding="utf-8", newline="\n")
    print("BRAND", name, len(svg.encode("utf-8")))

write("logo-mark.svg",
      '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">' +
      '<title>霁川精密传动 标识</title>' +
      '<rect width="160" height="160" fill="#FFFFFF"/>' + mark(20, 20, 120) + "</svg>")

write("logo-lockup.svg",
      '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="140" viewBox="0 0 640 140">' +
      '<title>霁川精密传动 横向标识组合</title>' +
      '<rect width="640" height="140" fill="#FFFFFF"/>' + mark(24, 26, 88) +
      '<text x="132" y="72" font-family="\'Segoe UI\', \'Microsoft YaHei\', sans-serif" font-size="40" font-weight="700" fill="#0F3B3A">霁川精密传动</text>' +
      '<text x="134" y="102" font-family="Consolas, monospace" font-size="14" letter-spacing="3" fill="#4E6260">JICHUAN PRECISION DRIVES</text>' +
      "</svg>")

write("color-swatches.svg",
      '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="420" viewBox="0 0 1200 420">' +
      '<title>霁川品牌色板</title>' +
      '<rect width="1200" height="420" fill="#FFFFFF"/>' +
      '<text x="40" y="56" font-family="\'Segoe UI\', \'Microsoft YaHei\', sans-serif" font-size="28" font-weight="700" fill="#0F3B3A">霁川品牌色板 · design_tokens.json / color</text>' +
      "".join(
          '<rect x="%d" y="%d" width="128" height="64" rx="10" fill="%s" stroke="#D5E0DD"/>' % (40 + (i % 8) * 140, 96 + (i // 8) * 112, COLORS[name]) +
          '<text x="%d" y="%d" font-family="Consolas, monospace" font-size="12" font-weight="600" fill="#2C3E3C">%s</text>' % (40 + (i % 8) * 140, 180 + (i // 8) * 112, name) +
          '<text x="%d" y="%d" font-family="Consolas, monospace" font-size="11" fill="#4E6260">%s</text>' % (40 + (i % 8) * 140, 196 + (i // 8) * 112, COLORS[name])
          for i, name in enumerate(["brand-900", "brand-700", "brand-600", "brand-500", "brand-100", "brand-050", "ink-900", "ink-700",
                                    "ink-500", "ink-400", "paper", "canvas", "line", "accent-700", "accent-500", "accent-100",
                                    "success-700", "success-050", "danger-700"]) ) +
      "</svg>")

def icon(paths, size=28):
    return ('<g transform="translate(%s,%s)">' % (0, 0) +
            '<rect width="48" height="48" rx="12" fill="#EEF7F5" stroke="#D5E0DD"/>' +
            '<g transform="translate(12,12)" fill="none" stroke="#14615C" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths + "</g></g>")

icons = [("arrow", '<path d="M3 12h14"/><path d="m11 6 6 6-6 6"/>'),
         ("search", '<circle cx="9" cy="9" r="6"/><path d="m15 15 4 4"/>'),
         ("check", '<path d="m4 12.5 4.5 4.5L19 7.5"/>'),
         ("compare", '<rect x="2" y="5" width="6" height="14" rx="1.5"/><rect x="14" y="5" width="6" height="14" rx="1.5"/><path d="M9 10h5M9 14h5"/>'),
         ("clipboard", '<rect x="5" y="4" width="13" height="16" rx="2"/><path d="M8 10h7M8 14h4"/>'),
         ("shield", '<path d="M11 3.5 18 6v5.5c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6z"/><path d="m8 12 2.2 2.2 4-4.4"/>'),
         ("refresh", '<path d="M4 12a8 8 0 0 1 13.6-5.7L20 8.5"/><path d="M20 4.5v4h-4"/><path d="M20 12a8 8 0 0 1-13.6 5.7L4 15.5"/><path d="M4 19.5v-4h4"/>'),
         ("gauge", '<path d="M4.5 17a8.5 8.5 0 1 1 15 0"/><path d="m12 14 3.5-4"/><circle cx="12" cy="14" r="1.2"/>')]
cols = 4
rows = (len(icons) + cols - 1) // cols
body = "".join('<g transform="translate(%d,%d)">%s<text x="24" y="66" text-anchor="middle" font-family="Consolas, monospace" font-size="11" fill="#4E6260">%s</text></g>' % (40 + (i % cols) * 180, 92 + (i // cols) * 100, icon(p), name) for i, (name, p) in enumerate(icons))
write("icon-set.svg",
      '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="320" viewBox="0 0 800 320">' +
      '<title>霁川自绘界面图标集</title><rect width="800" height="320" fill="#FFFFFF"/>' +
      '<text x="40" y="56" font-family="\'Segoe UI\', \'Microsoft YaHei\', sans-serif" font-size="24" font-weight="700" fill="#0F3B3A">霁川自绘界面图标 · 24×24 描边 · currentColor</text>' + body +
      "</svg>")

print("BRAND_WRITTEN", len(list(OUT.glob("*.svg"))))
