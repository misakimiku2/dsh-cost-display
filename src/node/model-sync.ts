import type { PriceTier } from './pricing.js';

/**
 * 计算需要追加到 priceTable 的新模型价格档。
 * 仅补充缺失模型，不覆盖已有模型的既有定价；新模型以兜底价作为初始价，
 * 用户可在设置页自行调整。
 * @param priceTable - 当前完整价格表（含 base 默认项）。
 * @param modelIds - 从 provider 命名空间收集到的模型 id。
 * @param fallback - 兜底价，用作新模型的初始价。
 * @returns 仅含新增模型的 priceTable 片段（可直接 merge 进 settings）。
 */
export function computePriceTableAdditions(
  priceTable: Record<string, PriceTier[]>,
  modelIds: Iterable<string>,
  fallback: { hit?: number; miss?: number; output?: number },
): Record<string, PriceTier[]> {
  const seed = { hit: fallback.hit ?? 0, miss: fallback.miss ?? 0, output: fallback.output ?? 0 };
  const additions: Record<string, PriceTier[]> = {};
  for (const id of modelIds) {
    if (id.length === 0) continue;
    if (priceTable[id] !== undefined) continue;
    additions[id] = [{ effectiveSince: 0, peak: { ...seed }, offpeak: { ...seed } }];
  }
  return additions;
}
