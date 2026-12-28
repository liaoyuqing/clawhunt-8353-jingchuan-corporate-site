import type { Mounting, Product } from "./types";

export const MOUNTING_LABELS: Record<Mounting, string> = { foot: "底脚", flange: "法兰", shaft: "轴装" };

export const formatTorque = (value: number): string => `${value} N·m`;
export const formatRatio = (value: number): string => `${value.toFixed(1)}:1`;
export const formatSpeed = (value: number): string => `${value.toFixed(1)} r/min`;
export const formatPower = (value: number): string => `${value.toFixed(2)} kW`;
export const formatEfficiency = (value: number): string => `${value.toFixed(1)}%`;
export const formatWeight = (value: number): string => `${value} kg`;
export const formatDimensions = (value: { length: number; width: number; height: number }): string => `${value.length} × ${value.width} × ${value.height} mm`;
export const formatTolerance = (value: number): string => `±${value} mm`;
export const formatBacklash = (value: number): string => `≤${value} arcmin`;
export const formatTempRange = (product: Pick<Product, "tempMinC" | "tempMaxC">): string => `${product.tempMinC} ~ ${product.tempMaxC} °C`;
export const formatMountings = (mountings: Mounting[]): string => mountings.map((item) => MOUNTING_LABELS[item]).join(" / ");
export const formatNoise = (value: number): string => `${value} dB`;
export const formatLeadTime = (value: number): string => `${value} 周`;

export interface CompareField {
  key: string;
  label: string;
  value: (product: Product) => string;
}

// 对照表行顺序与格式在 04_rubric/oracle.py 中按同一规则独立复算（Q3）。
export const COMPARE_FIELDS: CompareField[] = [
  { key: "ratedTorqueNm", label: "额定扭矩", value: (p) => formatTorque(p.ratedTorqueNm) },
  { key: "ratio", label: "减速比", value: (p) => formatRatio(p.ratio) },
  { key: "outputSpeedRpm", label: "输出转速", value: (p) => formatSpeed(p.outputSpeedRpm) },
  { key: "ratedPowerKw", label: "额定功率", value: (p) => formatPower(p.ratedPowerKw) },
  { key: "efficiencyPct", label: "传动效率", value: (p) => formatEfficiency(p.efficiencyPct) },
  { key: "weightKg", label: "重量", value: (p) => formatWeight(p.weightKg) },
  { key: "dimensionsMm", label: "外形尺寸（长×宽×高）", value: (p) => formatDimensions(p.dimensionsMm) },
  { key: "dimensionsToleranceMm", label: "尺寸公差", value: (p) => formatTolerance(p.dimensionsToleranceMm) },
  { key: "backlashArcmin", label: "背隙", value: (p) => formatBacklash(p.backlashArcmin) },
  { key: "ipRating", label: "防护等级", value: (p) => p.ipRating },
  { key: "tempRange", label: "工作温度", value: (p) => formatTempRange(p) },
  { key: "mountings", label: "安装方式", value: (p) => formatMountings(p.mountings) },
  { key: "noiseDb", label: "额定噪声", value: (p) => formatNoise(p.noiseDb) },
  { key: "leadTimeWeeks", label: "标准交期", value: (p) => formatLeadTime(p.leadTimeWeeks) },
];
