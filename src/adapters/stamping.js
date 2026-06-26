// =============================================================================
// 沖壓成本模型 (STAMPING ADAPTER) — 🤖 變動量，這是要交給弱模型實作的檔案
// =============================================================================
// 職責：把沖壓廠的原始 BOM / 工序資料，換算成標準化的 CostingMaterial[] / CostingProcess[]。
// 換算完成後，報價引擎就完全不需要知道這是沖壓。
//
// ★ 弱模型規則：見專案根目錄 AI_RULES.md。
//   你只能修改 FILL HERE 區塊；禁止改 import、函數簽名、契約型別。
//   完成後必須通過 test/stamping-adapter.test.js。
//
// 沖壓換算重點（與射出不同之處）：
//   每件料成本 = 毛胚重(blank) ÷ 條料利用率 × 單價   （吃廢料率/條料排版）
//   每件秒數   = 60 ÷ SPM（衝程/分）×（站數修正）
// =============================================================================

/**
 * @param {Array} bom        沖壓 BOM 原始列（含 blankWeight, materialUtilPct, unitPrice, currency, lossPct…）
 * @param {Object} ctx       換算情境（含 thbRate 等，把所有單價換成 base 幣別）
 * @returns {import('../contracts.js').CostingMaterial[]}
 */
export function toMaterialLines(bom, ctx) {
  // ===== FILL HERE =====
  throw new Error('stamping.toMaterialLines 尚未實作（Phase 2，交給弱模型）');
  // ===== END FILL =====
}

/**
 * @param {Array} proc      沖壓工序原始列（含 spm, stations, setupSec…）
 * @param {Object} ctx
 * @returns {import('../contracts.js').CostingProcess[]}
 */
export function toProcessLines(proc, ctx) {
  // ===== FILL HERE =====
  throw new Error('stamping.toProcessLines 尚未實作（Phase 2，交給弱模型）');
  // ===== END FILL =====
}
