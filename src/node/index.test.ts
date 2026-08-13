import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { defaultCostConfig } from './pricing.js';
import { apply, inject, name, Config } from './index.js';

function fakeCtx() {
  const register = vi.fn();
  const injectFn = vi.fn();
  const listeners: Record<string, (...args: any[]) => void> = {};
  const ctx = {
    sessionProjections: { register },
    inject: injectFn,
    get: vi.fn(() => undefined),
    on: vi.fn((event: string, listener: (...args: any[]) => void) => {
      listeners[event] = listener;
    }),
    effect: vi.fn(),
    logger: { warn: vi.fn() },
    _register: register,
    _inject: injectFn,
    _listeners: listeners,
  };
  return ctx;
}

/** 模拟 settings.register 返回的 scope：get 读当前值，update 做浅层 merge。 */
function fakeScope(scopeValue: any) {
  return {
    get: () => scopeValue,
    watch: vi.fn(),
    update: vi.fn(async (patch: any) => {
      Object.assign(scopeValue.priceTable, patch.priceTable);
    }),
  };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('dsh-cost-display host plugin', () => {
  it('declares the sessionProjections injection', () => {
    expect(inject).toEqual(['sessionProjections']);
  });

  it('names the plugin cost-display', () => {
    expect(name).toBe('cost-display');
  });

  it('exposes a schemastery Config', () => {
    expect(Config).toBeTruthy();
  });

  it('registers the costUsage projection on apply', () => {
    const ctx = fakeCtx();
    apply(ctx as any, defaultCostConfig());
    expect(ctx.sessionProjections.register).toHaveBeenCalledTimes(1);
    const def = ctx.sessionProjections.register.mock.calls[0][0];
    expect(def.key).toBe('costUsage');
    expect(typeof def.apply).toBe('function');
    expect(typeof def.view).toBe('function');
  });

  it('registers the cost-display settings namespace for the settings page', () => {
    const ctx = fakeCtx();
    apply(ctx as any, defaultCostConfig());
    expect(ctx.inject).toHaveBeenCalledTimes(1);
    const [injectName, callback] = ctx.inject.mock.calls[0];
    expect(injectName).toEqual(['settings']);
    const register = vi.fn(() => ({ get: () => defaultCostConfig(), watch: vi.fn() }));
    const sctx = { settings: { register } };
    callback(sctx);
    expect(register).toHaveBeenCalledTimes(1);
    const [ns, schema, options] = register.mock.calls[0];
    expect(ns).toBe('cost-display');
    expect(schema).toBe(Config);
    expect(options.base).toEqual(defaultCostConfig());
  });

  it('foldable: registering then applying a usage event yields a cost', () => {
    const ctx = fakeCtx();
    apply(ctx as any, defaultCostConfig());
    const def = ctx.sessionProjections.register.mock.calls[0][0];
    // 2026-08-10 12:00 北京时间 = 04:00 UTC（涨价前）
    const before = Date.UTC(2026, 7, 10, 4, 0, 0);
    let state = def.init();
    state = def.apply(state, { type: 'request/header', time: before, data: { header: { config: { model: 'deepseek-v4-flash' } } } });
    state = def.apply(state, { type: 'assistant/message', time: before, data: { turn: 0, step: 0, usage: { inputTokens: 1_000_000, outputTokens: 1_000_000 } } });
    const view = def.view(state);
    // 旧价：miss 1 元/百万 * 1000k 输入 + output 2 元/百万 * 1000k 输出 = 3 元
    expect(view.totalCost).toBeCloseTo(3, 6);
    expect(view.byModel['deepseek-v4-flash'].cost).toBeCloseTo(3, 6);
  });

  it('auto-syncs missing models from provider namespaces into the price table on startup', async () => {
    const ctx = fakeCtx();
    ctx.get.mockImplementation((svc: string) =>
      svc === 'llm' ? { listConfigurableProviders: () => [{ settingsNs: 'llm-deepseek' }] } : undefined,
    );
    const scopeValue = { ...defaultCostConfig(), priceTable: {} };
    const scope = fakeScope(scopeValue);
    const settings = {
      register: vi.fn(() => scope),
      get: (ns: string) =>
        ns === 'llm-deepseek' ? { models: [{ id: 'deepseek-v4-flash' }, { id: 'third-party-model' }] } : undefined,
      describe: vi.fn(() => []),
    };
    apply(ctx as any, defaultCostConfig());
    const [injectName, callback] = ctx.inject.mock.calls[0];
    callback({ settings });
    await vi.runAllTimersAsync();
    expect(scope.update).toHaveBeenCalledTimes(1);
    const patch = scope.update.mock.calls[0][0];
    expect(Object.keys(patch.priceTable).sort()).toEqual(['deepseek-v4-flash', 'third-party-model']);
    expect(patch.priceTable['third-party-model'][0].peak).toEqual({ hit: 0, miss: 0, output: 0 });
  });

  it('auto-sync does not overwrite existing model pricing', async () => {
    const ctx = fakeCtx();
    ctx.get.mockImplementation((svc: string) =>
      svc === 'llm' ? { listConfigurableProviders: () => [{ settingsNs: 'llm-deepseek' }] } : undefined,
    );
    const existing = defaultCostConfig().priceTable['deepseek-v4-flash'];
    const scopeValue = { ...defaultCostConfig() };
    const scope = fakeScope(scopeValue);
    const settings = {
      register: vi.fn(() => scope),
      get: (ns: string) =>
        ns === 'llm-deepseek' ? { models: [{ id: 'deepseek-v4-flash' }, { id: 'new-model' }] } : undefined,
      describe: vi.fn(() => []),
    };
    apply(ctx as any, defaultCostConfig());
    const [injectName, callback] = ctx.inject.mock.calls[0];
    callback({ settings });
    await vi.runAllTimersAsync();
    expect(scope.update).toHaveBeenCalledTimes(1);
    const patch = scope.update.mock.calls[0][0];
    expect(patch.priceTable['deepseek-v4-flash']).toBeUndefined();
    expect(patch.priceTable['new-model']).toBeTruthy();
    expect(scopeValue.priceTable['deepseek-v4-flash']).toEqual(existing);
  });

  it('auto-sync ignores cost-display namespace changes to avoid loops', async () => {
    const ctx = fakeCtx();
    ctx.get.mockImplementation((svc: string) =>
      svc === 'llm' ? { listConfigurableProviders: () => [{ settingsNs: 'llm-deepseek' }] } : undefined,
    );
    const scopeValue = { ...defaultCostConfig(), priceTable: {} };
    const scope = fakeScope(scopeValue);
    const settings = {
      register: vi.fn(() => scope),
      get: (ns: string) =>
        ns === 'llm-deepseek' ? { models: [{ id: 'm1' }] } : undefined,
      describe: vi.fn(() => []),
    };
    apply(ctx as any, defaultCostConfig());
    const [injectName, callback] = ctx.inject.mock.calls[0];
    callback({ settings });
    await vi.runAllTimersAsync();
    const before = scope.update.mock.calls.length;
    // 模拟 cost-display 自身写入触发的事件，不应再次触发同步。
    ctx._listeners['settings/updated']?.('cost-display');
    await vi.runAllTimersAsync();
    expect(scope.update.mock.calls.length).toBe(before);
  });

  it('auto-sync reacts to provider namespace settings changes', async () => {
    const ctx = fakeCtx();
    ctx.get.mockImplementation((svc: string) =>
      svc === 'llm' ? { listConfigurableProviders: () => [{ settingsNs: 'llm-deepseek' }] } : undefined,
    );
    const scopeValue = { ...defaultCostConfig(), priceTable: {} };
    const scope = fakeScope(scopeValue);
    const settings = {
      register: vi.fn(() => scope),
      get: (ns: string) =>
        ns === 'llm-deepseek' ? { models: [{ id: 'm1' }] } : undefined,
      describe: vi.fn(() => []),
    };
    apply(ctx as any, defaultCostConfig());
    const [injectName, callback] = ctx.inject.mock.calls[0];
    callback({ settings });
    await vi.runAllTimersAsync();
    const before = scope.update.mock.calls.length;
    // 模型设置页新增模型 → llm-deepseek 命名空间变化 → 触发同步。
    settings.get = (ns: string) => (ns === 'llm-deepseek' ? { models: [{ id: 'm1' }, { id: 'm2' }] } : undefined);
    ctx._listeners['settings/updated']?.('llm-deepseek');
    await vi.runAllTimersAsync();
    expect(scope.update.mock.calls.length).toBe(before + 1);
    const patch = scope.update.mock.calls[before][0];
    expect(patch.priceTable['m2']).toBeTruthy();
  });

  it('auto-sync falls back to describe() scanning when llm is unavailable', async () => {
    const ctx = fakeCtx();
    const scopeValue = { ...defaultCostConfig(), priceTable: {} };
    const scope = fakeScope(scopeValue);
    const settings = {
      register: vi.fn(() => scope),
      get: (ns: string) =>
        ns === 'llm-pi-ai' ? { models: [{ id: 'pi-model' }] } : undefined,
      describe: vi.fn(() => [{ ns: 'llm-pi-ai', value: { models: [{ id: 'pi-model' }] } }]),
    };
    apply(ctx as any, defaultCostConfig());
    const [injectName, callback] = ctx.inject.mock.calls[0];
    callback({ settings });
    await vi.runAllTimersAsync();
    expect(scope.update).toHaveBeenCalledTimes(1);
    const patch = scope.update.mock.calls[0][0];
    expect(patch.priceTable['pi-model']).toBeTruthy();
  });
});