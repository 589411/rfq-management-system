// =============================================================================
// 契約層 (CONTRACTS) — 🔒 鎖死層，禁止弱模型修改
// =============================================================================
// 這個檔案定義「報價引擎(不變量)」與「廠別成本模型(變動量)」之間的唯一介面。
// 所有 Adapter 都必須產出 CostingInput；引擎只認得 CostingInput / QuoteResult。
// 只要不改這個檔案，引擎就永遠不需要為了新廠別而改動。
//
// 使用 JSDoc typedef（純前端、無 build step，瀏覽器與 Node 皆可直接執行）。
// =============================================================================

/**
 * 一條已標準化的料（由廠別 Adapter 換算後產出，單位皆為 base 幣別「每件」）
 * @typedef {Object} CostingMaterial
 * @property {string} lineId       唯一鍵
 * @property {number} netUnitCost  每件淨料成本（base 幣別，例如 USD）
 * @property {number} lossPct      損耗百分比（例如 2.0 表示 2%）
 * @property {boolean} [lmeLinked] 是否吃 LME（銅）連動，預設 false
 */

/**
 * 一條已標準化的工序（由廠別 Adapter 換算後產出，單位為「每件秒數」）
 * @typedef {Object} CostingProcess
 * @property {string} stepId    唯一鍵
 * @property {number} secPerPc  每件加工秒數
 * @property {number} [setupSec] 每件分攤的開機/換模秒數，預設 0
 */

/**
 * 報價當下凍結用的市場參數
 * @typedef {Object} MarketRates
 * @property {number} THB           USD→THB 匯率（base/labor 之間）
 * @property {number} [lmeCopperFrom] LME 銅價區間下限 (USD/MT)
 * @property {number} [lmeCopperTo]   LME 銅價區間上限 (USD/MT)
 * @property {string} asOfDate      鎖定日期 YYYY-MM-DD
 */

/**
 * 一個階梯（MOQ + margin）
 * @typedef {Object} PricingStep
 * @property {number} moq        最小訂購量
 * @property {number} marginPct  毛利百分比（例如 50.0 表示 50%）
 */

/**
 * 一筆 NRE
 * @typedef {Object} NreItem
 * @property {string} desc
 * @property {number} amount
 * @property {string} currency
 */

/**
 * 報價引擎的標準輸入。廠別 Adapter 的唯一產出目標。
 * @typedef {Object} CostingInput
 * @property {string} rfqId
 * @property {number} annualVolume       年用量
 * @property {{base:string, labor:string}} currency  base=報價幣別, labor=工費幣別
 * @property {CostingMaterial[]} materials
 * @property {CostingProcess[]} processes
 * @property {number} laborRatePerMin    工費率（labor 幣別 / 分鐘）
 * @property {number} efficiencyPct      稼動效率（例如 90.0）
 * @property {number} matShipPct         料運費百分比
 * @property {NreItem[]} nre
 * @property {MarketRates} rates
 * @property {PricingStep[]} steps
 * @property {Object} [config]
 * @property {number} [config.vatPct]            含稅率，預設 7.0
 * @property {number} [config.workingDaysPerYear] 預設 264
 * @property {number} [config.minutesPerDay]      預設 480
 */

/**
 * 成本明細
 * @typedef {Object} CostBreakdown
 * @property {number} materialCost
 * @property {number} materialLoss
 * @property {number} materialShipping
 * @property {number} processCost
 */

/**
 * 單一階梯的計算結果
 * @typedef {Object} StepResult
 * @property {number} moq
 * @property {number} marginPct
 * @property {number} sellBase      base 幣別售價
 * @property {number} sellLabor     labor 幣別售價
 * @property {number} sellLaborVat  labor 幣別含稅售價
 */

/**
 * 人力建議
 * @typedef {Object} ManpowerResult
 * @property {number} headcount
 * @property {number} taktTimeMin
 * @property {number} dailyVolume
 */

/**
 * 匯率敏感度的單一情境
 * @typedef {Object} SensitivityRow
 * @property {number} ratePct       匯率變動 %（例如 -5, -3, +3, +5）
 * @property {number} unitCost
 * @property {number} marginPct
 * @property {number} deltaMarginPp 相對 baseline 的 margin 變動（百分點）
 */

/**
 * 報價引擎的標準輸出。
 * @typedef {Object} QuoteResult
 * @property {string} rfqId
 * @property {{base:number, labor:number}} unitCost
 * @property {CostBreakdown} breakdown
 * @property {StepResult[]} steps
 * @property {ManpowerResult} manpower
 * @property {SensitivityRow[]} sensitivity
 * @property {MarketRates} frozenRates
 */

/**
 * 廠別成本模型介面。射出 / 沖壓各實作一份。
 * 唯一職責：把該廠的原始資料換算成 CostingInput 的 materials[] 與 processes[]。
 * @typedef {Object} FactoryAdapter
 * @property {(bom:any[], ctx:any) => CostingMaterial[]} toMaterialLines
 * @property {(proc:any[], ctx:any) => CostingProcess[]} toProcessLines
 */

// 此檔僅含型別定義，無執行碼。匯出一個常數方便其他檔案 import 時不報空模組。
export const CONTRACT_VERSION = '1.0.0';
