import type { Lang } from "./types";

const LANG_STORAGE_KEY = "muse_relay_lang_v1";

/**
 * 偵測瀏覽器／作業系統主要語系：
 * - 中文（包含繁體台灣、香港澳門、簡體等所有 zh / yue / cmn 語系）顯示中文
 * - 英文與其他非中文語系一律顯示英文
 */
export function detectSystemLang(): Lang {
  try {
    const primary = (
      (Array.isArray(navigator.languages) && navigator.languages[0]) ||
      navigator.language ||
      ""
    )
      .trim()
      .toLowerCase();

    if (
      primary === "zh" ||
      primary.startsWith("zh-") ||
      primary.startsWith("zh_") ||
      primary === "yue" ||
      primary.startsWith("yue-") ||
      primary === "cmn" ||
      primary.startsWith("cmn-")
    ) {
      return "zh";
    }
  } catch {
    // ignore navigator errors
  }
  return "en";
}

/**
 * 讀取初始語系：支援網址 ?lang=en / ?lang=zh，其次讀取使用者手動切換偏好，否則自動依系統語言決定
 */
export function getInitialLang(): Lang {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("lang")?.toLowerCase();
    if (fromUrl === "en" || fromUrl === "zh") {
      return fromUrl;
    }
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "en" || saved === "zh") {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return detectSystemLang();
}

export function saveLangPreference(lang: Lang): void {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // ignore
  }
}

export const TRANSLATIONS = {
  zh: {
    siteName: "Muse 兌換碼大隊接力站",
    pageTitle: "Muse 兌換碼大隊接力站｜領碼後，我們一起大隊接力把愛傳下去",
    nav: {
      claim: "兌換碼",
      submit: "大隊接力",
      queue: "兌換碼佇列區",
      faq: "Q&A",
      joinMuse: "前往 Muse",
      switchLangLabel: "EN",
      switchLangTitle: "Switch to English",
    },
    hero: {
      headline: "領碼後，我們一起大隊接力把愛傳下去",
      subtitlePrefix: "加入 Muse 後 48 小時內兌換，雙方各得 ",
      subtitleHighlight: "10 億枚代幣",
      subtitleSuffix: "",
      mascotAlt: "Muse 兌換碼大隊接力站可愛吉祥物",
      mascotInteractLabel: "點我一下！和 Muse 吉祥物互動傳愛",
    },
    stats: {
      sectionAria: "即時數據儀表板",
      totalClaimed: { label: "累計已領取", unit: "次" },
      todaySubmitted: { label: "今日回填新碼", unit: "組" },
      activeCount: { label: "架上輪替碼數", unit: "組" },
      totalRemaining: { label: "剩餘總名額", unit: "名額" },
    },
    countries: {
      sectionAria: "全球接力足跡",
      kicker: "全球接力足跡",
      title: (count: number) => `來自全球 ${count} 個國家／地區的夥伴連上線`,
      titleEmpty: "正在收集全球接力足跡",
      connectedFrom: "目前連線",
      visitUnit: "次",
      showAll: (count: number) => `展開全部 ${count} 個國家／地區`,
      collapse: "收合清單",
      emptyHint: "你是第一位留下國家足跡的接力夥伴！",
    },
    step1: {
      kicker: "STEP 1 · 領取兌換碼",
      title: "領取本輪兌換碼",
      refresh: "重新整理",
      refreshTitle: "重新整理最新輪替碼",
      rotatingNow: "目前輪替發放中",
      priorityCode: "接力優先碼",
      remainingPrefix: "剩餘",
      remainingSuffix: "名額",
      emptyTitle: "目前架上暫無可用兌換碼",
      emptyDesc: "歡迎在下方「STEP 2」成為回填兌換碼的接力夥伴！",
      claimBtn: "複製並領取這組碼",
      processing: "處理中...",
      reportInvalidOrFull: "這組無效／已額滿，換下一組",
      countdownTitle: "你的 48 小時兌換倒數計時器",
      clearTimerAria: "關閉倒數紀錄",
      clearTimerTitle: "清除本機倒數紀錄",
      claimedLabel: "已領取兌換碼",
      copyAgain: "再複製",
      copied: "已複製",
      reportClaimedInvalid: "這組不能用？回報換下一組",
      expiredMsg: "已超過 48 小時建議兌換期限，建議重新領取一組新碼",
      timeLeftLabel: "剩餘兌換時間",
      goMuseBtn: "前往 muse.ai/join",
      relayReminder:
        "兌換成功了嗎？記得前往 STEP 2 回填你的兌換碼，享優先發放！",
      goRelayBtn: "前往大隊接力回填",
    },
    step2: {
      kicker: "STEP 2 · 大隊接力回填",
      title: "回填你的兌換碼，把接力棒傳下去",
      subtitle:
        "兌換完成後，將你的 Muse 兌換碼填回雲端佇列，系統將依公平輪替機制自動發放。",
      codeLabel: "你的 6 碼兌換碼",
      codePlaceholder: "例如 R8K260",
      remainingLabel: "剩餘可用次數",
      remainingPlaceholder: "1–30",
      requiredHint: "必填",
      priorityLabel:
        "我已從本站領碼並兌換成功（勾選享優先發放，直接加入本輪輪替）",
      submitBtn: "加入接力佇列",
      submitting: "送出中...",
      errorInvalidCode: "請輸入完整的 6 碼英數字兌換碼（例如 R8K260）",
      errorEmptyRemaining: "請填寫剩餘可用次數（1 到 30 之間的整數）",
      errorInvalidRemaining: "剩餘可用次數請填寫 1 到 30 之間的整數",
      errorGeneric: "送出失敗，請稍後再試",
      errorNetwork: "連線異常，請稍後再試",
      successDefault: "兌換碼已成功加入接力佇列！",
      shareCardTitle: "專屬分享文案卡",
      shareCardHint: "分享給好友加速領滿",
      shareMascotAlt: "Muse 接力分享吉祥物",
      copyShareBtn: "一鍵複製分享文字",
      copiedShareBtn: "已複製分享文字",
    },
    queue: {
      kicker: "即時輪替狀態",
      title: "兌換碼佇列區",
      summaryActive: (count: number) => `架上共 ${count} 組輪替中`,
      summaryRemaining: (total: number) => `剩餘 ${total} 個名額`,
      expand: "展開清單",
      collapse: "收合清單",
      note: "採公平 Round-Robin 輪替，每組領取 1 次後自動排至本輪尾端",
      showFull: "顯示完整碼",
      maskCode: "隱碼顯示",
      empty: "目前佇列為空，歡迎在上方「STEP 2」回填第一組兌換碼！",
      colOrder: "順位",
      colCode: "兌換碼",
      colRemaining: "剩餘名額",
      colWait: "預估輪到",
      tagCurrent: "目前發放",
      tagPriority: "優先",
    },
    guide: {
      kicker: "大隊接力攻略",
      title: "三步驟完成接力",
      steps: [
        {
          number: "01",
          title: "領取輪替兌換碼",
          description:
            "在上方 STEP 1 點擊「複製並領取這組碼」，系統自動複製 6 碼並啟動你的 48 小時倒數計時器。",
          alt: "領取兌換碼吉祥物",
        },
        {
          number: "02",
          title: "48 小時內完成兌換",
          description:
            "前往 muse.ai/join 登入並輸入兌換碼，加入 Muse 後 48 小時內兌換成功，雙方各得 10 億枚代幣。",
          alt: "完成兌換獎勵吉祥物",
        },
        {
          number: "03",
          title: "回填你的專屬新碼",
          description:
            "到 STEP 2 回填你的 6 碼兌換碼並勾選已兌換優先，即可立即加入本輪輪替，讓接力棒持續傳遞。",
          alt: "回填兌換碼接力吉祥物",
        },
      ],
      faqKicker: "Q&A · 常見問題",
      faqTitle: "規則與兌換 FAQ",
      faqCount: (n: number) => `共 ${n} 題常見說明`,
    },
    feedback: {
      loadError: "無法載入最新兌換碼狀態，請稍後再試",
      networkError: "無法連線至接力站後端，請稍後再試",
      claimCopied: (code: string) =>
        `已複製兌換碼 ${code}！請於 48 小時內完成兌換，成功後記得回來回填你的碼（享優先發放），無法使用也請幫忙回報。`,
      claimNotCopied: (code: string) =>
        `已完成領取兌換碼 ${code}（請手動點擊下方「再複製」）！請於 48 小時內完成兌換，成功後記得回來回填你的碼（享優先發放），無法使用也請幫忙回報。`,
      claimFail: "領取失敗，已更新為下一組可用兌換碼",
      claimError: "領取請求失敗，請稍後再試",
      reportFail: "回報異常失敗，請稍後再試",
      reportSuccess: (code: string, _reason: "FULL" | "INVALID") =>
        `已回報兌換碼 ${code} 無效／額滿，已切換為下一組可用兌換碼（累計回報 2 次將自動下架）。`,
      reportError: "回報失敗，請稍後再試",
    },
    tour: {
      badge: "新手導覽",
      closeAria: "關閉功能導覽",
      skip: "略過導覽",
      prev: "上一步",
      next: "下一步",
      finish: "開始領碼！",
      steps: [
        {
          title: "STEP 1 · 一鍵複製並領取兌換碼",
          description:
            "點擊「複製並領取這組碼」會自動複製 6 碼並啟動 48 小時倒數計時器，採公平輪替發放，免註冊就能領。",
        },
        {
          title: "遇到失效或額滿，請務必回來回報！",
          description:
            "去 Muse 輸入後若發現這組無效或已滿 30 人，請點「這組無效／已額滿，換下一組」幫忙回報！系統會立刻幫你換碼，同一組累計被回報 2 次就會自動下架。",
        },
        {
          title: "48 小時內前往 Muse 完成兌換",
          description:
            "領碼後點擊「前往 Muse」登入 muse.ai/join 並輸入兌換碼，加入後 48 小時內完成兌換，雙方各得 10 億枚代幣。",
        },
        {
          title: "STEP 2 · 回填你的新碼接力下去",
          description:
            "兌換成功後，記得把自己的 6 碼兌換碼填回 STEP 2，勾選「已從本站領碼」還可享首次優先發放與專屬分享卡！",
        },
        {
          title: "查看兌換碼佇列區即時狀態",
          description:
            "展開「兌換碼佇列區」可以隨時查看目前架上共有幾組輪替中、剩餘名額與預估等待時間。",
        },
      ],
    },
    footer: {
      note: "免註冊公平輪替 · 僅於本機保存你的 48 小時兌換倒數紀錄",
    },
  },
  en: {
    siteName: "Muse Code Relay Station",
    pageTitle:
      "Muse Code Relay Station | Grab a code, and let's relay the love together",
    nav: {
      claim: "Get Code",
      submit: "Submit Code",
      queue: "Live Queue",
      faq: "Q&A",
      joinMuse: "Join Muse",
      switchLangLabel: "中文",
      switchLangTitle: "切換為繁體中文",
    },
    hero: {
      headline: "Grab a code, and let's relay the love together",
      subtitlePrefix: "Redeem within 48 hours of joining Muse — both sides get ",
      subtitleHighlight: "1 Billion tokens",
      subtitleSuffix: "",
      mascotAlt: "Muse Code Relay Station cute mascot",
      mascotInteractLabel: "Tap to bounce the Muse mascot!",
    },
    stats: {
      sectionAria: "Live Relay Statistics",
      totalClaimed: { label: "Total Claimed", unit: "" },
      todaySubmitted: { label: "Added Today", unit: "" },
      activeCount: { label: "Active Codes", unit: "" },
      totalRemaining: { label: "Slots Left", unit: "" },
    },
    countries: {
      sectionAria: "Global Relay Footprint",
      kicker: "GLOBAL FOOTPRINT",
      title: (count: number) =>
        count === 1
          ? "Visitors connected from 1 country / region"
          : `Visitors connected from ${count} countries & regions`,
      titleEmpty: "Tracking global relay visitors",
      connectedFrom: "Connected from",
      visitUnit: "",
      showAll: (count: number) => `Show all ${count} countries`,
      collapse: "Show less",
      emptyHint: "You're the first visitor leaving a country footprint!",
    },
    step1: {
      kicker: "STEP 1 · CLAIM CODE",
      title: "Claim Current Rotating Code",
      refresh: "Refresh",
      refreshTitle: "Refresh live rotation queue",
      rotatingNow: "Now serving",
      priorityCode: "Priority relay",
      remainingPrefix: "",
      remainingSuffix: "slots left",
      emptyTitle: "No active codes in the queue right now",
      emptyDesc:
        "Be the first contributor to submit a code in STEP 2 below!",
      claimBtn: "Copy & Claim This Code",
      processing: "Processing...",
      reportInvalidOrFull: "Invalid or Full — Switch Code",
      countdownTitle: "Your 48-Hour Redemption Timer",
      clearTimerAria: "Dismiss countdown",
      clearTimerTitle: "Clear local countdown record",
      claimedLabel: "Claimed code",
      copyAgain: "Copy again",
      copied: "Copied",
      reportClaimedInvalid: "Not working? Report & switch",
      expiredMsg:
        "Over 48 hours since claiming — we recommend claiming a fresh code.",
      timeLeftLabel: "Time remaining",
      goMuseBtn: "Go to muse.ai/join",
      relayReminder:
        "Redeemed successfully? Submit your own code in STEP 2 for priority placement!",
      goRelayBtn: "Submit My Code",
    },
    step2: {
      kicker: "STEP 2 · PASS THE BATON",
      title: "Submit Your Code to the Relay",
      subtitle:
        "Once you've redeemed, add your Muse code to the shared cloud queue for fair Round-Robin sharing.",
      codeLabel: "Your 6-Char Code",
      codePlaceholder: "e.g. R8K260",
      remainingLabel: "Remaining Uses",
      remainingPlaceholder: "1–30",
      requiredHint: "Required",
      priorityLabel:
        "I claimed and redeemed a code from this site (grants priority placement for first turn)",
      submitBtn: "Join Relay Queue",
      submitting: "Submitting...",
      errorInvalidCode:
        "Please enter a valid 6-character alphanumeric code (e.g. R8K260).",
      errorEmptyRemaining:
        "Please enter the remaining uses (a whole number from 1 to 30).",
      errorInvalidRemaining: "Remaining uses must be a whole number from 1 to 30.",
      errorGeneric: "Submission failed. Please try again.",
      errorNetwork: "Network error. Please try again later.",
      successDefault: "Your code has been added to the relay queue!",
      shareCardTitle: "Share Card",
      shareCardHint: "Share with friends to fill slots faster",
      shareMascotAlt: "Muse relay share mascot",
      copyShareBtn: "Copy Share Message",
      copiedShareBtn: "Share Message Copied",
    },
    queue: {
      kicker: "LIVE ROTATION",
      title: "Live Queue",
      summaryActive: (count: number) => `${count} active codes`,
      summaryRemaining: (total: number) => `${total} slots remaining`,
      expand: "Show Queue",
      collapse: "Hide Queue",
      note: "Fair Round-Robin: each code moves to the back of the round after 1 claim.",
      showFull: "Show Full Codes",
      maskCode: "Mask Codes",
      empty: "The queue is currently empty. Add the first code in STEP 2 above!",
      colOrder: "Rank",
      colCode: "Code",
      colRemaining: "Slots",
      colWait: "Est. Wait",
      tagCurrent: "Up next",
      tagPriority: "Priority",
    },
    guide: {
      kicker: "HOW IT WORKS",
      title: "3 Easy Steps to Relay",
      steps: [
        {
          number: "01",
          title: "Claim a Rotating Code",
          description:
            "Click \"Copy & Claim This Code\" in STEP 1 to copy a 6-character code and start your 48-hour timer.",
          alt: "Claim code mascot",
        },
        {
          number: "02",
          title: "Redeem Within 48 Hours",
          description:
            "Sign in at muse.ai/join and redeem within 48 hours of joining so both sides earn 1 Billion tokens.",
          alt: "Redeem reward mascot",
        },
        {
          number: "03",
          title: "Submit Your Own Code",
          description:
            "Paste your 6-character code in STEP 2 with priority checked to join the rotation and pass the baton.",
          alt: "Submit code mascot",
        },
      ],
      faqKicker: "Q&A · FAQ",
      faqTitle: "Rules & Redemption FAQ",
      faqCount: (n: number) => `${n} questions`,
    },
    feedback: {
      loadError: "Unable to load live queue status. Please try again.",
      networkError: "Unable to reach the relay backend. Please try again.",
      claimCopied: (code: string) =>
        `Copied code ${code}! Redeem within 48 hours on Muse, then submit your own code for priority rotation—or report if unavailable.`,
      claimNotCopied: (code: string) =>
        `Claimed code ${code} (click "Copy again" below). Redeem within 48 hours, then submit your own code or report if unavailable.`,
      claimFail: "Claim failed. Switched to the next available code.",
      claimError: "Claim request failed. Please try again.",
      reportFail: "Report failed. Please try again.",
      reportSuccess: (code: string, _reason: "FULL" | "INVALID") =>
        `Reported ${code} as invalid or full and switched to the next available code (auto-removed after 2 reports).`,
      reportError: "Report request failed. Please try again.",
    },
    tour: {
      badge: "QUICK TOUR",
      closeAria: "Close feature tour",
      skip: "Skip tour",
      prev: "Back",
      next: "Next",
      finish: "Start Claiming!",
      steps: [
        {
          title: "STEP 1 · Copy & Claim a Code",
          description:
            "Click \"Copy & Claim This Code\" to copy a 6-character code and start your 48-hour timer. Fair Round-Robin rotation with no sign-up needed.",
        },
        {
          title: "Always Report Invalid or Full Codes!",
          description:
            "If a code fails or hits its 30-user limit on Muse, please come back and click \"Invalid or Full — Switch Code\". You'll get a fresh code right away, and any code reported twice is automatically removed.",
        },
        {
          title: "Redeem on Muse Within 48 Hours",
          description:
            "Click \"Join Muse\" to sign in at muse.ai/join and redeem within 48 hours so both sides earn 1 Billion tokens.",
        },
        {
          title: "STEP 2 · Pass the Baton Forward",
          description:
            "After redeeming, come back to STEP 2 and submit your own 6-character code! Check the priority box to get first-turn placement and a share card.",
        },
        {
          title: "Check the Live Rotation Queue",
          description:
            "Expand the \"Live Queue\" anytime to see how many active codes are available, remaining slots, and estimated wait times.",
        },
      ],
    },
    footer: {
      note: "No login required · LocalStorage only saves your 48h countdown timer",
    },
  },
} as const;
