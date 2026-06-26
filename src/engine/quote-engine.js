// =============================================================================
// 報價引擎 (QUOTE ENGINE) — 🔒 不變量核心，禁止弱模型修改
// =============================================================================
// 純函數：輸入 CostingInput，輸出 QuoteResult。無 UI、無 Firebase、無副作用。
// 不認識任何廠別（射出/沖壓）。廠別差異全部在 Adapter 端被吸收成標準化數字。
//
// 計算規格（已對照示範案例 RFQ-030 驗證，教學用模擬數據，誤差 < 0.0002）：
//   材料成本   = Σ material.netUnitCost
//   材料損耗   = Σ material.netUnitCost × lossPct/100
//   材料運費   = (材料成本 + 損耗) × matShipPct/100
//   工序成本   = Σ((secPerPc+setupSec)/60 ÷ 效率 × 工費率)  ÷ THB匯率  (轉回 base)
//   單位成本   = 材料成本 + 損耗 + 運費 + 工序成本                       (base)
//   階梯售價   = 單位成本 ÷ (1 − margin%)
//   含稅售價   = 售價 × (1 + vat%)
//   日產量     = 年用量 ÷ 年工作天
//   takt(min)  = (每日分鐘 × 效率) ÷ 日產量
//   人力       = Σ 每站 ceil(站秒 ÷ takt秒)，每站至少 1 人
// =============================================================================

import { round } from '../money.js';

/**
 * @param {import('../contracts.js').CostingInput} input
 * @returns {import('../contracts.js').QuoteResult}
 */
export function computeQuote(input) {
  validate(input);

  const breakdown = computeBreakdown(input, input.rates.THB);
  const unitCostBase =
    breakdown.materialCost +
    breakdown.materialLoss +
    breakdown.materialShipping +
    breakdown.processCost;

  const vatPct = input.config?.vatPct ?? 7.0;

  const steps = input.steps.map((s) => {
    const sellBase = unitCostBase / (1 - s.marginPct / 100);
    const sellLabor = sellBase * input.rates.THB;
    return {
      moq: s.moq,
      marginPct: s.marginPct,
      sellBase: round(sellBase, 4),
      sellLabor: round(sellLabor, 2),
      sellLaborVat: round(sellLabor * (1 + vatPct / 100), 2),
    };
  });

  return {
    rfqId: input.rfqId,
    unitCost: {
      base: round(unitCostBase, 4),
      labor: round(unitCostBase * input.rates.THB, 2),
    },
    breakdown: {
      materialCost: round(breakdown.materialCost, 4),
      materialLoss: round(breakdown.materialLoss, 4),
      materialShipping: round(breakdown.materialShipping, 4),
      processCost: round(breakdown.processCost, 4),
    },
    steps,
    manpower: computeManpower(input),
    sensitivity: computeSensitivity(input, unitCostBase),
    frozenRates: { ...input.rates },
  };
}

/** 成本明細（base 幣別）。rate 可被敏感度分析覆寫。 */
function computeBreakdown(input, thbRate) {
  const materialCost = input.materials.reduce((sum, m) => sum + m.netUnitCost, 0);
  const materialLoss = input.materials.reduce(
    (sum, m) => sum + m.netUnitCost * (m.lossPct / 100),
    0,
  );
  const materialShipping = (materialCost + materialLoss) * (input.matShipPct / 100);

  // 工序成本先以 labor 幣別(THB)計，再除以匯率轉回 base
  const eff = input.efficiencyPct / 100;
  const processLabor = input.processes.reduce((sum, p) => {
    const sec = p.secPerPc + (p.setupSec ?? 0);
    return sum + (sec / 60 / eff) * input.laborRatePerMin;
  }, 0);
  const processCost = processLabor / thbRate;

  return { materialCost, materialLoss, materialShipping, processCost };
}

/** 人力建議 */
function computeManpower(input) {
  const workingDays = input.config?.workingDaysPerYear ?? 264;
  const minutesPerDay = input.config?.minutesPerDay ?? 480;
  const eff = input.efficiencyPct / 100;

  const dailyVolume = input.annualVolume / workingDays;
  const taktSec = (minutesPerDay * eff * 60) / dailyVolume;

  const headcount = input.processes.reduce((sum, p) => {
    const stationSec = p.secPerPc + (p.setupSec ?? 0);
    return sum + Math.max(1, Math.ceil(stationSec / taktSec));
  }, 0);

  return {
    headcount,
    taktTimeMin: round(taktSec / 60, 2),
    dailyVolume: round(dailyVolume, 1),
  };
}

/** 匯率敏感度：對 baseline margin（取第一階）做 ±3% / ±5% */
function computeSensitivity(input, baselineUnitCost) {
  const baseStep = input.steps[0];
  if (!baseStep) return [];
  const baselineMargin = baseStep.marginPct;

  return [-5, -3, 3, 5].map((ratePct) => {
    const newRate = input.rates.THB * (1 + ratePct / 100);
    const bd = computeBreakdown(input, newRate);
    const unitCost = bd.materialCost + bd.materialLoss + bd.materialShipping + bd.processCost;
    // 售價固定（已報出），成本變動 → margin 變動
    const sellBase = baselineUnitCost / (1 - baselineMargin / 100);
    const newMargin = (1 - unitCost / sellBase) * 100;
    return {
      ratePct,
      unitCost: round(unitCost, 4),
      marginPct: round(newMargin, 2),
      deltaMarginPp: round(newMargin - baselineMargin, 2),
    };
  });
}

/** 輸入防呆。契約違反一律丟錯，不靜默吞掉。 */
function validate(input) {
  if (!input || typeof input !== 'object') throw new Error('CostingInput 缺失');
  if (!Array.isArray(input.materials)) throw new Error('materials 必須為陣列');
  if (!Array.isArray(input.processes)) throw new Error('processes 必須為陣列');
  if (!Array.isArray(input.steps) || input.steps.length === 0)
    throw new Error('steps 至少需一階');
  if (!input.rates || !(input.rates.THB > 0)) throw new Error('rates.THB 必須 > 0');
  if (!(input.efficiencyPct > 0)) throw new Error('efficiencyPct 必須 > 0');
  for (const s of input.steps) {
    if (s.marginPct >= 100) throw new Error(`margin 不可 >= 100% (moq ${s.moq})`);
  }
}
