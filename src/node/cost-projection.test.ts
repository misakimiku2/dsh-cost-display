import { describe, expect, it } from 'vitest';
import { createCostUsageProjection } from './cost-projection.js';
import type { CostConfig } from './pricing.js';

const NEW_PRICE_SINCE = Date.UTC(2026, 7, 16, 16, 0, 0);
function beijing(hour: number): number {
  return Date.UTC(2026, 7, 17, hour, 0, 0) - 8 * 3600e3;
}
const cfg: CostConfig = {
  priceTable: {
    'deepseek-v4-flash': [
      { effectiveSince: 0, peak: { hit: 0.02, miss: 1, output: 2 }, offpeak: { hit: 0.02, miss: 1, output: 2 } },
      {
        effectiveSince: NEW_PRICE_SINCE,
        peak: { hit: 0.1, miss: 3, output: 9 },
        offpeak: { hit: 0.05, miss: 1.5, output: 4.5 },
      },
    ],
    'deepseek-v4-pro': [
      { effectiveSince: 0, peak: { hit: 0.025, miss: 3, output: 6 }, offpeak: { hit: 0.025, miss: 3, output: 6 } },
      {
        effectiveSince: NEW_PRICE_SINCE,
        peak: { hit: 0.3, miss: 9, output: 27 },
        offpeak: { hit: 0.15, miss: 4.5, output: 13.5 },
      },
    ],
  },
  peakWindows: [[9, 12], [14, 18]],
  fallbackPrice: { hit: 0, miss: 0, output: 0 },
};

const def = createCostUsageProjection(() => cfg);

function header(model: string, time: number, seq: number) {
  return { type: 'request/header', time, seq, data: { header: { config: { model } }, reason: 'initial' } };
}
function msg(time: number, seq: number, turn: number, step: number, usage) {
  return { type: 'assistant/message', time, seq, data: { turn, step, message: { id: 'm' }, usage } };
}
function chunk(time: number, seq: number, turn: number, step: number, usage) {
  return { type: 'assistant/chunk', time, seq, data: { turn, step, chunk: { type: 'usage', usage } } };
}

describe('costUsage projection', () => {
  it('request/header 设置当前模型，assistant/message 按该模型计费', () => {
    let s = def.init();
    s = def.apply(s, header('deepseek-v4-flash', beijing(10), 1));
    s = def.apply(s, msg(beijing(10), 2, 0, 0, { inputTokens: 1_000_000, outputTokens: 0 }));
    const v = def.view(s);
    expect(v.totalCost).toBeCloseTo(3.0, 6); // flash 高峰未命中 3 元
    expect(v.byModel['deepseek-v4-flash'].cost).toBeCloseTo(3.0, 6);
    expect(v.hasUnknownModel).toBe(false);
  });

  it('同 turn/step 先 usage chunk 后 message 不重复计费（替换）', () => {
    let s = def.init();
    s = def.apply(s, header('deepseek-v4-flash', beijing(10), 1));
    s = def.apply(s, chunk(beijing(10), 2, 0, 0, { inputTokens: 1_000_000, outputTokens: 0 }));
    expect(def.view(s).totalCost).toBeCloseTo(3.0, 6);
    s = def.apply(s, msg(beijing(10), 3, 0, 0, { inputTokens: 1_000_000, outputTokens: 0 }));
    expect(def.view(s).totalCost).toBeCloseTo(3.0, 6); // 仍是 3，未重复翻倍
  });

  it('不同 step 累加费用', () => {
    let s = def.init();
    s = def.apply(s, header('deepseek-v4-flash', beijing(10), 1));
    s = def.apply(s, msg(beijing(10), 2, 0, 0, { inputTokens: 1_000_000, outputTokens: 0 }));
    s = def.apply(s, msg(beijing(10), 3, 0, 1, { inputTokens: 0, outputTokens: 1_000_000 }));
    expect(def.view(s).totalCost).toBeCloseTo(3.0 + 9.0, 6); // 3 + 9
  });

  it('切换模型按各自价格累计到 byModel', () => {
    let s = def.init();
    s = def.apply(s, header('deepseek-v4-flash', beijing(10), 1));
    s = def.apply(s, msg(beijing(10), 2, 0, 0, { inputTokens: 1_000_000, outputTokens: 0 }));
    s = def.apply(s, header('deepseek-v4-pro', beijing(10), 3));
    s = def.apply(s, msg(beijing(10), 4, 1, 0, { inputTokens: 0, outputTokens: 1_000_000 }));
    const v = def.view(s);
    expect(v.byModel['deepseek-v4-flash'].cost).toBeCloseTo(3.0, 6);
    expect(v.byModel['deepseek-v4-pro'].cost).toBeCloseTo(27.0, 6);
    expect(v.totalCost).toBeCloseTo(30.0, 6);
  });

  it('byModel 记录每模型 token 明细（未命中/命中/输出）', () => {
    let s = def.init();
    s = def.apply(s, header('deepseek-v4-flash', beijing(10), 1));
    s = def.apply(s, msg(beijing(10), 2, 0, 0, {
      inputTokens: 1_000_000,
      cacheReadTokens: 2_000_000,
      outputTokens: 500_000,
    }));
    const u = def.view(s).byModel['deepseek-v4-flash'];
    expect(u.uncachedInputTokens).toBe(1_000_000);
    expect(u.cacheReadTokens).toBe(2_000_000);
    expect(u.outputTokens).toBe(500_000);
    // flash 高峰：miss 3 *1M + hit 0.1*2M + output 9*0.5M = 3 + 0.2 + 4.5 = 7.7
    expect(u.cost).toBeCloseTo(7.7, 6);
  });

  it('同 turn/step 替换时 token 明细同步替换不累计', () => {
    let s = def.init();
    s = def.apply(s, header('deepseek-v4-flash', beijing(10), 1));
    s = def.apply(s, chunk(beijing(10), 2, 0, 0, { inputTokens: 1_000_000, outputTokens: 0 }));
    s = def.apply(s, msg(beijing(10), 3, 0, 0, { inputTokens: 1_000_000, outputTokens: 0 }));
    const u = def.view(s).byModel['deepseek-v4-flash'];
    expect(u.uncachedInputTokens).toBe(1_000_000); // 未翻倍
    expect(u.cost).toBeCloseTo(3.0, 6);
  });

  it('reasoningTokens 供诊断展示，输出已含思维链且按 outputTokens 计费', () => {
    let s = def.init();
    s = def.apply(s, header('deepseek-v4-flash', beijing(10), 1));
    s = def.apply(s, msg(beijing(10), 2, 0, 0, {
      inputTokens: 0,
      outputTokens: 500_000,
      reasoningTokens: 300_000,
    }));
    const u = def.view(s).byModel['deepseek-v4-flash'];
    expect(u.outputTokens).toBe(500_000);
    expect(u.reasoningTokens).toBe(300_000);
    expect(u.cost).toBeCloseTo(4.5, 6); // 输出 0.5M * 9 = 4.5（思维链已含在 outputTokens）
  });

  it('同 turn/step 替换时 reasoningTokens 同步替换不累计', () => {
    let s = def.init();
    s = def.apply(s, header('deepseek-v4-flash', beijing(10), 1));
    s = def.apply(s, chunk(beijing(10), 2, 0, 0, { inputTokens: 1_000_000, outputTokens: 0, reasoningTokens: 100_000 }));
    s = def.apply(s, msg(beijing(10), 3, 0, 0, { inputTokens: 1_000_000, outputTokens: 0, reasoningTokens: 0 }));
    const u = def.view(s).byModel['deepseek-v4-flash'];
    expect(u.reasoningTokens).toBe(0); // 未把 chunk 的 10 万叠加
    expect(u.cost).toBeCloseTo(3.0, 6);
  });

  it('未知模型置 hasUnknownModel 且用兜底价', () => {
    let s = def.init();
    s = def.apply(s, header('mystery-model', beijing(10), 1));
    s = def.apply(s, msg(beijing(10), 2, 0, 0, { inputTokens: 1_000_000, outputTokens: 0 }));
    const v = def.view(s);
    expect(v.totalCost).toBe(0);
    expect(v.hasUnknownModel).toBe(true);
  });

  it('assistant/message 无 usage 时忽略该事件', () => {
    let s = def.init();
    s = def.apply(s, header('deepseek-v4-flash', beijing(10), 1));
    s = def.apply(s, { type: 'assistant/message', time: beijing(10), seq: 2, data: { turn: 0, step: 0, message: { id: 'm' } } });
    expect(def.view(s).totalCost).toBe(0);
  });

  it('view 只输出 schema 字段，不含内部状态', () => {
    let s = def.init();
    s = def.apply(s, header('deepseek-v4-flash', beijing(10), 1));
    const v = def.view(s);
    expect(Object.keys(v).sort()).toEqual(['byModel', 'hasUnknownModel', 'totalCost']);
  });
});