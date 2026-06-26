// =============================================================================
// 金額工具 (MONEY) — 🔒 鎖死層，禁止弱模型修改
// =============================================================================
// 原則：
// 1. 「儲存」的金額一律用整數最小單位（minor units），避免浮點累積誤差。
//    例：USD 1.1032 以「萬分位整數」11032 儲存（scale=4）。
// 2. 「計算中間值」可用浮點，但所有對外輸出的數字都要過 round()。
// 3. 嚴禁對浮點做等值比較（=== / ==）。比較用 approxEqual()。
// =============================================================================

/** 四捨五入到 n 位小數（避免 0.1+0.2 類誤差） */
export function round(value, decimals = 4) {
  const f = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * f) / f;
}

/** 浮點近似相等（給測試與比較用） */
export function approxEqual(a, b, tolerance = 1e-6) {
  return Math.abs(a - b) <= tolerance;
}

/** 小數金額 → 整數最小單位（儲存用）。scale=4 → 1.1032 → 11032 */
export function toMinor(value, scale = 4) {
  return Math.round(value * Math.pow(10, scale));
}

/** 整數最小單位 → 小數金額（顯示用）。11032 → 1.1032 */
export function fromMinor(minor, scale = 4) {
  return minor / Math.pow(10, scale);
}
