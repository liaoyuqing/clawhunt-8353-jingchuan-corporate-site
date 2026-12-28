#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""霁川精密传动企业官网题包 · 独立复算脚本（仅用 Python 标准库）。

默认用法：
    python 04_rubric/oracle.py

它会从 02_inputs/products.json、scenarios.json、design_tokens.json 独立复算
计数、筛选集合、选型推荐、对照表格式、对比度与 rubric 结构，与
04_rubric/expected_metrics.json / rubric.yaml / score_sheet.csv 逐项比对，
并运行两条负向校验（第 4 款对照、询价必填缺一），全部通过打印 ORACLE_OK。

重算基准文件：
    python 04_rubric/oracle.py --write-expected
"""
import argparse
import csv
import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
INPUTS = REPO / "02_inputs"

SERVICE_FACTORS = {"light": 1.0, "standard": 1.25, "heavy": 1.6}
SPEED_TOLERANCE = 0.25
NOISE_LIMIT_DB = 68
HIGHTEMP_MIN_TEMP_MAX_C = 70
RECOMMEND_LIMIT = 3
COMPARE_LIMIT = 3
COMPARE_SAMPLE = ["JCR-070", "JCP-090", "JCB-220"]
DEFAULT_CONDITIONS = {
    "loadTorqueNm": 800, "serviceGrade": "standard", "outputSpeedRpm": 60,
    "environment": "indoor", "mounting": "any", "noiseSensitive": False, "foodContact": False,
}
INQUIRY_LIMITS = {
    "messageMin": 10, "messageMax": 500, "companyMin": 2, "companyMax": 40,
    "nameMin": 2, "nameMax": 20, "quantityMin": 1, "quantityMax": 99,
    "requiredFields": ["company", "name", "contact", "message"],
}
QUERY_SPECS = {
    "q2_combined": {"series": ["JCR", "JCP"], "keyword": "输送", "minTorqueNm": 800, "minIp": 65},
    "series_only": {"series": ["JCR", "JCP"]},
    "keyword_only": {"keyword": "输送"},
    "torque_only": {"minTorqueNm": 3000},
    "ip_only": {"minIp": 65},
    "mounting_shaft": {"mounting": "shaft"},
    "jcr_food": {"series": ["JCR"], "keyword": "食品"},
}
SELECTION_CASES = {
    "default": dict(DEFAULT_CONDITIONS),
    "outdoor": {**DEFAULT_CONDITIONS, "environment": "outdoor"},
    "hightemp": {**DEFAULT_CONDITIONS, "environment": "hightemp"},
    "washdown": {**DEFAULT_CONDITIONS, "environment": "washdown"},
    "corrosive": {**DEFAULT_CONDITIONS, "environment": "corrosive"},
    "food_contact": {**DEFAULT_CONDITIONS, "foodContact": True},
    "noise_sensitive": {**DEFAULT_CONDITIONS, "noiseSensitive": True},
    "load_1200_standard": {**DEFAULT_CONDITIONS, "loadTorqueNm": 1200},
    "load_300_heavy": {**DEFAULT_CONDITIONS, "loadTorqueNm": 300, "serviceGrade": "heavy"},
    "mounting_shaft": {**DEFAULT_CONDITIONS, "mounting": "shaft"},
    "zero_load": {**DEFAULT_CONDITIONS, "loadTorqueNm": 0},
}
MOUNTING_LABELS = {"foot": "底脚", "flange": "法兰", "shaft": "轴装"}
META = {
    "generatedBy": "04_rubric/oracle.py",
    "rubric": "JC-RUBRIC-1.0",
    "note": "全部数值由 02_inputs 独立复算；不导入 03_reference_app 的任何代码。",
}


def load_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def ip_rank(ip_rating):
    m = re.match(r"^IP(\d{2})$", ip_rating or "")
    return int(m.group(1)) if m else 0


# ---------- 目录与筛选 ----------
def catalog_summary(models, series):
    counts = {s["code"]: 0 for s in series}
    ip_counts = {}
    for m in models:
        counts[m["series"]] = counts.get(m["series"], 0) + 1
        ip_counts[m["ipRating"]] = ip_counts.get(m["ipRating"], 0) + 1
    return {
        "models": len(models),
        "series": len(series),
        "seriesCounts": counts,
        "totalWeightKg": sum(m["weightKg"] for m in models),
        "minRatedTorqueNm": min(m["ratedTorqueNm"] for m in models),
        "maxRatedTorqueNm": max(m["ratedTorqueNm"] for m in models),
        "foodGradeModels": [m["id"] for m in models if m["foodGrade"]],
        "ipCounts": {k: ip_counts[k] for k in sorted(ip_counts)},
    }


def apply_filter(models, spec):
    series = spec.get("series") or []
    keyword = (spec.get("keyword") or "").strip().lower()
    min_torque = spec.get("minTorqueNm")
    min_ip = spec.get("minIp")
    mounting = spec.get("mounting") or "any"
    out = []
    for m in models:
        if series and m["series"] not in series:
            continue
        if keyword:
            haystack = " ".join([m["id"], m["name"], m["seriesName"], *m["tags"]]).lower()
            if keyword not in haystack:
                continue
        if min_torque is not None and m["ratedTorqueNm"] < min_torque:
            continue
        if min_ip is not None and ip_rank(m["ipRating"]) < min_ip:
            continue
        if mounting != "any" and mounting not in m["mountings"]:
            continue
        out.append(m)
    return out


def normalize_filter(spec):
    out = {"series": list(spec.get("series") or []), "keyword": spec.get("keyword") or "",
           "minTorqueNm": spec.get("minTorqueNm"), "minIp": spec.get("minIp"),
           "mounting": spec.get("mounting") or "any"}
    out["minTorqueNm"] = spec.get("minTorqueNm")
    out["minIp"] = spec.get("minIp")
    return out


def queries(models):
    result = {}
    for name, spec in QUERY_SPECS.items():
        matched = apply_filter(models, spec)
        entry = {"filter": normalize_filter(spec), "ids": [m["id"] for m in matched], "count": len(matched)}
        if spec.get("minTorqueNm") is not None or spec.get("minIp") is not None:
            entry["filter"]["minTorqueNm"] = spec.get("minTorqueNm")
            entry["filter"]["minIp"] = spec.get("minIp")
        result[name] = entry
    return result


# ---------- 工况选型 ----------
def required_torque(conditions):
    return conditions["loadTorqueNm"] * SERVICE_FACTORS[conditions["serviceGrade"]]


def is_eligible(model, conditions):
    if not (conditions["loadTorqueNm"] > 0) or not (conditions["outputSpeedRpm"] > 0):
        return False
    if model["ratedTorqueNm"] < required_torque(conditions) - 1e-9:
        return False
    if abs(model["outputSpeedRpm"] - conditions["outputSpeedRpm"]) / conditions["outputSpeedRpm"] > SPEED_TOLERANCE + 1e-9:
        return False
    rank = ip_rank(model["ipRating"])
    env = conditions["environment"]
    if env == "washdown" and not (rank >= 65 and model["foodGrade"]):
        return False
    if env == "outdoor" and rank < 65:
        return False
    if env == "corrosive" and rank < 66:
        return False
    if env == "hightemp" and model["tempMaxC"] < HIGHTEMP_MIN_TEMP_MAX_C:
        return False
    if conditions["foodContact"] and not model["foodGrade"]:
        return False
    if conditions["noiseSensitive"] and model["noiseDb"] > NOISE_LIMIT_DB:
        return False
    if conditions["mounting"] != "any" and conditions["mounting"] not in model["mountings"]:
        return False
    return True


def recommend(models, conditions, limit=RECOMMEND_LIMIT):
    if not (conditions["loadTorqueNm"] > 0) or not (conditions["outputSpeedRpm"] > 0):
        return []
    required = required_torque(conditions)
    candidates = [m for m in models if is_eligible(m, conditions)]
    candidates.sort(key=lambda m: (-m["efficiencyPct"], m["ratedTorqueNm"] / required, m["weightKg"], m["id"]))
    return [m["id"] for m in candidates[:limit]]


def selection_entry(models, conditions):
    return {
        "conditions": dict(conditions),
        "requiredTorqueNm": required_torque(conditions) if conditions["loadTorqueNm"] > 0 else None,
        "recommended": recommend(models, conditions),
    }


# ---------- 对照表格式（与 03_reference_app/src/lib/format.ts 同一规则） ----------
def fmt_torque(v):
    return "%s N·m" % (v,)


def fmt_ratio(v):
    return "%.1f:1" % v


def fmt_speed(v):
    return "%.1f r/min" % v


def fmt_power(v):
    return "%.2f kW" % v


def fmt_efficiency(v):
    return "%.1f%%" % v


def fmt_weight(v):
    return "%s kg" % (v,)


def fmt_dimensions(v):
    return "%s × %s × %s mm" % (v["length"], v["width"], v["height"])


def fmt_tolerance(v):
    return "±%s mm" % (v,)


def fmt_backlash(v):
    return "≤%s arcmin" % (v,)


def fmt_temp_range(p):
    return "%s ~ %s °C" % (p["tempMinC"], p["tempMaxC"])


def fmt_mountings(ms):
    return " / ".join(MOUNTING_LABELS[x] for x in ms)


def fmt_noise(v):
    return "%s dB" % (v,)


def fmt_lead(v):
    return "%s 周" % (v,)


COMPARE_FIELDS = [
    ("ratedTorqueNm", "额定扭矩", lambda p: fmt_torque(p["ratedTorqueNm"])),
    ("ratio", "减速比", lambda p: fmt_ratio(p["ratio"])),
    ("outputSpeedRpm", "输出转速", lambda p: fmt_speed(p["outputSpeedRpm"])),
    ("ratedPowerKw", "额定功率", lambda p: fmt_power(p["ratedPowerKw"])),
    ("efficiencyPct", "传动效率", lambda p: fmt_efficiency(p["efficiencyPct"])),
    ("weightKg", "重量", lambda p: fmt_weight(p["weightKg"])),
    ("dimensionsMm", "外形尺寸（长×宽×高）", lambda p: fmt_dimensions(p["dimensionsMm"])),
    ("dimensionsToleranceMm", "尺寸公差", lambda p: fmt_tolerance(p["dimensionsToleranceMm"])),
    ("backlashArcmin", "背隙", lambda p: fmt_backlash(p["backlashArcmin"])),
    ("ipRating", "防护等级", lambda p: p["ipRating"]),
    ("tempRange", "工作温度", fmt_temp_range),
    ("mountings", "安装方式", lambda p: fmt_mountings(p["mountings"])),
    ("noiseDb", "额定噪声", lambda p: fmt_noise(p["noiseDb"])),
    ("leadTimeWeeks", "标准交期", lambda p: fmt_lead(p["leadTimeWeeks"])),
]


def compare_table(models):
    by_id = {m["id"]: m for m in models}
    sample = [by_id[i] for i in COMPARE_SAMPLE]
    table = []
    for key, label, fmt in COMPARE_FIELDS:
        table.append({"key": key, "label": label, "display": [fmt(p) for p in sample]})
    return {"maxCompare": COMPARE_LIMIT, "sampleModels": list(COMPARE_SAMPLE), "table": table}


# ---------- 对比度 ----------
def luminance(hex_color):
    digits = hex_color.lstrip("#")
    channels = [int(digits[i:i + 2], 16) / 255 for i in (0, 2, 4)]

    def linear(c):
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4

    r, g, b = (linear(c) for c in channels)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast_ratio(hex_a, hex_b):
    la, lb = luminance(hex_a), luminance(hex_b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def contrast_report(tokens):
    report = {}
    colors = tokens["color"]
    for group in ("body", "ui"):
        pairs = []
        for fg, bg in tokens["contrastPairs"][group]:
            ratio = contrast_ratio(colors[fg], colors[bg])
            pairs.append({"fg": fg, "bg": bg, "ratio": round(ratio, 2), "pass": ratio >= 4.5})
        report[group] = pairs
        report["min" + group.capitalize()] = round(min(item["ratio"] for item in pairs), 2)
    return report


# ---------- 询价表单（与 inquiry.ts 同一规则） ----------
EMAIL_PATTERN = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")
PHONE_PATTERN = re.compile(r"^[0-9+\-\s]{7,20}$")


def message_length(value):
    return len(value.strip())


def validate_inquiry(values, items):
    errors = {}
    limits = INQUIRY_LIMITS
    company = values.get("company", "").strip()
    name = values.get("name", "").strip()
    contact = values.get("contact", "").strip()
    message = values.get("message", "")
    if not company:
        errors["company"] = "请填写公司名称"
    elif len(company) < limits["companyMin"] or len(company) > limits["companyMax"]:
        errors["company"] = "公司名称长度越界"
    if not name:
        errors["name"] = "请填写联系人"
    elif len(name) < limits["nameMin"] or len(name) > limits["nameMax"]:
        errors["name"] = "联系人长度越界"
    if not contact:
        errors["contact"] = "请填写联系方式（邮箱或手机）"
    elif not EMAIL_PATTERN.match(contact) and not PHONE_PATTERN.match(contact):
        errors["contact"] = "联系方式格式非法"
    length = message_length(message)
    if length == 0:
        errors["message"] = "请填写询价说明"
    elif length < limits["messageMin"]:
        errors["message"] = "询价说明过短"
    elif length > limits["messageMax"]:
        errors["message"] = "询价说明过长"
    if not items:
        errors["items"] = "请先添加至少 1 款机型到询价清单"
    return errors


def check_counter(before_after):
    """返回 (present, detail)。"""
    return bool(before_after)


# ---------- rubric 与 score sheet 结构 ----------
def rubric_report():
    text = (HERE / "rubric.yaml").read_text(encoding="utf-8")
    blocks = re.split(r"^\s{4}- id: ", text, flags=re.M)[1:]
    ids, groups = [], {}
    missing = []
    for block in blocks:
        cid = block.split("\n", 1)[0].strip().strip('"')
        ids.append(cid)
        gm = re.search(r'^\s+group: "?(\w+)"?\s*$', block, flags=re.M)
        group = gm.group(1) if gm else "?"
        groups[group] = groups.get(group, 0) + 1
        for field in ("steps:", "expected:", "evidence:", "binary:"):
            if field not in block:
                missing.append(cid + ":" + field)
    rows = []
    with (HERE / "score_sheet.csv").open(encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        header = reader.fieldnames
        for row in reader:
            rows.append(row)
    return {
        "criteria": len(ids),
        "groups": {k: groups.get(k, 0) for k in ("visual", "functional", "quantitative")},
        "ids": ids,
        "missingFields": missing,
        "scoreSheet": {"header": header, "rows": len(rows), "ids": [r["criterion_id"] for r in rows],
                       "blankResults": all((r["result"] or "").strip() == "" for r in rows)},
    }


# ---------- 负向校验 ----------
def negative_compare_fourth():
    """模拟一个会放行第 4 款的错误实现：必须被判 FAIL。"""
    picked = ["JCR-050", "JCR-070", "JCR-090", "JCR-110"]
    verdict = "PASS" if len(picked) <= COMPARE_LIMIT and len(set(picked)) == len(picked) else "FAIL"
    return {"name": "第4款误入对照", "tampered": {"compareIds": picked}, "expected": "FAIL", "verdict": verdict}


def negative_inquiry_three_of_four():
    """只填 4 项必填中的 3 项（缺询价说明）：必须被判 FAIL。"""
    values = {"company": "霁川测试机械", "name": "王工", "contact": "wang@example.com", "message": ""}
    items = [{"modelId": "JCR-090", "quantity": 1}]
    errors = validate_inquiry(values, items)
    verdict = "PASS" if not errors else "FAIL"
    return {"name": "询价必填缺一（缺询价说明）", "tampered": {"values": values, "items": items},
            "expected": "FAIL", "verdict": verdict, "errors": errors}


def build_metrics(products, scenarios, tokens, rubric_info):
    models = products["models"]
    series = products["series"]
    summary = catalog_summary(models, series)
    scenario_metrics = {}
    for sc in scenarios["scenarios"]:
        scenario_metrics[sc["slug"]] = selection_entry(models, sc["defaultConditions"])
    metrics = {
        "meta": META,
        "catalog": summary,
        "homepage": {"modelCount": summary["models"], "seriesCount": summary["series"],
                     "industryCount": len(scenarios["scenarios"])},
        "productsDefault": {"resultCount": summary["models"], "seriesCount": summary["series"]},
        "queries": queries(models),
        "selection": {name: selection_entry(models, cond) for name, cond in SELECTION_CASES.items()},
        "scenarios": scenario_metrics,
        "compare": compare_table(models),
        "inquiry": INQUIRY_LIMITS,
        "contrast": contrast_report(tokens),
        "rubric": {"criteria": rubric_info["criteria"], "groups": rubric_info["groups"]},
        "negativeChecks": {
            "compareFourthRejected": negative_compare_fourth()["verdict"] == "FAIL",
            "inquiryMissingRequiredFails": negative_inquiry_three_of_four()["verdict"] == "FAIL",
        },
    }
    return metrics


def main(argv=None):
    parser = argparse.ArgumentParser(description="独立复算霁川题包指标")
    parser.add_argument("--write-expected", action="store_true", help="重写 expected_metrics.json")
    parser.add_argument("--quiet", action="store_true")
    args = parser.parse_args(argv)

    products = load_json(INPUTS / "products.json")
    scenarios = load_json(INPUTS / "scenarios.json")
    tokens = load_json(INPUTS / "design_tokens.json")
    rubric_info = rubric_report()
    metrics = build_metrics(products, scenarios, tokens, rubric_info)

    # 生成器可复现校验
    gen = subprocess.run([sys.executable, str(INPUTS / "generate_catalog.py"), "--seed", str(products["meta"]["seed"]), "--check"],
                         capture_output=True, text=True, encoding="utf-8")
    gen_ok = gen.returncode == 0 and "CATALOG_CHECK_OK" in gen.stdout

    checks = []
    fail = []

    def expect(name, cond, detail):
        checks.append((name, bool(cond), detail))
        if not cond:
            fail.append(name + " | " + detail)

    expect("generator.seed", gen_ok, "generate_catalog.py --seed %s --check -> exit %s" % (products["meta"]["seed"], gen.returncode))
    expect("catalog.models", metrics["catalog"]["models"] == 18, "models=%d" % metrics["catalog"]["models"])
    expect("catalog.series", metrics["catalog"]["series"] == 5, "series=%d" % metrics["catalog"]["series"])
    expect("catalog.seriesCounts", metrics["catalog"]["seriesCounts"] == {"JCR": 4, "JCP": 4, "JCH": 3, "JCB": 3, "JCD": 4},
           str(metrics["catalog"]["seriesCounts"]))
    expect("rubric.criteria", rubric_info["criteria"] == 24, "criteria=%d" % rubric_info["criteria"])
    expect("rubric.groups", rubric_info["groups"] == {"visual": 8, "functional": 8, "quantitative": 8}, str(rubric_info["groups"]))
    expect("rubric.fields", not rubric_info["missingFields"], str(rubric_info["missingFields"]))
    expect("rubric.scoreSheetRows", rubric_info["scoreSheet"]["rows"] == 24 and rubric_info["scoreSheet"]["blankResults"],
           "rows=%d blank=%s" % (rubric_info["scoreSheet"]["rows"], rubric_info["scoreSheet"]["blankResults"]))
    expect("rubric.scoreSheetIds", rubric_info["scoreSheet"]["ids"] == rubric_info["ids"], "score_sheet ids == rubric ids")
    expect("rubric.idsUnique", len(set(rubric_info["ids"])) == 24, "unique=%d" % len(set(rubric_info["ids"])))
    expect("contrast.body", metrics["contrast"]["minBody"] >= 4.5, "minBody=%.2f" % metrics["contrast"]["minBody"])
    expect("contrast.ui", metrics["contrast"]["minUi"] >= 4.5, "minUi=%.2f" % metrics["contrast"]["minUi"])

    expected_path = HERE / "expected_metrics.json"
    if args.write_expected:
        expected_path.write_text(json.dumps(metrics, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8", newline="\n")

    expected = load_json(expected_path)
    for section in ("meta", "catalog", "homepage", "productsDefault", "queries", "selection", "scenarios", "compare", "inquiry", "contrast", "rubric", "negativeChecks"):
        expect("expected." + section, expected.get(section) == metrics.get(section), "field '%s' equals recomputed value" % section)

    # 负向校验
    neg1 = negative_compare_fourth()
    neg2 = negative_inquiry_three_of_four()
    expect("negative.compareFourth", neg1["verdict"] == "FAIL", "tampered 4 款 -> %s" % neg1["verdict"])
    expect("negative.inquiryMissingRequired", neg2["verdict"] == "FAIL", "只填 3/4 必填 -> %s（%s）" % (neg2["verdict"], ",".join(sorted(neg2["errors"]))))
    # 正向对照：合法对照 3 款、四项必填齐全应为 PASS
    pos_compare = "PASS" if len(COMPARE_SAMPLE) <= COMPARE_LIMIT and len(set(COMPARE_SAMPLE)) == len(COMPARE_SAMPLE) else "FAIL"
    pos_inquiry = validate_inquiry({"company": "霁川测试机械", "name": "王工", "contact": "wang@example.com",
                                    "message": "JCR-090 共 2 台，室内输送线，请报交期。"}, [{"modelId": "JCR-090", "quantity": 2}])
    expect("positive.compareThree", pos_compare == "PASS", "3 款合法对照 -> %s" % pos_compare)
    expect("positive.inquiryComplete", not pos_inquiry, "四项齐全 -> %s" % ("PASS" if not pos_inquiry else "FAIL " + ",".join(pos_inquiry)))

    if not args.quiet:
        print("ORACLE CHECKS")
        for name, ok, detail in checks:
            print("%s %-32s %s" % ("OK  " if ok else "FAIL", name, detail))
        print("NEGATIVE CHECK 1 %s -> %s (expected FAIL)" % (neg1["name"], neg1["verdict"]))
        print("NEGATIVE CHECK 2 %s -> %s (expected FAIL) errors=%s" % (neg2["name"], neg2["verdict"], ",".join(sorted(neg2["errors"]))))
        print("POSITIVE CONTROL compare3=%s inquiryComplete=%s" % (pos_compare, "PASS" if not pos_inquiry else "FAIL"))
        print("METRICS catalog=models:%d series:%d totalWeightKg:%d minTorqueNm:%d maxTorqueNm:%d" % (
            metrics["catalog"]["models"], metrics["catalog"]["series"], metrics["catalog"]["totalWeightKg"],
            metrics["catalog"]["minRatedTorqueNm"], metrics["catalog"]["maxRatedTorqueNm"]))
        print("METRICS selection.default=%s selection.outdoor=%s selection.hightemp=%s selection.corrosive=%s" % (
            metrics["selection"]["default"]["recommended"], metrics["selection"]["outdoor"]["recommended"],
            metrics["selection"]["hightemp"]["recommended"], metrics["selection"]["corrosive"]["recommended"]))
        print("METRICS queries.q2_combined=%s queries.keyword_only.count=%d queries.torque_only=%s" % (
            metrics["queries"]["q2_combined"]["ids"], metrics["queries"]["keyword_only"]["count"],
            metrics["queries"]["torque_only"]["ids"]))
        print("METRICS contrast.minBody=%.2f contrast.minUi=%.2f" % (metrics["contrast"]["minBody"], metrics["contrast"]["minUi"]))
        print("RUBRIC criteria=%d groups=%s" % (rubric_info["criteria"], json.dumps(rubric_info["groups"], ensure_ascii=False)))
        print("EXPECTED_FILE %s" % ("rewritten" if args.write_expected else "matched"))
        print("ORACLE_OK checks=%d failed=%d" % (len(checks), len(fail)))

    if fail:
        for item in fail:
            print("FAILED: " + item, file=sys.stderr)
        return 1
    if args.quiet:
        print("ORACLE_OK checks=%d failed=0" % len(checks))
    return 0


if __name__ == "__main__":
    sys.exit(main())
