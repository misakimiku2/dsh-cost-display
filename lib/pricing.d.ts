export interface PriceBand {
    hit: number;
    miss: number;
    output: number;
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
export declare const DEFAULT_PEAK_WINDOWS: Array<[number, number]>;
export declare const DEFAULT_NEW_PRICE_SINCE: number;
export declare const DEFAULT_PRICE_TABLE: Record<string, PriceTier[]>;
export declare function defaultCostConfig(): CostConfig;
export declare function beijingHour(ts: number): number;
export declare function isPeak(ts: number, windows: Array<[number, number]>): boolean;
/**
 * 取模型在 ts 时刻应使用的价档。tiers 按 effectiveSince 升序；
 * 取满足 effectiveSince <= ts 的最后一档；早于首档时回退到首档。
 */
export declare function priceFor(model: string | undefined, ts: number, cfg: CostConfig): {
    band: PriceBand;
    known: boolean;
};
export declare function costForRequest(input: CostInput, cfg: CostConfig): CostResult;
