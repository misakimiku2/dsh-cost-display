import Schema from '@deepseek-ai/schemastery';
import type { PriceBand, PriceTier } from './pricing.js';
/** Cordis 插件名。 */
declare const name = "cost-display";
/** 投影注册依赖：无 sessionProjections 则不加载。 */
declare const inject: string[];
declare const PriceBand: Schema<Schemastery.ObjectS<{
    hit: Schema<number, number>;
    miss: Schema<number, number>;
    output: Schema<number, number>;
}>, Schemastery.ObjectT<{
    hit: Schema<number, number>;
    miss: Schema<number, number>;
    output: Schema<number, number>;
}>>;
/** schemastery 配置：每模型按生效时间升序的价格档 / 峰谷开关 / 峰谷窗口 / 兜底价，均带默认值。 */
declare const Config: Schema<Schemastery.ObjectS<{
    priceTable: Schema<import("@deepseek-ai/cosmokit").Dict<({
        effectiveSince?: number | null | undefined;
        peak?: ({
            hit?: number | null | undefined;
            miss?: number | null | undefined;
            output?: number | null | undefined;
        } & import("@deepseek-ai/cosmokit").Dict) | null | undefined;
        offpeak?: ({
            hit?: number | null | undefined;
            miss?: number | null | undefined;
            output?: number | null | undefined;
        } & import("@deepseek-ai/cosmokit").Dict) | null | undefined;
    } & import("@deepseek-ai/cosmokit").Dict)[], string>, import("@deepseek-ai/cosmokit").Dict<Schemastery.ObjectT<{
        effectiveSince: Schema<number, number>;
        peak: Schema<Schemastery.ObjectS<{
            hit: Schema<number, number>;
            miss: Schema<number, number>;
            output: Schema<number, number>;
        }>, Schemastery.ObjectT<{
            hit: Schema<number, number>;
            miss: Schema<number, number>;
            output: Schema<number, number>;
        }>>;
        offpeak: Schema<Schemastery.ObjectS<{
            hit: Schema<number, number>;
            miss: Schema<number, number>;
            output: Schema<number, number>;
        }>, Schemastery.ObjectT<{
            hit: Schema<number, number>;
            miss: Schema<number, number>;
            output: Schema<number, number>;
        }>>;
    }>[], string>>;
    peakEnabled: Schema<import("@deepseek-ai/cosmokit").Dict<boolean, string>, import("@deepseek-ai/cosmokit").Dict<boolean, string>>;
    peakWindows: Schema<[(number | undefined)?, (number | undefined)?, ...any[]][], [(number | undefined)?, (number | undefined)?, ...any[]][]>;
    fallbackPrice: Schema<Schemastery.ObjectS<{
        hit: Schema<number, number>;
        miss: Schema<number, number>;
        output: Schema<number, number>;
    }>, Schemastery.ObjectT<{
        hit: Schema<number, number>;
        miss: Schema<number, number>;
        output: Schema<number, number>;
    }>>;
}>, Schemastery.ObjectT<{
    priceTable: Schema<import("@deepseek-ai/cosmokit").Dict<({
        effectiveSince?: number | null | undefined;
        peak?: ({
            hit?: number | null | undefined;
            miss?: number | null | undefined;
            output?: number | null | undefined;
        } & import("@deepseek-ai/cosmokit").Dict) | null | undefined;
        offpeak?: ({
            hit?: number | null | undefined;
            miss?: number | null | undefined;
            output?: number | null | undefined;
        } & import("@deepseek-ai/cosmokit").Dict) | null | undefined;
    } & import("@deepseek-ai/cosmokit").Dict)[], string>, import("@deepseek-ai/cosmokit").Dict<Schemastery.ObjectT<{
        effectiveSince: Schema<number, number>;
        peak: Schema<Schemastery.ObjectS<{
            hit: Schema<number, number>;
            miss: Schema<number, number>;
            output: Schema<number, number>;
        }>, Schemastery.ObjectT<{
            hit: Schema<number, number>;
            miss: Schema<number, number>;
            output: Schema<number, number>;
        }>>;
        offpeak: Schema<Schemastery.ObjectS<{
            hit: Schema<number, number>;
            miss: Schema<number, number>;
            output: Schema<number, number>;
        }>, Schemastery.ObjectT<{
            hit: Schema<number, number>;
            miss: Schema<number, number>;
            output: Schema<number, number>;
        }>>;
    }>[], string>>;
    peakEnabled: Schema<import("@deepseek-ai/cosmokit").Dict<boolean, string>, import("@deepseek-ai/cosmokit").Dict<boolean, string>>;
    peakWindows: Schema<[(number | undefined)?, (number | undefined)?, ...any[]][], [(number | undefined)?, (number | undefined)?, ...any[]][]>;
    fallbackPrice: Schema<Schemastery.ObjectS<{
        hit: Schema<number, number>;
        miss: Schema<number, number>;
        output: Schema<number, number>;
    }>, Schemastery.ObjectT<{
        hit: Schema<number, number>;
        miss: Schema<number, number>;
        output: Schema<number, number>;
    }>>;
}>>;
type ConfigT = {
    priceTable: Record<string, PriceTier[]>;
    peakEnabled: Record<string, boolean>;
    peakWindows: Array<[number, number]>;
    fallbackPrice: Partial<PriceBand>;
};
/**
 * 注册 costUsage 会话投影，并把价格配置暴露为 settings 命名空间。
 * 设置页改价后，投影通过 getter 取到新配置，后续请求自动按新价计费。
 * 同时挂载自动同步：模型设置页新增/修改模型后，自动把缺失模型补进价格表。
 * @param ctx - 携带 sessionProjections / settings 服务的上下文。
 * @param config - 经 schemastery 校验并应用默认值的插件配置。
 */
declare function apply(ctx: {
    inject(inject: string[], callback: (sctx: any) => void): unknown;
    get(service: string): any;
    on(event: string, listener: (...args: any[]) => void): void;
    effect(callback: () => () => void): unknown;
    logger?: {
        warn?(...args: any[]): void;
    };
    sessionProjections: {
        register(def: unknown): void;
    };
}, config: ConfigT): void;
export { apply, Config, inject, name };
