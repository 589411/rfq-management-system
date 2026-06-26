# 沖壓加工廠 RFQ / 報價系統

以射出成型廠 RFQ 系統為範本，打造沖壓加工廠的報價系統。
**核心架構：一顆固定的報價引擎（不變量）＋ 可插拔的廠別成本模型（變動量）。**

射出與沖壓的差別只在「工序怎麼吃料、怎麼算工時」。一旦各廠的 BOM/工序被換算成兩個標準化數字（每件料成本、每件工時秒數），後面整條報價鏈（料費＋工費＋NRE → 單位成本 → 階梯報價 → 鎖匯率/LME → 出 PDF）完全相同。

> ⚠️ 本 repo 為開源教學專案，所有數據皆為**模擬**，不含任何真實公司、客戶、人員或料號資訊。

## 線上示範
`index.html` 是純前端互動示範：直接呼叫報價引擎，改任一欄位即時重算成本、階梯報價、人力與匯率敏感度。
- 本機預覽（需簡易 server，因 ES module）：`npx serve` 或 `python -m http.server`，再開 `http://localhost:8000/`。
- 部署：推上 GitHub 後開 Settings → Pages → 選 main 分支根目錄，即可線上瀏覽。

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
firestore.rules         🔒 安全規則（凍結不可變 + 角色寫入）
docs/
  開發計劃_V1.md         完整開發計劃（架構、契約、AI 控制、分階段）
  schema.md             Firestore 資料模型
AGENTS.md               Codex 啟動時自動讀取的護欄（鎖死/可改、硬規則、測試流程）
AI_RULES.md             給 ChatGPT/Gemini 的防呆規則與任務模板
docs/工作坊_Harness與精準Prompt.md         教學用★核心：harness 本質、餵數據、磨 prompt
docs/學生指南_用Codex打造報價系統.md       教學用：帶學生用 Codex(Windows) 一步步打造
docs/工作坊_資料結構化與站點盤點.md         教學用：圖面/Excel/筆記 → 結構化可複用資料
docs/課程進度_8堂教案.md                    教學用：8 堂 50 分鐘課程進度與時間分配
docs/templates/                            可複用模板：工廠檔 / 料件檔 / 站點盤點表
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
