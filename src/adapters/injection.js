// =============================================================================
// 射出成本模型 (INJECTION ADAPTER) — 🤖 變動量，弱模型實作的對照組
// =============================================================================
// 職責：把射出廠（示範範本）的 BOM / 工序，換算成標準化 CostingMaterial[] / CostingProcess[]。
// 用途：對照組。若同一顆引擎能同時跑射出與沖壓並都正確，證明契約這道牆設計正確。
//
// ★ 弱模型規則：見 AI_RULES.md。完成後須通過 test/injection-adapter.test.js。
//
// 射出換算重點：
//   每件料成本 = (單價換成 base) × usage    （THB 單價需 ÷ thbRate 轉 base）
//   每件秒數   = 工序的 Total(s)（已是每件秒數）
// =============================================================================

/**
 * @param {Array} bom   射出 BOM 列：{ lineId, unitPrice, currency('THB'|'USD'), usage, lossPct }
 * @param {Object} ctx  { thbRate }
 * @returns {import('../contracts.js').CostingMaterial[]}
 */
export function toMaterialLines(bom, ctx) {
  // ===== FILL HERE =====
  throw new Error('injection.toMaterialLines 尚未實作（Phase 2，交給弱模型）');
  // ===== END FILL =====
}

/**
 * @param {Array} proc  射出工序列：{ stepId, totalSec }
 * @param {Object} ctx
 * @returns {import('../contracts.js').CostingProcess[]}
 */
export function toProcessLines(proc, ctx) {
  // ===== FILL HERE =====
  throw new Error('injection.toProcessLines 尚未實作（Phase 2，交給弱模型）');
  // ===== END FILL =====
}
