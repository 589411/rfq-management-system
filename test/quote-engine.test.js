// =============================================================================
// 黃金測試 (GOLDEN TEST) — 報價引擎核心
// =============================================================================
// 基準 = 示範案例 RFQ-030（教學用模擬數據，非任何真實公司資料）。
// 這份測試是「對與錯的定義」。引擎可重寫，但這些數字不准動。
// 任何廠別 Adapter 產出的 CostingInput 餵進引擎，都應遵守同一套計算規格。
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { computeQuote } from '../src/engine/quote-engine.js';

const here = dirname(fileURLToPath(import.meta.url));
const input = JSON.parse(readFileSync(join(here, 'fixtures/rfq-030.input.json'), 'utf8'));
const expected = JSON.parse(readFileSync(join(here, 'fixtures/rfq-030.expected.json'), 'utf8'));

const TOL = 0.0002;
const near = (actual, want, tol = TOL) =>
  assert.ok(Math.abs(actual - want) <= tol, `期望 ${want} ± ${tol}，實得 ${actual}`);

test('RFQ-030｜成本明細對得上現有系統', () => {
  const r = computeQuote(input);
  near(r.breakdown.materialCost, expected.breakdown.materialCost);
  near(r.breakdown.materialLoss, expected.breakdown.materialLoss);
  near(r.breakdown.materialShipping, expected.breakdown.materialShipping);
  near(r.breakdown.processCost, expected.breakdown.processCost);
});

test('RFQ-030｜單位成本 base/labor', () => {
  const r = computeQuote(input);
  near(r.unitCost.base, expected.unitCost.base);
  near(r.unitCost.labor, expected.unitCost.labor, 0.02);
});

test('RFQ-030｜階梯售價（margin 50% → sell 1.1032 / THB 36.13 / 含稅 38.66）', () => {
  const r = computeQuote(input);
  const s = r.steps[0];
  assert.equal(s.marginPct, expected.step0.marginPct);
  near(s.sellBase, expected.step0.sellBase);
  near(s.sellLabor, expected.step0.sellLabor, 0.02);
  near(s.sellLaborVat, expected.step0.sellLaborVat, 0.02);
});

test('RFQ-030｜人力建議（6 人 / takt 0.57 min / 日產 757.6）', () => {
  const r = computeQuote(input);
  assert.equal(r.manpower.headcount, expected.manpower.headcount);
  near(r.manpower.taktTimeMin, expected.manpower.taktTimeMin, 0.01);
  near(r.manpower.dailyVolume, expected.manpower.dailyVolume, 0.1);
});

test('匯率敏感度｜USD 走弱(rate↓) → 成本升、margin 縮', () => {
  const r = computeQuote(input);
  const minus5 = r.sensitivity.find((x) => x.ratePct === -5);
  assert.ok(minus5.deltaMarginPp < 0, 'rate −5% 時 margin 應下降');
  const plus5 = r.sensitivity.find((x) => x.ratePct === 5);
  assert.ok(plus5.deltaMarginPp > 0, 'rate +5% 時 margin 應上升');
});

test('防呆｜margin >= 100% 應丟錯', () => {
  const bad = structuredClone(input);
  bad.steps = [{ moq: 1, marginPct: 100 }];
  assert.throws(() => computeQuote(bad));
});
