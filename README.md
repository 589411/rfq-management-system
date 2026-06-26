# RFQ 報價系統 — 用 Codex 打造，給非工程師的教學專案

一個可運作的製造業 RFQ／報價系統，同時是一套**教材**：教非軟體背景的人，如何用 Codex（或任何不夠聰明的 AI）在嚴格護欄內，安全地打造出正確的系統。

**核心架構：一顆固定的報價引擎（不變量）＋ 可插拔的廠別成本模型（變動量）。**
射出↔沖壓的差別只在「工序怎麼吃料、怎麼算工時」；換算成兩個標準化數字（每件料成本、每件工時秒數）後，後面整條報價鏈（料費＋工費＋NRE → 單位成本 → 階梯報價 → 鎖匯率/LME → 出 PDF）完全相同。**換廠別只換一塊插槽，引擎一行都不用改。**

> ⚠️ 開源教學專案，所有數據皆為**模擬**，不含任何真實公司、客戶、人員或料號資訊。

## 真正要教的三件事（例子會忘，這些跟著走一輩子）

1. **搭 harness**：用契約＋鎖死核心＋驗收測試，框住不夠聰明的 AI，讓它出不了大錯。
2. **餵對數據**：把圖面／Excel／筆記等亂資料，整理成 AI 吃得進去的結構化、可複用型態。
3. **磨精準 prompt**：把話講到讓 AI 沒得亂猜。

## 快速開始（30 秒看到成果）

```bash
git clone https://github.com/589411/rfq-management-system.git
cd rfq-management-system
npm test                                                # 引擎 6 項黃金測試全綠
npm run quote -- test/fixtures/rfq-030.input.json       # 射出（舊廠）範例報價
npm run quote -- test/fixtures/stamping-demo.input.json # 沖壓（新廠）範例報價 — 同一顆引擎
```

零相依，不需 `npm install`（只用 Node 內建測試器）。

## 線上示範
`index.html` 是純前端互動示範：直接呼叫報價引擎，改任一欄位即時重算成本、階梯報價、人力與匯率敏感度。
- 線上版（推上 GitHub Pages 後）：`https://589411.github.io/rfq-management-system/`
- 本機預覽（ES module 需簡易 server）：`npx serve` 或 `python -m http.server`，再開瀏覽器。

## 技術棧
純前端 + Firebase（Auth + Firestore），部署 GitHub Pages。無 build step（ES modules + JSDoc）。測試用 Node 內建 `node --test`，零相依。

## 目錄結構

```
src/
  contracts.js          🔒 引擎↔Adapter 的唯一契約（JSDoc typedefs）
  money.js              🔒 金額工具（整數最小單位、四捨五入）
  engine/quote-engine.js 🔒 報價引擎（不變量核心，純函數）
  adapters/
    stamping.js         🤖 沖壓成本模型（待弱模型實作）
    injection.js        🤖 射出成本模型（對照組）
test/
  quote-engine.test.js  黃金測試（基準=示範案例 RFQ-030 模擬數據）✅ 通過
  injection-adapter.test.js  射出 Adapter 驗收目標（npm run test:injection）
  stamping-adapter.test.js   沖壓 Adapter 驗收目標（npm run test:stamping）
  fixtures/             測試資料
tools/quote.mjs         餵 CostingInput 印出報價（npm run quote -- <檔>）
index.html              純前端互動示範頁
firestore.rules         🔒 安全規則（凍結不可變 + 角色寫入）
AGENTS.md               Codex 啟動時自動讀取的護欄（鎖死/可改、硬規則、測試流程）
AI_RULES.md             給 ChatGPT/Gemini 的防呆規則與任務模板
docs/
  工作坊_Harness與精準Prompt.md     教學★核心：harness 本質、餵數據、磨 prompt
  工作坊_資料結構化與站點盤點.md     教學：圖面/Excel/筆記 → 結構化可複用資料
  課程進度_8堂教案.md                教學：8 堂 50 分鐘課程進度與時間分配
  上課腳本_第2堂與第5堂.md           逐字腳本：射出/沖壓對照（含可貼 prompt）
  上課腳本_第1_3_4_6堂.md            逐字腳本：其餘四堂
  學生指南_用Codex打造報價系統.md     學生自學：Codex(Windows) 一步步打造
  開發計劃_V1.md                     完整開發計劃（架構、契約、AI 控制、分階段）
  schema.md                          Firestore 資料模型
  templates/                         可複用模板：工廠檔 / 料件檔 / 站點盤點表
```

## 教學用途
本專案設計成「教材」。**射出/沖壓只是例子；真正要教的是三個可遷移能力：搭 harness、餵對數據、磨精準 prompt。**
- 核心觀念先讀 `docs/工作坊_Harness與精準Prompt.md`。
- 動手：`docs/工作坊_資料結構化與站點盤點.md`（把亂資料變結構化）→ `docs/學生指南_用Codex打造報價系統.md`（用 Codex 填實作）。
- 課程規劃見 `docs/課程進度_8堂教案.md`。Codex 會自動遵守 `AGENTS.md`。

🔒 = 鎖死層，由人/聰明模型維護，禁止弱模型修改
🤖 = 可外包層，照契約交給弱模型實作，須通過對應測試

## 跑測試

```bash
npm test               # 引擎基準（應永遠全綠）
npm run test:injection # 射出 Adapter 驗收目標（實作前是紅燈）
npm run test:stamping  # 沖壓 Adapter 驗收目標
npm run test:all       # 全部一起跑
```

「啟用」某個驗收測試＝跑它的指令，不需要修改任何檔案。
目前狀態：引擎 6 項全綠（已對照示範案例 RFQ-030 驗證，誤差 < 0.0002）；Adapter 為待實作的紅燈目標。

## 開發流程（如何讓弱模型守規矩）
1. 聰明這端先鎖死契約、引擎、測試（已完成 = Phase 0/1）。
2. 把 Adapter / UI 的單檔任務，照 `AI_RULES.md` 的模板交給 ChatGPT/Gemini。
3. 模型只能改 `FILL HERE` 區塊，產出必須通過對應測試。沒綠就重生成，不准改測試。

詳見 `docs/開發計劃_V1.md`。
