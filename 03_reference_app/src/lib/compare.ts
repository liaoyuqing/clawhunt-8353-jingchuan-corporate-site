export const COMPARE_LIMIT = 3;
export const COMPARE_LIMIT_MESSAGE = "对照最多 3 款机型，请先移除一款后再添加";

export interface CompareToggleResult {
  next: string[];
  added: boolean;
  removed: boolean;
  rejected: boolean;
}

// 纯函数：已选则移除；未选且未满 3 款则加入；满 3 款时保持原列表并标记 rejected。
export function toggleCompare(current: string[], modelId: string, validIds: ReadonlySet<string>): CompareToggleResult {
  if (!validIds.has(modelId)) return { next: current, added: false, removed: false, rejected: false };
  if (current.includes(modelId)) {
    return { next: current.filter((id) => id !== modelId), added: false, removed: true, rejected: false };
  }
  if (current.length >= COMPARE_LIMIT) return { next: current, added: false, removed: false, rejected: true };
  return { next: [...current, modelId], added: true, removed: false, rejected: false };
}

export function sanitizeCompareIds(raw: unknown, validIds: ReadonlySet<string>): string[] {
  if (!Array.isArray(raw)) return [];
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item === "string" && validIds.has(item) && !result.includes(item)) result.push(item);
    if (result.length >= COMPARE_LIMIT) break;
  }
  return result;
}
