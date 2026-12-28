#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""自绘设计稿生成器：输出 02_inputs/mockups/*.svg（品牌线框稿，纯合成）。

渲染 PNG：node tools/render_mockups.mjs（playwright-core 把 SVG 按原尺寸截图）。
"""
import os
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "02_inputs" / "mockups"
OUT.mkdir(parents=True, exist_ok=True)

C = {
    "brand900": "#0F3B3A", "brand700": "#14615C", "brand600": "#17736D", "brand500": "#1F8A80",
    "brand100": "#D7EFEA", "brand050": "#EEF7F5", "ink900": "#10201F", "ink700": "#2C3E3C",
    "ink500": "#4E6260", "ink400": "#5F7471", "paper": "#FFFFFF", "canvas": "#F5F8F7",
    "line": "#D5E0DD", "lineStrong": "#9FB2AE", "accent700": "#9A4A0B", "accent500": "#C66A1E",
    "accent100": "#FBEBD8", "success700": "#1C6B3F", "success050": "#E6F4EC", "danger700": "#A32222",
}


def esc(text):
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def rect(x, y, w, h, fill="paper", stroke="none", r=8, sw=1, dash=""):
    d = ' stroke-dasharray="%s"' % dash if dash else ""
    return '<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="%s" stroke="%s" stroke-width="%s"%s/>' % (
        x, y, w, h, r, C.get(fill, fill), C.get(stroke, stroke), sw, d)


def text(x, y, s, size=16, fill="ink900", weight=400, anchor="start", family="sans", spacing=0):
    fam = '"Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif' if family == "sans" else '"Consolas", monospace'
    return '<text x="%s" y="%s" font-size="%s" fill="%s" font-weight="%s" text-anchor="%s" font-family=\'%s\' letter-spacing="%s">%s</text>' % (
        x, y, size, C.get(fill, fill), weight, anchor, fam, spacing, esc(s))


def line(x1, y1, x2, y2, stroke="line", sw=1):
    return '<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="%s"/>' % (x1, y1, x2, y2, C.get(stroke, stroke), sw)


def circle(cx, cy, r, fill="none", stroke="none", sw=1):
    return '<circle cx="%s" cy="%s" r="%s" fill="%s" stroke="%s" stroke-width="%s"/>' % (cx, cy, r, C.get(fill, fill), C.get(stroke, stroke), sw)


def chip(x, y, label, w=64, fill="brand050", color="brand700", size=12):
    return rect(x, y, w, 24, fill, "none", 12) + text(x + w / 2, y + 16.5, label, size, color, 600, "middle")


def button(x, y, w, label, primary=True, h=40, size=14):
    if primary:
        return rect(x, y, w, h, "brand700", "none", 8) + text(x + w / 2, y + h / 2 + 5, label, size, "paper", 600, "middle")
    return rect(x, y, w, h, "paper", "brand700", 8) + text(x + w / 2, y + h / 2 + 5, label, size, "brand700", 600, "middle")


def gear(cx, cy, r):
    parts = [circle(cx, cy, r, "brand100", "none"), circle(cx, cy, r - 14, "none", "brand500", 2),
             circle(cx, cy, r - 38, "none", "brand600", 2), circle(cx, cy, 22, "paper", "brand700", 3),
             circle(cx, cy, 6, "accent500", "none")]
    for a in (0, 120, 240):
        import math
        x = cx + (r - 22) * math.sin(math.radians(a))
        y = cy - (r - 22) * math.cos(math.radians(a))
        parts.append(line(cx, cy, x, y, "brand500", 2))
        parts.append(circle(x, y, 8, "brand700", "none"))
    return "".join(parts)


def header(W, active="首页"):
    s = rect(0, 0, W, 72, "paper", "none", 0) + line(0, 72, W, 72)
    s += rect(40, 20, 32, 32, "brand700", "none", 10) + circle(56, 36, 10, "none", "brand100", 2) + circle(56, 36, 4, "paper", "none")
    s += text(84, 42, "霁川精密传动", 18, "brand900", 700) + text(84, 56, "JICHUAN PRECISION DRIVES", 9, "ink500", 400, family="mono", spacing=1)
    nav = ["首页", "产品中心", "工况选型", "行业方案", "关于我们"]
    x = W - 740
    for item in nav:
        if item == active:
            s += rect(x - 10, 20, 74, 32, "brand050", "none", 8)
        s += text(x, 41, item, 14, "brand700" if item == active else "ink700", 600 if item == active else 400)
        x += 88
    s += rect(W - 256, 20, 82, 32, "paper", "lineStrong", 16) + text(W - 215, 41, "对照 0/3", 13, "ink700", 600, "middle")
    s += rect(W - 164, 20, 82, 32, "paper", "accent700", 16) + text(W - 123, 41, "询价 0", 13, "accent700", 600, "middle")
    return s


def page_title(W, kicker, title, lead):
    s = rect(0, 72, W, 148, "paper", "none", 0) + line(0, 220, W, 220)
    s += text(40, 104, kicker, 12, "accent700", 700, spacing=2)
    s += text(40, 150, title, 36, "brand900", 700)
    s += text(40, 186, lead, 16, "ink700", 400)
    return s


def footer(W, H):
    y = H - 120
    s = rect(0, y, W, 120, "brand900", "none", 0)
    s += text(40, y + 44, "霁川精密传动", 16, "paper", 700) + text(40, y + 68, "把每一转，交给合适的传动", 13, "brand100")
    for i, col in enumerate(["产品", "工具", "了解霁川"]):
        s += text(W * 0.5 + i * 170, y + 40, col, 13, "paper", 700)
        s += text(W * 0.5 + i * 170, y + 62, "· 合成评测素材", 12, "brand100")
        s += text(W * 0.5 + i * 170, y + 82, "· 无真实数据", 12, "brand100")
    return s


def wrap(W, H, body, name, title):
    svg = '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">' % (W, H, W, H)
    svg += rect(0, 0, W, H, "canvas", "none", 0)
    svg += '<title>%s</title>' % esc(title)
    svg += body
    svg += "</svg>\n"
    (OUT / name).write_text(svg, encoding="utf-8", newline="\n")
    print("SVG", name, "bytes", len(svg.encode("utf-8")))


def home():
    W, H = 1440, 900
    s = header(W) + rect(0, 72, W, 470, "brand050", "none", 0)
    s += text(48, 300, "按工况找到合适的传动方案，", 44, "brand900", 700)
    s += text(48, 360, "再把询价单一次发清楚", 44, "brand900", 700)
    s += text(52, 278, "企业官网 · 工况选型 · 询价清单", 12, "accent700", 700, spacing=2)
    s += text(48, 408, "5 大系列、18 款标准减速机与工业齿轮箱；选择负载与环境，", 17, "ink700")
    s += text(48, 436, "系统按目录参数给出推荐机型，并把对照与询价清单一次发清楚。", 17, "ink700")
    s += button(48, 476, 140, "按工况选型", True) + button(204, 476, 140, "浏览全部机型", False)
    s += gear(1080, 300, 170)
    s += rect(960, 214, 130, 52, "paper", "line", 12) + line(978, 234, 1058, 234, "brand700", 5) + line(978, 250, 1066, 250, "brand100", 5)
    s += rect(1180, 470, 140, 58, "paper", "line", 12) + line(1200, 492, 1276, 492, "brand700", 5) + line(1200, 508, 1300, 508, "brand100", 5)
    stats = [("产品系列", "5", "大系列", "斜齿轮/行星/蜗轮蜗杆/摆线针轮/工业齿轮箱"),
             ("标准目录", "18", "款机型", "标准目录覆盖 160–42000 N·m"),
             ("应用行业", "5", "个行业场景", "仓储、锂电、食品、港口、市政水务"),
             ("技术响应", "1", "个工作日", "询价单提交后工程师回复")]
    for i, (label, value, unit, detail) in enumerate(stats):
        x = 40 + i * 347
        s += rect(x, 580, 320, 150, "paper", "line", 14)
        s += text(x + 24, 612, label, 13, "ink500") + text(x + 24, 664, value, 42, "brand900", 700) + text(x + 84, 664, unit, 15, "brand700", 600)
        s += text(x + 24, 700, detail[:18], 12, "ink700")
    s += text(40, 778, "5 大传动平台 / 18 款标准机型 / 5 个行业场景", 14, "ink500")
    s += footer(W, H) + footer(W, H)
    wrap(W, H, s, "home-desktop.svg", "首页设计稿 1440x900")


def products():
    W, H = 1440, 900
    s = header(W, "产品中心") + page_title(W, "产品目录", "产品中心", "按系列、关键词、额定扭矩、防护等级与安装方式组合筛选，结果与计数即时更新。")
    s += rect(40, 244, 300, 640, "paper", "line", 14)
    s += text(64, 286, "筛选条件", 18, "brand900", 700)
    s += text(64, 322, "关键词", 14, "ink900", 600) + rect(64, 334, 252, 44, "paper", "ink500", 8) + text(86, 362, "输送 / 搅拌 / 食品", 13, "ink500")
    s += text(64, 410, "产品系列", 14, "ink900", 600)
    for i, (code, name, n) in enumerate([("JCR", "斜齿轮减速机", "4 款"), ("JCP", "行星齿轮减速机", "4 款"), ("JCH", "蜗轮蜗杆减速机", "3 款"), ("JCB", "摆线针轮减速机", "3 款"), ("JCD", "工业齿轮箱", "4 款")]):
        y = 426 + i * 48
        if code in ("JCR", "JCP"):
            s += rect(64, y, 252, 40, "brand700", "none", 8) + text(80, y + 26, code, 13, "paper", 700, family="mono") + text(122, y + 26, name, 13, "paper") + text(300, y + 26, n, 12, "brand100", 400, "end")
        else:
            s += rect(64, y, 252, 40, "paper", "lineStrong", 8) + text(80, y + 26, code, 13, "brand700", 700, family="mono") + text(122, y + 26, name, 13, "ink700") + text(300, y + 26, n, 12, "ink500", 400, "end")
    s += text(64, 706, "额定扭矩", 14, "ink900", 600) + rect(64, 718, 252, 44, "paper", "ink500", 8) + text(86, 746, "≥ 800 N·m", 13, "ink700")
    s += text(64, 796, "防护等级", 14, "ink900", 600) + rect(64, 808, 252, 44, "paper", "ink500", 8) + text(86, 836, "IP65 及以上", 13, "ink700")
    s += text(372, 278, "产品列表", 18, "brand900", 700) + text(462, 278, "共 5 款机型", 18, "brand900", 700) + text(596, 278, "5 个系列", 14, "ink500")
    cards = [("JCR-050", "斜齿轮减速机", "IP55", "320 N·m · 12.5:1 · 120.0 r/min", "紧凑机身，适合包装与轻型输送线"),
             ("JCR-070", "斜齿轮减速机", "IP55", "720 N·m · 20.0:1 · 75.0 r/min", "中型输送线与泵送工况的主力机座"),
             ("JCR-090", "斜齿轮减速机", "IP65 · 食品级", "1450 N·m · 31.5:1 · 47.6 r/min", "IP65 防护的食品级冲洗型斜齿轮机座"),
             ("JCR-110", "斜齿轮减速机", "IP66", "2600 N·m · 40.0:1 · 37.5 r/min", "大扭矩重载输送的低噪选择"),
             ("JCP-090", "行星齿轮减速机", "IP65 · 食品级", "1250 N·m · 25.0:1 · 120.0 r/min", "锂电浆料搅拌与精密输送的均衡机型")]
    for i, (code, series, chips, spec, tagline) in enumerate(cards):
        x = 372 + (i % 3) * 345
        y = 300 + (i // 3) * 290
        if y > 600:
            continue
        s += rect(x, y, 326, 270, "paper", "line", 14)
        s += chip(x + 20, y + 20, series[:2], 46) + chip(x + 74, y + 20, "IP55" if "IP55" in chips else "IP65", 52) + (chip(x + 136, y + 20, "食品级", 64, "success050", "success700") if "食品级" in chips else "")
        s += text(x + 20, y + 82, code + " " + series, 19, "brand900", 700)
        s += text(x + 20, y + 110, tagline, 13, "ink700")
        s += line(x + 20, y + 128, x + 306, y + 128)
        s += text(x + 20, y + 152, "额定扭矩", 11, "ink500") + text(x + 20, y + 170, spec.split(" · ")[0], 13, "ink900", 600)
        s += text(x + 140, y + 152, "减速比", 11, "ink500") + text(x + 140, y + 170, spec.split(" · ")[1], 13, "ink900", 600)
        s += text(x + 20, y + 196, "传动效率 / 重量 / 防护等级取自目录", 11, "ink500")
        s += rect(x + 20, y + 218, 86, 36, "paper", "none", 8) + text(x + 63, y + 241, "查看详情", 13, "brand700", 600, "middle")
        s += rect(x + 112, y + 218, 86, 36, "paper", "brand700", 8) + text(x + 155, y + 241, "加入对照", 13, "brand700", 600, "middle")
        s += rect(x + 204, y + 218, 96, 36, "brand700", "none", 8) + text(x + 252, y + 241, "加入询价", 13, "paper", 600, "middle")
    s += footer(W, H)
    # 覆盖底部：用简约页脚条替代裁剪
    wrap(W, H, s, "products-desktop.svg", "产品中心设计稿 1440x900（JCR+JCP+输送 筛选态）")


def selector():
    W, H = 1440, 900
    s = header(W, "工况选型") + page_title(W, "选型工具", "工况选型", "输入负载扭矩、目标输出转速与工作环境，系统按目录参数给出最多 3 款推荐机型。")
    s += rect(40, 244, 380, 640, "paper", "line", 14)
    s += text(64, 286, "工况条件", 18, "brand900", 700)
    fields = [("从行业场景载入", "自定义工况（默认值）"), ("负载扭矩（N·m）", "800"), ("目标输出转速（r/min）", "60"), ("工况等级", "常规（8–16 小时/日）"), ("工作环境", "室内干燥车间"), ("安装方式", "不限")]
    y = 318
    for label, value in fields:
        s += text(64, y, label, 13, "ink900", 600)
        s += rect(64, y + 10, 332, 42, "paper", "ink500", 8)
        s += text(84, y + 37, value, 13, "ink700")
        s += text(378, y + 37, "▾", 12, "ink500", 400, "middle")
        y += 74
    s += rect(64, y + 2, 18, 18, "paper", "ink400", 4) + text(92, y + 16, "噪声敏感区域（额定噪声 ≤ 68 dB）", 13, "ink700")
    s += rect(64, y + 34, 18, 18, "paper", "ink400", 4) + text(92, y + 48, "食品接触（需食品级涂层与润滑脂）", 13, "ink700")
    s += button(64, y + 72, 160, "恢复默认工况", False, 40)
    s += text(450, 278, "推荐结果", 18, "brand900", 700) + text(540, 278, "推荐机型（2）", 18, "brand900", 700)
    s += rect(450, 296, 950, 46, "brand050", "brand100", 8) + text(468, 325, "所需额定扭矩 = 800 N·m × 工况系数 1.25 = 1000 N·m", 14, "ink700")
    s += rect(450, 360, 950, 74, "success050", "none", 8) + rect(450, 360, 4, 74, "success700", "none", 0)
    s += text(470, 390, "额定扭矩 1450 N·m ≥ 所需 1000 N·m（负载 800 × 系数 1.25）；输出 47.6 r/min 在目标 60 r/min 的 ±25% 内；", 13, "success700", 600)
    s += text(470, 414, "室内干燥环境（IP65，-15 ~ 60 °C）。", 13, "success700", 600)
    s += rect(450, 450, 950, 190, "paper", "line", 14)
    s += text(474, 504, "JCR-090 斜齿轮减速机", 20, "brand900", 700) + chip(474, 516, "JCR", 46) + chip(528, 516, "IP65", 52) + chip(588, 516, "食品级", 64, "success050", "success700")
    s += text(474, 570, "IP65 防护的食品级冲洗型斜齿轮机座", 13, "ink700")
    s += text(474, 600, "额定扭矩 1450 N·m · 减速比 31.5:1 · 输出转速 47.6 r/min · 效率 97.2% · 重量 105 kg", 12, "ink500")
    s += button(474, 618, 90, "查看详情", False, 36) + button(576, 618, 96, "加入对照", False, 36) + button(684, 618, 96, "加入询价", True, 36)
    s += footer(W, H)
    wrap(W, H, s, "selector-desktop.svg", "工况选型设计稿 1440x900（默认工况）")


def compare():
    W, H = 1440, 900
    s = header(W) + page_title(W, "对照工具", "机型对照", "最多同时对照 3 款机型，所有数值、单位与公差均直接读取产品目录。")
    s += rect(40, 244, 1360, 650, "paper", "line", 14)
    s += text(72, 286, "参数对照（3/3）", 18, "brand900", 700) + button(1090, 262, 130, "继续添加机型", False, 38) + text(1330, 286, "清空对照", 13, "brand700", 600)
    widths = [200, 380, 380, 380]
    s += rect(72, 310, 1296, 78, "brand050", "line", 8)
    s += text(92, 356, "参数", 13, "brand900", 700)
    for i, name in enumerate(["JCR-070 斜齿轮减速机", "JCP-090 行星齿轮减速机", "JCB-220 摆线针轮减速机"]):
        x = 272 + i * 380
        s += text(x, 342, name, 14, "brand900", 700)
        s += rect(x, 352, 52, 26, "paper", "danger700", 13) + text(x + 26, 369, "移除", 11, "danger700", 600, "middle")
    rows = [("额定扭矩", "720 N·m", "1250 N·m", "6200 N·m"), ("减速比", "20.0:1", "25.0:1", "35.0:1"),
            ("输出转速", "75.0 r/min", "120.0 r/min", "42.9 r/min"), ("额定功率", "1.50 kW", "3.00 kW", "11.00 kW"),
            ("传动效率", "97.0%", "96.0%", "92.0%"), ("重量", "62 kg", "62 kg", "360 kg"),
            ("外形尺寸（长×宽×高）", "520 × 320 × 330 mm", "380 × 280 × 280 mm", "880 × 640 × 580 mm"),
            ("尺寸公差", "±3 mm", "±2 mm", "±5 mm"), ("背隙", "≤12 arcmin", "≤6 arcmin", "≤25 arcmin"),
            ("防护等级", "IP55", "IP65", "IP65"), ("工作温度", "-15 ~ 60 °C", "-10 ~ 60 °C", "-10 ~ 70 °C"),
            ("安装方式", "底脚 / 法兰", "底脚 / 法兰", "底脚 / 法兰"), ("标准交期", "3 周", "4 周", "6 周")]
    y = 418
    for label, a, b, c in rows:
        s += text(92, y, label, 13, "ink500") + text(272, y, a, 13, "ink900", 600) + text(652, y, b, 13, "ink900", 600) + text(1032, y, c, 13, "ink900", 600)
        s += line(72, y + 14, 1368, y + 14)
        y += 40
    s += text(72, 876, "对照表数值、单位与公差全部由 02_inputs/products.json 经统一格式函数生成。", 12, "ink500")
    wrap(W, H, s, "compare-desktop.svg", "机型对照设计稿 1440x900（JCR-070 / JCP-090 / JCB-220）")


def inquiry():
    W, H = 1440, 900
    s = header(W) + page_title(W, "联系与询价", "联系与询价", "确认询价清单后填写联系信息，系统生成包含型号、数量与工况说明的询价单摘要。")
    s += rect(40, 244, 640, 470, "paper", "line", 14)
    s += text(64, 286, "询价清单", 18, "brand900", 700) + text(640, 286, "清空清单", 13, "brand700", 600, "end")
    for i, (code, name, meta) in enumerate([("JCR-090", "JCR-090 斜齿轮减速机", "霁川 R 系列斜齿轮减速机 · 1450 N·m · IP65"), ("JCP-060", "JCP-060 行星齿轮减速机", "霁川 P 系列行星齿轮减速机 · 420 N·m · IP65")]):
        y = 318 + i * 96
        s += text(64, y + 20, name, 16, "brand900", 700) + text(64, y + 42, meta, 12, "ink500")
        s += text(500, y + 26, "数量", 12, "ink500") + rect(532, y + 6, 84, 38, "paper", "ink400", 8) + text(574, y + 31, str(2 - i), 14, "ink900", 600, "middle")
        s += rect(628, y + 8, 44, 34, "paper", "line", 8) + text(650, y + 30, "移除", 12, "brand700", 600, "middle")
        s += line(64, y + 72, 640, y + 72)
    s += text(64, 528, "数量范围 1–99 台。询价清单保存在本机浏览器，刷新、跨页返回后仍保留。", 12, "ink500")
    s += rect(64, 560, 592, 104, "success050", "success700", 12)
    s += text(84, 592, "询价单已生成", 16, "success700", 700) + text(84, 616, "这是本地生成的询价单摘要，未发送到服务器。", 12, "success700")
    s += text(84, 640, "复制摘要 / 邮件应用发送 / 修改后重新生成", 12, "success700", 600)
    s += rect(710, 244, 690, 600, "paper", "line", 14)
    s += text(734, 286, "填写询价信息", 18, "brand900", 700)
    fields = [("公司名称 *", "霁川测试机械", 338), ("联系人 *", "王工", 418), ("联系方式（邮箱或手机） *", "wang@example.com", 498)]
    for label, value, y in fields:
        s += text(734, y, label, 13, "ink900", 600) + rect(734, y + 10, 642, 44, "paper", "ink400", 8) + text(754, y + 38, value, 14, "ink900")
    s += text(734, 578, "询价说明 *", 13, "ink900", 600) + rect(734, 588, 642, 120, "paper", "ink400", 8)
    s += text(754, 618, "JCR-090 采购 2 台、JCP-060 采购 1 台，用于食品灌装线，", 14, "ink900")
    s += text(754, 642, "请报交期与含税价。", 14, "ink900")
    s += text(1278, 732, "已输入 36 / 500 字", 12, "ink500", 400, "end")
    s += button(734, 760, 180, "生成询价单 →", True, 46)
    s += footer(W, H)
    wrap(W, H, s, "inquiry-desktop.svg", "联系与询价设计稿 1440x900（清单 + 表单 + 成功面板）")


def mobile_home():
    W, H = 390, 844
    s = rect(0, 0, W, 64, "paper", "none", 0) + line(0, 64, W, 64)
    s += rect(16, 18, 28, 28, "brand700", "none", 9) + circle(30, 32, 9, "none", "brand100", 2) + circle(30, 32, 3.5, "paper", "none")
    s += rect(246, 16, 56, 32, "paper", "lineStrong", 16) + text(274, 36, "0/3", 12, "ink700", 600, "middle")
    s += rect(308, 16, 40, 32, "accent700", "none", 16) + text(328, 36, "0", 12, "paper", 600, "middle")
    s += rect(352, 16, 32, 32, "paper", "lineStrong", 8) + line(360, 26, 376, 26, "brand900", 2) + line(360, 32, 376, 32, "brand900", 2) + line(360, 38, 376, 38, "brand900", 2)
    s += rect(0, 64, W, 420, "brand050", "none", 0)
    s += text(20, 104, "企业官网 · 工况选型 · 询价清单", 11, "accent700", 700, spacing=1)
    s += text(20, 154, "按工况找到合适的", 28, "brand900", 700) + text(20, 192, "传动方案，", 28, "brand900", 700) + text(20, 230, "再把询价单", 28, "brand900", 700) + text(20, 268, "一次发清楚", 28, "brand900", 700)
    s += text(20, 304, "5 大系列、18 款标准减速机与工业齿轮箱。", 14, "ink700")
    s += text(20, 328, "选择负载与环境，系统按目录参数推荐机型。", 14, "ink700")
    s += button(20, 356, 150, "按工况选型 →", True, 46) + button(182, 356, 140, "浏览全部机型", False, 46)
    for i, txt in enumerate(["目录口径统一：5 大系列 / 18 款机型", "最多 3 款对照与询价清单联动", "数据与字体均本地，无在线接口"]):
        s += text(20, 434 + i * 20, "✓ " + txt, 12, "ink700")
    for i, (label, value, unit) in enumerate([("产品系列", "5", "大系列"), ("标准目录", "18", "款机型")]):
        x = 16 + i * 182
        s += rect(x, 504, 176, 112, "paper", "line", 12) + text(x + 16, 530, label, 12, "ink500", 500) + text(x + 16, 574, value, 30, "brand900", 700) + text(x + 62, 574, unit, 12, "brand700", 600)
    s += rect(16, 632, 358, 76, "paper", "line", 12)
    s += text(32, 660, "JCR 斜齿轮减速机", 15, "brand900", 700) + chip(266, 644, "4 款机型", 88) + text(32, 686, "高效、低噪的通用输送与搅拌动力核心", 12, "ink700")
    s += rect(0, 780, W, 64, "brand900", "none", 0) + text(16, 816, "霁川精密传动 · 合成评测素材", 12, "brand100")
    wrap(W, H, s, "mobile-home.svg", "移动首页设计稿 390x844")


def mobile_selector():
    W, H = 390, 844
    s = rect(0, 0, W, 64, "paper", "none", 0) + line(0, 64, W, 64)
    s += rect(16, 18, 28, 28, "brand700", "none", 9) + circle(30, 32, 9, "none", "brand100", 2)
    s += rect(246, 16, 56, 32, "paper", "lineStrong", 16) + text(274, 36, "0/3", 12, "ink700", 600, "middle")
    s += rect(308, 16, 40, 32, "accent700", "none", 16) + text(328, 36, "0", 12, "paper", 600, "middle")
    s += rect(352, 16, 32, 32, "paper", "lineStrong", 8) + line(360, 26, 376, 26, "brand900", 2) + line(360, 32, 376, 32, "brand900", 2) + line(360, 38, 376, 38, "brand900", 2)
    s += rect(0, 64, W, 128, "paper", "none", 0) + line(0, 192, W, 192)
    s += text(16, 96, "选型工具", 11, "accent700", 700, spacing=1) + text(16, 136, "工况选型", 28, "brand900", 700) + text(16, 166, "输入负载、转速与环境，最多推荐 3 款。", 13, "ink700")
    s += rect(16, 208, 358, 610, "paper", "line", 12)
    s += text(36, 244, "工况条件", 16, "brand900", 700)
    fields = [("负载扭矩（N·m） / 输出转速（r/min）", "800  /  60"), ("工况等级", "常规（8–16 小时/日）"), ("工作环境", "室内干燥车间"), ("安装方式", "不限")]
    y = 270
    for label, value in fields:
        s += text(36, y, label, 12, "ink900", 600) + rect(36, y + 8, 318, 40, "paper", "ink500", 8) + text(52, y + 34, value, 13, "ink700")
        y += 66
    s += rect(36, y, 18, 18, "paper", "ink400", 4) + text(62, y + 14, "噪声敏感区域（≤ 68 dB）", 12, "ink700")
    s += rect(36, y + 30, 18, 18, "paper", "ink400", 4) + text(62, y + 44, "食品接触（食品级）", 12, "ink700")
    s += button(36, y + 64, 160, "恢复默认工况", False, 38)
    s += rect(36, y + 120, 318, 52, "brand050", "brand100", 8) + text(50, y + 151, "所需扭矩 = 800 × 1.25 = 1000 N·m", 12, "ink700")
    s += text(36, y + 200, "推荐机型（2）", 14, "brand900", 700)
    s += text(36, y + 224, "JCR-090 斜齿轮减速机 · 1450 N·m · IP65", 12, "ink700")
    s += text(36, y + 244, "JCB-180 摆线针轮减速机 · 3500 N·m · IP55", 12, "ink700")
    wrap(W, H, s, "mobile-selector.svg", "移动工况选型设计稿 390x844（概览）")


def board():
    W, H = 1600, 1000
    s = rect(0, 0, W, H, "paper", "none", 0)
    s += text(60, 92, "霁川精密传动 · 品牌与界面设计稿", 40, "brand900", 700)
    s += text(60, 132, "Synthetic brand & UI design board · Visual Coding 企业官网题包输入素材", 15, "ink500")
    s += line(60, 160, 1540, 160, "line", 2)
    s += text(60, 208, "01 色彩令牌 / color", 18, "brand900", 700)
    palette = [("brand-900", "#0F3B3A"), ("brand-700", "#14615C"), ("brand-600", "#17736D"), ("brand-500", "#1F8A80"), ("brand-100", "#D7EFEA"),
               ("brand-050", "#EEF7F5"), ("ink-900", "#10201F"), ("ink-700", "#2C3E3C"), ("ink-500", "#4E6260"), ("ink-400", "#5F7471"),
               ("accent-700", "#9A4A0B"), ("accent-500", "#C66A1E"), ("accent-100", "#FBEBD8"), ("success-700", "#1C6B3F"), ("success-050", "#E6F4EC"),
               ("danger-700", "#A32222"), ("canvas", "#F5F8F7"), ("line", "#D5E0DD")]
    for i, (name, hexv) in enumerate(palette):
        x = 60 + (i % 9) * 168
        y = 230 + (i // 9) * 110
        s += rect(x, y, 120, 54, hexv, "line", 10) + text(x, y + 76, name, 11, "ink700", 600) + text(x, y + 92, hexv, 10, "ink500", 400, family="mono")
    s += text(60, 480, "02 字号与标题 / typography", 18, "brand900", 700)
    s += text(60, 540, "首屏标题 48/60 · 把每一转，交给合适的传动", 44, "brand900", 700)
    s += text(60, 594, "页面标题 36 · 产品中心与工况选型", 32, "brand900", 600)
    s += text(60, 634, "小节标题 28 · 五大传动平台，覆盖从精密定位到重载输送", 24, "brand900", 600)
    s += text(60, 670, "正文 16 / 行高 1.6 · 让工程师按工况选型，并把对照与询价清单一次发清楚。", 16, "ink700")
    s += text(60, 700, "提示 12 · 数据与字体均来自本地，不依赖在线接口。", 12, "ink500")
    s += text(900, 480, "03 组件 / components", 18, "brand900", 700)
    s += button(900, 504, 140, "按工况选型 →", True, 46) + button(1058, 504, 130, "加入对照", False, 46) + button(1206, 504, 130, "加入询价", True, 46)
    s += chip(900, 570, "JCR", 56) + chip(964, 570, "IP65", 60) + chip(1028, 570, "食品级", 76, "success050", "success700") + chip(1116, 570, "冲洗", 60, "accent100", "accent700")
    s += rect(900, 616, 140, 44, "paper", "ink400", 8) + text(916, 644, "关键词输入", 13, "ink500")
    s += rect(1056, 616, 140, 44, "brand700", "none", 8) + text(1126, 644, "已选系列", 13, "paper", 600, "middle")
    s += rect(900, 680, 320, 56, "success050", "success700", 8) + text(916, 714, "推荐理由卡：扭矩、转速、环境逐项解释", 12, "success700", 600)
    s += rect(900, 748, 320, 56, "paper", "line", 8) + text(916, 782, "页头：对照 0/3 · 询价 0", 13, "ink700")
    s += text(60, 760, "04 布局规则 / layout", 18, "brand900", 700)
    for i, txt in enumerate(["桌面 1440×900：容器最大 1200，左右留白 24；产品列表 300 侧栏 + 自适应卡片网格",
                             "移动 390×844：单列布局，左右留白 16；移动菜单在页头下方推入，不遮挡关闭按钮",
                             "焦点环：3px 实线 brand-700 + 2px 偏移；正文对比度最低 6.07:1，交互文本最低 5.35:1",
                             "卡片圆角 14 / 按钮与输入框圆角 8 / 胶囊圆角 999；卡片阴影取 shadow-sm",
                             "全部数值型参数只从 products.json 读取，对照表与询价单同一格式函数"]):
        s += text(60, 800 + i * 30, "· " + txt, 14, "ink700")
    s += text(900, 872, "虚构品牌 · 自绘素材 · 无第三方图片 · 授权覆盖 AI 训练/评测与改写", 13, "accent700", 600)
    s += rect(900, 890, 640, 60, "brand050", "none", 12) + text(920, 926, "素材编号：JC-DESIGN-2026-001 · 作者：项目编写组 · 许可证：CC0-1.0 / 项目合成素材授权 1.0", 12, "ink700")
    wrap(W, H, s, "design-board.svg", "品牌与界面设计板 1600x1000")


if __name__ == "__main__":
    home()
    products()
    selector()
    compare()
    inquiry()
    mobile_home()
    mobile_selector()
    board()
    print("MOCKUP_SVGS_WRITTEN", len(list(OUT.glob("*.svg"))))
