import Schema from '@deepseek-ai/schemastery';
import { createCostUsageProjection } from './cost-projection.js';
import { computePriceTableAdditions } from './model-sync.js';
import { DEFAULT_PEAK_WINDOWS, DEFAULT_PRICE_TABLE } from './pricing.js';
import type { CostConfig, PriceBand, PriceTier } from './pricing.js';

/** Cordis 插件名。 */
const name = 'cost-display';

/** 投影注册依赖：无 sessionProjections 则不加载。 */
const inject = ['sessionProjections'];

const PriceBand = Schema.object({
  hit: Schema.number().min(0).default(0),
  miss: Schema.number().min(0).default(0),
  output: Schema.number().min(0).default(0),
});

const PriceTierSchema = Schema.object({
  effectiveSince: Schema.number().min(0),
  peak: PriceBand,
  offpeak: PriceBand,
});

/** schemastery 配置：每模型按生效时间升序的价格档 / 峰谷开关 / 峰谷窗口 / 兜底价，均带默认值。 */
const Config = Schema.object({
  priceTable: Schema.dict(Schema.array(PriceTierSchema)).default(DEFAULT_PRICE_TABLE),
  peakEnabled: Schema.dict(Schema.boolean()).default({}),
  peakWindows: Schema.array(Schema.tuple([Schema.natural(), Schema.natural()])).default(DEFAULT_PEAK_WINDOWS),
  fallbackPrice: PriceBand.default({ hit: 0, miss: 0, output: 0 }),
});

type ConfigT = {
  priceTable: Record<string, PriceTier[]>;
  peakEnabled: Record<string, boolean>;
  peakWindows: Array<[number, number]>;
  fallbackPrice: Partial<PriceBand>;
};

/** 将插件配置归一化为价格模块的 CostConfig。 */
function normalizeConfig(config: ConfigT): CostConfig {
  return {
    priceTable: config.priceTable,
    peakEnabled: config.peakEnabled,
    peakWindows: config.peakWindows,
    fallbackPrice: config.fallbackPrice,
  };
}

/** 设置命名空间：前端设置页通过它读写价格配置。 */
const SETTINGS_NAMESPACE = 'cost-display';

/**
 * 注册 costUsage 会话投影，并把价格配置暴露为 settings 命名空间。
 * 设置页改价后，投影通过 getter 取到新配置，后续请求自动按新价计费。
 * 同时挂载自动同步：模型设置页新增/修改模型后，自动把缺失模型补进价格表。
 * @param ctx - 携带 sessionProjections / settings 服务的上下文。
 * @param config - 经 schemastery 校验并应用默认值的插件配置。
 */
function apply(
  ctx: {
    inject(inject: string[], callback: (sctx: any) => void): unknown;
    get(service: string): any;
    on(event: string, listener: (...args: any[]) => void): void;
    effect(callback: () => () => void): unknown;
    logger?: { warn?(...args: any[]): void };
    sessionProjections: { register(def: unknown): void };
  },
  config: ConfigT,
): void {
  let current = () => normalizeConfig(config);
  ctx.inject(['settings'], (sctx) => {
    const scope = sctx.settings.register(SETTINGS_NAMESPACE, Config, { base: config });
    current = () => normalizeConfig(scope.get());
    scope.watch(() => {});
    setupModelSync(ctx, sctx, scope);
  });
  ctx.sessionProjections.register(createCostUsageProjection(current));
}

/**
 * 自动同步模型列表：从 provider 命名空间收集模型 id，把缺失模型补进
 * cost-display 价格表（以兜底价为初始价），不覆盖用户已配置的定价。
 * 触发时机：插件启动后延迟执行，以及任意 settings 命名空间变更时。
 */
function setupModelSync(
  ctx: {
    get(service: string): any;
    on(event: string, listener: (...args: any[]) => void): void;
    effect(callback: () => () => void): unknown;
    logger?: { warn?(...args: any[]): void };
  },
  sctx: { settings: { get(ns: string): any; describe(options?: any): any[] } },
  scope: { get(): ConfigT; update(patch: Record<string, unknown>): Promise<unknown> },
): void {
  /** 收集所有 provider 命名空间中的模型 id。 */
  const collectModelIds = (): Set<string> => {
    const ids = new Set<string>();
    const namespaces = new Set<string>();
    const llm = ctx.get('llm');
    if (llm && typeof llm.listConfigurableProviders === 'function') {
      for (const p of llm.listConfigurableProviders()) {
        if (p && typeof p.settingsNs === 'string' && p.settingsNs.length > 0) namespaces.add(p.settingsNs);
      }
    }
    // 兜底：llm 目录不可用时，扫描所有已注册命名空间，凡带 models 数组者纳入。
    if (namespaces.size === 0) {
      for (const view of sctx.settings.describe()) {
        if (view && typeof view.ns === 'string' && view.value && Array.isArray(view.value.models)) {
          namespaces.add(view.ns);
        }
      }
    }
    for (const ns of namespaces) {
      const value = sctx.settings.get(ns);
      if (value && Array.isArray(value.models)) {
        for (const m of value.models) {
          if (m && typeof m.id === 'string' && m.id.length > 0) ids.add(m.id);
        }
      }
    }
    return ids;
  };

  const sync = async (): Promise<void> => {
    try {
      const ids = collectModelIds();
      if (ids.size === 0) return;
      const current = scope.get();
      const additions = computePriceTableAdditions(current.priceTable, ids, current.fallbackPrice);
      if (Object.keys(additions).length > 0) {
        await scope.update({ priceTable: additions });
      }
    } catch (error) {
      ctx.logger?.warn?.('[cost-display] 模型列表自动同步失败', error);
    }
  };

  // 启动后延迟执行，确保 provider 命名空间已注册。
  const t1 = setTimeout(() => void sync(), 0);
  const t2 = setTimeout(() => void sync(), 500);
  // 监听 settings 变更：任何命名空间变化都可能带来模型增删；忽略自身写入避免循环。
  ctx.on('settings/updated', (ns: string) => {
    if (ns === SETTINGS_NAMESPACE) return;
    void sync();
  });
  // 插件卸载时清理定时器。
  ctx.effect(() => () => {
    clearTimeout(t1);
    clearTimeout(t2);
  });
}

export { apply, Config, inject, name };