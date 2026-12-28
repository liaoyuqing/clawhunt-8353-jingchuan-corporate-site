#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""霁川精密传动合成产品目录生成器。

用法：
    python generate_catalog.py --seed 20261221
    python generate_catalog.py --seed 20261221 --check

同一 seed 永远输出逐字节一致的 products.json。全部参数均为合成虚构数据。
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

DEFAULT_SEED = 20261221
HERE = Path(__file__).resolve().parent

SERIES = [
    {
        "code": "JCR",
        "name": "霁川 R 系列斜齿轮减速机",
        "shortName": "R 系列斜齿轮",
        "family": "斜齿轮减速机",
        "tagline": "高效、低噪的通用输送与搅拌动力核心",
        "summary": "单级/多级硬齿面斜齿轮传动，效率 96.5%–97.4%，底脚与法兰两种安装，覆盖 0.75–5.5 kW 与 320–2600 N·m。",
        "highlights": ["效率最高 97.4%", "底脚/法兰双安装", "IP55–IP66 防护"],
    },
    {
        "code": "JCP",
        "name": "霁川 P 系列行星齿轮减速机",
        "shortName": "P 系列行星",
        "family": "行星齿轮减速机",
        "tagline": "低背隙、高扭矩密度的精密定位与搅拌之选",
        "summary": "紧凑法兰安装的行星传动，背隙 ≤5–7 arcmin，覆盖 3000 r/min 输入、160–3100 N·m 与食品级冲洗机型。",
        "highlights": ["背隙 ≤5 arcmin 起", "3000 r/min 高速输入", "IP54–IP66 防护"],
    },
    {
        "code": "JCH",
        "name": "霁川 H 系列蜗轮蜗杆减速机",
        "shortName": "H 系列蜗轮蜗杆",
        "family": "蜗轮蜗杆减速机",
        "tagline": "直角输出与自锁特性，适合提升与闸门启闭",
        "summary": "90° 直角传动，可轴装、法兰或底脚安装，适合提升机、闸门启闭等需要直角布局与自锁保持的工况。",
        "highlights": ["90° 直角输出", "底脚/法兰/轴装", "1400 r/min 输入"],
    },
    {
        "code": "JCB",
        "name": "霁川 B 系列摆线针轮减速机",
        "shortName": "B 系列摆线针轮",
        "family": "摆线针轮减速机",
        "tagline": "耐冲击、重载启动的摆线传动平台",
        "summary": "摆线针轮啮合，耐冲击与频繁启停，全系耐温上限 70°C，覆盖 3500–10500 N·m，适用于冶金辊道、破碎与重载输送。",
        "highlights": ["耐冲击重载", "耐温上限 70°C", "IP55–IP66 防护"],
    },
    {
        "code": "JCD",
        "name": "霁川 D 系列工业齿轮箱",
        "shortName": "D 系列工业齿轮箱",
        "family": "工业齿轮箱",
        "tagline": "港口、矿山与水泥产线的大功率传动旗舰",
        "summary": "大速比硬齿面工业齿轮箱，效率 96.8%–97.2%，覆盖 9800–42000 N·m 与 22–90 kW，底脚安装、IP65–IP66 防护。",
        "highlights": ["最大 42000 N·m", "22–90 kW 大功率", "IP65–IP66 户外防护"],
    },
]

MODELS = [
    {
        "id": "JCR-050", "series": "JCR",
        "tagline": "紧凑机身，适合包装与轻型输送线",
        "description": "R 系列最小机座，铝合金箱体与硬化磨齿斜齿轮组合，适合空间受限的包装段和轻型输送线，可底脚或法兰安装。",
        "ratedTorqueNm": 320, "ratio": 12.5, "inputSpeedRpm": 1500, "ratedPowerKw": 0.75,
        "efficiencyPct": 96.5, "backlashArcmin": 12, "ipRating": "IP55",
        "tempMinC": -15, "tempMaxC": 60, "mountings": ["foot", "flange"],
        "weightKg": 38, "dimensionsMm": {"length": 420, "width": 250, "height": 280},
        "dimensionsToleranceMm": 2, "noiseDb": 62, "leadTimeWeeks": 3, "foodGrade": False,
        "tags": ["输送", "包装", "轻载"], "applications": ["包装机械", "轻型输送线", "搅拌罐"],
        "manualLabel": "JCR-050 安装与维护手册 v2.1（合成标签）",
    },
    {
        "id": "JCR-070", "series": "JCR",
        "tagline": "中型输送线与泵送工况的主力机座",
        "description": "R 系列主力机座，20:1 减速比在 1500 r/min 输入下输出 75 r/min，适配中型皮带输送与循环泵。",
        "ratedTorqueNm": 720, "ratio": 20.0, "inputSpeedRpm": 1500, "ratedPowerKw": 1.5,
        "efficiencyPct": 97.0, "backlashArcmin": 12, "ipRating": "IP55",
        "tempMinC": -15, "tempMaxC": 60, "mountings": ["foot", "flange"],
        "weightKg": 62, "dimensionsMm": {"length": 520, "width": 320, "height": 330},
        "dimensionsToleranceMm": 3, "noiseDb": 64, "leadTimeWeeks": 3, "foodGrade": False,
        "tags": ["输送", "泵送", "搅拌"], "applications": ["中型输送线", "循环泵", "搅拌罐"],
        "manualLabel": "JCR-070 安装与维护手册 v2.0（合成标签）",
    },
    {
        "id": "JCR-090", "series": "JCR",
        "tagline": "IP65 防护的食品级冲洗型斜齿轮机座",
        "description": "面向食品与日化车间的冲洗环境，IP65 防护、食品级涂层与不锈钢紧固件，31.5:1 减速比兼顾扭矩与转速。",
        "ratedTorqueNm": 1450, "ratio": 31.5, "inputSpeedRpm": 1500, "ratedPowerKw": 3.0,
        "efficiencyPct": 97.2, "backlashArcmin": 11, "ipRating": "IP65",
        "tempMinC": -15, "tempMaxC": 60, "mountings": ["foot", "flange"],
        "weightKg": 105, "dimensionsMm": {"length": 640, "width": 400, "height": 420},
        "dimensionsToleranceMm": 3, "noiseDb": 66, "leadTimeWeeks": 4, "foodGrade": True,
        "tags": ["输送", "搅拌", "食品", "冲洗"], "applications": ["食品输送线", "搅拌罐", "灌装线"],
        "manualLabel": "JCR-090 安装与维护手册 v2.2（合成标签）",
    },
    {
        "id": "JCR-110", "series": "JCR",
        "tagline": "大扭矩重载输送的低噪选择",
        "description": "R 系列最大机座，40:1 减速比输出 2600 N·m，IP66 防护可应对户外潮湿，适用于长距离皮带机与污水处理刮泥机。",
        "ratedTorqueNm": 2600, "ratio": 40.0, "inputSpeedRpm": 1500, "ratedPowerKw": 5.5,
        "efficiencyPct": 97.4, "backlashArcmin": 12, "ipRating": "IP66",
        "tempMinC": -15, "tempMaxC": 60, "mountings": ["foot", "flange"],
        "weightKg": 168, "dimensionsMm": {"length": 780, "width": 480, "height": 500},
        "dimensionsToleranceMm": 4, "noiseDb": 68, "leadTimeWeeks": 5, "foodGrade": False,
        "tags": ["重载", "输送", "户外", "污水处理"], "applications": ["长距离皮带机", "污水处理", "刮泥机"],
        "manualLabel": "JCR-110 安装与维护手册 v1.8（合成标签）",
    },
    {
        "id": "JCP-042", "series": "JCP",
        "tagline": "低背隙精密定位，面向包装与机械臂关节",
        "description": "P 系列最小机座，5 arcmin 背隙与 10:1 减速比，法兰安装，适合包装追标与机械臂关节的紧凑精密定位。",
        "ratedTorqueNm": 160, "ratio": 10.0, "inputSpeedRpm": 3000, "ratedPowerKw": 0.75,
        "efficiencyPct": 95.0, "backlashArcmin": 5, "ipRating": "IP54",
        "tempMinC": -10, "tempMaxC": 60, "mountings": ["flange"],
        "weightKg": 12, "dimensionsMm": {"length": 180, "width": 140, "height": 140},
        "dimensionsToleranceMm": 1, "noiseDb": 58, "leadTimeWeeks": 3, "foodGrade": True,
        "tags": ["定位", "包装", "食品", "精密"], "applications": ["包装机械", "灌装线", "机械臂关节"],
        "manualLabel": "JCP-042 安装与维护手册 v2.0（合成标签）",
    },
    {
        "id": "JCP-060", "series": "JCP",
        "tagline": "食品灌装冲洗环境的精密行星机座",
        "description": "面向食品灌装与搅拌的冲洗型行星机座，IP65 防护与食品级润滑脂，16:1 减速比输出 187.5 r/min。",
        "ratedTorqueNm": 420, "ratio": 16.0, "inputSpeedRpm": 3000, "ratedPowerKw": 1.5,
        "efficiencyPct": 95.5, "backlashArcmin": 5, "ipRating": "IP65",
        "tempMinC": -10, "tempMaxC": 60, "mountings": ["flange"],
        "weightKg": 28, "dimensionsMm": {"length": 260, "width": 200, "height": 200},
        "dimensionsToleranceMm": 1, "noiseDb": 60, "leadTimeWeeks": 4, "foodGrade": True,
        "tags": ["搅拌", "包装", "食品", "冲洗"], "applications": ["灌装线", "搅拌罐", "包装机械"],
        "manualLabel": "JCP-060 安装与维护手册 v1.9（合成标签）",
    },
    {
        "id": "JCP-090", "series": "JCP",
        "tagline": "锂电浆料搅拌与精密输送的均衡机型",
        "description": "P 系列中坚机座，25:1 减速比、1250 N·m 额定扭矩与 IP65 防护，可法兰或底脚安装，适合浆料搅拌与精密输送。",
        "ratedTorqueNm": 1250, "ratio": 25.0, "inputSpeedRpm": 3000, "ratedPowerKw": 3.0,
        "efficiencyPct": 96.0, "backlashArcmin": 6, "ipRating": "IP65",
        "tempMinC": -10, "tempMaxC": 60, "mountings": ["flange", "foot"],
        "weightKg": 62, "dimensionsMm": {"length": 380, "width": 280, "height": 280},
        "dimensionsToleranceMm": 2, "noiseDb": 62, "leadTimeWeeks": 4, "foodGrade": True,
        "tags": ["搅拌", "锂电", "输送", "食品"], "applications": ["搅拌罐", "锂电材料搅拌", "输送线"],
        "manualLabel": "JCP-090 安装与维护手册 v2.1（合成标签）",
    },
    {
        "id": "JCP-120", "series": "JCP",
        "tagline": "大扭矩行星机座，面向锂电搅拌与重载输送",
        "description": "P 系列最大机座，31.5:1 减速比输出 3100 N·m，IP66 防护适合户外与潮湿产线，覆盖锂电材料搅拌与重载输送。",
        "ratedTorqueNm": 3100, "ratio": 31.5, "inputSpeedRpm": 3000, "ratedPowerKw": 7.5,
        "efficiencyPct": 96.2, "backlashArcmin": 7, "ipRating": "IP66",
        "tempMinC": -10, "tempMaxC": 60, "mountings": ["flange", "foot"],
        "weightKg": 118, "dimensionsMm": {"length": 520, "width": 380, "height": 380},
        "dimensionsToleranceMm": 2, "noiseDb": 64, "leadTimeWeeks": 5, "foodGrade": False,
        "tags": ["重载", "锂电", "搅拌", "户外"], "applications": ["锂电材料搅拌", "重载输送", "污水处理"],
        "manualLabel": "JCP-120 安装与维护手册 v1.7（合成标签）",
    },
    {
        "id": "JCH-050", "series": "JCH",
        "tagline": "直角传动的紧凑提升方案",
        "description": "H 系列最小机座，15:1 减速比、240 N·m 扭矩，1400 r/min 输入下输出 93.3 r/min，适合轻型提升机与包装机构。",
        "ratedTorqueNm": 240, "ratio": 15.0, "inputSpeedRpm": 1400, "ratedPowerKw": 0.55,
        "efficiencyPct": 82.0, "backlashArcmin": 15, "ipRating": "IP55",
        "tempMinC": -10, "tempMaxC": 60, "mountings": ["foot", "flange", "shaft"],
        "weightKg": 26, "dimensionsMm": {"length": 300, "width": 220, "height": 240},
        "dimensionsToleranceMm": 2, "noiseDb": 60, "leadTimeWeeks": 3, "foodGrade": False,
        "tags": ["直角", "提升", "包装"], "applications": ["提升机", "包装机械", "闸门启闭"],
        "manualLabel": "JCH-050 安装与维护手册 v2.0（合成标签）",
    },
    {
        "id": "JCH-075", "series": "JCH",
        "tagline": "污水处理与提升机的直角主力",
        "description": "H 系列主力机座，IP65 防护与 680 N·m 扭矩，24:1 减速比输出 58.3 r/min，支持底脚、法兰与轴装三种安装。",
        "ratedTorqueNm": 680, "ratio": 24.0, "inputSpeedRpm": 1400, "ratedPowerKw": 1.5,
        "efficiencyPct": 83.5, "backlashArcmin": 14, "ipRating": "IP65",
        "tempMinC": -10, "tempMaxC": 60, "mountings": ["foot", "flange", "shaft"],
        "weightKg": 58, "dimensionsMm": {"length": 430, "width": 300, "height": 340},
        "dimensionsToleranceMm": 3, "noiseDb": 63, "leadTimeWeeks": 4, "foodGrade": False,
        "tags": ["直角", "提升", "污水处理", "冲洗"], "applications": ["提升机", "闸门启闭", "污水处理"],
        "manualLabel": "JCH-075 安装与维护手册 v1.9（合成标签）",
    },
    {
        "id": "JCH-100", "series": "JCH",
        "tagline": "重载闸门与提升的 90° 直角方案",
        "description": "H 系列最大机座，1650 N·m 扭矩与 IP66 防护，35:1 减速比输出 40 r/min，适用于重载提升与闸门启闭。",
        "ratedTorqueNm": 1650, "ratio": 35.0, "inputSpeedRpm": 1400, "ratedPowerKw": 3.0,
        "efficiencyPct": 85.0, "backlashArcmin": 13, "ipRating": "IP66",
        "tempMinC": -10, "tempMaxC": 60, "mountings": ["foot", "flange", "shaft"],
        "weightKg": 112, "dimensionsMm": {"length": 560, "width": 400, "height": 460},
        "dimensionsToleranceMm": 3, "noiseDb": 66, "leadTimeWeeks": 5, "foodGrade": False,
        "tags": ["直角", "重载", "闸门", "户外"], "applications": ["闸门启闭", "重载提升", "污水处理"],
        "manualLabel": "JCH-100 安装与维护手册 v1.6（合成标签）",
    },
    {
        "id": "JCB-180", "series": "JCB",
        "tagline": "冶金辊道与破碎工况的耐冲击机座",
        "description": "B 系列最小机座，摆线针轮啮合耐冲击，3500 N·m 额定扭矩，耐温上限 70°C，适合频繁启停的辊道与破碎机。",
        "ratedTorqueNm": 3500, "ratio": 29.0, "inputSpeedRpm": 1500, "ratedPowerKw": 5.5,
        "efficiencyPct": 91.0, "backlashArcmin": 25, "ipRating": "IP55",
        "tempMinC": -10, "tempMaxC": 70, "mountings": ["foot", "flange"],
        "weightKg": 210, "dimensionsMm": {"length": 720, "width": 520, "height": 480},
        "dimensionsToleranceMm": 4, "noiseDb": 70, "leadTimeWeeks": 5, "foodGrade": False,
        "tags": ["重载", "冲击", "冶金"], "applications": ["冶金辊道", "重载输送", "破碎机"],
        "manualLabel": "JCB-180 安装与维护手册 v2.0（合成标签）",
    },
    {
        "id": "JCB-220", "series": "JCB",
        "tagline": "港口与污水提升段的中型摆线机座",
        "description": "B 系列中型机座，6200 N·m 扭矩、IP65 防护与 70°C 耐温上限，35:1 减速比输出 42.9 r/min，适合港口皮带与提升段。",
        "ratedTorqueNm": 6200, "ratio": 35.0, "inputSpeedRpm": 1500, "ratedPowerKw": 11.0,
        "efficiencyPct": 92.0, "backlashArcmin": 25, "ipRating": "IP65",
        "tempMinC": -10, "tempMaxC": 70, "mountings": ["foot", "flange"],
        "weightKg": 360, "dimensionsMm": {"length": 880, "width": 640, "height": 580},
        "dimensionsToleranceMm": 5, "noiseDb": 72, "leadTimeWeeks": 6, "foodGrade": False,
        "tags": ["重载", "冲击", "户外", "输送"], "applications": ["港口皮带机", "冶金辊道", "污水处理"],
        "manualLabel": "JCB-220 安装与维护手册 v1.8（合成标签）",
    },
    {
        "id": "JCB-260", "series": "JCB",
        "tagline": "矿山与重载提升的大扭矩摆线平台",
        "description": "B 系列最大机座，10500 N·m 扭矩与 IP66 防护，43:1 减速比输出 34.9 r/min，适用于矿山输送与重载提升。",
        "ratedTorqueNm": 10500, "ratio": 43.0, "inputSpeedRpm": 1500, "ratedPowerKw": 22.5,
        "efficiencyPct": 92.5, "backlashArcmin": 25, "ipRating": "IP66",
        "tempMinC": -10, "tempMaxC": 70, "mountings": ["foot", "flange"],
        "weightKg": 580, "dimensionsMm": {"length": 1100, "width": 800, "height": 700},
        "dimensionsToleranceMm": 5, "noiseDb": 74, "leadTimeWeeks": 7, "foodGrade": False,
        "tags": ["重载", "冲击", "矿山", "户外"], "applications": ["矿山输送", "冶金辊道", "重载提升"],
        "manualLabel": "JCB-260 安装与维护手册 v1.5（合成标签）",
    },
    {
        "id": "JCD-225", "series": "JCD",
        "tagline": "港口皮带机与水泥产线的大功率齿轮箱",
        "description": "D 系列入门机座，9800 N·m 扭矩、22 kW 功率与 IP65 防护，56:1 减速比输出 26.8 r/min，底脚安装。",
        "ratedTorqueNm": 9800, "ratio": 56.0, "inputSpeedRpm": 1500, "ratedPowerKw": 22.0,
        "efficiencyPct": 96.8, "backlashArcmin": 16, "ipRating": "IP65",
        "tempMinC": -20, "tempMaxC": 70, "mountings": ["foot"],
        "weightKg": 520, "dimensionsMm": {"length": 1080, "width": 760, "height": 820},
        "dimensionsToleranceMm": 5, "noiseDb": 72, "leadTimeWeeks": 6, "foodGrade": False,
        "tags": ["重载", "皮带机", "户外"], "applications": ["港口皮带机", "矿山输送", "水泥输送"],
        "manualLabel": "JCD-225 安装与维护手册 v2.0（合成标签）",
    },
    {
        "id": "JCD-280", "series": "JCD",
        "tagline": "港口与冶金长距离输送的可靠主力",
        "description": "D 系列主力机座，16800 N·m 扭矩、37 kW 功率与 IP66 防护，71:1 减速比输出 21.1 r/min，适合长距离皮带机。",
        "ratedTorqueNm": 16800, "ratio": 71.0, "inputSpeedRpm": 1500, "ratedPowerKw": 37.0,
        "efficiencyPct": 97.0, "backlashArcmin": 16, "ipRating": "IP66",
        "tempMinC": -20, "tempMaxC": 70, "mountings": ["foot"],
        "weightKg": 860, "dimensionsMm": {"length": 1320, "width": 900, "height": 980},
        "dimensionsToleranceMm": 6, "noiseDb": 74, "leadTimeWeeks": 7, "foodGrade": False,
        "tags": ["重载", "皮带机", "冶金"], "applications": ["港口皮带机", "冶金辊道", "矿山输送"],
        "manualLabel": "JCD-280 安装与维护手册 v1.9（合成标签）",
    },
    {
        "id": "JCD-340", "series": "JCD",
        "tagline": "矿山与港口装船的大速比齿轮箱",
        "description": "D 系列高扭矩机座，26500 N·m 扭矩、55 kW 功率与 IP66 防护，90:1 减速比输出 16.7 r/min，面向矿山输送与装船机。",
        "ratedTorqueNm": 26500, "ratio": 90.0, "inputSpeedRpm": 1500, "ratedPowerKw": 55.0,
        "efficiencyPct": 97.1, "backlashArcmin": 17, "ipRating": "IP66",
        "tempMinC": -20, "tempMaxC": 70, "mountings": ["foot"],
        "weightKg": 1250, "dimensionsMm": {"length": 1520, "width": 1040, "height": 1120},
        "dimensionsToleranceMm": 6, "noiseDb": 76, "leadTimeWeeks": 8, "foodGrade": False,
        "tags": ["重载", "皮带机", "矿山", "户外"], "applications": ["矿山输送", "港口皮带机", "水泥输送"],
        "manualLabel": "JCD-340 安装与维护手册 v1.7（合成标签）",
    },
    {
        "id": "JCD-400", "series": "JCD",
        "tagline": "水泥与矿山旗舰传动，42000 N·m 大扭矩",
        "description": "D 系列旗舰机座，42000 N·m 扭矩、90 kW 功率与 IP66 防护，112:1 减速比输出 13.4 r/min，适用于水泥磨机与港口装船。",
        "ratedTorqueNm": 42000, "ratio": 112.0, "inputSpeedRpm": 1500, "ratedPowerKw": 90.0,
        "efficiencyPct": 97.2, "backlashArcmin": 18, "ipRating": "IP66",
        "tempMinC": -20, "tempMaxC": 70, "mountings": ["foot"],
        "weightKg": 1900, "dimensionsMm": {"length": 1820, "width": 1200, "height": 1300},
        "dimensionsToleranceMm": 8, "noiseDb": 78, "leadTimeWeeks": 10, "foodGrade": False,
        "tags": ["重载", "矿山", "水泥"], "applications": ["矿山输送", "水泥输送", "港口装船"],
        "manualLabel": "JCD-400 安装与维护手册 v1.4（合成标签）",
    },
]

MOUNTING_LABELS = {"foot": "底脚", "flange": "法兰", "shaft": "轴装"}


def build_catalog(seed: int) -> dict:
    """按 seed 生成完整目录对象（纯数据，可复现）。"""
    by_code = {s["code"]: s for s in SERIES}
    models = []
    for index, source in enumerate(MODELS, start=1):
        model = dict(source)
        series = by_code[model["series"]]
        model["name"] = model["id"] + " " + series["family"]
        model["seriesName"] = series["name"]
        model["outputSpeedRpm"] = round(model["inputSpeedRpm"] / model["ratio"], 1)
        digest = hashlib.sha256((str(seed) + ":" + model["id"]).encode("utf-8")).hexdigest()[:4].upper()
        model["catalogRef"] = "JC26-%02d-%s" % (index, digest)
        models.append(model)
    return {
        "meta": {
            "dataset": "霁川精密传动合成产品目录",
            "version": "1.0.0",
            "generator": "02_inputs/generate_catalog.py",
            "seed": seed,
            "synthetic": True,
            "disclaimer": "本目录中的品牌、型号、参数、交期均为合成虚构数据，不对应任何真实产品或生产数据。",
            "modelCount": len(models),
            "seriesCount": len(SERIES),
            "mountingLabels": MOUNTING_LABELS,
        },
        "series": SERIES,
        "models": models,
    }


def dump_catalog(catalog: dict) -> str:
    return json.dumps(catalog, ensure_ascii=False, indent=2, sort_keys=True) + "\n"


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="生成霁川合成产品目录")
    parser.add_argument("--seed", type=int, default=DEFAULT_SEED, help="可复现种子，默认 20261221")
    parser.add_argument("--out", default=str(HERE / "products.json"), help="输出路径")
    parser.add_argument("--check", action="store_true", help="只核对现有文件与生成结果是否逐字节一致")
    args = parser.parse_args(argv)
    catalog = build_catalog(args.seed)
    text = dump_catalog(catalog)
    out = Path(args.out)
    if args.check:
        if not out.exists():
            print("CATALOG_CHECK_FAIL missing:", out)
            return 1
        current = out.read_text(encoding="utf-8")
        if current != text:
            print("CATALOG_CHECK_FAIL differs from regenerated bytes:", out)
            return 1
        print("CATALOG_CHECK_OK seed=%d models=%d series=%d sha256=%s" % (
            args.seed, len(catalog["models"]), len(catalog["series"]),
            hashlib.sha256(text.encode("utf-8")).hexdigest()))
        return 0
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(text, encoding="utf-8", newline="\n")
    print("WROTE %s seed=%d models=%d series=%d bytes=%d" % (
        out.name, args.seed, len(catalog["models"]), len(catalog["series"]), len(text.encode("utf-8"))))
    return 0


if __name__ == "__main__":
    sys.exit(main())
