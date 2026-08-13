import { describe, expect, it } from 'vitest';
import { costForRequest, isPeak, beijingHour } from './pricing.js';
import type { CostConfig, PriceBand } from './pricing.js';

// 北京时间 = UTC+8。newPriceSince = 2026-08-17 00:00 北京时间
const NEW_PRICE_SINCE = Date.UTC(2026, 7, 16, 16, 0, 0);

// 构造"北京当地时间 YYYY-MM-DD HH:00"对应的时间戳
function beijing(hour: number, day = 17, month = 7, year = 2026): number {
  return Date.UTC(year, month, day, hour, 0, 0) - 8 * 3600e3;
}

const flash: PriceBand = { hit: 0.02, miss: 1, output: 2 };
const flashNewPeak: PriceBand = { hit: 0.1, miss: 3, output: 9 };
const flashNewOffpeak: PriceBand = { hit: 0.05, miss: 1.5, output: 4.5 };
const pro: PriceBand = { hit: 0.025, miss: 3, output: 6 };
const proNewPeak: PriceBand = { hit: 0.3, miss: 9, output: 27 };
const proNewOffpeak: PriceBand = { hit: 0.15, miss: 4.5, output: 13.5 };

const cfg: CostConfig = {
  priceTable: {
    'deepseek-v4-flash': [
      { effectiveSince: 0, peak: flash, offpeak: flash },
      { effectiveSince: NEW_PRICE_SINCE, peak: flashNewPeak, offpeak: flashNewOffpeak },
    ],
    'deepseek-v4-pro': [
      { effectiveSince: 0, peak: pro, offpeak: pro },
      { effectiveSince: NEW_PRICE_SINCE, peak: proNewPeak, offpeak: proNewOffpeak },
    ],
  },
  peakWindows: [[9, 12], [14, 18]],
  fallbackPrice: { hit: 0, miss: 0, output: 0 },
};

describe('costForRequest', () => {
  it('8/17 之前用旧价（flash 未命中输入 1M → 1 元）', () => {
    const r = costForRequest(
      { model: 'deepseek-v4-flash', uncachedInputTokens: 1_000_000, outputTokens: 0, ts: beijing(10, 15) },
      cfg,
    );
    expect(r.cost).toBeCloseTo(1.0, 6);
    expect(r.known).toBe(true);
  });

  it('8/17 之后高峰时段用新高价（flash 未命中 1M → 3 元）', () => {
    const r = costForRequest(
      { model: 'deepseek-v4-flash', uncachedInputTokens: 1_000_000, outputTokens: 0, ts: beijing(10) },
      cfg,
    );
    expect(r.cost).toBeCloseTo(3.0, 6);
  });

  it('8/17 之后空闲时段用新空闲价（flash 输出 1M → 4.5 元）', () => {
    const r = costForRequest(
      { model: 'deepseek-v4-flash', uncachedInputTokens: 0, outputTokens: 1_000_000, ts: beijing(13) },
      cfg,
    );
    expect(r.cost).toBeCloseTo(4.5, 6);
  });

  it('缓存命中输入按命中价计（flash 命中 1M 高峰 → 0.1 元）', () => {
    const r = costForRequest(
      { model: 'deepseek-v4-flash', uncachedInputTokens: 0, cacheReadTokens: 1_000_000, outputTokens: 0, ts: beijing(10) },
      cfg,
    );
    expect(r.cost).toBeCloseTo(0.1, 6);
  });

  it('缓存写入按未命中价计（flash 写入 1M 高峰 → 3 元）', () => {
    const r = costForRequest(
      { model: 'deepseek-v4-flash', uncachedInputTokens: 0, cacheWriteTokens: 1_000_000, outputTokens: 0, ts: beijing(10) },
      cfg,
    );
    expect(r.cost).toBeCloseTo(3.0, 6);
  });

  it('pro 模型用 pro 价格（pro 输出 1M 高峰 → 27 元）', () => {
    const r = costForRequest(
      { model: 'deepseek-v4-pro', uncachedInputTokens: 0, outputTokens: 1_000_000, ts: beijing(14) },
      cfg,
    );
    expect(r.cost).toBeCloseTo(27.0, 6);
  });

  it('未知模型用兜底价且 known=false', () => {
    const r = costForRequest(
      { model: 'some-unknown-model', uncachedInputTokens: 1_000_000, outputTokens: 0, ts: beijing(10) },
      cfg,
    );
    expect(r.cost).toBe(0);
    expect(r.known).toBe(false);
  });

  it('混合桶累计（flash 高峰：未命中0.5M + 命中0.5M + 输出0.1M）', () => {
    const r = costForRequest(
      { model: 'deepseek-v4-flash', uncachedInputTokens: 500_000, cacheReadTokens: 500_000, outputTokens: 100_000, ts: beijing(10) },
      cfg,
    );
    expect(r.cost).toBeCloseTo(0.5 * 3 + 0.5 * 0.1 + 0.1 * 9, 6);
  });
});

describe('价格时间线支持多次调价', () => {
  // 未来 2026-09-01 00:00 北京时间再次调价
  const SECOND_SINCE = Date.UTC(2026, 7, 31, 16, 0, 0);
  const secondPeak: PriceBand = { hit: 0.2, miss: 6, output: 18 };
  const secondOffpeak: PriceBand = { hit: 0.1, miss: 3, output: 9 };
  const multi: CostConfig = {
    priceTable: {
      'deepseek-v4-flash': [
        { effectiveSince: 0, peak: flash, offpeak: flash },
        { effectiveSince: NEW_PRICE_SINCE, peak: flashNewPeak, offpeak: flashNewOffpeak },
        { effectiveSince: SECOND_SINCE, peak: secondPeak, offpeak: secondOffpeak },
      ],
    },
    peakWindows: cfg.peakWindows,
    fallbackPrice: cfg.fallbackPrice,
  };

  it('ts 早于首档生效时间时回退到首档', () => {
    const oneTier: CostConfig = {
      priceTable: {
        'deepseek-v4-flash': [{ effectiveSince: NEW_PRICE_SINCE, peak: flashNewPeak, offpeak: flashNewOffpeak }],
      },
      peakWindows: cfg.peakWindows,
      fallbackPrice: cfg.fallbackPrice,
    };
    const r = costForRequest({ model: 'deepseek-v4-flash', uncachedInputTokens: 1_000_000, outputTokens: 0, ts: beijing(10, 15) }, oneTier);
    expect(r.cost).toBeCloseTo(3.0, 6); // 8/15 早于首档(8/17) → 回退首档高峰 3 元
  });

  it('三次调价：8/17 前旧价、8/17 后新价、9/1 后再次调价', () => {
    const t1 = costForRequest({ model: 'deepseek-v4-flash', uncachedInputTokens: 1_000_000, outputTokens: 0, ts: beijing(10, 15) }, multi);
    expect(t1.cost).toBeCloseTo(1.0, 6); // 旧价 miss 1 元
    const t2 = costForRequest({ model: 'deepseek-v4-flash', uncachedInputTokens: 1_000_000, outputTokens: 0, ts: beijing(10, 20) }, multi);
    expect(t2.cost).toBeCloseTo(3.0, 6); // 8/17 高峰 3 元
    const t3peak = costForRequest({ model: 'deepseek-v4-flash', uncachedInputTokens: 1_000_000, outputTokens: 0, ts: beijing(10, 1, 8) }, multi);
    expect(t3peak.cost).toBeCloseTo(6.0, 6); // 9/1 高峰 6 元
    const t3off = costForRequest({ model: 'deepseek-v4-flash', uncachedInputTokens: 1_000_000, outputTokens: 0, ts: beijing(13, 1, 8) }, multi);
    expect(t3off.cost).toBeCloseTo(3.0, 6); // 9/1 低谷 3 元
  });
});

describe('峰谷边界（8/17 之后）', () => {
  it.each([
    [9, true],   // 09:00 高峰开始
    [11, true],
    [12, false], // 12:00 空闲
    [13, false],
    [14, true],  // 14:00 高峰开始
    [17, true],
    [18, false], // 18:00 空闲
    [23, false],
  ])('北京 %02d:00 → 高峰=%s', (hour, peak) => {
    expect(isPeak(beijing(hour), cfg.peakWindows)).toBe(peak);
  });
});

describe('峰谷开关（peakEnabled）', () => {
  it('关闭峰谷：低谷时段也按高峰价计费（flash miss 1M → 3 元）', () => {
    const offCfg: CostConfig = { ...cfg, peakEnabled: { 'deepseek-v4-flash': false } };
    const r = costForRequest(
      { model: 'deepseek-v4-flash', uncachedInputTokens: 1_000_000, outputTokens: 0, ts: beijing(13) },
      offCfg,
    );
    expect(r.cost).toBeCloseTo(3.0, 6); // 13:00 低谷但关闭峰谷 → 高峰价 3 元
  });

  it('开启峰谷：低谷时段按低谷价计费（flash miss 1M → 1.5 元）', () => {
    const onCfg: CostConfig = { ...cfg, peakEnabled: { 'deepseek-v4-flash': true } };
    const r = costForRequest(
      { model: 'deepseek-v4-flash', uncachedInputTokens: 1_000_000, outputTokens: 0, ts: beijing(13) },
      onCfg,
    );
    expect(r.cost).toBeCloseTo(1.5, 6);
  });

  it('未配置 peakEnabled 的模型默认启用峰谷', () => {
    const r = costForRequest(
      { model: 'deepseek-v4-flash', uncachedInputTokens: 1_000_000, outputTokens: 0, ts: beijing(13) },
      cfg, // cfg 无 peakEnabled 字段
    );
    expect(r.cost).toBeCloseTo(1.5, 6);
  });

  it('关闭峰谷时高峰时段仍按高峰价计费', () => {
    const offCfg: CostConfig = { ...cfg, peakEnabled: { 'deepseek-v4-flash': false } };
    const r = costForRequest(
      { model: 'deepseek-v4-flash', uncachedInputTokens: 1_000_000, outputTokens: 0, ts: beijing(10) },
      offCfg,
    );
    expect(r.cost).toBeCloseTo(3.0, 6);
  });
});

describe('beijingHour', () => {
  it('UTC+8 无夏令时，返回北京整点', () => {
    expect(beijingHour(beijing(10))).toBe(10);
    expect(beijingHour(beijing(0))).toBe(0);
  });
});