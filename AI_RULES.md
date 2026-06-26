# AI 開發控制規則（給 ChatGPT / Gemini 等弱模型）

> 原理：模型出錯率正比於任務的模糊度與範圍。把每個任務縮到「單檔、契約明確、有測試判生死」，弱模型就難以出包。
> 聰明這端負責「定義對與錯」（契約＋測試），笨模型只負責「填到對為止」。

## 鐵則（每次派任務都貼這段給模型）

```
你只能修改檔案中標記 FILL HERE 的區塊。嚴禁：
1. 修改任何契約型別、函數簽名、import（尤其 src/contracts.js）。
2. 新增 npm 套件或任何相依。
3. 修改 Firestore schema 或 firestore.rules。
4. 跨檔案重構，或修改其他檔案。
5. 修改測試檔。
金額一律用整數最小單位計算，幣別必須帶 currency code。
所有計算函數必須是純函數（相同輸入→相同輸出，無副作用）。
完成後必須能通過附帶的測試；請貼出測試執行結果（node --test <檔案>）。
只回傳被修改檔案的完整內容，不要解釋。
```

## 鎖死層（🔒 絕不外包，由你/聰明模型維護）

- `src/contracts.js` — 引擎與 Adapter 之間的唯一介面
- `src/engine/quote-engine.js` — 報價引擎（不變量）
- `src/money.js` — 金額工具
- `firestore.rules`、`docs/schema.md` — 資料安全與結構
- `test/quote-engine.test.js`、所有 fixtures — 對與錯的定義

## 可外包層（🤖 交給弱模型，照契約填）

- `src/adapters/stamping.js` — 沖壓成本模型
- `src/adapters/injection.js` — 射出成本模型（對照組）
- 各 UI 畫面元件（Phase 4）

## 任務派發模板（複製、填空、貼給模型）

```
【任務】實作 <檔名> 中的 <函數名>
【背景】此函數屬於 <沖壓/射出> 成本模型，把 <BOM/工序> 換算成標準化的每件數字。
【契約】輸入/輸出型別見 src/contracts.js（勿改）。
【規則】<貼上本檔「鐵則」整段>
【驗收】須通過對應指令（如 `npm run test:injection` / `npm run test:stamping`）。
【交付】只回傳該檔案完整內容 + 測試執行結果，不要解釋。
```

## 驗收流程

1. 跑對應驗收指令看到紅燈（如 `npm run test:injection`）。啟用測試＝跑指令，不需也不可改測試檔。
2. 把上面模板填好丟給模型。
3. 收到回覆 → 覆蓋實作檔 → 再跑一次驗收指令。
4. 全綠才算過；沒綠就把錯誤訊息回貼給模型重生成，不准改測試。
