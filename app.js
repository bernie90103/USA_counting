const LIVE_RATE_URL = "https://fxapi.app/api/USD/TWD.json";
const PRETRIP_FILTER = "pretrip";
const ALL_MONTHS_FILTER = "all";
const TRIP_FILTER = "trip";
let CAMPUS_CARD_DEPOSITS = [];
let CAMPUS_CARD_STARTING_BALANCE = 0;
const CAMPUS_CARD_PAYMENT_METHOD = "學生證";
const CASH_PAYMENT_METHOD = "現金";
const TAIWAN_CARD_PAYMENT_METHOD = "台灣信用卡";
const UNRECORDED_PAYMENT_METHOD = "未記錄";
const EXPENSE_CATEGORIES = ["房租", "超市", "學餐", "外食", "購物", "網購", "3C", "交通", "機票", "住宿", "景點", "學費", "醫療", "娛樂", "其他"];
const INCOME_CATEGORIES = ["rec center", "學校", "代收代付", "其他收入"];
const RENT_MERCHANTS = ["Marshall"];
const MARSHALL_NAME = /\bmarshall\b/;
const SCHOOL_MEAL_MERCHANTS = [
  "The Commons on the Green",
  "Chick-fil-A",
  "Starbucks HSC",
  "Mein Bowl",
  "Panera Bread",
  "Vocelli Pizza",
  "The Den by Denny's",
  "Moe's Southwest Grill",
  "WOW American Eats",
  "Einstein Bros. Bagels",
  "Blenz",
  "WOW Bao",
  "The Grid",
  "Magic City Eats",
  "校園餐車",
  "C-Store",
  "UAB 校內餐飲",
];
const OTHER_MERCHANTS = ["Pepsi Vending API", "WEPA"];
const GROCERY_MERCHANTS = [
  "Publix",
  "Trader Joe's",
  "Target",
  "Oriental Market",
  "Hometown market",
  "ALDI",
  "Dollar Tree",
  "好市多",
  "Sam's Club",
  "Walmart",
  "Ollie's",
  "Buc-ee's",
  "Whole Foods",
];
const TRANSPORT_MERCHANTS = ["delta航空", "Uber", "Lyft", "Metro", "BWI 火車", "MARC"];
const FLIGHT_MERCHANTS = ["Southwest Airlines", "delta航空"];
const LODGING_MERCHANTS = ["DoubleTree by Hilton"];
const RESTAURANT_MERCHANTS = ["Bonkers' Chinese Burger", "Wok A Holic", "Blue Pearl Buffet & Grill", "Firepan Korean BBQ"];
const DINING_MERCHANTS = ["星巴克", "Canes", "珍珠奶茶", "一般外食", ...RESTAURANT_MERCHANTS];
const SHOPPING_MERCHANTS = ["Marshalls", "航空太空博物館商店"];
const ATTRACTION_MERCHANTS = ["National Archives"];
const WASHINGTON_MERCHANTS = new Set([
  "Southwest Airlines",
  "DoubleTree by Hilton",
  "Metro",
  "BWI 火車",
  "MARC",
  "航空太空博物館商店",
  "National Archives",
  ...RESTAURANT_MERCHANTS,
]);
const WASHINGTON_CATEGORIES = new Set(["住宿", "景點"]);
const WASHINGTON_TRIP_PATTERN = /華盛頓|Washington|D\.?\s*C\.?/i;
const WASHINGTON_NOTE_PATTERN = /華盛頓|華府|washington|\bdc\b|d\.?\s*c\.?|smithsonian|史密森尼|博物館|國家檔案館|紀念碑|國會山莊|白宮|\bbwi\b|\bmarc\b|\biad\b|\bdca\b/i;
const ONLINE_SHOPPING_MERCHANTS = [
  "Amazon",
  "Walmart.com",
  "Target.com",
  "Costco.com",
  "Best Buy",
  "eBay",
  "Etsy",
  "Temu",
  "SHEIN",
  "AliExpress",
];
const TECH_MERCHANTS = [
  "Apple Store",
  "Best Buy",
  "Amazon",
  "Micro Center",
];
const REC_CENTER_INCOME_MERCHANTS = ["operation assisted", "lifeguard"];
const SCHOOL_INCOME_MERCHANTS = ["UAB INTO"];
const REIMBURSEMENT_INCOME_MERCHANTS = ["同學/朋友", "個人", "轉帳", "其他"];
const OTHER_INCOME_MERCHANTS = ["轉帳", "利息", "獎學金", "其他"];
const INCOME_MERCHANTS = [
  ...REC_CENTER_INCOME_MERCHANTS,
  ...SCHOOL_INCOME_MERCHANTS,
  ...REIMBURSEMENT_INCOME_MERCHANTS,
  ...OTHER_INCOME_MERCHANTS,
];
const CATEGORY_MERCHANTS = {
  房租: RENT_MERCHANTS,
  超市: GROCERY_MERCHANTS,
  學餐: SCHOOL_MEAL_MERCHANTS,
  外食: DINING_MERCHANTS,
  購物: SHOPPING_MERCHANTS,
  網購: ONLINE_SHOPPING_MERCHANTS,
  "3C": TECH_MERCHANTS,
  交通: TRANSPORT_MERCHANTS,
  機票: FLIGHT_MERCHANTS,
  住宿: LODGING_MERCHANTS,
  景點: ATTRACTION_MERCHANTS,
  其他: OTHER_MERCHANTS,
  "rec center": REC_CENTER_INCOME_MERCHANTS,
  學校: SCHOOL_INCOME_MERCHANTS,
  代收代付: REIMBURSEMENT_INCOME_MERCHANTS,
  其他收入: OTHER_INCOME_MERCHANTS,
};
const MERCHANTS = new Set(Object.values(CATEGORY_MERCHANTS).flat());
const CHASE_DEBIT_PAYMENT_METHOD = "chase debit card";
const PRIME_VISA_PAYMENT_METHOD = "chase credit prime VISA";
const PAYMENT_METHODS = [
  TAIWAN_CARD_PAYMENT_METHOD,
  CHASE_DEBIT_PAYMENT_METHOD,
  PRIME_VISA_PAYMENT_METHOD,
  CAMPUS_CARD_PAYMENT_METHOD,
  CASH_PAYMENT_METHOD,
  UNRECORDED_PAYMENT_METHOD,
];
let isEditMode = false;
let formRevision = null;
let draftId = "";

let pretripExpenses = [];
let tripRecord = null;


const elements = {
  form: document.querySelector("#transactionForm"),
  date: document.querySelector("#date"),
  type: document.querySelector("#type"),
  category: document.querySelector("#category"),
  merchant: document.querySelector("#merchant"),
  paymentMethod: document.querySelector("#paymentMethod"),
  amount: document.querySelector("#amount"),
  note: document.querySelector("#note"),
  exchangeRate: document.querySelector("#exchangeRate"),
  refreshRate: document.querySelector("#refreshRate"),
  rateStatus: document.querySelector("#rateStatus"),
  tripPanel: document.querySelector("#tripPanel"),
  tripTitle: document.querySelector("#tripTitle"),
  tripDates: document.querySelector("#tripDates"),
  tripTotal: document.querySelector("#tripTotal"),
  tripCount: document.querySelector("#tripCount"),
  tripPhoto: document.querySelector("#tripPhoto"),
  tripDays: document.querySelector("#tripDays"),
  viewTrip: document.querySelector("#viewTrip"),
  tripEditor: document.querySelector("#tripEditor"),
  tripEditorLabel: document.querySelector("#tripEditorLabel"),
  tripForm: document.querySelector("#tripForm"),
  tripName: document.querySelector("#tripName"),
  tripStart: document.querySelector("#tripStart"),
  tripEnd: document.querySelector("#tripEnd"),
  tripPreview: document.querySelector("#tripPreview"),
  saveTrip: document.querySelector("#saveTrip"),
  monthFilter: document.querySelector("#monthFilter"),
  paymentSummaryTitle: document.querySelector("#paymentSummaryTitle"),
  monthlyIncomeLabel: document.querySelector("#monthlyIncomeLabel"),
  monthlyIncome: document.querySelector("#monthlyIncome"),
  monthlyIncomeTwd: document.querySelector("#monthlyIncomeTwd"),
  monthlyExpenseLabel: document.querySelector("#monthlyExpenseLabel"),
  monthlyExpense: document.querySelector("#monthlyExpense"),
  monthlyExpenseTwd: document.querySelector("#monthlyExpenseTwd"),
  monthlyBalanceLabel: document.querySelector("#monthlyBalanceLabel"),
  monthlyBalance: document.querySelector("#monthlyBalance"),
  monthlyBalanceTwd: document.querySelector("#monthlyBalanceTwd"),
  dailyAverageLabel: document.querySelector("#dailyAverageLabel"),
  dailyAverage: document.querySelector("#dailyAverage"),
  dailyAverageNote: document.querySelector("#dailyAverageNote"),
  campusCardBalance: document.querySelector("#campusCardBalance"),
  campusCardNote: document.querySelector("#campusCardNote"),
  debitCardTotal: document.querySelector("#debitCardTotal"),
  debitCardTwd: document.querySelector("#debitCardTwd"),
  primeVisaTotal: document.querySelector("#primeVisaTotal"),
  primeVisaTwd: document.querySelector("#primeVisaTwd"),
  campusCardTotal: document.querySelector("#campusCardTotal"),
  campusCardTwd: document.querySelector("#campusCardTwd"),
  cashTotal: document.querySelector("#cashTotal"),
  cashTwd: document.querySelector("#cashTwd"),
  taiwanCardTotal: document.querySelector("#taiwanCardTotal"),
  taiwanCardTwd: document.querySelector("#taiwanCardTwd"),
  unrecordedPaymentTotal: document.querySelector("#unrecordedPaymentTotal"),
  unrecordedPaymentTwd: document.querySelector("#unrecordedPaymentTwd"),
  expenseScopeSummary: document.querySelector("#expenseScopeSummary"),
  expenseScopeSubtitle: document.querySelector("#expenseScopeSubtitle"),
  generalExpenseRatioBar: document.querySelector("#generalExpenseRatioBar"),
  travelExpenseRatioBar: document.querySelector("#travelExpenseRatioBar"),
  generalScopeCard: document.querySelector("#generalScopeCard"),
  travelScopeCard: document.querySelector("#travelScopeCard"),
  generalExpenseTotal: document.querySelector("#generalExpenseTotal"),
  generalExpenseMeta: document.querySelector("#generalExpenseMeta"),
  travelExpenseTotal: document.querySelector("#travelExpenseTotal"),
  travelExpenseMeta: document.querySelector("#travelExpenseMeta"),
  categoryBars: document.querySelector("#categoryBars"),
  merchantBars: document.querySelector("#merchantBars"),
  monthlyTrendChart: document.querySelector("#monthlyTrendChart"),
  trendTravelLegend: document.querySelector("#trendTravelLegend"),
  trendSection: document.querySelector("#trendSection"),
  searchFilter: document.querySelector("#searchFilter"),
  scopePills: document.querySelector("#scopePills"),
  categoryPills: document.querySelector("#categoryPills"),
  filterCount: document.querySelector("#filterCount"),
  clearFilters: document.querySelector("#clearFilters"),
  sortIconDate: document.querySelector("#sortIconDate"),
  sortIconUsd: document.querySelector("#sortIconUsd"),
  sortIconTwd: document.querySelector("#sortIconTwd"),
  transactionTitle: document.querySelector("#transactionTitle"),
  transactionRows: document.querySelector("#transactionRows"),
  emptyState: document.querySelector("#emptyState"),
  exportJson: document.querySelector("#exportJson"),
  exportCsv: document.querySelector("#exportCsv"),
  importJson: document.querySelector("#importJson"),
  importCsv: document.querySelector("#importCsv"),
  saveTransaction: document.querySelector("#saveTransaction"),
  cancelEdit: document.querySelector("#cancelEdit"),
  barTemplate: document.querySelector("#barTemplate"),
};

let transactions = [];
let selectedMonth = "";
let editingId = "";
let searchQuery = "";
let filterCategory = "";
let filterScope = "";
let sortField = "date";
let sortOrder = "desc";
let justAddedId = "";

document.body.classList.toggle("edit-mode", isEditMode);
document.body.classList.toggle("view-mode", !isEditMode);
setDefaultFormValues();
elements.exchangeRate.value = "32.50";
setRateStatus("登入後載入帳本匯率");

elements.exchangeRate.addEventListener("change", async () => {
  if (!isEditMode) return;
  const rate = Number(elements.exchangeRate.value);
  if (!Number.isFinite(rate) || rate <= 0 || rate > 1000) {
    elements.exchangeRate.value = LedgerCloud.settings.exchangeRate || 32.5;
    setRateStatus("請輸入有效匯率。");
    return;
  }
  await saveCloudRate(rate);
});
elements.refreshRate.addEventListener("click", () => refreshLiveRate());
elements.form.addEventListener("input", () => { formRevision ??= LedgerCloud.revision; LedgerCloud.dirty = true; });

elements.monthFilter.addEventListener("change", (event) => {
  selectedMonth = event.target.value;
  render();
});

elements.viewTrip.addEventListener("click", () => {
  if (!tripRecord) return;
  selectedMonth = TRIP_FILTER;
  resetTableFilters();
  render();
  elements.transactionTitle.focus();
});

elements.tripForm.addEventListener("input", renderTripPreview);
elements.tripForm.addEventListener("submit", saveTripSettings);
elements.tripEditor.addEventListener("toggle", () => {
  if (elements.tripEditor.open) renderTripPreview();
  else resetTripForm();
});

{
  elements.type.addEventListener("change", () => {
    const isIncome = elements.type.value === "income";
    if (!editingId) {
      elements.saveTransaction.textContent = isIncome ? "加入收入" : "加入記帳";
    }
    syncCategoryOptionsForType(elements.category.value);
    syncPaymentMethodForCategory(elements.category.value);
    updateFormTone();
  });

  elements.category.addEventListener("change", () => {
    renderMerchantOptions(elements.category.value);
    syncPaymentMethodForCategory(elements.category.value);
    updateFormTone();
  });

  elements.merchant.addEventListener("change", () => {
    updateFormTone();
  });

  elements.note.addEventListener("input", () => {
    updateFormTone();
  });

  elements.form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!isEditMode || LedgerCloud.busy) return;

    const transaction = {
      id: editingId || (draftId ||= makeId()),
      date: elements.date.value,
      type: elements.type.value,
      category: elements.category.value,
      merchant: elements.merchant.value,
      paymentMethod: elements.paymentMethod.value,
      note: elements.note.value.trim(),
      amount: Number(elements.amount.value),
    };

    formRevision ??= LedgerCloud.revision;
    try {
      await LedgerCloud.write(editingId ? "update" : "insert", transaction, formRevision ?? LedgerCloud.revision);
      justAddedId = transaction.id;
      resetForm();
      formRevision = null;
      render();
    } catch (error) { LedgerCloud.showError(error); }

  });

  elements.cancelEdit.addEventListener("click", () => {
    resetForm();
  });

  elements.exportJson.addEventListener("click", () => {
    downloadFile("us-ledger.json", JSON.stringify({ format: "us-ledger-backup-v1", transactions, settings: LedgerCloud.settings }, null, 2), "application/json");
  });

  elements.exportCsv.addEventListener("click", () => {
    const csv = [
      ["date", "type", "category", "merchant", "paymentMethod", "note", "amount"],
      ...transactions.map((item) => [
        item.date,
        item.type,
        item.category,
        item.merchant || "",
        item.paymentMethod,
        item.note,
        item.amount,
      ]),
    ]
      .map((row) => row.map(csvCell).join(","))
      .join("\n");

    downloadFile("us-ledger.csv", csv, "text/csv;charset=utf-8");
  });

  elements.importJson.addEventListener("change", (event) => importCloudFile(event, "json"));
  elements.importCsv.addEventListener("change", (event) => importCloudFile(event, "csv"));
}

elements.transactionRows.addEventListener("click", async (event) => {
  if (!isEditMode || LedgerCloud.busy) return;

  const duplicateButton = event.target.closest("[data-duplicate-id]");
  if (duplicateButton) {
    duplicateTransaction(duplicateButton.dataset.duplicateId);
    return;
  }

  const editButton = event.target.closest("[data-edit-id]");
  if (editButton) {
    formRevision = LedgerCloud.revision;
    beginEdit(editButton.dataset.editId);
    return;
  }

  const deleteButton = event.target.closest("[data-delete-id]");
  if (!deleteButton) return;

  if (!confirm("確定刪除這筆交易？")) return;
  try {
    await LedgerCloud.write("delete", { id: deleteButton.dataset.deleteId });
    if (editingId === deleteButton.dataset.deleteId) resetForm();
    render();
  } catch (error) { LedgerCloud.showError(error); }
});

init();

async function init() {
  setupTableControls();
  await LedgerCloud.start((snapshot) => {
    isEditMode = snapshot?.role === "owner";
    transactions = snapshot ? normalizeTransactions(snapshot.transactions) : [];
    const settings = snapshot?.settings || {};
    pretripExpenses = settings.pretripExpenses || [];
    tripRecord = normalizeTrip(settings.trip);
    CAMPUS_CARD_DEPOSITS = settings.deposits || [];
    CAMPUS_CARD_STARTING_BALANCE = CAMPUS_CARD_DEPOSITS.reduce((sum, item) => sum + Number(item.amount), 0);
    elements.exchangeRate.value = settings.exchangeRate || 32.5;
    elements.exchangeRate.disabled = !isEditMode;
    elements.refreshRate.disabled = !isEditMode;
    document.body.classList.toggle("edit-mode", isEditMode);
    document.body.classList.toggle("view-mode", !isEditMode);
    document.querySelectorAll(".edit-only").forEach((element) => { element.hidden = !isEditMode; });
    if (!isEditMode) elements.tripEditor.open = false;
    if (!elements.tripEditor.open) resetTripForm();
    if (!snapshot) {
      resetForm();
      selectedMonth = "";
      searchQuery = "";
      elements.searchFilter.value = "";
      filterCategory = "";
      filterScope = "";
      formRevision = null;
    }
    setRateStatus(settings.rateUpdatedAt ? `帳本匯率更新：${formatRateTime(settings.rateUpdatedAt)}` : "帳本匯率尚未更新");
    render();
  });
}

async function saveCloudRate(rate) {
  try {
    await LedgerCloud.write("settings", { ...LedgerCloud.settings, exchangeRate: rate, rateUpdatedAt: new Date().toISOString() });
  } catch (error) {
    elements.exchangeRate.value = LedgerCloud.settings.exchangeRate || 32.5;
    LedgerCloud.showError(error);
  }
}

async function refreshLiveRate() {
  if (!isEditMode || LedgerCloud.busy) return;
  elements.refreshRate.disabled = true;
  try {
    const response = await fetch(LIVE_RATE_URL, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error("匯率服務暫時無法使用");
    const rate = Number((await response.json()).rate);
    if (!Number.isFinite(rate) || rate <= 0 || rate > 1000) throw new Error("匯率資料無效");
    await saveCloudRate(rate);
  } catch (error) { setRateStatus(`${error.message}，已保留原匯率。`); }
  finally { elements.refreshRate.disabled = !isEditMode; }
}

async function importCloudFile(event, kind) {
  const file = event.target.files?.[0];
  const revision = LedgerCloud.revision;
  if (!file || !isEditMode || LedgerCloud.busy) return;
  try {
    const raw = kind === "json" ? JSON.parse(await file.text()) : parseCsv(await file.text());
    const source = Array.isArray(raw) ? raw : raw.transactions;
    if (!Array.isArray(source) || !source.length) throw new Error("匯入檔沒有交易。");
    const imported = normalizeTransactions(source);
    if (source.length !== imported.length) throw new Error("有無效交易，已停止匯入，請檢查日期與金額。");
    const ids = new Set(imported.map((item) => item.id));
    if (ids.size !== imported.length) throw new Error("有重複交易 ID，已停止匯入。");
    for (const item of imported) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date) || !Number.isFinite(item.amount) || item.amount <= 0 || Math.abs(item.amount * 100 - Math.round(item.amount * 100)) > 0.00001) throw new Error("交易日期或金額無效。");
    }
    const dates = imported.map((item) => item.date).sort();
    const total = imported.reduce((sum, item) => sum + Math.round(item.amount * 100), 0) / 100;
    const payload = { transactions: imported };
    if (!Array.isArray(raw) && raw.settings) payload.settings = raw.settings;
    if (!confirm(`將取代雲端 ${transactions.length} 筆交易。\n匯入 ${imported.length} 筆，${dates[0]} ～ ${dates.at(-1)}\n金額合計 $${total.toFixed(2)}${payload.settings ? "\n包含帳本設定，例如行前花費、加值與匯率" : "\n保留目前帳本設定"}\n請先匯出備份。確定繼續？`)) return;
    await LedgerCloud.write("replace", payload, revision);
    resetForm();
    formRevision = null;
  } catch (error) { LedgerCloud.showError(error); }
  finally { event.target.value = ""; }
}

function normalizeTransactions(items) {
  if (!Array.isArray(items)) return [];

  return items
    .map((item) => {
      const normalizedCategory = normalizeCategoryAndMerchant(item);

      return {
        id: item.id || makeId(),
        date: String(item.date || "").slice(0, 10),
        type: item.type === "income" ? "income" : "expense",
        category: normalizedCategory.category,
        merchant: normalizedCategory.merchant,
        paymentMethod:
          normalizePaymentMethod(item.paymentMethod || item.payment || item.method) ||
          inferPaymentMethod(item),
        note: String(item.note || ""),
        amount: Number(item.amount || 0),
      };
    })
    .filter((item) => item.date && item.amount > 0);
}

function normalizeCategoryAndMerchant(item) {
  const rawCategory = String(item.category || "").trim();
  const rawMerchant = String(item.merchant || "").trim();
  const note = String(item.note || "");

  if (item.type === "income") {
    const rawNote = note.toLowerCase();
    const isReimbursement =
      rawNote.includes("同學") ||
      rawNote.includes("朋友") ||
      rawNote.includes("代付") ||
      rawNote.includes("代買") ||
      rawNote.includes("還款") ||
      rawNote.includes("分帳") ||
      rawNote.includes("aa");

    let merchant = normalizeIncomeMerchant(rawMerchant, note);
    let category = rawCategory;

    if (
      isReimbursement &&
      (rawMerchant === "lifeguard" ||
        rawMerchant === "operation assisted" ||
        !rawCategory ||
        rawCategory === "rec center")
    ) {
      merchant = "同學/朋友";
      category = "代收代付";
    } else {
      category = normalizeCategory(rawCategory, item.type, merchant);
    }

    return {
      category,
      merchant,
    };
  }

  const rawNoteLower = note.toLowerCase();
  let effectiveMerchant = rawMerchant;
  if (!effectiveMerchant || effectiveMerchant === "其他") {
    const travelMerchant = inferTravelMerchant(note);
    if (travelMerchant) {
      effectiveMerchant = travelMerchant;
    } else if (rawNoteLower.includes("delta") ||
        (rawCategory !== "機票" && /fly ticket|flight|機票/.test(rawNoteLower))) {
      effectiveMerchant = "delta航空";
    } else if (rawNoteLower.includes("ollie")) {
      effectiveMerchant = "Ollie's";
    } else if (rawNoteLower.includes("buc-ee") || rawNoteLower.includes("bucee")) {
      effectiveMerchant = "Buc-ee's";
    }
  }

  const inferredMerchant = normalizeMerchant(effectiveMerchant) ||
    (rawCategory === "機票" ? inferTravelMerchant(note) : inferMerchant(rawCategory, note)) ||
    inferGenericSchoolMeal(item);
  const detectedMerchant =
    inferredMerchant === "星巴克" && isCampusCardPayment(item) ? "Starbucks HSC" : inferredMerchant;
  const schoolMealCategory = SCHOOL_MEAL_MERCHANTS.includes(detectedMerchant) ? "學餐" : "";
  const storeCategory = GROCERY_MERCHANTS.includes(detectedMerchant) ? "超市" : "";
  const techCategory = detectedMerchant === "Apple Store" ? "3C" : "";
  const flightCategory = FLIGHT_MERCHANTS.includes(detectedMerchant) &&
    (rawCategory === "機票" || !TRANSPORT_MERCHANTS.includes(detectedMerchant)) ? "機票" : "";
  const lodgingCategory = LODGING_MERCHANTS.includes(detectedMerchant) ? "住宿" : "";
  const transportCategory = TRANSPORT_MERCHANTS.includes(detectedMerchant) ? "交通" : "";
  const diningCategory = detectedMerchant === "星巴克" || RESTAURANT_MERCHANTS.includes(detectedMerchant) ? "外食" : "";
  const shoppingCategory = SHOPPING_MERCHANTS.includes(detectedMerchant) ? "購物" : "";
  const attractionCategory = ATTRACTION_MERCHANTS.includes(detectedMerchant) ? "景點" : "";
  const categoryFromMerchant =
    schoolMealCategory || diningCategory || storeCategory || shoppingCategory ||
    techCategory || flightCategory || lodgingCategory || attractionCategory || transportCategory;
  const category = categoryFromMerchant || normalizeCategory(rawCategory, item.type);

  return {
    category,
    merchant: detectedMerchant,
  };
}

function normalizeCategory(value, type, merchant = "") {
  const category = String(value || "").trim();

  if (type === "income") {
    return INCOME_CATEGORIES.includes(category)
      ? category
      : inferIncomeCategory(merchant) || INCOME_CATEGORIES[0];
  }

  if (EXPENSE_CATEGORIES.includes(category)) return category;

  if (category === "Walmart/大賣場" || category === "Publix超市") return "超市";
  if (category === "早餐" || category === "星巴克" || category === "餐廳") return "外食";

  return type === "income" ? "收入" : "其他";
}

function normalizeIncomeMerchant(value, note) {
  const merchant = String(value || "").trim();
  if (INCOME_MERCHANTS.includes(merchant)) return merchant;

  return inferIncomeMerchant(`${merchant} ${note || ""}`);
}

function normalizeMerchant(value) {
  const merchant = String(value || "").trim();
  if (!merchant) return "";
  if (MERCHANTS.has(merchant)) return merchant;
  const merchantLower = merchant.toLowerCase();
  const travelMerchant = inferTravelMerchant(merchantLower);
  if (travelMerchant) return travelMerchant;
  if (merchantLower.includes("delta") || merchantLower.includes("機票")) return "delta航空";
  if (merchantLower.includes("ollie")) return "Ollie's";
  if (merchantLower.includes("buc-ee") || merchantLower.includes("bucee")) return "Buc-ee's";
  if (merchantLower.includes("uber")) return "Uber";
  if (merchantLower.includes("lyft")) return "Lyft";

  return inferMerchant(merchant, "");
}

function inferIncomeMerchant(text) {
  const normalized = String(text || "").toLowerCase();

  if (normalized.includes("operation assisted")) return "operation assisted";
  if (
    normalized.includes("lifeguard") ||
    normalized.includes("life guard") ||
    normalized.includes("lifegrade")
  ) {
    return "lifeguard";
  }
  if (normalized.includes("uab into")) return "UAB INTO";
  if (
    normalized.includes("同學") ||
    normalized.includes("朋友") ||
    normalized.includes("代付") ||
    normalized.includes("代買") ||
    normalized.includes("還款") ||
    normalized.includes("分帳") ||
    normalized.includes("aa")
  ) {
    return "同學/朋友";
  }
  if (normalized.includes("利息")) return "利息";
  if (normalized.includes("獎學金")) return "獎學金";
  if (normalized.includes("轉帳")) return "轉帳";

  return "";
}

function inferIncomeCategory(merchant) {
  if (SCHOOL_INCOME_MERCHANTS.includes(merchant)) return "學校";
  if (REC_CENTER_INCOME_MERCHANTS.includes(merchant)) return "rec center";
  if (REIMBURSEMENT_INCOME_MERCHANTS.includes(merchant)) return "代收代付";
  if (OTHER_INCOME_MERCHANTS.includes(merchant)) return "其他收入";
  return "";
}

function inferMerchant(category, note) {
  const text = `${category || ""} ${note || ""}`.toLowerCase();
  const travelMerchant = inferTravelMerchant(text);
  if (travelMerchant) return travelMerchant;

  if (
    text.includes("delta") ||
    text.includes("機票") ||
    text.includes("fly ticket") ||
    text.includes("flight")
  ) {
    return "delta航空";
  }
  if (text.includes("ollie")) return "Ollie's";
  if (text.includes("buc-ee") || text.includes("bucee")) return "Buc-ee's";
  if (text.includes("uber")) return "Uber";
  if (text.includes("lyft")) return "Lyft";

  if (
    text.includes("apple store") ||
    text.includes("apple直營店") ||
    text.includes("apple 門市") ||
    text.includes("apple專賣店") ||
    text.includes("蘋果直營店")
  ) {
    return "Apple Store";
  }
  if (text.includes("commons") || text.includes("the commons")) return "The Commons on the Green";
  if (text.includes("chick-fil-a") || text.includes("chick fil a")) return "Chick-fil-A";
  if (text.includes("starbucks hsc") || text.includes("星巴克 hsc")) return "Starbucks HSC";
  if (text.includes("mein bowl")) return "Mein Bowl";
  if (text.includes("panera")) return "Panera Bread";
  if (text.includes("vocelli")) return "Vocelli Pizza";
  if (text.includes("denny") || text.includes("the den")) return "The Den by Denny's";
  if (text.includes("moe's") || text.includes("moes southwest")) return "Moe's Southwest Grill";
  if (text.includes("wow american")) return "WOW American Eats";
  if (text.includes("einstein")) return "Einstein Bros. Bagels";
  if (text.includes("blenz")) return "Blenz";
  if (text.includes("wow bao")) return "WOW Bao";
  if (text.includes("the grid")) return "The Grid";
  if (text.includes("magic city eats")) return "Magic City Eats";
  if (text.includes("校園餐車") || text.includes("餐車") || text.includes("food truck")) return "校園餐車";
  if (text.includes("c-store") || text.includes("c store")) return "C-Store";
  if (text.includes("uab") || text.includes("學餐") || text.includes("校內餐飲")) return "UAB 校內餐飲";
  if (text.includes("starbucks") || text.includes("星巴克")) return "星巴克";
  if (text.includes("canes")) return "Canes";
  if (text.includes("珍珠奶茶") || text.includes("珍奶")) return "珍珠奶茶";
  if (MARSHALL_NAME.test(text)) return "Marshall";
  if (text.includes("costco") || text.includes("好市多")) return "好市多";
  if (text.includes("sam's club") || text.includes("sams club")) return "Sam's Club";
  if (text.includes("trader joe")) return "Trader Joe's";
  if (text.includes("oriental market")) return "Oriental Market";
  if (text.includes("dollar tree")) return "Dollar Tree";
  if (text.includes("hometown market")) return "Hometown market";
  if (text.includes("publix")) return "Publix";
  if (text.includes("walmart")) return "Walmart";
  if (text.includes("target")) return "Target";
  if (text.includes("aldi")) return "ALDI";

  return "";
}

function inferTravelMerchant(value) {
  const text = String(value).trim().toLowerCase();
  if (text.includes("southwest airlines") || (text.includes("southwest") && /機票|fly ticket|flight/.test(text))) {
    return "Southwest Airlines";
  }
  if (text.includes("doubletree")) return "DoubleTree by Hilton";
  if (/\bbwi\b/.test(text) && /火車|train/.test(text)) return "BWI 火車";
  if (/\bmarc\b/.test(text) && /火車|train/.test(text)) return "MARC";
  if (/^metro(?:\s*[(（]pending[)）])?$/.test(text)) return "Metro";
  if (text.includes("航空太空博物館")) return "航空太空博物館商店";
  if (text.includes("國家檔案館")) return "National Archives";
  if (text.includes("bonkers") && text.includes("burger")) return "Bonkers' Chinese Burger";
  if (text.includes("whole foods")) return "Whole Foods";
  const namedMerchants = [...RESTAURANT_MERCHANTS, ...SHOPPING_MERCHANTS, ...ATTRACTION_MERCHANTS];
  return namedMerchants.find((merchant) => text.includes(merchant.toLowerCase())) || "";
}

function inferGenericSchoolMeal(item) {
  const text = `${item.category || ""} ${item.note || ""}`.toLowerCase();
  const looksLikeSchoolMeal =
    text.includes("午餐") ||
    text.includes("晚餐") ||
    text.includes("三明治") ||
    text.includes("便當") ||
    text.includes("學餐");

  return isCampusCardPayment(item) && looksLikeSchoolMeal ? "UAB 校內餐飲" : "";
}

function isCampusCardPayment(item) {
  const paymentMethod = String(item.paymentMethod || item.payment || item.method || "");
  return paymentMethod === CAMPUS_CARD_PAYMENT_METHOD;
}

function makeId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return `txn-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function isTripDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

function normalizeTrip(value) {
  const title = typeof value?.title === "string" ? value.title.trim().slice(0, 80) : "";
  if (!title || !isTripDate(value.start) || !isTripDate(value.end) || value.start > value.end ||
      !Array.isArray(value.transactionIds)) return null;

  const transactionIds = [...new Set(value.transactionIds.filter((id) => typeof id === "string" && id))];
  return { title, start: value.start, end: value.end, transactionIds };
}

function getTripItems() {
  if (!tripRecord) return [];
  const ids = new Set(tripRecord.transactionIds);
  return transactions.filter((item) => item.type === "expense" && ids.has(item.id));
}

function getTripSelection() {
  const start = elements.tripStart.value;
  const end = elements.tripEnd.value;
  if (!isTripDate(start) || !isTripDate(end) || start > end) return [];
  return transactions.filter((item) => item.type === "expense" && start <= item.date && item.date <= end);
}

function resetTripForm() {
  elements.tripName.value = tripRecord?.title || "";
  const today = isEditMode ? getLocalDateValue() : "";
  elements.tripStart.value = tripRecord?.start || today;
  elements.tripEnd.value = tripRecord?.end || today;
  renderTripPreview();
}

function renderTripPreview() {
  const { tripStart, tripEnd, tripPreview, tripName, saveTrip } = elements;
  const items = getTripSelection();
  if (!tripStart.value || !tripEnd.value) tripPreview.textContent = "選擇日期，預覽要納入的支出。";
  else if (tripStart.value > tripEnd.value) tripPreview.textContent = "結束日期必須等於或晚於開始日期。";
  else if (!items.length) tripPreview.textContent = "這段日期內沒有支出。";
  else tripPreview.textContent = `將納入 ${items.length} 筆支出，共 US${formatUsd(sumByType(items, "expense"))}。`;
  saveTrip.disabled = !isEditMode || !tripName.value.trim() || !items.length;
}

async function saveTripSettings(event) {
  event.preventDefault();
  if (!isEditMode || LedgerCloud.busy) return;

  const trip = normalizeTrip({
    title: elements.tripName.value,
    start: elements.tripStart.value,
    end: elements.tripEnd.value,
    transactionIds: getTripSelection().map((item) => item.id),
  });
  if (!trip?.transactionIds.length) return;
  try {
    await LedgerCloud.write("settings", { ...LedgerCloud.settings, trip });
    if (JSON.stringify(tripRecord) === JSON.stringify(trip)) elements.tripEditor.open = false;
  } catch (error) {
    elements.tripPreview.textContent = "旅遊紀錄尚未儲存，請確認帳本連線後重試。";
    LedgerCloud.showError(error);
  }
}

function formatTripDates(start, end) {
  const [year, month, day] = start.split("-").map(Number);
  const [endYear, endMonth, endDay] = end.split("-").map(Number);
  const firstDay = `${year} 年 ${month} 月 ${day} 日`;
  if (start === end) return firstDay;
  if (year === endYear && month === endMonth) return `${year} 年 ${month} 月 ${day}–${endDay} 日`;
  return `${firstDay} – ${endYear} 年 ${endMonth} 月 ${endDay} 日`;
}

function isWashingtonTrip(trip) {
  return WASHINGTON_TRIP_PATTERN.test(trip?.title || "");
}

function getTripTransactionIdSet() {
  return new Set(tripRecord?.transactionIds || []);
}

function isCoreMarshallExpense(item) {
  const merchant = (item?.merchant || "").toLowerCase();
  const note = (item?.note || "").toLowerCase();
  const category = item?.category || "";
  return (
    MARSHALL_NAME.test(merchant) ||
    category === "房租" ||
    MARSHALL_NAME.test(note) ||
    merchant.includes("apple store") ||
    category === "3C" ||
    note.includes("mac air") ||
    note.includes("macbook")
  );
}

function isWashingtonExpense(item) {
  if (!item || item.type !== "expense") return false;
  if (isCoreMarshallExpense(item)) return false;
  if (item.id && getTripTransactionIdSet().has(item.id)) return true;
  if (WASHINGTON_CATEGORIES.has(item.category || "")) return true;
  if (WASHINGTON_MERCHANTS.has(item.merchant || "")) return true;
  return WASHINGTON_NOTE_PATTERN.test(item.note || "");
}

function renderTripCard() {
  const items = getTripItems();
  elements.tripPanel.hidden = !tripRecord;
  elements.tripPanel.classList.toggle("is-washington", isWashingtonTrip(tripRecord));
  elements.tripEditorLabel.textContent = tripRecord ? "編輯旅遊紀錄" : "設定旅遊紀錄";
  elements.tripTitle.textContent = tripRecord?.title || "";
  elements.tripDates.textContent = tripRecord ? formatTripDates(tripRecord.start, tripRecord.end) : "";
  elements.tripTotal.textContent = tripRecord ? `US${formatUsd(sumByType(items, "expense"))}` : "";
  elements.tripCount.textContent = tripRecord ? `${items.length} 筆支出` : "";
  elements.tripPhoto.hidden = !WASHINGTON_TRIP_PATTERN.test(tripRecord?.title || "");

  const days = getExpenseTotals(items, "date");
  const dailyCards = Object.entries(days).sort().map(([date, amount]) => {
    const card = document.createElement("div");
    card.className = "trip-day";
    const label = document.createElement("time");
    const [, month, day] = date.split("-").map(Number);
    label.dateTime = date;
    label.textContent = `${month}/${day} ${getDayOfWeekInfo(date)?.name || ""}`.trim();
    const total = document.createElement("strong");
    total.textContent = `US${formatUsd(amount)}`;
    card.append(label, total);
    return card;
  });
  elements.tripDays.replaceChildren(...dailyCards);
  if (elements.tripEditor.open) renderTripPreview();
}

function render() {
  const months = getAvailableMonths();
  const showingTrip = selectedMonth === TRIP_FILTER && Boolean(tripRecord);
  if (
    !selectedMonth ||
    (!showingTrip && selectedMonth !== PRETRIP_FILTER && selectedMonth !== ALL_MONTHS_FILTER && !months.includes(selectedMonth))
  ) {
    selectedMonth = months[0] || new Date().toISOString().slice(0, 7);
  }

  renderTripCard();
  renderMonthOptions(months);
  elements.transactionTitle.textContent = showingTrip ? tripRecord.title : "收支明細";
  elements.paymentSummaryTitle.textContent = showingTrip ? "旅程付款方式支出" : "本月付款方式支出";

  if (selectedMonth === PRETRIP_FILTER) {
    if (elements.trendSection) elements.trendSection.hidden = true;
    renderPretripStats();
    renderExpenseScopeSummary(null);
    renderCampusCardSummary(transactions);
    renderPretripCategoryBars();
    renderEmptyMerchantBars("行前花費沒有店家資料。");
    renderPretripRows();
    return;
  }

  if (elements.trendSection) elements.trendSection.hidden = showingTrip;
  if (!showingTrip) renderMonthlyTrendChart(transactions);

  if (selectedMonth === ALL_MONTHS_FILTER) {
    renderAllTimeStats(transactions);
    renderExpenseScopeSummary(transactions);
    renderCampusCardSummary(transactions);
    renderCategoryBars(transactions);
    renderMerchantBars(transactions);
    renderCurrentFilteredRows();
    return;
  }

  const filtered = getCurrentBaseItems();

  renderStats(filtered);
  renderExpenseScopeSummary(showingTrip ? null : filtered);
  renderCampusCardSummary(transactions);
  renderCategoryBars(filtered);
  renderMerchantBars(filtered);
  renderCurrentFilteredRows();
}

function getAvailableMonths() {
  return [...new Set(transactions.map((item) => item.date.slice(0, 7)))].sort().reverse();
}

function renderMonthOptions(months) {
  elements.monthFilter.innerHTML = "";

  const allOption = document.createElement("option");
  allOption.value = ALL_MONTHS_FILTER;
  allOption.textContent = "全部歷史 (累計)";
  allOption.selected = selectedMonth === ALL_MONTHS_FILTER;
  elements.monthFilter.append(allOption);

  if (tripRecord) {
    const tripOption = document.createElement("option");
    tripOption.value = TRIP_FILTER;
    tripOption.textContent = tripRecord.title;
    tripOption.selected = selectedMonth === TRIP_FILTER;
    elements.monthFilter.append(tripOption);
  }

  const list = months.length ? months : [new Date().toISOString().slice(0, 7)];
  for (const month of list) {
    const option = document.createElement("option");
    option.value = month;
    option.textContent = formatMonth(month);
    option.selected = month === selectedMonth;
    elements.monthFilter.append(option);
  }

  const pretripOption = document.createElement("option");
  pretripOption.value = PRETRIP_FILTER;
  pretripOption.textContent = "行前總花費";
  pretripOption.selected = selectedMonth === PRETRIP_FILTER;
  elements.monthFilter.append(pretripOption);
}

function renderStats(items) {
  const trip = selectedMonth === TRIP_FILTER ? tripRecord : null;
  const period = trip ? "旅程" : "本月";
  elements.monthlyIncomeLabel.textContent = `${period}收入`;
  elements.monthlyExpenseLabel.textContent = `${period}支出`;
  elements.monthlyBalanceLabel.textContent = `${period}結餘`;
  elements.dailyAverageLabel.textContent = "每日平均支出";
  elements.dailyAverageNote.textContent = trip ? "按旅程天數計算" : "用本月已過天數估算";

  const income = sumByType(items, "income");
  const expense = sumByType(items, "expense");
  const balance = income - expense;
  const days = trip ? (Date.parse(trip.end) - Date.parse(trip.start)) / 86400000 + 1 : getElapsedDaysInSelectedMonth();
  const average = expense / days;

  elements.monthlyIncome.textContent = formatUsd(income);
  elements.monthlyIncomeTwd.textContent = formatTwdLine(income);
  elements.monthlyExpense.textContent = formatUsd(expense);
  elements.monthlyExpenseTwd.textContent = formatTwdLine(expense);
  elements.monthlyBalance.textContent = formatUsd(balance);
  elements.monthlyBalanceTwd.textContent = formatTwdLine(balance);
  elements.dailyAverage.textContent = formatUsd(average || 0);
  renderPaymentSummary(items);
}

function renderAllTimeStats(items) {
  elements.monthlyIncomeLabel.textContent = "歷史總收入";
  elements.monthlyExpenseLabel.textContent = "歷史總支出";
  elements.monthlyBalanceLabel.textContent = "歷史總結餘";
  elements.dailyAverageLabel.textContent = "平均每月支出";

  const months = getAvailableMonths();
  const monthCount = Math.max(months.length, 1);
  elements.dailyAverageNote.textContent = `累計共 ${monthCount} 個月份`;

  const income = sumByType(items, "income");
  const expense = sumByType(items, "expense");
  const balance = income - expense;
  const averageMonthly = expense / monthCount;

  elements.monthlyIncome.textContent = formatUsd(income);
  elements.monthlyIncomeTwd.textContent = formatTwdLine(income);
  elements.monthlyExpense.textContent = formatUsd(expense);
  elements.monthlyExpenseTwd.textContent = formatTwdLine(expense);
  elements.monthlyBalance.textContent = formatUsd(balance);
  elements.monthlyBalanceTwd.textContent = formatTwdLine(balance);
  elements.dailyAverage.textContent = formatUsd(averageMonthly || 0);
  renderPaymentSummary(items);
}

function renderPretripStats() {
  const required = sumPretripByGroup("必要花費");
  const optional = sumPretripByGroup("非必要花費");
  const total = required + optional;
  const requiredUsd = sumPretripUsdByGroup("必要花費");
  const optionalUsd = sumPretripUsdByGroup("非必要花費");
  const totalUsd = requiredUsd + optionalUsd;
  const largest = [...pretripExpenses].sort((a, b) => b.twd - a.twd)[0];

  elements.monthlyIncomeLabel.textContent = "必要花費";
  elements.monthlyIncome.textContent = formatTwdAmount(required);
  elements.monthlyIncomeTwd.textContent = formatFixedUsdSummary(requiredUsd);
  elements.monthlyExpenseLabel.textContent = "非必要花費";
  elements.monthlyExpense.textContent = formatTwdAmount(optional);
  elements.monthlyExpenseTwd.textContent = formatFixedUsdSummary(optionalUsd);
  elements.monthlyBalanceLabel.textContent = "行前總計";
  elements.monthlyBalance.textContent = formatTwdAmount(total);
  elements.monthlyBalanceTwd.textContent = `固定匯率已記錄 ${formatUsd(totalUsd)}`;
  elements.dailyAverageLabel.textContent = "最大項目";
  elements.dailyAverage.textContent = formatTwdAmount(largest?.twd || 0);
  elements.dailyAverageNote.textContent = largest ? `${largest.item}｜匯率 ${formatRate(largest.rate)}` : "尚未匯入行前花費";
  renderPaymentSummary(null);
}

function renderPaymentSummary(items) {
  const totals = items && getExpenseTotals(items, "paymentMethod");
  const rows = [
    [CHASE_DEBIT_PAYMENT_METHOD, elements.debitCardTotal, elements.debitCardTwd],
    [PRIME_VISA_PAYMENT_METHOD, elements.primeVisaTotal, elements.primeVisaTwd],
    [CAMPUS_CARD_PAYMENT_METHOD, elements.campusCardTotal, elements.campusCardTwd],
    [CASH_PAYMENT_METHOD, elements.cashTotal, elements.cashTwd],
    [TAIWAN_CARD_PAYMENT_METHOD, elements.taiwanCardTotal, elements.taiwanCardTwd],
    [UNRECORDED_PAYMENT_METHOD, elements.unrecordedPaymentTotal, elements.unrecordedPaymentTwd],
  ];

  for (const [method, usd, twd] of rows) {
    const amount = totals?.[method] || 0;
    usd.textContent = totals ? formatUsd(amount) : "-";
    twd.textContent = totals ? formatTwdLine(amount) : "行前花費不適用";
  }
}

function renderPretripCategoryBars() {
  const groups = [
    ["必要花費", sumPretripByGroup("必要花費")],
    ["非必要花費", sumPretripByGroup("非必要花費")],
  ];
  const max = Math.max(...groups.map((group) => group[1]));
  const total = groups.reduce((sum, g) => sum + g[1], 0);

  elements.categoryBars.innerHTML = "";
  for (const [category, amount] of groups) {
    const pct = total > 0 ? ((amount / total) * 100).toFixed(1) : "0.0";
    const node = elements.barTemplate.content.cloneNode(true);
    node.querySelector(".category-name").textContent = category;
    node.querySelector(".category-amount").innerHTML = `${escapeHtml(formatTwdAmount(amount))} <span class="category-pct">(${pct}%)</span>`;
    node.querySelector(".bar-fill").style.width = `${Math.max((amount / max) * 100, 4)}%`;
    elements.categoryBars.append(node);
  }
}

function renderPretripRows() {
  const items = [...pretripExpenses].sort((a, b) => b.twd - a.twd);
  elements.transactionRows.innerHTML = "";
  elements.emptyState.hidden = items.length > 0;

  for (const item of items) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>行前</td>
      <td><span class="type-pill expense">支出</span></td>
      <td>${escapeHtml(item.group)}</td>
      <td>-</td>
      <td>-</td>
      <td>${escapeHtml(formatPretripNote(item))}</td>
      <td class="amount">${formatPretripUsd(item)}</td>
      <td class="amount">${formatTwdAmount(item.twd)}</td>
      <td class="edit-only row-actions"></td>
    `;
    const labels = ["日期", "類型", "分類", "店家", "付款", "備註", "美元", "台幣", "操作"];
    [...tr.cells].forEach((cell, index) => { cell.dataset.label = labels[index] || ""; });
    elements.transactionRows.append(tr);
  }
}

function splitExpenseScopes(items) {
  const expenses = Array.isArray(items) ? items.filter((item) => item.type === "expense") : [];
  const travelItems = [];
  const generalItems = [];
  for (const item of expenses) {
    if (isWashingtonExpense(item)) travelItems.push(item);
    else generalItems.push(item);
  }
  const travelTotal = travelItems.reduce((sum, item) => sum + item.amount, 0);
  const generalTotal = generalItems.reduce((sum, item) => sum + item.amount, 0);
  return {
    generalItems,
    travelItems,
    generalTotal,
    travelTotal,
    totalExpense: generalTotal + travelTotal,
  };
}

function renderExpenseScopeSummary(items) {
  if (!elements.expenseScopeSummary) return;
  const { generalItems, travelItems, generalTotal, travelTotal, totalExpense } = splitExpenseScopes(items);
  if (!items || travelItems.length === 0) {
    elements.expenseScopeSummary.hidden = true;
    return;
  }

  elements.expenseScopeSummary.hidden = false;
  const generalPct = totalExpense > 0 ? (generalTotal / totalExpense) * 100 : 0;
  const travelPct = totalExpense > 0 ? 100 - generalPct : 0;

  elements.expenseScopeSubtitle.textContent = generalItems.length
    ? `總支出 ${formatUsd(totalExpense)}，清楚區分日常一般花費與華盛頓旅遊花費`
    : `本期共 ${travelItems.length} 筆皆為華盛頓旅遊花費`;
  elements.generalExpenseRatioBar.style.width = `${generalPct.toFixed(1)}%`;
  elements.travelExpenseRatioBar.style.width = `${travelPct.toFixed(1)}%`;

  elements.generalExpenseTotal.textContent = formatUsd(generalTotal);
  elements.generalExpenseMeta.textContent = `${formatTwdLine(generalTotal)} · ${generalItems.length} 筆 (${generalPct.toFixed(1)}%)`;
  elements.travelExpenseTotal.textContent = formatUsd(travelTotal);
  elements.travelExpenseMeta.textContent = `${formatTwdLine(travelTotal)} · ${travelItems.length} 筆 (${travelPct.toFixed(1)}%)`;

  syncScopeSelectionUi();
}

function syncScopeSelectionUi() {
  if (elements.generalScopeCard) {
    elements.generalScopeCard.classList.toggle("active", filterScope === "general");
    elements.generalScopeCard.setAttribute("aria-pressed", String(filterScope === "general"));
  }
  if (elements.travelScopeCard) {
    elements.travelScopeCard.classList.toggle("active", filterScope === "travel");
    elements.travelScopeCard.setAttribute("aria-pressed", String(filterScope === "travel"));
  }
  if (elements.scopePills) {
    elements.scopePills.querySelectorAll(".scope-pill").forEach((pill) => {
      pill.classList.toggle("active", (pill.dataset.scope || "") === filterScope);
    });
  }
}

function renderCategoryBars(items) {
  renderBars(elements.categoryBars, getExpenseBreakdown(items, "category"), "這個月份沒有支出資料。");
}

function renderMerchantBars(items) {
  renderBars(elements.merchantBars, getExpenseBreakdown(items, "merchant"), "這個月份沒有店家資料。");
}

function renderEmptyMerchantBars(message) {
  elements.merchantBars.innerHTML = `<p class="empty-state">${escapeHtml(message)}</p>`;
}

function getExpenseTotals(items, field) {
  return items
    .filter((item) => item.type === "expense" && item[field])
    .reduce((acc, item) => {
      acc[item[field]] = (acc[item[field]] || 0) + item.amount;
      return acc;
    }, {});
}

function getExpenseBreakdown(items, field) {
  return items
    .filter((item) => item.type === "expense" && item[field])
    .reduce((acc, item) => {
      const key = item[field];
      if (!acc[key]) {
        acc[key] = { total: 0, travelTotal: 0, marshallTotal: 0 };
      }
      acc[key].total += item.amount;
      if (isWashingtonExpense(item)) acc[key].travelTotal += item.amount;
      else if (isMarshallExpense(item)) acc[key].marshallTotal += item.amount;
      return acc;
    }, {});
}

function updateFormTone() {
  if (!elements.form) return;
  const preview = {
    id: editingId || "",
    type: elements.type?.value || "expense",
    category: elements.category?.value || "",
    merchant: elements.merchant?.value || "",
    note: elements.note?.value || "",
  };
  const isIncome = preview.type === "income";
  const isWashington = !isIncome && isWashingtonExpense(preview);
  const isMarshall = !isIncome && !isWashington && isMarshallExpense(preview);

  elements.form.classList.toggle("is-income", isIncome);
  elements.form.classList.toggle("is-washington", isWashington);
  elements.form.classList.toggle("is-marshall", isMarshall);
}

function isMarshallExpense(item) {
  if (!item || item.type !== "expense") return false;
  if (isWashingtonExpense(item)) return false;
  const merchant = (item.merchant || "").toLowerCase();
  const note = (item.note || "").toLowerCase();
  return (
    isCoreMarshallExpense(item) ||
    merchant.includes("delta") ||
    /航空(?!太空)/.test(merchant) ||
    note.includes("fly ticket") ||
    note.includes("機票") ||
    note.includes("flight")
  );
}

function renderBars(container, breakdown, emptyMessage) {
  const entries = Object.entries(breakdown).sort((a, b) => b[1].total - a[1].total);
  const max = Math.max(...entries.map((entry) => entry[1].total), 0);
  const total = entries.reduce((sum, entry) => sum + entry[1].total, 0);

  container.innerHTML = "";

  if (!entries.length) {
    container.innerHTML = `<p class="empty-state">${escapeHtml(emptyMessage)}</p>`;
    return;
  }

  for (const [label, stats] of entries) {
    const amount = stats.total;
    const travelAmount = stats.travelTotal;
    const generalAmount = Math.max(amount - travelAmount, 0);
    const pct = total > 0 ? ((amount / total) * 100).toFixed(1) : "0.0";
    const node = elements.barTemplate.content.cloneNode(true);
    const rowEl = node.querySelector(".bar-row");
    const isAllWashington = travelAmount > 0 && travelAmount >= amount - 0.001;
    const isMixedWashington = travelAmount > 0 && !isAllWashington;
    const isMarshall = !isAllWashington && stats.marshallTotal > 0 && stats.marshallTotal >= amount - 0.001;

    if (rowEl) {
      if (isAllWashington) rowEl.classList.add("row-washington");
      else if (isMarshall) rowEl.classList.add("row-marshall");
      else if (isMixedWashington) rowEl.classList.add("has-washington");

      rowEl.title = isMixedWashington
        ? `${label}: ${formatUsd(amount)} (${pct}%)｜一般 ${formatUsd(generalAmount)}｜華盛頓 ${formatUsd(travelAmount)}`
        : `${label}: ${formatUsd(amount)} (${pct}%)`;
    }

    node.querySelector(".category-name").textContent = label;
    node.querySelector(".category-amount").textContent = formatUsd(amount);
    if (isMixedWashington) {
      const chip = document.createElement("span");
      chip.className = "bar-travel-chip";
      chip.textContent = `華盛頓 ${formatUsd(travelAmount)}`;
      node.querySelector(".bar-amount-wrap").append(chip);
    }

    const pctEl = node.querySelector(".category-pct");
    if (pctEl) {
      pctEl.textContent = `${pct}%`;
    }

    const totalWidth = Math.max((amount / max) * 100, 4);
    const barFill = node.querySelector(".bar-fill");
    if (isMixedWashington) {
      const travelShare = travelAmount / amount;
      const travelWidth = totalWidth * travelShare;
      barFill.style.width = `${Math.max(totalWidth - travelWidth, 0)}%`;
      const travelFill = document.createElement("span");
      travelFill.className = "bar-fill-travel";
      travelFill.style.width = `${travelWidth}%`;
      node.querySelector(".bar-track").append(travelFill);
    } else {
      barFill.style.width = `${totalWidth}%`;
    }
    container.append(node);
  }
}

function getDayOfWeekInfo(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return null;
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  if (Number.isNaN(date.getTime())) return null;

  const dayOfWeek = date.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const dayNames = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];
  return {
    dayOfWeek,
    name: dayNames[dayOfWeek],
    isWeekend,
  };
}

function renderRows(items) {
  elements.transactionRows.innerHTML = "";
  elements.emptyState.hidden = items.length > 0;

  for (const item of items) {
    const tr = document.createElement("tr");
    const isWashington = isWashingtonExpense(item);
    const isMarshall = !isWashington && isMarshallExpense(item);
    const typeClass = item.type === "income" ? "row-income" : "row-expense";
    const toneClass = isWashington ? " row-washington" : (isMarshall ? " row-marshall" : "");
    tr.className = `transaction-row ${typeClass}${toneClass}`;
    if (justAddedId && item.id === justAddedId) {
      tr.classList.add("just-added");
    }
    const signedAmount = item.type === "income" ? item.amount : -item.amount;
    const dayInfo = getDayOfWeekInfo(item.date);
    const dayBadgeHtml = dayInfo
      ? `<span class="day-badge ${dayInfo.isWeekend ? "weekend" : "weekday"}" title="${dayInfo.isWeekend ? "假日" : "平日"}">${escapeHtml(dayInfo.name)}</span>`
      : "";
    const travelBadgeHtml = isWashington ? '<span class="travel-badge">華盛頓</span>' : "";

    tr.innerHTML = `
      <td>
        <div class="date-cell">
          <span class="date-text">${escapeHtml(item.date)}</span>
          ${dayBadgeHtml}
        </div>
      </td>
      <td>
        <div class="type-cell">
          <span class="type-pill ${item.type}">${item.type === "income" ? "收入" : "支出"}</span>
          ${travelBadgeHtml}
        </div>
      </td>
      <td>${escapeHtml(item.category)}</td>
      <td>${escapeHtml(item.merchant || "-")}</td>
      <td>${escapeHtml(item.paymentMethod || "-")}</td>
      <td>${escapeHtml(item.note || "-")}</td>
      <td class="amount">${formatUsd(signedAmount)}</td>
      <td class="amount">${formatTwd(signedAmount)}</td>
      <td class="edit-only row-actions">
        <button class="copy-button" type="button" data-duplicate-id="${escapeHtml(item.id)}">複製</button>
        <button class="secondary-button" type="button" data-edit-id="${escapeHtml(item.id)}">修改</button>
        <button class="delete-button" type="button" data-delete-id="${escapeHtml(item.id)}">刪除</button>
      </td>
    `;

    const labels = ["日期", "類型", "分類", "店家", "付款", "備註", "美元", "台幣", "操作"];
    [...tr.cells].forEach((cell, index) => { cell.dataset.label = labels[index] || ""; });
    elements.transactionRows.append(tr);
  }
  justAddedId = "";
}

function beginEdit(id) {
  const transaction = transactions.find((item) => item.id === id);
  if (!transaction) return;

  editingId = id;
  elements.date.value = transaction.date;
  elements.type.value = transaction.type;
  syncCategoryOptionsForType(transaction.category);
  elements.category.value = transaction.category;
  renderMerchantOptions(transaction.category, transaction.merchant);
  elements.merchant.value = transaction.merchant || "";
  elements.paymentMethod.value = transaction.paymentMethod || inferPaymentMethod(transaction);
  elements.amount.value = transaction.amount;
  elements.note.value = transaction.note;
  updateFormTone();
  elements.saveTransaction.textContent = transaction.type === "income" ? "儲存收入修改" : "儲存修改";
  elements.cancelEdit.hidden = false;
  formRevision = LedgerCloud.revision;
  LedgerCloud.dirty = true;
  elements.form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetForm() {
  draftId = "";
  LedgerCloud.dirty = false;
  formRevision = null;
  editingId = "";
  elements.form.reset();
  setDefaultFormValues();
  elements.saveTransaction.textContent = "加入記帳";
  elements.cancelEdit.hidden = true;
}

function setDefaultFormValues() {
  elements.date.value = getLocalDateValue();
  elements.type.value = "expense";
  syncCategoryOptionsForType("超市");
  renderMerchantOptions(elements.category.value);
  syncPaymentMethodForCategory(elements.category.value);
  updateFormTone();
}

function syncPaymentMethodForCategory(category) {
  elements.paymentMethod.value = category === "學餐" ? "學生證" : "chase debit card";
}

function getLocalDateValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function duplicateTransaction(id) {
  const transaction = transactions.find((item) => item.id === id);
  if (!transaction) return;

  resetForm();
  elements.date.value = getLocalDateValue();
  elements.type.value = transaction.type;
  syncCategoryOptionsForType(transaction.category);
  elements.category.value = transaction.category;
  renderMerchantOptions(transaction.category, transaction.merchant);
  elements.merchant.value = transaction.merchant || "";
  elements.paymentMethod.value = transaction.paymentMethod || inferPaymentMethod(transaction);
  elements.amount.value = transaction.amount;
  elements.note.value = transaction.note || "";
  updateFormTone();
  elements.saveTransaction.textContent = "加入記帳 (已複製)";
  elements.cancelEdit.hidden = false;
  formRevision = LedgerCloud.revision;
  LedgerCloud.dirty = true;
  elements.form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderCampusCardSummary(items) {
  const spent = items
    .filter((item) => item.type === "expense" && item.paymentMethod === CAMPUS_CARD_PAYMENT_METHOD)
    .reduce((total, item) => total + item.amount, 0);
  const totalDeposited = CAMPUS_CARD_STARTING_BALANCE;
  const balance = totalDeposited - spent;

  elements.campusCardBalance.textContent = formatUsd(balance);
  const depositCount = CAMPUS_CARD_DEPOSITS.length;
  const lastDeposit = CAMPUS_CARD_DEPOSITS[depositCount - 1];
  const lastDepositNote = lastDeposit ? ` (最近 ${lastDeposit.date.slice(5)} 加值 $${lastDeposit.amount})` : "";
  elements.campusCardNote.textContent = `已加值 ${formatUsd(totalDeposited)}${lastDepositNote}，已扣 ${formatUsd(spent)}`;
}

function getCurrentBaseItems() {
  if (selectedMonth === ALL_MONTHS_FILTER) {
    return [...transactions];
  }
  if (selectedMonth === TRIP_FILTER) return getTripItems();
  return transactions.filter((item) => item.date.startsWith(selectedMonth));
}

function renderCurrentFilteredRows() {
  if (selectedMonth === PRETRIP_FILTER) {
    if (elements.scopePills) elements.scopePills.hidden = true;
    return;
  }

  const baseItems = getCurrentBaseItems();
  const hasTravelInScope = selectedMonth !== TRIP_FILTER && baseItems.some(isWashingtonExpense);
  if (elements.scopePills) {
    elements.scopePills.hidden = !hasTravelInScope;
  }
  if (!hasTravelInScope && filterScope) {
    filterScope = "";
  }
  syncScopeSelectionUi();

  let filtered = [...baseItems];

  if (searchQuery) {
    filtered = filtered.filter((item) => {
      const dayInfo = getDayOfWeekInfo(item.date);
      const dayName = dayInfo ? dayInfo.name.toLowerCase() : "";
      const dayType = dayInfo ? (dayInfo.isWeekend ? "假日 週末" : "平日") : "";
      const isWashington = isWashingtonExpense(item);
      const scopeTags = isWashington ? "華盛頓 washington dc 旅遊 旅遊花費" : (item.type === "expense" ? "一般 一般花費" : "");
      const matchType = (item.type === "income" ? "收入 income" : "支出 expense").includes(searchQuery);
      const matchDate =
        String(item.date || "").toLowerCase().includes(searchQuery) ||
        dayName.includes(searchQuery) ||
        dayType.includes(searchQuery);
      const matchCategory = String(item.category || "").toLowerCase().includes(searchQuery);
      const matchMerchant = String(item.merchant || "").toLowerCase().includes(searchQuery);
      const matchMethod = String(item.paymentMethod || "").toLowerCase().includes(searchQuery);
      const matchNote = String(item.note || "").toLowerCase().includes(searchQuery);
      const matchAmount = String(item.amount || "").includes(searchQuery);
      return matchType || matchDate || matchCategory || matchMerchant || matchMethod || matchNote || matchAmount || scopeTags.includes(searchQuery);
    });
  }

  if (filterScope === "general") {
    filtered = filtered.filter((item) => item.type === "expense" && !isWashingtonExpense(item));
  } else if (filterScope === "travel") {
    filtered = filtered.filter((item) => isWashingtonExpense(item));
  }

  if (filterCategory) {
    if (filterCategory === "收入") {
      filtered = filtered.filter((item) => item.type === "income");
    } else {
      filtered = filtered.filter((item) => item.category === filterCategory);
    }
  }

  filtered.sort((a, b) => {
    if (sortField === "date") {
      return sortOrder === "asc" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date);
    }
    if (sortField === "usd" || sortField === "twd") {
      return sortOrder === "asc" ? a.amount - b.amount : b.amount - a.amount;
    }
    return 0;
  });

  if (elements.filterCount) {
    if (searchQuery || filterCategory || filterScope) {
      elements.filterCount.textContent = `顯示 ${filtered.length} / ${baseItems.length} 筆資料`;
    } else {
      elements.filterCount.textContent = `共 ${baseItems.length} 筆資料`;
    }
  }

  if (elements.clearFilters) {
    elements.clearFilters.hidden = !(searchQuery || filterCategory || filterScope);
  }

  renderRows(filtered);
}

function setScopeFilter(nextScope) {
  filterScope = nextScope || "";
  syncScopeSelectionUi();
  renderCurrentFilteredRows();
}

function resetTableFilters() {
  searchQuery = "";
  elements.searchFilter.value = "";
  filterCategory = "";
  filterScope = "";
  syncScopeSelectionUi();
  elements.categoryPills.querySelectorAll(".pill-btn").forEach((button) => {
    button.classList.toggle("active", button.dataset.category === "");
  });
}

function setupTableControls() {
  if (elements.searchFilter) {
    elements.searchFilter.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderCurrentFilteredRows();
    });
  }

  if (elements.scopePills) {
    elements.scopePills.addEventListener("click", (e) => {
      const btn = e.target.closest(".scope-pill");
      if (!btn) return;
      setScopeFilter(btn.dataset.scope || "");
    });
  }

  [elements.generalScopeCard, elements.travelScopeCard].forEach((card) => {
    if (!card) return;
    card.addEventListener("click", () => {
      const targetScope = card.dataset.scope || "";
      setScopeFilter(filterScope === targetScope ? "" : targetScope);
    });
  });

  if (elements.categoryPills) {
    elements.categoryPills.addEventListener("click", (e) => {
      const btn = e.target.closest(".pill-btn");
      if (!btn) return;
      filterCategory = btn.dataset.category || "";
      elements.categoryPills.querySelectorAll(".pill-btn").forEach((p) => {
        p.classList.toggle("active", (p.dataset.category || "") === filterCategory);
      });
      renderCurrentFilteredRows();
    });
  }

  if (elements.clearFilters) {
    elements.clearFilters.addEventListener("click", () => {
      resetTableFilters();
      renderCurrentFilteredRows();
    });
  }

  document.querySelectorAll("th.sortable").forEach((th) => {
    th.addEventListener("click", () => {
      const field = th.dataset.sort;
      if (sortField === field) {
        sortOrder = sortOrder === "asc" ? "desc" : "asc";
      } else {
        sortField = field;
        sortOrder = "desc";
      }
      updateSortIndicators();
      renderCurrentFilteredRows();
    });
  });
}

function updateSortIndicators() {
  document.querySelectorAll("th.sortable").forEach((th) => {
    const field = th.dataset.sort;
    const icon = th.querySelector(".sort-icon");
    if (!icon) return;
    if (sortField === field) {
      th.classList.add("active");
      icon.textContent = sortOrder === "asc" ? "▲" : "▼";
    } else {
      th.classList.remove("active");
      icon.textContent = "";
    }
  });
}

function renderMonthlyTrendChart(items) {
  if (!elements.monthlyTrendChart) return;
  const months = [...new Set(items.map((t) => t.date.slice(0, 7)))].sort();
  if (months.length === 0) {
    elements.monthlyTrendChart.innerHTML = '<p class="empty-state">尚無足夠月份繪製走勢圖。</p>';
    return;
  }

  const recentMonths = months.slice(-6);
  const monthData = recentMonths.map((m) => {
    const monthItems = items.filter((t) => t.date.startsWith(m));
    const income = sumByType(monthItems, "income");
    const expense = sumByType(monthItems, "expense");
    const travelExpense = sumByType(monthItems.filter(isWashingtonExpense), "expense");
    const generalExpense = Math.max(expense - travelExpense, 0);
    return { month: m, income, expense, travelExpense, generalExpense };
  });
  const hasAnyTravel = monthData.some((d) => d.travelExpense > 0);
  if (elements.trendTravelLegend) {
    elements.trendTravelLegend.hidden = !hasAnyTravel;
  }

  const maxVal = Math.max(...monthData.map((d) => Math.max(d.income, d.expense)), 100);
  const width = 560;
  const height = 126;
  const padding = { top: 18, bottom: 24, left: 10, right: 10 };
  const chartHeight = height - padding.top - padding.bottom;
  const slotWidth = (width - padding.left - padding.right) / monthData.length;
  const barWidth = Math.min(slotWidth * 0.32, 22);
  const baseY = height - padding.bottom;

  let svg = `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" role="img">
    <defs>
      <linearGradient id="trendIncomeGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#22c55e"/>
        <stop offset="100%" stop-color="#15803d"/>
      </linearGradient>
      <linearGradient id="trendExpenseGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#e07a24"/>
        <stop offset="100%" stop-color="#a15c13"/>
      </linearGradient>
      <linearGradient id="trendTravelGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3b82f6"/>
        <stop offset="100%" stop-color="#1d4ed8"/>
      </linearGradient>
    </defs>`;
  svg += `<line x1="${padding.left}" y1="${baseY}" x2="${width - padding.right}" y2="${baseY}" stroke="rgba(183, 121, 31, 0.2)" stroke-dasharray="4 3" stroke-width="1"/>`;

  monthData.forEach((d, i) => {
    const slotX = padding.left + i * slotWidth;
    const groupCenterX = slotX + slotWidth / 2;
    const incomeHeight = Math.max((d.income / maxVal) * chartHeight, d.income > 0 ? 4 : 0);
    const expenseHeight = Math.max((d.expense / maxVal) * chartHeight, d.expense > 0 ? 4 : 0);
    const travelHeight = d.travelExpense > 0
      ? Math.max((d.travelExpense / d.expense) * expenseHeight, d.generalExpense > 0 ? 3 : expenseHeight)
      : 0;
    const generalHeight = Math.max(expenseHeight - travelHeight, 0);

    const incomeX = groupCenterX - barWidth - 2;
    const expenseX = groupCenterX + 2;
    const incomeY = baseY - incomeHeight;
    const generalY = baseY - generalHeight;
    const travelY = generalY - travelHeight;

    const isCurrentSelected = selectedMonth === d.month;
    const label = d.month.slice(5) + "月";
    const tooltip = d.travelExpense > 0
      ? `${d.month}｜收入: $${d.income.toFixed(2)}｜一般花費: $${d.generalExpense.toFixed(2)}｜華盛頓旅遊: $${d.travelExpense.toFixed(2)}`
      : `${d.month}｜收入: $${d.income.toFixed(2)}｜支出: $${d.expense.toFixed(2)}`;

    const expenseBarsSvg = d.travelExpense > 0
      ? `${generalHeight > 0 ? `<rect x="${expenseX}" y="${generalY}" width="${barWidth}" height="${generalHeight}" rx="3" fill="url(#trendExpenseGrad)"/>` : ""}
         <rect x="${expenseX}" y="${travelY}" width="${barWidth}" height="${travelHeight}" rx="5" fill="url(#trendTravelGrad)"/>`
      : `<rect x="${expenseX}" y="${baseY - expenseHeight}" width="${barWidth}" height="${expenseHeight}" rx="5" fill="url(#trendExpenseGrad)"/>`;

    svg += `
      <g class="trend-bar-group ${isCurrentSelected ? "active" : ""}" data-trend-month="${d.month}" tabindex="0" role="button" aria-label="${d.month}收支">
        <rect class="bar-bg" x="${slotX + 2}" y="${padding.top - 6}" width="${slotWidth - 4}" height="${chartHeight + 10}" rx="8" fill="${isCurrentSelected ? "rgba(183, 121, 31, 0.12)" : "transparent"}"/>
        <title>${tooltip}</title>
        <rect x="${incomeX}" y="${incomeY}" width="${barWidth}" height="${incomeHeight}" rx="5" fill="url(#trendIncomeGrad)"/>
        ${expenseBarsSvg}
        <text x="${groupCenterX}" y="${height - 7}" text-anchor="middle" font-size="11" font-weight="${isCurrentSelected ? "700" : "500"}" fill="${isCurrentSelected ? "#b7791f" : "#7b6a52"}">${label}</text>
      </g>
    `;
  });

  svg += "</svg>";
  elements.monthlyTrendChart.innerHTML = svg;

  elements.monthlyTrendChart.querySelectorAll("[data-trend-month]").forEach((el) => {
    el.addEventListener("click", () => {
      selectedMonth = el.dataset.trendMonth;
      render();
    });
  });
}

function ensureCategoryOption(category) {
  const exists = [...elements.category.options].some((option) => option.value === category);
  if (exists) return;

  const option = document.createElement("option");
  option.textContent = category;
  option.value = category;
  elements.category.append(option);
}

function ensureMerchantOption(merchant) {
  if (!merchant) return;

  const exists = [...elements.merchant.options].some((option) => option.value === merchant);
  if (exists) return;

  const option = document.createElement("option");
  option.textContent = merchant;
  option.value = merchant;
  elements.merchant.append(option);
}

function syncCategoryOptionsForType(selectedCategory = "") {
  const categories = getCategoriesForType(elements.type.value);
  const category = categories.includes(selectedCategory) ? selectedCategory : categories[0];

  renderCategoryOptions(categories);
  elements.category.value = category;
  renderMerchantOptions(category, elements.merchant.value);
}

function renderCategoryOptions(categories) {
  elements.category.innerHTML = "";

  for (const category of categories) {
    const option = document.createElement("option");
    option.textContent = category;
    option.value = category;
    elements.category.append(option);
  }
}

function getCategoriesForType(type) {
  return type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

function renderMerchantOptions(category, selectedMerchant = "") {
  const merchants = getMerchantsForCategory(category);
  elements.merchant.innerHTML = "";

  if (INCOME_CATEGORIES.includes(category)) {
    for (const merchant of merchants) {
      appendMerchantOption(merchant, merchant);
    }

    if (selectedMerchant && !merchants.includes(selectedMerchant)) {
      appendMerchantOption(selectedMerchant, selectedMerchant);
    }

    elements.merchant.value =
      selectedMerchant && hasMerchantOption(selectedMerchant) ? selectedMerchant : merchants[0] || "";
    return;
  }

  appendMerchantOption("", "未指定");

  for (const merchant of merchants) {
    appendMerchantOption(merchant, merchant);
  }

  if (selectedMerchant && !merchants.includes(selectedMerchant)) {
    appendMerchantOption(selectedMerchant, selectedMerchant);
  }

  appendMerchantOption("其他", "其他");
  elements.merchant.value = selectedMerchant && hasMerchantOption(selectedMerchant) ? selectedMerchant : "";
}

function getMerchantsForCategory(category) {
  return CATEGORY_MERCHANTS[category] || [];
}

function appendMerchantOption(value, label) {
  if (hasMerchantOption(value)) return;

  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  elements.merchant.append(option);
}

function hasMerchantOption(value) {
  return [...elements.merchant.options].some((option) => option.value === value);
}

function normalizePaymentMethod(value) {
  const method = String(value || "").trim();
  if (method === "美國信用卡") return "chase debit card";
  return PAYMENT_METHODS.includes(method) ? method : "";
}

function inferPaymentMethod(item) {
  const text = `${item.paymentMethod || ""} ${item.note || ""} ${item.category || ""}`.toLowerCase();

  if (isKnownCampusCardTransaction(item)) {
    return "學生證";
  }

  if (text.includes("學生證") || text.includes("campuscard") || text.includes("campus card")) {
    return "學生證";
  }

  if (text.includes("永豐") || text.includes("台灣信用卡")) {
    return "台灣信用卡";
  }

  if (text.includes("美國信用卡")) {
    return "chase debit card";
  }

  if (text.includes("cash") || text.includes("現金")) {
    return "現金";
  }

  return "現金";
}

function isKnownCampusCardTransaction(item) {
  const amount = Number(item.amount || 0);
  const note = String(item.note || "");

  if (item.date !== "2026-05-13" || item.type === "income") {
    return false;
  }

  return (
    (amount === 6.88 && note.includes("星巴克")) ||
    (amount === 9 && (note.includes("午餐") || note.includes("三明治")))
  );
}

function sumByType(items, type) {
  return items
    .filter((item) => item.type === type)
    .reduce((total, item) => total + item.amount, 0);
}

function sumPretripByGroup(group) {
  return pretripExpenses
    .filter((expense) => expense.group === group)
    .reduce((total, expense) => total + expense.twd, 0);
}

function sumPretripUsdByGroup(group) {
  return pretripExpenses
    .filter((expense) => expense.group === group)
    .reduce((total, expense) => total + (expense.usd || 0), 0);
}

function getElapsedDaysInSelectedMonth() {
  const now = new Date();
  const currentMonth = now.toISOString().slice(0, 7);
  if (selectedMonth === currentMonth) return now.getDate();

  const [year, month] = selectedMonth.split("-").map(Number);
  return new Date(year, month, 0).getDate();
}

function formatUsd(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function formatTwd(value) {
  const rate = Number(elements.exchangeRate.value) || 0;
  return new Intl.NumberFormat("zh-TW", {
    style: "currency",
    currency: "TWD",
    maximumFractionDigits: 0,
  }).format(value * rate);
}

function formatTwdAmount(value) {
  return new Intl.NumberFormat("zh-TW", {
    style: "currency",
    currency: "TWD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatPretripUsd(expense) {
  if (expense.usd && expense.rate) {
    return `${formatUsd(expense.usd)}｜匯率 ${formatRate(expense.rate)}`;
  }

  if (expense.usd) return formatUsd(expense.usd);
  return "未記錄匯率";
}

function formatPretripNote(expense) {
  const note = expense.note ? `｜${expense.note}` : "";
  const rate = expense.rate ? `｜當時匯率 ${formatRate(expense.rate)}` : "";
  return `${expense.item}${note}${rate}`;
}

function formatFixedUsdSummary(value) {
  if (!value) return "未記錄當時匯率";
  return `固定匯率已記錄 ${formatUsd(value)}`;
}

function formatRate(value) {
  return Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 3,
  });
}

function formatTwdLine(value) {
  return `約 ${formatTwd(value)}`;
}

function formatMonth(month) {
  const [year, monthNumber] = month.split("-");
  return `${year} 年 ${Number(monthNumber)} 月`;
}

function setRateStatus(message) {
  elements.rateStatus.textContent = message;
}


function formatRateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "時間未知";

  return new Intl.DateTimeFormat("zh-TW", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

async function downloadFile(filename, content, type) {
  try { await LedgerCloud.download(filename, content, type); }
  catch (error) { LedgerCloud.showError(error); }
}

function csvCell(value) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  text = text.replace(/^\uFEFF/, "");
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"') {
      if (quoted && text[index + 1] === '"') { cell += '"'; index += 1; }
      else if (quoted || cell === "") quoted = !quoted;
      else throw new Error("CSV 引號格式無效");
    } else if (!quoted && (char === "," || char === "\n" || char === "\r")) {
      row.push(cell); cell = "";
      if (char !== ",") {
        if (char === "\r" && text[index + 1] === "\n") index += 1;
        if (row.some((value) => value !== "")) rows.push(row);
        row = [];
      }
    } else cell += char;
  }
  if (quoted) throw new Error("CSV 引號未結束");
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const headers = rows.shift()?.map((value) => value.trim()) || [];
  if (!["date", "type", "category", "merchant", "paymentMethod", "note", "amount"].every((key) => headers.includes(key))) throw new Error("CSV 欄位不完整");
  return rows.map((values) => {
    if (values.length !== headers.length) throw new Error("CSV 欄位數量不符");
    return Object.fromEntries(headers.map((key, index) => [key, values[index]]));
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
