import { describe, it, expect } from 'vitest';
import { computePriceTableAdditions } from './model-sync.js';
import type { PriceTier } from './pricing.js';

const existing: Record<string, PriceTier[]> = {
  'deepseek-v4-flash': [{ effectiveSince: 0, peak: { hit: 1, miss: 1, output: 2 }, offpeak: { hit: 1, miss: 1, output: 2 } }],
};

describe('computePriceTableAdditions', () => {
  it('returns empty when every model already exists', () => {
    const additions = computePriceTableAdditions(existing, ['deepseek-v4-flash'], { hit: 0, miss: 0, output: 0 });
    expect(additions).toEqual({});
  });

  it('adds missing models with fallback pricing', () => {
    const additions = computePriceTableAdditions(existing, ['deepseek-v4-flash', 'third-party-model'], {
      hit: 0.1,
      miss: 2,
      output: 4,
    });
    expect(Object.keys(additions)).toEqual(['third-party-model']);
    expect(additions['third-party-model']).toEqual([
      {
        effectiveSince: 0,
        peak: { hit: 0.1, miss: 2, output: 4 },
        offpeak: { hit: 0.1, miss: 2, output: 4 },
      },
    ]);
  });

  it('falls back to zero when fallback fields are absent', () => {
    const additions = computePriceTableAdditions({}, ['m1'], {});
    expect(additions['m1']).toEqual([
      { effectiveSince: 0, peak: { hit: 0, miss: 0, output: 0 }, offpeak: { hit: 0, miss: 0, output: 0 } },
    ]);
  });

  it('skips empty ids and models already present with a non-empty tier list', () => {
    const additions = computePriceTableAdditions(existing, ['', 'deepseek-v4-flash', 'm2'], {});
    expect(Object.keys(additions)).toEqual(['m2']);
  });

  it('does not overwrite an existing model even if its tiers are empty', () => {
    const withEmpty = { 'm-empty': [] };
    const additions = computePriceTableAdditions(withEmpty, ['m-empty'], { hit: 1, miss: 1, output: 1 });
    expect(additions).toEqual({});
  });
});
