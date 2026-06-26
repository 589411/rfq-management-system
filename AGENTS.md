# AGENTS.md — Codex 工作守則（請務必遵守）

> Codex 啟動時會自動讀本檔。這是這個專案不可違反的規則。
> 一句話：**測試決定對錯。你的工作是讓指定的測試變綠，不是改測試。**

## 專案是什麼
沖壓加工廠的 RFQ / 報價系統。核心架構＝**固定的報價引擎（不變量）＋ 可插拔的廠別成本模型（變動量）**。
純前端 + Firebase，無 build step（ES modules + JSDoc），測試用 Node 內建 `node --test`，零相依。

## 🔒 鎖死檔案 — 絕對不可修改
- `src/contracts.js`（引擎↔Adapter 的契約）
- `src/engine/quote-engine.js`（報價引擎）
- `src/money.js`
- `firestore.rules`、`docs/`
- `test/` 底下任何測試檔與 fixtures

若你認為鎖死檔案有錯，**停下來、用文字說明問題**，不要自行修改。

## 🤖 可修改檔案 — 只能改這些，且只改標記區塊
- `src/adapters/*.js`（成本模型）
- `src/ui/*`（畫面，Phase 4 之後才有）

每個可修改檔案內有 `// ===== FILL HERE =====` 與 `// ===== END FILL =====`。
**你只能在這兩行之間寫程式碼。** 不要動 import、函數簽名、JSDoc。

## 硬規則（不可妥協）
1. 不修改任何契約型別、函數簽名、import。
2. 不新增 npm 套件或任何相依（本專案刻意零相依）。
3. 不修改 Firestore schema 或 `firestore.rules`。
4. 一次只改「被指派的那一個檔案」，不做跨檔重構。
5. **絕對不修改測試檔來讓它通過。** 這是最嚴重的違規。
6. 金額計算用整數最小單位或最後才四捨五入；幣別必須帶 currency code。
7. 所有計算函數必須是純函數（相同輸入→相同輸出，無副作用）。

## 完成的定義（Definition of Done）
- 跑對應的驗收指令（如 `npm run test:injection`）全綠。
- 只動了被指派的單一檔案的 FILL HERE 區塊。
- 回報時貼出測試執行結果。

## 怎麼跑測試
```bash
npm test               # 引擎基準（應永遠全綠，代表鎖死核心沒被弄壞）
npm run test:injection # 射出 Adapter 驗收目標（實作前是紅燈，正常）
npm run test:stamping  # 沖壓 Adapter 驗收目標
npm run test:all       # 全部一起跑
```
「啟用某個驗收測試」＝跑它的指令即可，**不需要也不可以修改任何測試檔**。測試檔對你（Codex）全程上鎖。

## 工作循環（每個任務都照這個走）
1. 讀被指派檔案的 JSDoc 與對應測試，搞懂期望的輸入/輸出。
2. 只在 FILL HERE 區塊寫實作。
3. 跑對應測試。沒綠 → 看錯誤訊息修實作（不准改測試）→ 再跑。
4. 全綠 → 貼出 `node --test` 結果與你改了哪個檔案。
