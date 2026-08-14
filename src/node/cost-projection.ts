import { z } from 'zod';
import { costForRequest } from './pricing.js';
import type { CostConfig } from './pricing.js';

const modelUsageSchema = z
  .object({
    cost: z.number().nonnegative(),
    uncachedCost: z.number().nonnegative(),
    cacheWriteCost: z.number().nonnegative(),
    cacheReadCost: z.number().nonnegative(),
    outputCost: z.number().nonnegative(),
    uncachedInputTokens: z.number().nonnegative(),
    cacheReadTokens: z.number().nonnegative(),
    cacheWriteTokens: z.number().nonnegative(),
    outputTokens: z.number().nonnegative(),
    reasoningTokens: z.number().nonnegative(),
  })
  .strict();

const schema = z
  .object({
    totalCost: z.number().nonnegative(),
    byModel: z.record(z.string(), modelUsageSchema),
    hasUnknownModel: z.boolean(),
  })
  .strict();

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
  last: { turn: number; step: number; model: string; usage: ModelUsage } | null;
}

const zeroUsage = (): ModelUsage => ({
  cost: 0,
  uncachedCost: 0,
  cacheWriteCost: 0,
  cacheReadCost: 0,
  outputCost: 0,
  uncachedInputTokens: 0,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  outputTokens: 0,
  reasoningTokens: 0,
});

function addUsage(a: ModelUsage, b: ModelUsage): ModelUsage {
  return {
    cost: a.cost + b.cost,
    uncachedCost: a.uncachedCost + b.uncachedCost,
    cacheWriteCost: a.cacheWriteCost + b.cacheWriteCost,
    cacheReadCost: a.cacheReadCost + b.cacheReadCost,
    outputCost: a.outputCost + b.outputCost,
    uncachedInputTokens: a.uncachedInputTokens + b.uncachedInputTokens,
    cacheReadTokens: a.cacheReadTokens + b.cacheReadTokens,
    cacheWriteTokens: a.cacheWriteTokens + b.cacheWriteTokens,
    outputTokens: a.outputTokens + b.outputTokens,
    reasoningTokens: a.reasoningTokens + b.reasoningTokens,
  };
}

function usageOf(event: any): { turn: number; step: number; usage: any } | undefined {
  if (event.type === 'assistant/chunk' && event.data.chunk.type === 'usage') {
    return { turn: event.data.turn, step: event.data.step, usage: event.data.chunk.usage };
  }
  if (event.type === 'assistant/message' && event.data.usage !== undefined) {
    return { turn: event.data.turn, step: event.data.step, usage: event.data.usage };
  }
  return undefined;
}

/**
 * 创建 costUsage 会话投影。
 * @param getConfig - 每次计费时取当前价格配置的 getter。设置页改价后，
 *   getter 指向新配置，后续事件自动按新价计费；历史状态不受影响。
 */
export function createCostUsageProjection(getConfig: () => CostConfig) {
  return {
    key: 'costUsage',
    schema,
    init: (): CostState => ({
      totalCost: 0,
      byModel: {},
      hasUnknownModel: false,
      currentModel: undefined,
      last: null,
    }),
    apply: (state: CostState, event: any): CostState => {
      if (event.type === 'request/header') {
        return { ...state, currentModel: event.data.header.config?.model };
      }
      const sample = usageOf(event);
      if (sample === undefined) return state;
      const { turn, step, usage } = sample;
      const model = state.currentModel ?? 'unknown';
      const tokens = {
        uncachedInputTokens: usage.inputTokens ?? 0,
        cacheReadTokens: usage.cacheReadTokens ?? 0,
        cacheWriteTokens: usage.cacheWriteTokens ?? 0,
        outputTokens: usage.outputTokens ?? 0,
        reasoningTokens: usage.reasoningTokens ?? 0,
      };
      const { cost, known, uncachedCost, cacheWriteCost, cacheReadCost, outputCost } = costForRequest(
        { model, ...tokens, ts: event.time },
        getConfig(),
      );
      const currentUsage: ModelUsage = { ...tokens, cost, uncachedCost, cacheWriteCost, cacheReadCost, outputCost };
      const previous =
        state.last !== null && state.last.turn === turn && state.last.step === step ? state.last : undefined;
      const byModel = { ...state.byModel };
      if (previous) {
        const prev = byModel[previous.model] ?? zeroUsage();
        byModel[previous.model] = addUsage(prev, negate(previous.usage));
      }
      byModel[model] = addUsage(byModel[model] ?? zeroUsage(), currentUsage);
      return {
        totalCost: state.totalCost - (previous?.usage.cost ?? 0) + cost,
        byModel,
        hasUnknownModel: state.hasUnknownModel || !known,
        currentModel: model,
        last: { turn, step, model, usage: currentUsage },
      };
    },
    view: (state: CostState) => ({
      totalCost: state.totalCost,
      byModel: state.byModel,
      hasUnknownModel: state.hasUnknownModel,
    }),
    stateVersion: 4,
  };
}

function negate(u: ModelUsage): ModelUsage {
  return {
    cost: -u.cost,
    uncachedCost: -u.uncachedCost,
    cacheWriteCost: -u.cacheWriteCost,
    cacheReadCost: -u.cacheReadCost,
    outputCost: -u.outputCost,
    uncachedInputTokens: -u.uncachedInputTokens,
    cacheReadTokens: -u.cacheReadTokens,
    cacheWriteTokens: -u.cacheWriteTokens,
    outputTokens: -u.outputTokens,
    reasoningTokens: -u.reasoningTokens,
  };
}