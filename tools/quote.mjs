// =============================================================================
// quote.mjs — 餵一個 CostingInput JSON，印出報價結果（看得到的成果用）
// 用法：node tools/quote.mjs <CostingInput.json>
// 例：  node tools/quote.mjs test/fixtures/rfq-030.input.json
// =============================================================================
import { readFileSync } from 'node:fs';
import { computeQuote } from '../src/engine/quote-engine.js';

const path = process.argv[2];
if (!path) {
  console.error('用法: node tools/quote.mjs <CostingInput.json>');
  process.exit(1);
}

const input = JSON.parse(readFileSync(path, 'utf8'));
const r = computeQuote(input);

console.log(`\n=== 報價結果：${r.rfqId} ===`);
console.log(`單位成本：USD ${r.unitCost.base}　/　THB ${r.unitCost.labor}`);
console.log(`成本明細：料 ${r.breakdown.materialCost}　損耗 ${r.breakdown.materialLoss}　運費 ${r.breakdown.materialShipping}　工序 ${r.breakdown.processCost}`);
console.log('階梯報價：');
for (const s of r.steps) {
  console.log(`　MOQ ${String(s.moq).padStart(6)}　margin ${s.marginPct}%　→ USD ${s.sellBase}　/　THB ${s.sellLabor}（含稅 ${s.sellLaborVat}）`);
}
console.log(`人力建議：${r.manpower.headcount} 人　takt ${r.manpower.taktTimeMin} 分/件　日產 ${r.manpower.dailyVolume} 件`);
console.log(`凍結匯率：THB ${r.frozenRates.THB}（${r.frozenRates.asOfDate}）\n`);
