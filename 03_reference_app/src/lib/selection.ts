import type { Catalog, Environment, Mounting, Product, SelectionConditions, ServiceGrade } from "./types";
import { ipRank } from "./filter";

export const DEFAULT_CONDITIONS: SelectionConditions = {
  loadTorqueNm: 800,
  serviceGrade: "standard",
  outputSpeedRpm: 60,
  environment: "indoor",
  mounting: "any",
  noiseSensitive: false,
  foodContact: false,
};

export const SERVICE_FACTORS: Record<ServiceGrade, number> = { light: 1.0, standard: 1.25, heavy: 1.6 };
export const SPEED_TOLERANCE = 0.25;
export const NOISE_LIMIT_DB = 68;
export const HIGHTEMP_MIN_TEMP_MAX_C = 70;
export const RECOMMEND_LIMIT = 3;

export function requiredTorque(conditions: SelectionConditions): number {
  return conditions.loadTorqueNm * SERVICE_FACTORS[conditions.serviceGrade];
}

export function validateConditions(conditions: SelectionConditions): string | null {
  if (!Number.isFinite(conditions.loadTorqueNm) || conditions.loadTorqueNm <= 0) return "请输入大于 0 的负载扭矩（N·m）";
  if (!Number.isFinite(conditions.outputSpeedRpm) || conditions.outputSpeedRpm <= 0) return "请输入大于 0 的目标输出转速（r/min）";
  return null;
}

export function isEligible(model: Product, conditions: SelectionConditions): boolean {
  if (validateConditions(conditions)) return false;
  if (model.ratedTorqueNm < requiredTorque(conditions) - 1e-9) return false;
  if (Math.abs(model.outputSpeedRpm - conditions.outputSpeedRpm) / conditions.outputSpeedRpm > SPEED_TOLERANCE + 1e-9) return false;
  const rank = ipRank(model.ipRating);
  if (conditions.environment === "washdown" && !(rank >= 65 && model.foodGrade)) return false;
  if (conditions.environment === "outdoor" && rank < 65) return false;
  if (conditions.environment === "corrosive" && rank < 66) return false;
  if (conditions.environment === "hightemp" && model.tempMaxC < HIGHTEMP_MIN_TEMP_MAX_C) return false;
  if (conditions.foodContact && !model.foodGrade) return false;
  if (conditions.noiseSensitive && model.noiseDb > NOISE_LIMIT_DB) return false;
  if (conditions.mounting !== "any" && !model.mountings.includes(conditions.mounting)) return false;
  return true;
}

// 排序：效率高→低，同效率按扭矩裕度小→大、重量轻→重、型号升序；最多返回 limit 款。
export function recommendModels(catalog: Catalog, conditions: SelectionConditions, limit: number = RECOMMEND_LIMIT): Product[] {
  if (validateConditions(conditions)) return [];
  const required = requiredTorque(conditions);
  return catalog.models
    .filter((model) => isEligible(model, conditions))
    .sort((a, b) => {
      if (b.efficiencyPct !== a.efficiencyPct) return b.efficiencyPct - a.efficiencyPct;
      const marginDiff = a.ratedTorqueNm / required - b.ratedTorqueNm / required;
      if (Math.abs(marginDiff) > 1e-12) return marginDiff;
      if (a.weightKg !== b.weightKg) return a.weightKg - b.weightKg;
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    })
    .slice(0, limit);
}

const ENVIRONMENT_NOTES: Record<Environment, string> = {
  indoor: "室内干燥环境",
  washdown: "食品冲洗：食品级且 IP65 及以上",
  outdoor: "户外或潮湿：IP65 及以上",
  corrosive: "腐蚀性环境：IP66 及以上",
  hightemp: "高温车间：耐温上限 ≥ 70°C",
};

export function selectionReason(model: Product, conditions: SelectionConditions): string {
  const required = requiredTorque(conditions);
  const parts: string[] = [];
  parts.push(`额定扭矩 ${model.ratedTorqueNm} N·m ≥ 所需 ${required} N·m（负载 ${conditions.loadTorqueNm} × 系数 ${SERVICE_FACTORS[conditions.serviceGrade]}）`);
  parts.push(`输出 ${model.outputSpeedRpm.toFixed(1)} r/min 在目标 ${conditions.outputSpeedRpm} r/min 的 ±25% 内`);
  parts.push(`${ENVIRONMENT_NOTES[conditions.environment]}（${model.ipRating}，${model.tempMinC} ~ ${model.tempMaxC} °C）`);
  if (conditions.foodContact) parts.push("食品级涂层与润滑脂");
  if (conditions.noiseSensitive) parts.push(`额定噪声 ${model.noiseDb} dB ≤ 68 dB`);
  if (conditions.mounting !== "any") parts.push(`支持${{ foot: "底脚", flange: "法兰", shaft: "轴装" }[conditions.mounting as Mounting]}安装`);
  return parts.join("；") + "。";
}
