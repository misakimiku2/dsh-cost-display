window.__ModuleLoader__.load({
	id: "dsh-cost-display",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		const React = require("react");
		const { jsx, jsxs } = require("react/jsx-runtime");
		const { bindSnapshotSelector } = require("@deepseek-ai/dsh-client-web-react");

		/** 依赖 slots（费用行）与 settingsScope（设置页）。 */
		const inject = ["slots", "settingsScope"];

		const STYLE_ID = "dsh-cost-display/CostLine";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(STYLE_ID) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-cost-display";
			tag.dataset.pluginCss = STYLE_ID;
			tag.textContent = [
				".dsh-cost-display-wrap{position:relative;box-sizing:border-box;width:100%;padding:4px calc(var(--dsh-composer-side-clearance) + 16px) 0px;text-align:center}",
				".dsh-cost-display-line{display:inline;color:var(--dsw-alias-label-tertiary);white-space:nowrap;font-size:12px;line-height:20px;overflow:hidden;text-overflow:ellipsis;cursor:default}",
				".dsh-cost-display-pop{position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);z-index:100;min-width:230px;box-sizing:border-box;border:1px solid var(--dsw-alias-border-inverted);background:var(--dsw-specific-menu);box-shadow:var(--dsw-shadow-lv3);color:var(--dsw-alias-label-secondary);border-radius:12px;padding:12px;font-size:12px;line-height:20px;cursor:default;text-align:left;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .12s ease,visibility .12s ease}",
				".dsh-cost-display-wrap:hover .dsh-cost-display-pop,.dsh-cost-display-wrap:focus-within .dsh-cost-display-pop{opacity:1;visibility:visible;pointer-events:auto}",
				".dsh-cost-display-popTitle{color:var(--dsw-alias-label-tertiary);font-weight:600;margin-bottom:2px}",
				".dsh-cost-display-model{color:var(--dsw-alias-label-primary);font-weight:500;margin-top:6px}",
				".dsh-cost-display-row{display:flex;justify-content:space-between;gap:12px;padding:1px 0}",
				".dsh-cost-display-rowDt{color:var(--dsw-alias-label-secondary)}",
				".dsh-cost-display-rowDd{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary);margin:0}",
				".dsh-cost-display-money{opacity:.6}",
				".dsh-cost-display-total{display:flex;justify-content:space-between;gap:12px;border-top:1px solid var(--dsw-alias-border-l3);margin-top:6px;padding-top:6px;font-weight:600}",
				".dsh-cost-display-totalMoney{font-size:16px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary);margin:0}",
				".dsh-cost-display-note{color:var(--dsw-alias-label-tertiary);margin-top:4px}"
			].join("\n");
			document.head.appendChild(tag);
		}

		const SETTINGS_STYLE_ID = "dsh-cost-display/CostSettings";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(SETTINGS_STYLE_ID) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-cost-display";
			tag.dataset.pluginCss = SETTINGS_STYLE_ID;
			tag.textContent = [
				".cost-settings-section{box-sizing:border-box;width:100%;max-width:820px;padding:24px 28px 40px}",
				".cost-settings-title{margin:0 0 4px;color:var(--dsw-alias-label-primary);font-size:18px;font-weight:600;line-height:1.4}",
				".cost-settings-intro{margin:0 0 20px;color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:1.6}",
				".cost-settings-syncNote{margin:-12px 0 20px;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:1.6}",
				".cost-settings-notice{margin:0 0 16px;color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:1.5}",
				".cost-settings-saved{margin:0 0 16px;color:var(--dsw-alias-state-success-primary);font-size:12px;line-height:1.5}",
				".cost-settings-error{margin:0 0 16px;color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:1.5}",
				".cost-settings-block{margin-bottom:28px}",
				".cost-settings-blockTitle{margin:0 0 12px;color:var(--dsw-alias-label-primary);font-size:14px;font-weight:600;line-height:1.4}",
				".cost-settings-model{border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:12px 16px;margin-bottom:12px;background:var(--dsw-alias-bg-layer-3)}",
				".cost-settings-modelHead{display:flex;align-items:center;gap:8px;margin-bottom:4px}",
				".cost-settings-modelName{flex:1;min-width:0;border:1px solid transparent;background:transparent;font:inherit;color:var(--dsw-alias-label-primary);font-size:13px;font-weight:600;border-radius:6px;padding:4px 8px;line-height:1.5}",
				".cost-settings-modelName:focus-visible{border-color:var(--dsw-alias-brand-primary);outline:none;background:var(--dsw-alias-bg-layer-3)}",
				".cost-settings-tier{border-top:1px solid var(--dsw-alias-border-l2);padding:10px 0}",
				".cost-settings-tierHead{display:flex;align-items:center;gap:8px;margin-bottom:8px}",
				".cost-settings-tierTag{color:var(--dsw-alias-label-tertiary);font-size:12px;font-weight:500}",
				".cost-settings-badge{white-space:nowrap;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-secondary);border-radius:999px;padding:1px 8px;font-size:11px;font-weight:500;line-height:17px}",
				".cost-settings-dateWrap{position:relative;display:inline-block}",
				".cost-settings-date{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);height:28px;font:inherit;color:var(--dsw-alias-label-primary);border-radius:6px;padding:0 8px;font-size:12px;line-height:1.5;cursor:pointer;text-align:left;min-width:118px}",
				".cost-settings-dateIcon{flex:none;color:var(--dsw-alias-label-secondary)}",
				".cost-settings-dateText{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
				".cost-settings-date:focus-visible{border-color:var(--dsw-alias-brand-primary);outline:none}",
				".cost-settings-date:disabled{cursor:default;color:var(--dsw-alias-label-tertiary)}",
				".cost-settings-datePop{position:fixed;z-index:120;box-sizing:border-box;width:252px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l2);box-shadow:var(--dsw-shadow-lv3);border-radius:12px;padding:12px}",
				".cost-settings-dateHead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}",
				".cost-settings-dateNav{width:24px;height:24px;border:none;background:none;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:16px;line-height:1;border-radius:6px;padding:0}",
				".cost-settings-dateNav:hover:not(:disabled){color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-module-platform)}",
				".cost-settings-dateNav:disabled{cursor:default;color:var(--dsw-alias-label-tertiary)}",
				".cost-settings-dateTitle{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:500}",
				".cost-settings-dateGrid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}",
				".cost-settings-dateDow{color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:24px;text-align:center}",
				".cost-settings-dateCell{height:28px;border:none;background:none;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;border-radius:6px;cursor:pointer;padding:0}",
				".cost-settings-dateCell:hover:not(:disabled){background:var(--dsw-alias-bg-module-platform)}",
				".cost-settings-dateCell:disabled{cursor:default}",
				".cost-settings-dateEmpty{height:28px}",
				".cost-settings-dateToday{color:var(--dsw-alias-brand-primary);font-weight:600}",
				".cost-settings-dateSelected{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-foreground);font-weight:600}",
				".cost-settings-dateSelected:hover:not(:disabled){background:var(--dsw-alias-brand-primary)}",
				".cost-settings-bands{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px}",
				".cost-settings-band{display:flex;flex-direction:column;gap:6px}",
				".cost-settings-bandName{color:var(--dsw-alias-label-secondary);font-size:12px;font-weight:500}",
				".cost-settings-priceField{display:flex;align-items:center;gap:8px}",
				".cost-settings-priceLabel{width:44px;flex:none;color:var(--dsw-alias-label-tertiary);font-size:12px}",
				".cost-settings-priceBox{display:flex;align-items:center;gap:4px;width:160px;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);height:28px;border-radius:6px;padding:0 8px}",
				".cost-settings-priceBox:focus-within{border-color:var(--dsw-alias-brand-primary)}",
				".cost-settings-priceSymbol{color:var(--dsw-alias-label-tertiary);font-size:12px;flex:none}",
				".cost-settings-priceInput{flex:1;min-width:0;border:none;background:transparent;height:100%;font:inherit;color:var(--dsw-alias-label-primary);font-size:12px;line-height:1.5;text-align:right;padding:0}",
				".cost-settings-priceInput:focus-visible{outline:none}",
				".cost-settings-priceInput:disabled{color:var(--dsw-alias-label-tertiary)}",
				".cost-settings-linkButton{font:inherit;color:var(--dsw-alias-label-secondary);cursor:pointer;background:none;border:none;padding:2px 4px;font-size:12px;line-height:1.5;border-radius:6px}",
				".cost-settings-linkButton:hover:not(:disabled){color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-module-platform)}",
				".cost-settings-linkButton:disabled{cursor:default;color:var(--dsw-alias-label-tertiary)}",
				".cost-settings-linkButtonDanger:hover:not(:disabled){color:var(--dsw-alias-state-error-primary)}",
				".cost-settings-switch{display:inline-flex;align-items:center;gap:6px;cursor:pointer;user-select:none;padding:2px 6px;border-radius:6px;flex:none}",
				".cost-settings-switch:hover{background:var(--dsw-alias-bg-module-platform)}",
				".cost-settings-switch input{position:absolute;opacity:0;width:0;height:0;margin:0}",
				".cost-settings-switchTrack{position:relative;width:30px;height:17px;border-radius:999px;background:var(--dsw-alias-border-l2);transition:background .15s ease;flex:none}",
				".cost-settings-switchTrack::after{content:\"\";position:absolute;top:2px;left:2px;width:13px;height:13px;border-radius:50%;background:var(--dsw-alias-label-primary-foreground);box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s ease}",
				".cost-settings-switchOn .cost-settings-switchTrack{background:var(--dsw-alias-brand-primary)}",
				".cost-settings-switchOn .cost-settings-switchTrack::after{transform:translateX(13px)}",
				".cost-settings-switchLabel{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5;white-space:nowrap}",
				".cost-settings-switch:has(input:disabled){cursor:default;opacity:.5}",
				".cost-settings-switch:has(input:disabled):hover{background:none}",
				".cost-settings-bandMuted{opacity:.5}",
				".cost-settings-bandNote{margin:6px 0 0;color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:1.5}",
				".cost-settings-addRow{margin-top:8px}",
				".cost-settings-addButton{box-sizing:border-box;border:1px dashed var(--dsw-alias-border-l3);width:100%;height:44px;color:var(--dsw-alias-label-primary);font:inherit;cursor:pointer;background:transparent;border-radius:12px;justify-content:center;align-items:center;gap:6px;padding:0 14px;font-size:14px;line-height:22px;display:inline-flex}",
				".cost-settings-addButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}",
				".cost-settings-addButton:disabled{cursor:default;opacity:.4}",
				".cost-settings-addIcon{flex:none}",
				".cost-settings-window{display:flex;align-items:center;gap:8px;margin-bottom:8px}",
				".cost-settings-windowInput{width:64px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);height:28px;font:inherit;color:var(--dsw-alias-label-primary);border-radius:6px;padding:0 8px;font-size:12px;line-height:1.5;text-align:center}",
				".cost-settings-windowInput:focus-visible{border-color:var(--dsw-alias-brand-primary);outline:none}",
				".cost-settings-windowDash{color:var(--dsw-alias-label-tertiary);font-size:12px}",
				".cost-settings-fallback{display:flex;align-items:center;gap:16px;flex-wrap:wrap}",
				".cost-settings-actions{display:flex;align-items:center;justify-content:flex-end;gap:12px;margin-top:8px}",
				".cost-settings-primary{border:1px solid var(--dsw-alias-brand-primary);background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-foreground);height:32px;font:inherit;font-size:13px;font-weight:500;border-radius:8px;padding:0 20px;cursor:pointer;line-height:1.5}",
				".cost-settings-primary:hover:not(:disabled){opacity:.9}",
				".cost-settings-primary:disabled{cursor:default;opacity:.5}",
				".cost-settings-secondary{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-secondary);height:32px;font:inherit;font-size:13px;border-radius:8px;padding:0 20px;cursor:pointer;line-height:1.5}",
				".cost-settings-secondary:hover:not(:disabled){color:var(--dsw-alias-label-primary)}",
				".cost-settings-secondary:disabled{cursor:default;opacity:.5}",
				".cost-settings-loading{padding:24px 28px;color:var(--dsw-alias-label-tertiary);font-size:13px}"
			].join("\n");
			document.head.appendChild(tag);
		}

		/** 把 token 数格式化为 1.2K / 3.4M。 */
		function formatTokens(n) {
			n = n ?? 0;
			if (n >= 1e6) return trimZero((n / 1e6).toFixed(1)) + "M";
			if (n >= 1e3) return trimZero((n / 1e3).toFixed(1)) + "K";
			return String(n);
		}
		function trimZero(s) {
			return s.indexOf(".") === -1 ? s : s.replace(/\.?0+$/, "");
		}
		function formatMoney(n) {
			return "¥" + (n ?? 0).toFixed(2);
		}

		/** 简要行文案；投影缺失返回 null。 */
		function briefText(usage) {
			if (usage === void 0 || usage === null) return null;
			const uncertain = usage.hasUnknownModel ? "?" : "";
			return "费用 " + uncertain + formatMoney(usage.totalCost);
		}

		/** 计数行：token 数 + 该项目金额。 */
		function costRow(label, tokens, money, key) {
			return jsx("dl", { className: "dsh-cost-display-row", key: key, children: [
				jsx("dt", { className: "dsh-cost-display-rowDt", children: label }),
				jsx("dd", { className: "dsh-cost-display-rowDd", children: [
					jsx("span", { className: "dsh-cost-display-money", key: "money", children: formatMoney(money) }),
					"  ·  " + tokens
				] })
			] });
		}

		const CostLine = React.memo(function CostLine({ useProjection }) {
			const usage = useProjection("costUsage");
			const brief = briefText(usage);
			if (brief === null) return null;
			const models = usage && usage.byModel ? Object.keys(usage.byModel) : [];
			const children = [];
			if (models.length > 0) {
				children.push(jsx("div", { className: "dsh-cost-display-popTitle", children: "费用明细" }));
				for (const model of models) {
					const u = usage.byModel[model];
					children.push(jsx("div", { className: "dsh-cost-display-model", key: "m-" + model, children: model }));
					children.push(costRow("输入 · 未命中", formatTokens(u.uncachedInputTokens), u.uncachedCost, model + "-miss"));
					if (u.cacheReadTokens > 0) children.push(costRow("输入 · 缓存命中", formatTokens(u.cacheReadTokens), u.cacheReadCost, model + "-hit"));
					if (u.cacheWriteTokens > 0) children.push(costRow("输入 · 缓存写入", formatTokens(u.cacheWriteTokens), u.cacheWriteCost, model + "-write"));
					children.push(costRow("输出", formatTokens(u.outputTokens), u.outputCost, model + "-out"));
					if (u.reasoningTokens > 0) {
						const reasoningCost = u.outputTokens > 0 ? u.reasoningTokens * (u.outputCost / u.outputTokens) : 0;
						children.push(costRow("其中 思维链", formatTokens(u.reasoningTokens), reasoningCost, model + "-reason"));
					}
				}
				children.push(jsx("div", { className: "dsh-cost-display-total", children: [
					jsx("span", { children: "合计" }),
					jsx("dd", { className: "dsh-cost-display-totalMoney", children: formatMoney(usage.totalCost) })
				] }));
				if (usage.hasUnknownModel) {
					children.push(jsx("div", { className: "dsh-cost-display-note", children: "含未知模型，费用为估算" }));
				}
				children.push(jsx("div", { className: "dsh-cost-display-note", children: "按 token 用量×单价估算，可能与官网实际扣费有出入" }));
			}
			return jsx("div", { className: "dsh-cost-display-wrap", children: [
				jsx("div", { className: "dsh-cost-display-line", children: brief }),
				children.length > 0 ? jsx("div", { className: "dsh-cost-display-pop", children: children }) : null
			] });
		});

		/** ---- 设置页：价格编辑 ---- */

		/** 时间戳(ms) → 北京时间日期字符串 YYYY-MM-DD。 */
		function tsToDate(ts) {
			if (!ts) return "";
			return new Date(ts + 8 * 3600e3).toISOString().slice(0, 10);
		}
		/** 北京时间日期字符串 → 时间戳(ms)。 */
		function dateToTs(str) {
			if (!str) return 0;
			const parts = String(str).split("-");
			if (parts.length !== 3) return 0;
			return Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])) - 8 * 3600e3;
		}
		/** 数值 → 输入框文本。 */
		function toText(n) {
			return n === void 0 || n === null ? "" : String(n);
		}
		/** 文本 → 非负数值；空串视为 0；非法返回 NaN。 */
		function parseNum(text) {
			const t = String(text).trim();
			if (t === "") return 0;
			const n = Number(t);
			return Number.isFinite(n) && n >= 0 ? n : NaN;
		}
		/** 把服务端数值配置转成可编辑文本草稿。 */
		function seedDraft(value) {
			const priceTable = {};
			for (const model of Object.keys(value.priceTable || {})) {
				priceTable[model] = (value.priceTable[model] || []).map((t, i) => ({
					effectiveSince: i === 0 ? "" : tsToDate(t.effectiveSince),
					peak: { hit: toText(t.peak.hit), miss: toText(t.peak.miss), output: toText(t.peak.output) },
					offpeak: { hit: toText(t.offpeak.hit), miss: toText(t.offpeak.miss), output: toText(t.offpeak.output) }
				}));
			}
			return {
				priceTable,
				peakEnabled: value.peakEnabled || {},
				peakWindows: (value.peakWindows || []).map((w) => [toText(w[0]), toText(w[1])]),
				fallbackPrice: {
					hit: toText(value.fallbackPrice && value.fallbackPrice.hit),
					miss: toText(value.fallbackPrice && value.fallbackPrice.miss),
					output: toText(value.fallbackPrice && value.fallbackPrice.output)
				}
			};
		}
		/** 校验并解析草稿为数值配置；返回 { value } 或 { error }。 */
		function parseDraft(draft) {
			const priceTable = {};
			for (const model of Object.keys(draft.priceTable)) {
				const tiers = draft.priceTable[model];
				if (tiers.length === 0) return { error: "模型 " + model + " 至少需要一个价格档" };
				const parsed = [];
				for (let i = 0; i < tiers.length; i++) {
					const t = tiers[i];
					const peak = { hit: parseNum(t.peak.hit), miss: parseNum(t.peak.miss), output: parseNum(t.peak.output) };
					const offpeak = { hit: parseNum(t.offpeak.hit), miss: parseNum(t.offpeak.miss), output: parseNum(t.offpeak.output) };
					if ([peak.hit, peak.miss, peak.output, offpeak.hit, offpeak.miss, offpeak.output].some(Number.isNaN)) {
						return { error: "模型 " + model + " 第 " + (i + 1) + " 档存在无效价格" };
					}
					const effectiveSince = i === 0 ? 0 : dateToTs(t.effectiveSince);
					if (i > 0 && effectiveSince === 0) return { error: "模型 " + model + " 第 " + (i + 1) + " 档缺少生效日期" };
					parsed.push({ effectiveSince, peak, offpeak });
				}
				priceTable[model] = parsed;
			}
			const peakWindows = [];
			for (const w of draft.peakWindows) {
				const start = Number(w[0]);
				const end = Number(w[1]);
				if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start > 23 || end < 0 || end > 23) {
					return { error: "峰谷时段必须是 0-23 的整数小时" };
				}
				peakWindows.push([start, end]);
			}
			const peakEnabled = {};
			for (const model of Object.keys(draft.priceTable)) {
				peakEnabled[model] = draft.peakEnabled[model] !== false;
			}
			const fallbackPrice = {
				hit: parseNum(draft.fallbackPrice.hit),
				miss: parseNum(draft.fallbackPrice.miss),
				output: parseNum(draft.fallbackPrice.output)
			};
			if ([fallbackPrice.hit, fallbackPrice.miss, fallbackPrice.output].some(Number.isNaN)) {
				return { error: "兜底价存在无效数值" };
			}
			return { value: { priceTable, peakEnabled, peakWindows, fallbackPrice } };
		}

		/** 价格输入控件。 */
		function PriceField(props) {
			return jsxs("label", { className: "cost-settings-priceField", children: [
				jsx("span", { className: "cost-settings-priceLabel", children: props.label }),
				jsxs("span", { className: "cost-settings-priceBox", children: [
					jsx("span", { className: "cost-settings-priceSymbol", children: "￥" }),
					jsx("input", {
						className: "cost-settings-priceInput",
						type: "text",
						inputMode: "decimal",
						value: props.value,
						disabled: props.disabled,
						onChange: (e) => props.onChange(e.target.value)
					})
				] })
			] });
		}

		/** 峰谷定价开关。 */
		function PeakToggle(props) {
			return jsxs("label", { className: "cost-settings-switch" + (props.checked ? " cost-settings-switchOn" : ""), children: [
				jsx("input", { type: "checkbox", checked: props.checked, disabled: props.disabled, onChange: (e) => props.onChange(e.target.checked) }),
				jsx("span", { className: "cost-settings-switchTrack" }),
				jsx("span", { className: "cost-settings-switchLabel", children: props.label })
			] });
		}

		/** 自定义日期选择器：替代原生 date 输入，弹窗样式与设置页其他弹窗一致。 */
		function DatePicker(props) {
			const { value, disabled, onChange } = props;
			const [open, setOpen] = React.useState(false);
			const [pos, setPos] = React.useState(null);
			const [view, setView] = React.useState(() => {
				const base = value ? new Date(value + "T00:00:00Z") : new Date();
				return { y: base.getUTCFullYear(), m: base.getUTCMonth() };
			});

			React.useEffect(() => {
				if (!open) return;
				const onDown = (e) => {
					if (!e.target || !e.target.closest || !e.target.closest(".cost-settings-dateWrap")) setOpen(false);
				};
				const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
				document.addEventListener("click", onDown);
				document.addEventListener("keydown", onKey);
				return () => {
					document.removeEventListener("click", onDown);
					document.removeEventListener("keydown", onKey);
				};
			}, [open]);

			const toggle = (e) => {
				if (disabled) return;
				if (!open) {
					const base = value ? new Date(value + "T00:00:00Z") : new Date();
					setView({ y: base.getUTCFullYear(), m: base.getUTCMonth() });
					const r = e.currentTarget.getBoundingClientRect();
					const w = 252;
					const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
					setPos({ top: r.bottom + 6, left });
				}
				setOpen(!open);
			};

			const prevMonth = () => setView((v) => v.m === 0 ? { y: v.y - 1, m: 11 } : { y: v.y, m: v.m - 1 });
			const nextMonth = () => setView((v) => v.m === 11 ? { y: v.y + 1, m: 0 } : { y: v.y, m: v.m + 1 });

			const y = view.y, m = view.m;
			const firstDow = new Date(Date.UTC(y, m, 1)).getUTCDay();
			const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
			const todayStr = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
			const cells = [];
			for (let i = 0; i < firstDow; i++) cells.push(jsx("div", { className: "cost-settings-dateEmpty", key: "e" + i }));
			for (let d = 1; d <= daysInMonth; d++) {
				const ds = y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
				const cls = "cost-settings-dateCell" + (ds === todayStr ? " cost-settings-dateToday" : "") + (ds === value ? " cost-settings-dateSelected" : "");
				cells.push(jsx("button", {
					type: "button",
					className: cls,
					key: ds,
					onClick: () => { onChange(ds); setOpen(false); },
					children: d
				}));
			}

			return jsxs("div", { className: "cost-settings-dateWrap", children: [
				jsxs("button", {
					type: "button",
					className: "cost-settings-date",
					disabled: disabled,
					onClick: toggle,
					children: [
						jsx("svg", { className: "cost-settings-dateIcon", viewBox: "0 0 16 16", width: "14", height: "14", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", children: [
							jsx("rect", { x: "2", y: "3", width: "12", height: "10", rx: "1.5" }),
							jsx("path", { d: "M2 6.5h12M5.5 2v3M10.5 2v3" })
						] }),
						jsx("span", { className: "cost-settings-dateText", children: value || "选择日期" })
					]
				}),
				open ? jsx("div", { className: "cost-settings-datePop", style: pos, children: [
					jsxs("div", { className: "cost-settings-dateHead", children: [
						jsx("button", { type: "button", className: "cost-settings-dateNav", onClick: prevMonth, children: "‹" }),
						jsx("span", { className: "cost-settings-dateTitle", children: y + " 年 " + (m + 1) + " 月" }),
						jsx("button", { type: "button", className: "cost-settings-dateNav", onClick: nextMonth, children: "›" })
					] }),
					jsxs("div", { className: "cost-settings-dateGrid", children: [
						jsx("span", { className: "cost-settings-dateDow", children: "日" }),
						jsx("span", { className: "cost-settings-dateDow", children: "一" }),
						jsx("span", { className: "cost-settings-dateDow", children: "二" }),
						jsx("span", { className: "cost-settings-dateDow", children: "三" }),
						jsx("span", { className: "cost-settings-dateDow", children: "四" }),
						jsx("span", { className: "cost-settings-dateDow", children: "五" }),
						jsx("span", { className: "cost-settings-dateDow", children: "六" }),
						...cells
					] })
				] }) : null
			] });
		}

		/** 设置页主体：价格表 / 峰谷时段 / 兜底价。 */
		const CostSettingsSection = React.memo(function CostSettingsSection(props) {
			const { scope, useSnapshot } = props;
			const snapshot = useSnapshot((s) => s);
			const [draft, setDraft] = React.useState(null);
			const [dirty, setDirty] = React.useState(false);
			const [saving, setSaving] = React.useState(false);
			const [saved, setSaved] = React.useState(false);
			const [error, setError] = React.useState(null);
			const [addingModel, setAddingModel] = React.useState(false);
			const [newModelName, setNewModelName] = React.useState("");

			if (draft === null && snapshot.status === "ready" && snapshot.value) {
				setDraft(seedDraft(snapshot.value));
			}

			if (snapshot.status === "loading" || draft === null) {
				return jsx("div", { className: "cost-settings-loading", children: "加载中…" });
			}
			if (snapshot.status === "unavailable") {
				return jsx("div", { className: "cost-settings-loading", children: "设置不可用：当前环境未暴露该命名空间。" });
			}

			const writable = snapshot.writable;

			const markDirty = (updater) => {
				setDraft(updater);
				setDirty(true);
				setSaved(false);
				setError(null);
			};

			const renameModel = (oldName, newName) => {
				const name = newName.trim();
				if (name === "" || name === oldName) return;
				markDirty((d) => {
					const priceTable = { ...d.priceTable };
					const tiers = priceTable[oldName];
					delete priceTable[oldName];
					priceTable[name] = tiers;
					const peakEnabled = { ...d.peakEnabled };
					if (oldName in peakEnabled) {
						peakEnabled[name] = peakEnabled[oldName];
						delete peakEnabled[oldName];
					}
					return { ...d, priceTable, peakEnabled };
				});
			};

			const updateTierDate = (model, idx, dateStr) => {
				markDirty((d) => {
					const tiers = d.priceTable[model].map((t, i) => i === idx ? { ...t, effectiveSince: dateStr } : t);
					return { ...d, priceTable: { ...d.priceTable, [model]: tiers } };
				});
			};

			const updateBand = (model, idx, band, field, text) => {
				markDirty((d) => {
					const tiers = d.priceTable[model].map((t, i) => {
						if (i !== idx) return t;
						return { ...t, [band]: { ...t[band], [field]: text } };
					});
					return { ...d, priceTable: { ...d.priceTable, [model]: tiers } };
				});
			};

			const addTier = (model) => {
				markDirty((d) => {
					const tiers = d.priceTable[model];
					const last = tiers[tiers.length - 1];
					const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
					const next = {
						effectiveSince: today,
						peak: { ...(last ? last.peak : { hit: "0", miss: "0", output: "0" }) },
						offpeak: { ...(last ? last.offpeak : { hit: "0", miss: "0", output: "0" }) }
					};
					return { ...d, priceTable: { ...d.priceTable, [model]: [...tiers, next] } };
				});
			};

			const removeTier = (model, idx) => {
				markDirty((d) => {
					let tiers = d.priceTable[model].filter((_, i) => i !== idx);
					if (tiers.length === 0) return d;
					if (idx === 0) tiers = tiers.map((t, i) => i === 0 ? { ...t, effectiveSince: "" } : t);
					return { ...d, priceTable: { ...d.priceTable, [model]: tiers } };
				});
			};

			const addModel = (name) => {
				const model = name.trim();
				if (model === "" || draft.priceTable[model]) return;
				markDirty((d) => ({
					...d,
					priceTable: { ...d.priceTable, [model]: [{ effectiveSince: "", peak: { hit: "0", miss: "0", output: "0" }, offpeak: { hit: "0", miss: "0", output: "0" } }] },
					peakEnabled: { ...d.peakEnabled, [model]: true }
				}));
			};

			const removeModel = (model) => {
				markDirty((d) => {
					const priceTable = { ...d.priceTable };
					delete priceTable[model];
					const peakEnabled = { ...d.peakEnabled };
					delete peakEnabled[model];
					return { ...d, priceTable, peakEnabled };
				});
			};

			const togglePeakEnabled = (model) => {
				markDirty((d) => ({
					...d,
					peakEnabled: { ...d.peakEnabled, [model]: d.peakEnabled[model] === false }
				}));
			};

			const updateWindow = (idx, slot, text) => {
				markDirty((d) => ({
					...d,
					peakWindows: d.peakWindows.map((w, i) => i === idx ? (slot === 0 ? [text, w[1]] : [w[0], text]) : w)
				}));
			};

			const addWindow = () => {
				markDirty((d) => ({ ...d, peakWindows: [...d.peakWindows, ["9", "12"]] }));
			};

			const removeWindow = (idx) => {
				markDirty((d) => ({ ...d, peakWindows: d.peakWindows.filter((_, i) => i !== idx) }));
			};

			const updateFallback = (field, text) => {
				markDirty((d) => ({ ...d, fallbackPrice: { ...d.fallbackPrice, [field]: text } }));
			};

			const save = async () => {
				const parsed = parseDraft(draft);
				if (parsed.error) { setError(parsed.error); return; }
				setSaving(true);
				setError(null);
				try {
					await scope.set("priceTable", parsed.value.priceTable);
					await scope.set("peakEnabled", parsed.value.peakEnabled);
					await scope.set("peakWindows", parsed.value.peakWindows);
					await scope.set("fallbackPrice", parsed.value.fallbackPrice);
					setDirty(false);
					setSaved(true);
				} catch (e) {
					setError("保存失败：" + (e && e.message ? e.message : String(e)));
				} finally {
					setSaving(false);
				}
			};

			const resetDefaults = async () => {
				setSaving(true);
				setError(null);
				try {
					await scope.unset("priceTable");
					await scope.unset("peakEnabled");
					await scope.unset("peakWindows");
					await scope.unset("fallbackPrice");
					if (snapshot.base) setDraft(seedDraft(snapshot.base));
					setDirty(false);
					setSaved(true);
				} catch (e) {
					setError("恢复默认失败：" + (e && e.message ? e.message : String(e)));
				} finally {
					setSaving(false);
				}
			};

			const discard = () => {
				setDraft(seedDraft(snapshot.value));
				setDirty(false);
				setSaved(false);
				setError(null);
			};

			const models = Object.keys(draft.priceTable);
			const children = [];

			children.push(jsx("h2", { className: "cost-settings-title", children: "费用设置" }));
			children.push(jsx("p", { className: "cost-settings-intro", children: "按 DeepSeek API 价目估算会话费用。价格单位为 元/百万 tokens；生效日期为北京时间。修改后保存，新请求即按新价计费。" }));
			children.push(jsx("p", { className: "cost-settings-syncNote", children: "模型列表自动同步自「模型设置」页：新增/修改模型后自动补进价格表，初始价为兜底价，可在此调整。" }));
			if (!writable) children.push(jsx("p", { className: "cost-settings-notice", children: "当前环境只读，无法保存修改。" }));
			if (saved) children.push(jsx("p", { className: "cost-settings-saved", role: "status", children: "已保存。" }));
			if (error) children.push(jsx("p", { className: "cost-settings-error", role: "alert", children: error }));

			const tableChildren = [];
			for (const model of models) {
				const tiers = draft.priceTable[model];
				const peakEnabled = draft.peakEnabled[model] !== false;
				const modelChildren = [];
				modelChildren.push(jsxs("div", { className: "cost-settings-modelHead", children: [
					jsx("input", {
						className: "cost-settings-modelName",
						value: model,
						disabled: !writable,
						onChange: (e) => renameModel(model, e.target.value)
					}),
					jsx(PeakToggle, {
						checked: peakEnabled,
						disabled: !writable,
						onChange: () => togglePeakEnabled(model),
						label: "峰谷定价"
					}),
					jsx("button", {
						type: "button",
						className: "cost-settings-linkButton cost-settings-linkButtonDanger",
						disabled: !writable || models.length <= 1,
						onClick: () => removeModel(model),
						children: "删除模型"
					})
				] }));
				if (!peakEnabled) {
					modelChildren.push(jsx("p", { className: "cost-settings-bandNote", children: "未启用峰谷定价：始终按正常价（高峰价）计费，低谷价不生效。" }));
				}
				for (let i = 0; i < tiers.length; i++) {
					const t = tiers[i];
					const tierChildren = [];
					tierChildren.push(jsxs("div", { className: "cost-settings-tierHead", children: [
						jsx("span", { className: "cost-settings-tierTag", children: "档 " + (i + 1) }),
						i === 0
						? jsx("span", { className: "cost-settings-badge", children: "初始价" })
						: jsx(DatePicker, {
							value: t.effectiveSince,
							disabled: !writable,
							onChange: (v) => updateTierDate(model, i, v)
						}),
						i > 0 ? jsx("button", {
							type: "button",
							className: "cost-settings-linkButton cost-settings-linkButtonDanger",
							disabled: !writable || tiers.length <= 1,
							onClick: () => removeTier(model, i),
							children: "删除"
						}) : null
					] }));
					tierChildren.push(jsxs("div", { className: "cost-settings-bands", children: [
						jsxs("div", { className: "cost-settings-band", children: [
							jsx("span", { className: "cost-settings-bandName", children: peakEnabled ? "高峰" : "正常价" }),
							jsx(PriceField, { label: "命中", value: t.peak.hit, disabled: !writable, onChange: (v) => updateBand(model, i, "peak", "hit", v) }),
							jsx(PriceField, { label: "未命中", value: t.peak.miss, disabled: !writable, onChange: (v) => updateBand(model, i, "peak", "miss", v) }),
							jsx(PriceField, { label: "输出", value: t.peak.output, disabled: !writable, onChange: (v) => updateBand(model, i, "peak", "output", v) })
						] }),
						jsxs("div", { className: "cost-settings-band" + (peakEnabled ? "" : " cost-settings-bandMuted"), children: [
							jsx("span", { className: "cost-settings-bandName", children: "低谷" }),
							jsx(PriceField, { label: "命中", value: t.offpeak.hit, disabled: !writable || !peakEnabled, onChange: (v) => updateBand(model, i, "offpeak", "hit", v) }),
							jsx(PriceField, { label: "未命中", value: t.offpeak.miss, disabled: !writable || !peakEnabled, onChange: (v) => updateBand(model, i, "offpeak", "miss", v) }),
							jsx(PriceField, { label: "输出", value: t.offpeak.output, disabled: !writable || !peakEnabled, onChange: (v) => updateBand(model, i, "offpeak", "output", v) })
						] })
					] }));
					modelChildren.push(jsx("div", { className: "cost-settings-tier", key: "t" + i, children: tierChildren }));
				}
				modelChildren.push(jsx("div", { className: "cost-settings-addRow", children: jsx("button", {
					type: "button",
					className: "cost-settings-linkButton",
					disabled: !writable,
					onClick: () => addTier(model),
					children: "+ 添加价格档"
				}) }));
				tableChildren.push(jsx("div", { className: "cost-settings-model", key: model, children: modelChildren }));
			}
			tableChildren.push(jsx("div", { className: "cost-settings-addRow", children: addingModel ? jsxs("div", { className: "cost-settings-window", children: [
				jsx("input", {
					className: "cost-settings-windowInput",
					style: { width: "200px", textAlign: "left" },
					value: newModelName,
					placeholder: "模型 id，如 deepseek-v4-flash",
					onChange: (e) => setNewModelName(e.target.value),
					onKeyDown: (e) => { if (e.key === "Enter") { addModel(newModelName); setNewModelName(""); setAddingModel(false); } }
				}),
				jsx("button", { type: "button", className: "cost-settings-linkButton", onClick: () => { addModel(newModelName); setNewModelName(""); setAddingModel(false); }, children: "添加" }),
				jsx("button", { type: "button", className: "cost-settings-linkButton", onClick: () => { setAddingModel(false); setNewModelName(""); }, children: "取消" })
			] }) : jsxs("button", {
				type: "button",
				className: "cost-settings-addButton",
				disabled: !writable,
				onClick: () => setAddingModel(true),
				children: [
					jsx("svg", { className: "cost-settings-addIcon", viewBox: "0 0 16 16", width: "14", height: "14", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", children: jsx("path", { d: "M8 3.5v9M3.5 8h9" }) }),
					jsx("span", { children: "添加模型" })
				]
			}) }));
			children.push(jsxs("div", { className: "cost-settings-block", children: [
				jsx("h3", { className: "cost-settings-blockTitle", children: "价格表" }),
				...tableChildren
			] }));

			const windowChildren = [];
			for (let i = 0; i < draft.peakWindows.length; i++) {
				const w = draft.peakWindows[i];
				windowChildren.push(jsxs("div", { className: "cost-settings-window", key: i, children: [
					jsx("input", { className: "cost-settings-windowInput", type: "text", inputMode: "numeric", value: w[0], disabled: !writable, onChange: (e) => updateWindow(i, 0, e.target.value) }),
					jsx("span", { className: "cost-settings-windowDash", children: "—" }),
					jsx("input", { className: "cost-settings-windowInput", type: "text", inputMode: "numeric", value: w[1], disabled: !writable, onChange: (e) => updateWindow(i, 1, e.target.value) }),
					jsx("span", { className: "cost-settings-windowDash", children: "时" }),
					jsx("button", { type: "button", className: "cost-settings-linkButton cost-settings-linkButtonDanger", disabled: !writable || draft.peakWindows.length <= 1, onClick: () => removeWindow(i), children: "删除" })
				] }));
			}
			windowChildren.push(jsx("div", { className: "cost-settings-addRow", children: jsxs("button", { type: "button", className: "cost-settings-addButton", disabled: !writable, onClick: addWindow, children: [
				jsx("svg", { className: "cost-settings-addIcon", viewBox: "0 0 16 16", width: "14", height: "14", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", children: jsx("path", { d: "M8 3.5v9M3.5 8h9" }) }),
				jsx("span", { children: "添加时段" })
			] }) }));
			children.push(jsxs("div", { className: "cost-settings-block", children: [
				jsx("h3", { className: "cost-settings-blockTitle", children: "峰谷时段（北京时间）" }),
				jsx("p", { className: "cost-settings-intro", children: "高峰时段内按高峰价计费，其余按低谷价。示例：9 至 12 表示 09:00–12:00。" }),
				...windowChildren
			] }));

			children.push(jsxs("div", { className: "cost-settings-block", children: [
				jsx("h3", { className: "cost-settings-blockTitle", children: "兜底价（未知模型）" }),
				jsx("p", { className: "cost-settings-intro", children: "未在价格表中列出的模型按此价计费，费用显示带 ? 前缀。" }),
				jsxs("div", { className: "cost-settings-fallback", children: [
					jsx(PriceField, { label: "命中", value: draft.fallbackPrice.hit, disabled: !writable, onChange: (v) => updateFallback("hit", v) }),
					jsx(PriceField, { label: "未命中", value: draft.fallbackPrice.miss, disabled: !writable, onChange: (v) => updateFallback("miss", v) }),
					jsx(PriceField, { label: "输出", value: draft.fallbackPrice.output, disabled: !writable, onChange: (v) => updateFallback("output", v) })
				] })
			] }));

			children.push(jsxs("div", { className: "cost-settings-actions", children: [
				jsx("button", { type: "button", className: "cost-settings-secondary", disabled: !writable || saving, onClick: resetDefaults, children: "恢复默认" }),
				jsx("button", { type: "button", className: "cost-settings-secondary", disabled: !writable || saving || !dirty, onClick: discard, children: "放弃修改" }),
				jsx("button", { type: "button", className: "cost-settings-primary", disabled: !writable || saving || !dirty, onClick: save, children: saving ? "保存中…" : "保存" })
			] }));

			return jsx("div", { className: "cost-settings-section", children });
		});

		/** 向 composer dock 追加费用行；order 10 排在 stats(0) 之后。 */
		function apply(ctx) {
			ctx.slots.inject("conversation.composer.dock", () => ctx.slots.register({
				name: "conversation.composer.dock",
				id: "cost-display",
				order: 10
			}, CostLine));

			const scope = ctx.settingsScope.bind({ namespace: "cost-display" });
			const useSnapshot = bindSnapshotSelector(scope);
			const injected = () => ({ scope, useSnapshot });
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "cost-display",
				order: 60,
				label: () => "费用设置",
				inject: injected
			}, CostSettingsSection));
		}

		exports.CostLine = CostLine;
		exports.CostSettingsSection = CostSettingsSection;
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
