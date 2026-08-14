import { z } from 'zod';
import type { CostConfig } from './pricing.js';
export interface ModelUsage {
    cost: number;
    uncachedCost: number;
    cacheWriteCost: number;
    cacheReadCost: number;
    outputCost: number;
    uncachedInputTokens: number;
    cacheReadTokens: number;
    cacheWriteTokens: number;
    outputTokens: number;
    reasoningTokens: number;
}
interface CostState {
    totalCost: number;
    byModel: Record<string, ModelUsage>;
    hasUnknownModel: boolean;
    currentModel: string | undefined;
    last: {
        turn: number;
        step: number;
        model: string;
        usage: ModelUsage;
    } | null;
}
/**
 * 创建 costUsage 会话投影。
 * @param getConfig - 每次计费时取当前价格配置的 getter。设置页改价后，
 *   getter 指向新配置，后续事件自动按新价计费；历史状态不受影响。
 */
export declare function createCostUsageProjection(getConfig: () => CostConfig): {
    key: string;
    schema: z.ZodObject<{
        totalCost: z.ZodNumber;
        byModel: z.ZodRecord<z.ZodString, z.ZodObject<{
            cost: z.ZodNumber;
            uncachedCost: z.ZodNumber;
            cacheWriteCost: z.ZodNumber;
            cacheReadCost: z.ZodNumber;
            outputCost: z.ZodNumber;
            uncachedInputTokens: z.ZodNumber;
            cacheReadTokens: z.ZodNumber;
            cacheWriteTokens: z.ZodNumber;
            outputTokens: z.ZodNumber;
            reasoningTokens: z.ZodNumber;
        }, "strict", z.ZodTypeAny, {
            cost: number;
            uncachedCost: number;
            cacheWriteCost: number;
            cacheReadCost: number;
            outputCost: number;
            uncachedInputTokens: number;
            cacheReadTokens: number;
            cacheWriteTokens: number;
            outputTokens: number;
            reasoningTokens: number;
        }, {
            cost: number;
            uncachedCost: number;
            cacheWriteCost: number;
            cacheReadCost: number;
            outputCost: number;
            uncachedInputTokens: number;
            cacheReadTokens: number;
            cacheWriteTokens: number;
            outputTokens: number;
            reasoningTokens: number;
        }>>;
        hasUnknownModel: z.ZodBoolean;
    }, "strict", z.ZodTypeAny, {
        totalCost: number;
        byModel: Record<string, {
            cost: number;
            uncachedCost: number;
            cacheWriteCost: number;
            cacheReadCost: number;
            outputCost: number;
            uncachedInputTokens: number;
            cacheReadTokens: number;
            cacheWriteTokens: number;
            outputTokens: number;
            reasoningTokens: number;
        }>;
        hasUnknownModel: boolean;
    }, {
        totalCost: number;
        byModel: Record<string, {
            cost: number;
            uncachedCost: number;
            cacheWriteCost: number;
            cacheReadCost: number;
            outputCost: number;
            uncachedInputTokens: number;
            cacheReadTokens: number;
            cacheWriteTokens: number;
            outputTokens: number;
            reasoningTokens: number;
        }>;
        hasUnknownModel: boolean;
    }>;
    init: () => CostState;
    apply: (state: CostState, event: any) => CostState;
    view: (state: CostState) => {
        totalCost: number;
        byModel: Record<string, ModelUsage>;
        hasUnknownModel: boolean;
    };
    stateVersion: number;
};
export {};
