export interface PriceBand {
  hit: number;   // 元/百万 tokens · 输入缓存命中
  miss: number;  // 元/百万 tokens · 输入缓存未命中
  output: number; // 元/百万 tokens · 输出
}

/**
 * 一个价格档位：自 effectiveSince(Unix ms) 起生效，区分高峰/低谷价。
 * 同一模型按 effectiveSince 升序排列；取时间戳之前最近一档。
 */
export interface PriceTier {
  effectiveSince: number;
  peak: PriceBand;
  offpeak: PriceBand;
}

export interface CostConfig {
  priceTable: Record<string, PriceTier[]>;
  peakWindows: Array<[number, number]>;
  fallbackPrice: Partial<PriceBand>;
  /**
   * 每模型是否启用峰谷定价。缺省视为启用（保持原行为）。
   * 显式 false 时该模型始终按高峰价（正常价）计费，不随峰谷时段变化。
   */
  peakEnabled?: Record<string, boolean>;
}

export interface CostInput {
  model: string | undefined;
  uncachedInputTokens: number;
  cacheReadTokens?: number;
  cacheWriteTokens?: number;
  outputTokens: number;
  ts: number;
}

export interface CostResult {
  cost: number;
  known: boolean;
  /** 输入缓存未命中金额（元）。 */
  uncachedCost: number;
  /** 输入缓存写入金额（元，按 miss 价计）。 */
  cacheWriteCost: number;
  /** 输入缓存命中金额（元）。 */
  cacheReadCost: number;
  /** 输出金额（元）。 */
  outputCost: number;
}

export const DEFAULT_PEAK_WINDOWS: Array<[number, number]> = [[9, 12], [14, 18]];
// 2026-08-17 00:00 北京时间（UTC+8）
export const DEFAULT_NEW_PRICE_SINCE = Date.UTC(2026, 7, 16, 16, 0, 0);

// 官方价目（元/百万 tokens）。键为完整模型 id，值为按生效时间升序的价格档。
// 首档 effectiveSince=0 表示自始即用（8/17 前无峰谷，peak=offpeak=旧价）。
export const DEFAULT_PRICE_TABLE: Record<string, PriceTier[]> = {
  'deepseek-v4-flash': [
    { effectiveSince: 0, peak: { hit: 0.02, miss: 1, output: 2 }, offpeak: { hit: 0.02, miss: 1, output: 2 } },
    {
      effectiveSince: DEFAULT_NEW_PRICE_SINCE,
      peak: { hit: 0.1, miss: 3, output: 9 },
      offpeak: { hit: 0.05, miss: 1.5, output: 4.5 },
    },
  ],
  'deepseek-v4-pro': [
    { effectiveSince: 0, peak: { hit: 0.025, miss: 3, output: 6 }, offpeak: { hit: 0.025, miss: 3, output: 6 } },
    {
      effectiveSince: DEFAULT_NEW_PRICE_SINCE,
      peak: { hit: 0.3, miss: 9, output: 27 },
      offpeak: { hit: 0.15, miss: 4.5, output: 13.5 },
    },
  ],
};

export function defaultCostConfig(): CostConfig {
  return {
    priceTable: DEFAULT_PRICE_TABLE,
    peakEnabled: {},
    peakWindows: DEFAULT_PEAK_WINDOWS,
    fallbackPrice: { hit: 0, miss: 0, output: 0 },
  };
}

export function beijingHour(ts: number): number {
  return new Date(ts + 8 * 3600e3).getUTCHours();
}

export function isPeak(ts: number, windows: Array<[number, number]>): boolean {
  const h = beijingHour(ts);
  return windows.some(([s, e]) => h >= s && h < e);
}

/**
 * 取模型在 ts 时刻应使用的价档。tiers 按 effectiveSince 升序；
 * 取满足 effectiveSince <= ts 的最后一档；早于首档时回退到首档。
 */
export function priceFor(
  model: string | undefined,
  ts: number,
  cfg: CostConfig,
): { band: PriceBand; known: boolean } {
  const tiers = model ? cfg.priceTable[model] : undefined;
  if (!tiers || tiers.length === 0) {
    return {
      band: { hit: cfg.fallbackPrice.hit ?? 0, miss: cfg.fallbackPrice.miss ?? 0, output: cfg.fallbackPrice.output ?? 0 },
      known: false,
    };
  }
  let peak = tiers[0].peak;
  let offpeak = tiers[0].offpeak;
  for (const t of tiers) {
    if (t.effectiveSince <= ts) {
      peak = t.peak;
      offpeak = t.offpeak;
    } else {
      break;
    }
  }
  // 峰谷开关关闭时始终用高峰价（正常价）；开启或缺省时按峰谷时段选择。
  const peakEnabled = cfg.peakEnabled === undefined || (model !== undefined && cfg.peakEnabled[model] !== false);
  const band = peakEnabled ? (isPeak(ts, cfg.peakWindows) ? peak : offpeak) : peak;
  return { band, known: true };
}

export function costForRequest(input: CostInput, cfg: CostConfig): CostResult {
  const { band, known } = priceFor(input.model, input.ts, cfg);
  const uncachedCost = (input.uncachedInputTokens * band.miss) / 1e6;
  const cacheWriteCost = ((input.cacheWriteTokens ?? 0) * band.miss) / 1e6;
  const cacheReadCost = ((input.cacheReadTokens ?? 0) * band.hit) / 1e6;
  const outputCost = (input.outputTokens * band.output) / 1e6;
  const cost = uncachedCost + cacheWriteCost + cacheReadCost + outputCost;
  return { cost, known, uncachedCost, cacheWriteCost, cacheReadCost, outputCost };
}