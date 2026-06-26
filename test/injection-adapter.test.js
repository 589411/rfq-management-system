// =============================================================================
// 射出 Adapter 驗收測試 — 🤖 這是交給弱模型的「對與錯定義」
// =============================================================================
// 這是「目標」。在 src/adapters/injection.js 還沒實作前，跑這個檔案會是紅燈，
// 那是正常的——紅燈就是今天要 Codex 做到的目標。
// 啟用方式：跑 `npm run test:injection`（不需要修改任何檔案）。
// 換算正確 → 整條報價鏈自然對得上示範案例 RFQ-030。
// =============================================================================

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { toMaterialLines, toProcessLines } from '../src/adapters/injection.js';

const here = dirname(fileURLToPath(import.meta.url));
const raw = JSON.parse(readFileSync(join(here, 'fixtures/injection-rfq030.raw.json'), 'utf8'));

test('射出 Adapter｜BOM 換算後每件料成本總和 ≈ 0.4597 (USD)', () => {
  const lines = toMaterialLines(raw.bom, raw.ctx);
  const sum = lines.reduce((s, m) => s + m.netUnitCost, 0);
  assert.ok(Math.abs(sum - raw.expect.materialCostSum) <= 0.0002, `實得 ${sum}`);
});

test('射出 Adapter｜lossPct 須逐行保留', () => {
  const lines = toMaterialLines(raw.bom, raw.ctx);
  assert.deepEqual(
    lines.map((m) => m.lossPct),
    raw.bom.map((b) => b.lossPct),
  );
});

test('射出 Adapter｜工序換算後每件秒數總和 = 47', () => {
  const procs = toProcessLines(raw.proc, raw.ctx);
  const sum = procs.reduce((s, p) => s + p.secPerPc, 0);
  assert.equal(sum, raw.expect.processSecSum);
});
