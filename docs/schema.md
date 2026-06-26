# Firestore 資料模型（V1）

核心修正（相對於最初照畫面拆欄位）：**報價必須有版本與凍結**。報價會被退回重做、匯率/LME 隨時間變動，報出去那一刻用的參數必須鎖住，否則重建不出歷史報價。

## Collection 結構

```
users/{uid}
  email, name, role('PM'|'Engineer'|'Sourcing'|'BD'|'FM'|'admin'), signatureUrl

customers/{id}
  name, isEndCustomer, contact, address, paymentTerms, shippingTerms

projects/{id}
  code (例：PRJ-2026-001), name, businessUnit, rfqIds[]   // 一個 project 可整批報價/出 PDF

rfqs/{rfqId}
  docReference, customerId, endCustomerId, projectId, businessUnit,
  partNumber, drawingVersion, annualVolume, targetPrice,
  factoryType('stamping'|'injection'),   // ★決定用哪個 Adapter
  status, dueDate, pic, pmNotes, lme{from,to,refDate}, createdAt, updatedAt

rfqs/{rfqId}/bom/{lineId}        // 原始 BOM（廠別欄位不同，由 Adapter 解讀）
rfqs/{rfqId}/processes/{stepId}  // 原始工序
rfqs/{rfqId}/nre/{nreId}

rfqs/{rfqId}/versions/{versionId}     // ★報價凍結快照（不可變）
  createdAt, createdBy,
  costingInput { ... },     // 餵進引擎的完整輸入（含當下 rates/LME）
  quoteResult  { ... },     // 引擎輸出（單位成本、階梯售價、人力、敏感度）
  frozenRates  { THB, lmeCopperFrom, lmeCopperTo, asOfDate }

material_master/{id}   // 料目錄（常態）— 與報價快照分離，改它不動舊報價
  mfg, mpn, internalPn, description, defaultUnitPrice, currency, moq, leadTime

process_master/{id}    // 工序目錄
exchange_rates/{code}  // systemRate, marketRate, buffer, isDefault

rfq_approvals/{id}     // 審批流狀態機
  rfqId, step, status, userId, department, datetime, remark

audit_log/{id}         // setting, section, oldValue, newValue, modifiedBy, modifiedAt
```

## 三條界線鐵則

1. **目錄 vs 快照分離**：`material_master` 是常態目錄；報價當下的單價/MOQ/lead time 複製進 `versions.costingInput`。改料庫價格，舊報價不可被連動。
2. **凍結即不可變**：`versions` 文件 create 後禁止 update/delete（已在 `firestore.rules` 強制）。
3. **計算結果不長存**：margin、人力、階梯售價平時即時由引擎算；只有 freeze 那一刻把 `quoteResult` 寫進快照。

## 廠別欄位差異（只影響 bom/processes 子集合與對應 Adapter）

| | 射出 (injection) | 沖壓 (stamping) |
|---|---|---|
| bom 關鍵欄位 | unitPrice, currency, usage, lossPct | blankWeightG, materialUtilPct, unitPricePerKg, lossPct |
| processes 關鍵欄位 | totalSec | spm, stations, setupSec |

兩者經 Adapter 換算後，都變成引擎認得的 `CostingMaterial[]` / `CostingProcess[]`。
