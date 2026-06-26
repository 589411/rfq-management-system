// =============================================================================
// 沖壓 Adapter 驗收測試 — 🤖 範本（待填真實沖壓案例）
// =============================================================================
// 這是「你工廠的目標」。在 src/adapters/stamping.js 還沒實作前，跑這個檔案是紅燈，
// 那是正常的——紅燈就是要 Codex 做到的目標。
// 啟用方式：跑 `npm run test:stamping`（不需要修改任何檔案）。
// 上課時把下面的 fixture 數字換成你工廠手算過的真實案例。
//
// 沖壓驗收要點：
//  - 每件料成本 = 毛胚重 ÷ 條料利用率 × 單價（換成 base 幣別）
//  - 每件秒數   = 60 ÷ SPM ×（站數修正）
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toMaterialLines, toProcessLines } from '../src/adapters/stamping.js';

// 範例 fixture（數字為示意，待真實案例替換）
const ctx = { thbRate: 32.7481 };
const bom = [
  { lineId: 's1', blankWeightG: 12.5, materialUtilPct: 80, unitPricePerKg: 95, currency: 'THB', lossPct: 1.0 },
];
const proc = [{ stepId: 'sp1', spm: 80, stations: 1, setupSec: 0 }];

test('沖壓 Adapter｜料換算產出標準化 netUnitCost', () => {
  const lines = toMaterialLines(bom, ctx);
  assert.ok(lines.every((m) => typeof m.netUnitCost === 'number' && m.netUnitCost > 0));
});

test('沖壓 Adapter｜SPM 換算每件秒數（80 SPM → 0.75 s/pc）', () => {
  const procs = toProcessLines(proc, ctx);
  assert.ok(Math.abs(procs[0].secPerPc - 60 / 80) <= 0.001, `實得 ${procs[0].secPerPc}`);
});
