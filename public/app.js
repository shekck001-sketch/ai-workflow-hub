(() => {
  "use strict";

  const CONFIG = window.SITE_CONFIG || {};
  const SUBSCRIBERS_KEY = "hk_ai_workflow_subscribers_v1";
  const LANG_KEY = "hk_ai_workflow_lang_v1";
  const THEME_KEY = "hk_ai_workflow_theme_v1";

  const I18N = {
    "zh-HK": {
      navDirectory: "實戰目錄",
      navPricing: "訂閱方案",
      navSponsor: "贊助與合作",
      navSubscribe: "免費 Email 訂閱",
      heroBadge: "每日香港時間 08:00 自動更新",
      heroTitlePrefix: "每日 3 分鐘，找到職場最實用的 ",
      heroTitleAccent: "AI 工作流",
      heroSubtitle: "每日被AI資訊浸沒，係時候取回自己主動權，呢到係屬於你既AI工具提示資料庫",
      searchPlaceholder: "搜尋 AI 工作流、適合對象、痛點或 Prompt 關鍵字…",
      sidebarSearchPlaceholder: "搜尋提示詞或關鍵字…",
      tagSearchPlaceholder: "搜尋標籤…",
      filterHeading: "篩選",
      resetFilters: "重設",
      labelSearch: "搜尋",
      labelCategory: "分類",
      labelSource: "來源",
      labelSort: "排序方式",
      labelTags: "標籤",
      sortNewest: "最新收錄",
      sortOldest: "最早收錄",
      sortTitle: "依標題排序",
      allLabel: "全部",
      openDetail: "睇 3 步詳情 →",
      copyPrompt: "複製 Prompt",
      copied: "已複製 ✓",
      noTagsMatch: "搵唔到符合嘅標籤",
      emptyTitle: "搵唔到符合條件嘅案例",
      emptyDesc: "試吓轉另一個關鍵字、標籤或者撳返「重設篩選」睇晒全部工作流卡片。",
      resetAllBtn: "重設篩選",
      catMap: {
        全部: "全部",
        文書與會議: "文書與會議",
        內容與營銷: "內容與營銷",
        數據與報表: "數據與報表",
        客戶與營運: "客戶與營運",
        個人效率: "個人效率",
        自動化串接: "自動化串接",
        影音與剪片: "影音與剪片",
        排版與設計: "排版與設計",
      },
    },
    "zh-CN": {
      navDirectory: "实战目录",
      navPricing: "订阅方案",
      navSponsor: "赞助与合作",
      navSubscribe: "免费 Email 订阅",
      heroBadge: "每日香港时间 08:00 自动更新",
      heroTitlePrefix: "每日 3 分钟，找到职场最实用的 ",
      heroTitleAccent: "AI 工作流",
      heroSubtitle: "每天被 AI 信息淹没，是时候拿回主动权，这里是属于你的 AI 工具提示词数据库",
      searchPlaceholder: "搜索 AI 工作流、适用人群、痛点或 Prompt 关键词…",
      sidebarSearchPlaceholder: "搜索提示词或关键词…",
      tagSearchPlaceholder: "搜索标签…",
      filterHeading: "筛选",
      resetFilters: "重置",
      labelSearch: "搜索",
      labelCategory: "分类",
      labelSource: "来源",
      labelSort: "排序方式",
      labelTags: "标签",
      sortNewest: "最新收录",
      sortOldest: "最早收录",
      sortTitle: "按标题排序",
      allLabel: "全部",
      openDetail: "看 3 步详情 →",
      copyPrompt: "复制 Prompt",
      copied: "已复制 ✓",
      noTagsMatch: "找不到匹配的标签",
      emptyTitle: "找不到符合条件的案例",
      emptyDesc: "试试换一个关键词、标签，或点击「重置筛选」查看全部工作流卡片。",
      resetAllBtn: "重置筛选",
      catMap: {
        全部: "全部",
        文書與會議: "文书与会议",
        內容與營銷: "内容与营销",
        數據與報表: "数据与报表",
        客戶與營運: "客户与运营",
        個人效率: "个人效率",
        自動化串接: "自动化串接",
        影音與剪片: "影音与剪辑",
        排版與設計: "排版与设计",
      },
    },
    en: {
      navDirectory: "Directory",
      navPricing: "Pricing",
      navSponsor: "Sponsor & B2B",
      navSubscribe: "Free Newsletter",
      heroBadge: "Auto-updated daily at 08:00 HKT",
      heroTitlePrefix: "Find Practical Workplace ",
      heroTitleAccent: "AI Workflows",
      heroSubtitle: "Stop drowning in AI noise. Take back control with your curated AI workflow & prompt library.",
      searchPlaceholder: "Search AI workflows, audience, pain points, or prompts…",
      sidebarSearchPlaceholder: "Search prompts or keywords…",
      tagSearchPlaceholder: "Search tags…",
      filterHeading: "Filters",
      resetFilters: "Reset",
      labelSearch: "Search",
      labelCategory: "Category",
      labelSource: "Source",
      labelSort: "Sort By",
      labelTags: "Tags",
      sortNewest: "Newest first",
      sortOldest: "Oldest first",
      sortTitle: "Title A–Z",
      allLabel: "All",
      openDetail: "View 3 Steps →",
      copyPrompt: "Copy Prompt",
      copied: "Copied ✓",
      noTagsMatch: "No matching tags",
      emptyTitle: "No matching workflows found",
      emptyDesc: "Try another keyword or tag, or click Reset Filters to view all cards.",
      resetAllBtn: "Reset Filters",
      catMap: {
        全部: "All",
        文書與會議: "Docs & Meetings",
        內容與營銷: "Content & Marketing",
        數據與報表: "Data & Reports",
        客戶與營運: "Ops & Support",
        個人效率: "Productivity",
        自動化串接: "Automation",
        影音與剪片: "Video & Audio",
        排版與設計: "Design & Layout",
      },
    },
  };

  const TAG_KEYWORDS = [
    { tag: "n8n", re: /\bn8n\b/i },
    { tag: "Zapier", re: /\bzapier\b/i },
    { tag: "AI Agent", re: /\bai\s*agent|agentic|護欄|guardrail/i },
    { tag: "API", re: /\bapi\b|分頁|pagination|webhook/i },
    { tag: "GitHub", re: /\bgithub\b/i },
    { tag: "Prompt", re: /\bprompt\b|提示詞/i },
    { tag: "數據清洗", re: /清洗|試算表|excel|csv|數據|data/i },
    { tag: "會議紀錄", re: /會議|錄音|逐字稿/i },
    { tag: "內容營銷", re: /貼文|linkedin|instagram|營銷|edm/i },
    { tag: "客服營運", re: /客戶|客服|查詢|faq|營運/i },
    { tag: "自動化", re: /自動化|automation|排程|工作流|workflow/i },
    { tag: "Webhook", re: /webhook|事件驅動|event/i },
    { tag: "學習效率", re: /學習|簡報|研究|摘要|studying/i },
    { tag: "剪片影音", re: /剪片|影片|字幕|配音|video|audio|ffmpeg|podcast/i },
    { tag: "排版設計", re: /排版|設計|海報|介面|ui|ux|figma|canva|design|layout/i },
  ];

  const CATEGORIES = [
    "文書與會議",
    "內容與營銷",
    "數據與報表",
    "客戶與營運",
    "個人效率",
    "自動化串接",
    "影音與剪片",
    "排版與設計",
  ];

  const CATEGORY_CLASS_MAP = {
    文書與會議: "cat-writing",
    內容與營銷: "cat-marketing",
    數據與報表: "cat-data",
    客戶與營運: "cat-ops",
    個人效率: "cat-personal",
    自動化串接: "cat-automation",
    影音與剪片: "cat-video",
    排版與設計: "cat-design",
  };

  const POSTER_THEME_MAP = {
    文書與會議: { cls: "poster-writing", icon: "doc", label: "DOCS & MEETINGS" },
    內容與營銷: { cls: "poster-marketing", icon: "spark", label: "CONTENT & GROWTH" },
    數據與報表: { cls: "poster-data", icon: "chart", label: "DATA & REPORTS" },
    客戶與營運: { cls: "poster-ops", icon: "shield", label: "OPS & SUPPORT" },
    個人效率: { cls: "poster-personal", icon: "bolt", label: "PRODUCTIVITY" },
    自動化串接: { cls: "poster-automation", icon: "nodes", label: "AUTOMATION FLOW" },
    影音與剪片: { cls: "poster-video", icon: "film", label: "VIDEO & AUDIO" },
    排版與設計: { cls: "poster-design", icon: "palette", label: "DESIGN & LAYOUT" },
  };

  const state = {
    allCases: [],
    selectedCategory: "全部",
    selectedSource: "全部",
    selectedTag: "",
    sortBy: "newest",
    searchQuery: "",
    tagSearchQuery: "",
    lang: "zh-HK",
    modalPlan: "free",
    activeDetailItem: null,
  };

  const elements = {
    brandName: document.getElementById("brandName"),
    brandTagline: document.getElementById("brandTagline"),
    footerBrandName: document.getElementById("footerBrandName"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    iconSun: document.getElementById("iconSun"),
    iconMoon: document.getElementById("iconMoon"),
    langSelect: document.getElementById("langSelect"),
    heroTitle: document.getElementById("heroTitle"),
    heroSubtitle: document.getElementById("heroSubtitle"),
    totalCount: document.getElementById("totalCount"),
    lastUpdated: document.getElementById("lastUpdated"),
    sponsorSlot: document.getElementById("sponsorSlot"),
    searchInput: document.getElementById("searchInput"),
    sidebarSearchInput: document.getElementById("sidebarSearchInput"),
    clearSearch: document.getElementById("clearSearch"),
    resultSummary: document.getElementById("resultSummary"),
    categoryFilters: document.getElementById("categoryFilters"),
    categorySelect: document.getElementById("categorySelect"),
    sourceSelect: document.getElementById("sourceSelect"),
    sortSelect: document.getElementById("sortSelect"),
    tagSearchInput: document.getElementById("tagSearchInput"),
    tagList: document.getElementById("tagList"),
    activeTagBadge: document.getElementById("activeTagBadge"),
    sidebarResetBtn: document.getElementById("sidebarResetBtn"),
    mobileFilterToggle: document.getElementById("mobileFilterToggle"),
    filterSidebar: document.getElementById("filterSidebar"),
    copyToast: document.getElementById("copyToast"),
    cardsGrid: document.getElementById("cardsGrid"),
    statusMessage: document.getElementById("statusMessage"),
    heroSearchForm: document.getElementById("heroSearchForm"),
    proPriceMonthly: document.getElementById("proPriceMonthly"),
    proYearlyNote: document.getElementById("proYearlyNote"),
    proCheckoutBtn: document.getElementById("proCheckoutBtn"),
    sponsorContactBtn: document.getElementById("sponsorContactBtn"),
    subscribeModal: document.getElementById("subscribeModal"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    modalTitle: document.getElementById("modalTitle"),
    modalSubtitle: document.getElementById("modalSubtitle"),
    modalTabFree: document.getElementById("modalTabFree"),
    modalTabPro: document.getElementById("modalTabPro"),
    modalSubscribeForm: document.getElementById("modalSubscribeForm"),
    modalEmailInput: document.getElementById("modalEmailInput"),
    modalRoleSelect: document.getElementById("modalRoleSelect"),
    modalSubmitBtn: document.getElementById("modalSubmitBtn"),
    modalSubscribeMsg: document.getElementById("modalSubscribeMsg"),
    caseDetailModal: document.getElementById("caseDetailModal"),
    closeDetailBtn: document.getElementById("closeDetailBtn"),
    detailCover: document.getElementById("detailCover"),
    detailCategory: document.getElementById("detailCategory"),
    detailSourceDate: document.getElementById("detailSourceDate"),
    detailTitle: document.getElementById("detailTitle"),
    detailAudience: document.getElementById("detailAudience"),
    detailPainPoint: document.getElementById("detailPainPoint"),
    detailSteps: document.getElementById("detailSteps"),
    detailPrompt: document.getElementById("detailPrompt"),
    detailCopyPromptBtn: document.getElementById("detailCopyPromptBtn"),
    detailSourceLink: document.getElementById("detailSourceLink"),
    detailShareBtn: document.getElementById("detailShareBtn"),
    detailSubscribeBtn: document.getElementById("detailSubscribeBtn"),
  };

  function safeHttpUrl(url) {
    if (typeof url !== "string") return "";
    const trimmed = url.trim();
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.href;
      }
    } catch {
      return "";
    }
    return "";
  }

  function safeLinkUrl(url) {
    if (typeof url !== "string") return "";
    const trimmed = url.trim();
    if (trimmed.startsWith("#")) return trimmed;
    return safeHttpUrl(trimmed);
  }

  function formatUpdatedTime(isoString) {
    if (!isoString) return "未有紀錄";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return String(isoString);
    try {
      return (
        new Intl.DateTimeFormat("zh-HK", {
          timeZone: "Asia/Hong_Kong",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(date) + " HKT"
      );
    } catch {
      return String(isoString).slice(0, 16).replace("T", " ");
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    try {
      localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
    if (elements.iconSun && elements.iconMoon) {
      elements.iconSun.hidden = !isDark;
      elements.iconMoon.hidden = isDark;
    }
  }

  function initTheme() {
    let saved = "";
    try {
      saved = localStorage.getItem(THEME_KEY) || "";
    } catch {
      saved = "";
    }
    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark");
    } else {
      applyTheme("light");
    }
  }

  function applySiteConfig() {
    if (CONFIG.brandName) {
      elements.brandName.textContent = CONFIG.brandName;
      elements.footerBrandName.textContent = CONFIG.brandName;
    }
    if (CONFIG.brandTagline) {
      elements.brandTagline.textContent = CONFIG.brandTagline;
    }
    if (CONFIG.proPlan) {
      if (CONFIG.proPlan.priceMonthly) {
        elements.proPriceMonthly.textContent = CONFIG.proPlan.priceMonthly;
      }
      if (CONFIG.proPlan.priceYearlyNote) {
        elements.proYearlyNote.textContent = CONFIG.proPlan.priceYearlyNote;
      }
    }
    if (CONFIG.contactEmail && typeof CONFIG.contactEmail === "string") {
      const subject = encodeURIComponent(
        `查詢廣告贊助或企業 AI 自動化合作｜${CONFIG.brandName || "朝八 AI 實戰庫"}`
      );
      elements.sponsorContactBtn.href = `mailto:${CONFIG.contactEmail.trim()}?subject=${subject}`;
    }

    renderSponsorSlot();
  }

  function renderSponsorSlot() {
    const slot = CONFIG.sponsorSlot;
    if (!slot || !slot.enabled || !elements.sponsorSlot) {
      if (elements.sponsorSlot) elements.sponsorSlot.hidden = true;
      return;
    }

    elements.sponsorSlot.innerHTML = "";
    const strip = document.createElement("div");
    strip.className = "sponsor-strip";

    const copy = document.createElement("div");
    copy.className = "sponsor-strip-copy";

    const badge = document.createElement("span");
    badge.className = "sponsor-badge";
    badge.textContent = slot.badge || "精選夥伴";

    const title = document.createElement("strong");
    title.textContent = slot.title || "";

    const desc = document.createElement("p");
    desc.textContent = slot.description || "";

    copy.append(badge, title, desc);
    strip.appendChild(copy);

    const safeUrl = safeLinkUrl(slot.ctaUrl || "#sponsor");
    if (safeUrl) {
      const cta = document.createElement("a");
      cta.className = "btn btn-outline btn-sm";
      cta.href = safeUrl;
      cta.textContent = slot.ctaText || "了解詳情";
      if (safeUrl.startsWith("http")) {
        cta.target = "_blank";
        cta.rel = "noopener noreferrer sponsored";
      }
      strip.appendChild(cta);
    }

    elements.sponsorSlot.appendChild(strip);
    elements.sponsorSlot.hidden = false;
  }

  function setFeedback(el, text, isSuccess) {
    el.textContent = text;
    el.classList.remove("is-success", "is-error");
    el.classList.add(isSuccess ? "is-success" : "is-error");
    el.hidden = false;
  }

  function saveLocalSubscriber(record) {
    try {
      const raw = localStorage.getItem(SUBSCRIBERS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const next = Array.isArray(list) ? list : [];
      next.push(record);
      localStorage.setItem(SUBSCRIBERS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage restrictions
    }
  }

  async function handleSubscribe({ email, plan, role, feedbackEl, submitBtn }) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setFeedback(feedbackEl, "請輸入有效嘅電郵地址（例如 name@company.com）。", false);
      return false;
    }

    const subCfg = CONFIG.subscribe || {};
    const endpoint = typeof subCfg.endpoint === "string" ? subCfg.endpoint.trim() : "";
    const mode = subCfg.mode || "formspree";
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "處理中…";

    try {
      if (endpoint && mode === "redirect") {
        const target = new URL(safeHttpUrl(endpoint));
        target.searchParams.set("email", cleanEmail);
        window.open(target.toString(), "_blank", "noopener,noreferrer");
        setFeedback(feedbackEl, "已打開訂閱頁面，完成確認就正式加入每週精選！", true);
        return true;
      }

      if (endpoint) {
        const safeEndpoint = safeHttpUrl(endpoint);
        if (!safeEndpoint) {
          throw new Error("訂閱服務網址格式無效");
        }
        const resp = await fetch(safeEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            email: cleanEmail,
            plan: plan === "pro" ? "pro_waitlist" : "free_weekly",
            role: role || "未填寫",
            source: window.location.href,
            subscribed_at: new Date().toISOString(),
          }),
        });
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status}`);
        }
        const msg =
          plan === "pro"
            ? "登記成功！Pro 進階版開通後會第一時間通知你享有早鳥優惠。"
            : "訂閱成功！逢星期一早上 08:00 為你送上最新 AI 實戰精選。";
        setFeedback(feedbackEl, msg, true);
        return true;
      }

      // Local demo mode when endpoint is not connected yet
      saveLocalSubscriber({
        email: cleanEmail,
        plan,
        role: role || "",
        subscribedAt: new Date().toISOString(),
      });
      const demoMsg =
        plan === "pro"
          ? "已登記 Pro 早鳥優先通知（示範模式：串接 Formspree 後即可自動收集名單）。"
          : "已登記免費每週精選（示範模式：喺 config.js 貼上 Formspree 或 Beehiiv 連結即可正式發信）。";
      setFeedback(feedbackEl, demoMsg, true);
      return true;
    } catch (err) {
      setFeedback(
        feedbackEl,
        `暫時未能送出訂閱請求，請稍後再試。（${err.message}）`,
        false
      );
      return false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  }

  function setModalPlan(plan) {
    state.modalPlan = plan === "pro" ? "pro" : "free";
    const isPro = state.modalPlan === "pro";

    elements.modalTabFree.classList.toggle("active", !isPro);
    elements.modalTabFree.setAttribute("aria-selected", String(!isPro));
    elements.modalTabPro.classList.toggle("active", isPro);
    elements.modalTabPro.setAttribute("aria-selected", String(isPro));

    if (isPro) {
      elements.modalTitle.textContent = "登記 Pro 會員早鳥優先通知";
      elements.modalSubtitle.textContent =
        "模板包、深度商業拆解同無廣告電子報即將開放，登記後可獲早鳥優惠。";
      elements.modalSubmitBtn.textContent = "登記 Pro 早鳥通知";
    } else {
      elements.modalTitle.textContent = "訂閱每週 AI 實戰精選";
      elements.modalSubtitle.textContent =
        "逢星期一早上 08:00 將最實用嘅 5 個香港職場工作流寄到你信箱，隨時可退訂。";
      elements.modalSubmitBtn.textContent = "立即免費訂閱";
    }
    elements.modalSubscribeMsg.hidden = true;
  }

  function openSubscribeModal(plan = "free") {
    setModalPlan(plan);
    elements.subscribeModal.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(() => elements.modalEmailInput.focus(), 50);
  }

  function closeSubscribeModal() {
    elements.subscribeModal.hidden = true;
    document.body.style.overflow = "";
  }

  function t(key) {
    const pack = I18N[state.lang] || I18N["zh-HK"];
    return pack[key] || I18N["zh-HK"][key] || key;
  }

  function translateCategory(cat) {
    const pack = I18N[state.lang] || I18N["zh-HK"];
    return (pack.catMap && pack.catMap[cat]) || cat;
  }

  function applyLanguage(lang) {
    state.lang = I18N[lang] ? lang : "zh-HK";
    document.documentElement.lang = state.lang;
    try {
      localStorage.setItem(LANG_KEY, state.lang);
    } catch {
      // ignore storage errors
    }
    if (elements.langSelect) {
      elements.langSelect.value = state.lang;
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });

    if (elements.heroTitle) {
      elements.heroTitle.textContent = "";
      elements.heroTitle.appendChild(document.createTextNode(t("heroTitlePrefix").trimEnd()));
      elements.heroTitle.appendChild(document.createElement("br"));
      const accent = document.createElement("span");
      accent.className = "text-accent";
      accent.textContent = t("heroTitleAccent");
      elements.heroTitle.appendChild(accent);
    }
    if (elements.heroSubtitle) {
      elements.heroSubtitle.textContent = t("heroSubtitle");
    }
    if (elements.searchInput) {
      elements.searchInput.placeholder = t("searchPlaceholder");
    }
    if (elements.sidebarSearchInput) {
      elements.sidebarSearchInput.placeholder = t("sidebarSearchPlaceholder");
    }
    if (elements.tagSearchInput) {
      elements.tagSearchInput.placeholder = t("tagSearchPlaceholder");
    }

    if (state.allCases.length > 0) {
      renderCategoryFilters();
      renderSidebarDropdowns();
      renderTagCloud();
      renderCards();
    }
  }

  function computeItemTags(item) {
    if (Array.isArray(item.tags) && item.tags.length > 0) {
      return item.tags.map((x) => String(x).trim()).filter(Boolean);
    }
    const text = [
      item.title,
      item.audience,
      item.pain_point,
      item.prompt,
      item.source_name,
      item.category,
    ].join(" ");
    const found = [];
    for (const rule of TAG_KEYWORDS) {
      if (rule.re.test(text) && !found.includes(rule.tag)) {
        found.push(rule.tag);
      }
    }
    if (item.category && !found.includes(item.category)) {
      found.push(item.category);
    }
    return found.slice(0, 5);
  }

  function buildSearchText(item) {
    const parts = [
      item.title,
      item.category,
      item.audience,
      item.pain_point,
      Array.isArray(item.steps) ? item.steps.join(" ") : "",
      item.prompt,
      item.source_name,
      Array.isArray(item._tags) ? item._tags.join(" ") : "",
    ];
    return parts.join(" ").toLowerCase();
  }

  function getFilteredCases() {
    const q = state.searchQuery.trim().toLowerCase();
    const list = state.allCases.filter((item) => {
      const matchCat =
        state.selectedCategory === "全部" ||
        item.category === state.selectedCategory;
      if (!matchCat) return false;
      const matchSource =
        state.selectedSource === "全部" ||
        item.source_name === state.selectedSource;
      if (!matchSource) return false;
      const matchTag =
        !state.selectedTag ||
        (Array.isArray(item._tags) && item._tags.includes(state.selectedTag));
      if (!matchTag) return false;
      if (!q) return true;
      return buildSearchText(item).includes(q);
    });

    const sorted = [...list];
    if (state.sortBy === "oldest") {
      sorted.sort((a, b) =>
        String(a.added_date || a.published_date || "").localeCompare(
          String(b.added_date || b.published_date || "")
        )
      );
    } else if (state.sortBy === "title") {
      sorted.sort((a, b) =>
        String(a.title || "").localeCompare(String(b.title || ""), "zh-Hant")
      );
    }
    return sorted;
  }

  function hasActiveFilters() {
    return (
      state.selectedCategory !== "全部" ||
      state.selectedSource !== "全部" ||
      Boolean(state.selectedTag) ||
      Boolean(state.searchQuery.trim()) ||
      state.sortBy !== "newest"
    );
  }

  function resetAllFilters() {
    state.selectedCategory = "全部";
    state.selectedSource = "全部";
    state.selectedTag = "";
    state.sortBy = "newest";
    state.searchQuery = "";
    state.tagSearchQuery = "";
    elements.searchInput.value = "";
    if (elements.sidebarSearchInput) elements.sidebarSearchInput.value = "";
    if (elements.tagSearchInput) elements.tagSearchInput.value = "";
    if (elements.sortSelect) elements.sortSelect.value = "newest";
    elements.clearSearch.hidden = true;
    renderCategoryFilters();
    renderSidebarDropdowns();
    renderTagCloud();
    renderCards();
  }

  function renderSidebarDropdowns() {
    if (elements.categorySelect) {
      elements.categorySelect.innerHTML = "";
      const labels = ["全部", ...CATEGORIES];
      for (const label of labels) {
        const opt = document.createElement("option");
        opt.value = label;
        opt.textContent = translateCategory(label);
        if (state.selectedCategory === label) opt.selected = true;
        elements.categorySelect.appendChild(opt);
      }
    }

    if (elements.sourceSelect) {
      const sources = Array.from(
        new Set(state.allCases.map((c) => c.source_name).filter(Boolean))
      ).sort();
      elements.sourceSelect.innerHTML = "";
      const allOpt = document.createElement("option");
      allOpt.value = "全部";
      allOpt.textContent = t("allLabel");
      if (state.selectedSource === "全部") allOpt.selected = true;
      elements.sourceSelect.appendChild(allOpt);
      for (const src of sources) {
        const opt = document.createElement("option");
        opt.value = src;
        opt.textContent = src;
        if (state.selectedSource === src) opt.selected = true;
        elements.sourceSelect.appendChild(opt);
      }
    }
  }

  function renderTagCloud() {
    if (!elements.tagList) return;
    const tagCounts = new Map();
    for (const item of state.allCases) {
      for (const tg of item._tags || []) {
        tagCounts.set(tg, (tagCounts.get(tg) || 0) + 1);
      }
    }
    const q = state.tagSearchQuery.trim().toLowerCase();
    const sortedTags = Array.from(tagCounts.entries())
      .filter(([tg]) => !q || tg.toLowerCase().includes(q))
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

    elements.tagList.innerHTML = "";
    if (sortedTags.length === 0) {
      const empty = document.createElement("span");
      empty.className = "tag-empty";
      empty.textContent = t("noTagsMatch");
      elements.tagList.appendChild(empty);
    } else {
      const frag = document.createDocumentFragment();
      for (const [tg, count] of sortedTags) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tag-chip" + (state.selectedTag === tg ? " active" : "");
        btn.textContent = `${tg} (${count})`;
        btn.addEventListener("click", () => {
          state.selectedTag = state.selectedTag === tg ? "" : tg;
          renderTagCloud();
          renderCards();
        });
        frag.appendChild(btn);
      }
      elements.tagList.appendChild(frag);
    }

    if (elements.activeTagBadge) {
      if (state.selectedTag) {
        elements.activeTagBadge.textContent = state.selectedTag;
        elements.activeTagBadge.hidden = false;
      } else {
        elements.activeTagBadge.hidden = true;
      }
    }
  }

  function renderCategoryFilters() {
    const counts = { 全部: state.allCases.length };
    for (const cat of CATEGORIES) {
      counts[cat] = 0;
    }
    for (const item of state.allCases) {
      const cat = item.category || "個人效率";
      counts[cat] = (counts[cat] || 0) + 1;
    }

    const labels = ["全部", ...CATEGORIES];
    const extraCats = Object.keys(counts).filter((k) => !labels.includes(k));
    const orderedLabels = [...labels, ...extraCats];

    elements.categoryFilters.innerHTML = "";
    const fragment = document.createDocumentFragment();

    for (const label of orderedLabels) {
      const btn = document.createElement("button");
      btn.type = "button";
      const pillTone = CATEGORY_CLASS_MAP[label]
        ? ` pill-${CATEGORY_CLASS_MAP[label].replace("cat-", "")}`
        : "";
      btn.className =
        "filter-pill" + pillTone + (state.selectedCategory === label ? " active" : "");
      btn.setAttribute(
        "aria-pressed",
        state.selectedCategory === label ? "true" : "false"
      );

      const textSpan = document.createElement("span");
      textSpan.textContent = translateCategory(label);

      const countSpan = document.createElement("span");
      countSpan.className = "filter-count";
      countSpan.textContent = String(counts[label] || 0);

      btn.append(textSpan, countSpan);
      btn.addEventListener("click", () => {
        state.selectedCategory = label;
        renderCategoryFilters();
        renderSidebarDropdowns();
        renderCards();
      });

      fragment.appendChild(btn);
    }

    elements.categoryFilters.appendChild(fragment);
  }

  async function copyToClipboard(text) {
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below
      }
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "0";
    document.body.appendChild(textarea);
    textarea.select();

    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  function hashString(str) {
    let h = 0;
    const s = String(str || "");
    for (let i = 0; i < s.length; i++) {
      h = (h * 31 + s.charCodeAt(i)) >>> 0;
    }
    return h;
  }

  function getCoverRatioClass(item, hasImage) {
    const h = hashString(item.id || item.title);
    if (hasImage) {
      const imgRatios = ["ratio-wide", "ratio-editorial", "ratio-tall"];
      return imgRatios[h % imgRatios.length];
    }
    const posterRatios = ["ratio-poster", "ratio-tall", "ratio-editorial"];
    return posterRatios[h % posterRatios.length];
  }

  function getPainClampClass(item) {
    const h = hashString(item.id || item.title);
    const clamps = ["clamp-2", "", "clamp-4"];
    return clamps[h % clamps.length];
  }

  function createPosterSvg(iconType) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.9");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    const addPath = (d) => {
      const p = document.createElementNS(svgNS, "path");
      p.setAttribute("d", d);
      svg.appendChild(p);
    };

    if (iconType === "doc") {
      addPath("M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z");
      addPath("M14 3v5h5M9 13h6M9 17h4");
    } else if (iconType === "spark") {
      addPath("M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z");
      addPath("M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z");
    } else if (iconType === "chart") {
      addPath("M4 19h16M7 16v-5M12 16V7M17 16v-3");
    } else if (iconType === "shield") {
      addPath("M12 3l7 3v5c0 5-3.2 8.4-7 10-3.8-1.6-7-5-7-10V6l7-3z");
      addPath("M9.5 12l1.8 1.8 3.4-3.6");
    } else if (iconType === "nodes") {
      addPath("M6 7h4v4H6zM14 4h4v4h-4zM14 14h4v4h-4z");
      addPath("M10 9h4M10 10l4 5");
    } else if (iconType === "film") {
      addPath("M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4");
    } else if (iconType === "palette") {
      addPath("M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H12a2 2 0 0 1 0-4h4.5A4.5 4.5 0 0 0 12 3z");
    } else {
      addPath("M13 2L4 14h7l-1 8 9-12h-7l1-8z");
    }
    return svg;
  }

  function buildPosterElement(item, isDetail = false) {
    const theme = POSTER_THEME_MAP[item.category] || POSTER_THEME_MAP["個人效率"];
    const poster = document.createElement("div");
    poster.className = `pin-poster ${theme.cls}`;

    const iconWrap = document.createElement("div");
    iconWrap.className = "pin-poster-icon";
    iconWrap.appendChild(createPosterSvg(theme.icon));

    const kicker = document.createElement("span");
    kicker.className = "pin-poster-kicker";
    kicker.textContent = item.source_name ? `${item.source_name} · ${theme.label}` : theme.label;

    poster.append(iconWrap, kicker);

    if (!isDetail) {
      const posterTitle = document.createElement("div");
      posterTitle.className = "pin-poster-title";
      posterTitle.textContent = item.title || "AI 工作流案例";
      poster.appendChild(posterTitle);
    }

    return poster;
  }

  function populateCover(container, item, isDetail = false) {
    container.innerHTML = "";
    const imgUrl = safeHttpUrl(item.image_url);
    if (imgUrl) {
      const img = document.createElement("img");
      img.src = imgUrl;
      img.alt = item.title || "AI 工作流封面圖";
      if (!isDetail) {
        img.loading = "lazy";
      }
      img.referrerPolicy = "no-referrer";
      img.addEventListener("error", () => {
        container.innerHTML = "";
        container.appendChild(buildPosterElement(item, isDetail));
        if (!isDetail) {
          container.appendChild(createCoverAudienceBadge(item));
        }
      });
      container.appendChild(img);
    } else {
      container.appendChild(buildPosterElement(item, isDetail));
    }

    if (!isDetail) {
      container.appendChild(createCoverAudienceBadge(item));
    }
  }

  let toastTimer = null;
  function showCopyToast(message) {
    if (!elements.copyToast) return;
    elements.copyToast.textContent = message || t("copied");
    elements.copyToast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      elements.copyToast.hidden = true;
    }, 1500);
  }

  function createCoverAudienceBadge(item) {
    const badge = document.createElement("span");
    const catClass = CATEGORY_CLASS_MAP[item.category] || "cat-personal";
    badge.className = `category-badge pin-cover-badge ${catClass}`;
    const shortAudience = String(item.audience || "職場人士").split(/[、,，/／]/)[0].trim();
    badge.textContent = `適合：${shortAudience}`;
    return badge;
  }

  function openDetailModal(item) {
    state.activeDetailItem = item;
    populateCover(elements.detailCover, item, true);

    const catClass = CATEGORY_CLASS_MAP[item.category] || "cat-personal";
    elements.detailCategory.className = `category-badge ${catClass}`;
    elements.detailCategory.textContent = item.category || "個人效率";

    const metaPieces = [
      item.source_name,
      item.added_date ? `收錄：${item.added_date}` : "",
      item.published_date ? `發佈：${item.published_date}` : "",
    ].filter(Boolean);
    elements.detailSourceDate.textContent = metaPieces.join(" · ");

    elements.detailTitle.textContent = item.title || "未命名工作流";
    elements.detailAudience.textContent = item.audience || "一般職場人士";
    elements.detailPainPoint.textContent = item.pain_point || "提升日常工作處理速度。";

    elements.detailSteps.innerHTML = "";
    const steps = Array.isArray(item.steps) ? item.steps.slice(0, 3) : [];
    steps.forEach((stepText, idx) => {
      const li = document.createElement("li");
      const num = document.createElement("span");
      num.className = "step-num";
      num.setAttribute("aria-hidden", "true");
      num.textContent = String(idx + 1);
      const text = document.createElement("span");
      text.textContent = String(stepText || "");
      li.append(num, text);
      elements.detailSteps.appendChild(li);
    });

    elements.detailPrompt.textContent = String(item.prompt || "");
    elements.detailCopyPromptBtn.textContent = "一鍵複製 Prompt";
    elements.detailCopyPromptBtn.classList.remove("copied");
    elements.detailShareBtn.textContent = "複製卡片連結";
    elements.detailShareBtn.classList.remove("copied");

    const safeUrl = safeHttpUrl(item.source_url);
    if (safeUrl) {
      elements.detailSourceLink.href = safeUrl;
      elements.detailSourceLink.hidden = false;
    } else {
      elements.detailSourceLink.hidden = true;
    }

    elements.caseDetailModal.hidden = false;
    document.body.style.overflow = "hidden";
    elements.closeDetailBtn.focus();
  }

  function closeDetailModal() {
    elements.caseDetailModal.hidden = true;
    state.activeDetailItem = null;
    if (elements.subscribeModal.hidden) {
      document.body.style.overflow = "";
    }
  }

  function createCardElement(item) {
    const article = document.createElement("article");
    article.className = "pin-card";
    article.tabIndex = 0;
    article.setAttribute("role", "button");
    article.setAttribute("aria-label", `打開詳情：${item.title || "AI 工作流"}`);
    if (item.id) {
      article.id = `card-${item.id}`;
    }

    const cover = document.createElement("div");
    cover.className = "pin-cover";
    populateCover(cover, item, false);

    const body = document.createElement("div");
    body.className = "pin-body";

    const metaLine = document.createElement("div");
    metaLine.className = "pin-meta-line";
    const srcSpan = document.createElement("span");
    srcSpan.textContent = `${translateCategory(item.category || "個人效率")} · ${item.source_name || "公開來源"}`;
    const dateSpan = document.createElement("span");
    dateSpan.textContent = item.added_date || item.published_date || "";
    metaLine.append(srcSpan, dateSpan);

    const title = document.createElement("h2");
    title.className = "pin-title";
    title.textContent = item.title || "未命名工作流";

    const pain = document.createElement("p");
    pain.className = "pin-pain";
    pain.textContent = item.pain_point || "減少重複人手處理，提升日常工作效率。";

    const tagsWrap = document.createElement("div");
    tagsWrap.className = "pin-tags";
    for (const tg of (item._tags || []).slice(0, 3)) {
      const mini = document.createElement("button");
      mini.type = "button";
      mini.className = "pin-tag-mini";
      mini.textContent = tg;
      mini.addEventListener("click", (event) => {
        event.stopPropagation();
        state.selectedTag = state.selectedTag === tg ? "" : tg;
        renderTagCloud();
        renderCards();
      });
      tagsWrap.appendChild(mini);
    }

    const footer = document.createElement("div");
    footer.className = "pin-footer";

    const detailBtn = document.createElement("button");
    detailBtn.type = "button";
    detailBtn.className = "pin-detail-btn";
    detailBtn.textContent = t("openDetail").replace(" →", "");
    detailBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      openDetailModal(item);
    });

    const quickCopyBtn = document.createElement("button");
    quickCopyBtn.type = "button";
    quickCopyBtn.className = "pin-quick-copy";
    quickCopyBtn.textContent = t("copyPrompt");

    let copyTimer = null;
    quickCopyBtn.addEventListener("click", async (event) => {
      event.stopPropagation();
      const ok = await copyToClipboard(String(item.prompt || ""));
      if (copyTimer) clearTimeout(copyTimer);
      quickCopyBtn.textContent = ok ? t("copied") : "複製失敗";
      quickCopyBtn.classList.toggle("copied", ok);
      if (ok) showCopyToast(t("copied"));
      copyTimer = setTimeout(() => {
        quickCopyBtn.textContent = t("copyPrompt");
        quickCopyBtn.classList.remove("copied");
      }, 1500);
    });

    footer.append(detailBtn, quickCopyBtn);
    body.append(metaLine, title, pain, tagsWrap, footer);
    article.append(cover, body);

    article.addEventListener("click", () => openDetailModal(item));
    article.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openDetailModal(item);
      }
    });

    return article;
  }

  function showStatus(titleText, descText, showReset = false) {
    elements.statusMessage.innerHTML = "";
    const heading = document.createElement("h2");
    heading.textContent = titleText;
    const desc = document.createElement("p");
    desc.textContent = descText;
    elements.statusMessage.append(heading, desc);

    if (showReset) {
      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "reset-btn";
      resetBtn.textContent = t("resetAllBtn");
      resetBtn.addEventListener("click", resetAllFilters);
      elements.statusMessage.appendChild(resetBtn);
    }

    elements.statusMessage.hidden = false;
  }

  function renderCards() {
    const filtered = getFilteredCases();
    elements.clearSearch.hidden = state.searchQuery.length === 0;
    if (elements.sidebarResetBtn) {
      elements.sidebarResetBtn.hidden = !hasActiveFilters();
    }

    if (hasActiveFilters()) {
      elements.resultSummary.textContent = `顯示 ${filtered.length} / ${state.allCases.length} 張卡片`;
    } else {
      elements.resultSummary.textContent = `共 ${state.allCases.length} 張實戰卡片`;
    }

    elements.cardsGrid.innerHTML = "";

    if (filtered.length === 0) {
      showStatus(t("emptyTitle"), t("emptyDesc"), true);
      return;
    }

    elements.statusMessage.hidden = true;
    const fragment = document.createDocumentFragment();
    for (const item of filtered) {
      fragment.appendChild(createCardElement(item));
    }
    elements.cardsGrid.appendChild(fragment);
  }

  function handleDeepLinkScroll() {
    const hash = window.location.hash || "";
    if (!hash.startsWith("#card-")) return;
    const cardId = hash.slice(6);
    const matched = state.allCases.find((c) => c.id === cardId);
    const target = document.getElementById(hash.slice(1));
    if (target) {
      setTimeout(() => {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        target.classList.add("card-highlight");
      }, 120);
    }
    if (matched) {
      setTimeout(() => openDetailModal(matched), 260);
    }
  }

  function bindEvents() {
    elements.searchInput.addEventListener("input", (event) => {
      state.searchQuery = event.target.value;
      if (elements.sidebarSearchInput) {
        elements.sidebarSearchInput.value = state.searchQuery;
      }
      renderCards();
    });

    if (elements.sidebarSearchInput) {
      elements.sidebarSearchInput.addEventListener("input", (event) => {
        state.searchQuery = event.target.value;
        elements.searchInput.value = state.searchQuery;
        renderCards();
      });
    }

    elements.clearSearch.addEventListener("click", () => {
      state.searchQuery = "";
      elements.searchInput.value = "";
      if (elements.sidebarSearchInput) elements.sidebarSearchInput.value = "";
      elements.searchInput.focus();
      renderCards();
    });

    if (elements.categorySelect) {
      elements.categorySelect.addEventListener("change", (event) => {
        state.selectedCategory = event.target.value;
        renderCategoryFilters();
        renderCards();
      });
    }

    if (elements.sourceSelect) {
      elements.sourceSelect.addEventListener("change", (event) => {
        state.selectedSource = event.target.value;
        renderCards();
      });
    }

    if (elements.sortSelect) {
      elements.sortSelect.addEventListener("change", (event) => {
        state.sortBy = event.target.value;
        renderCards();
      });
    }

    if (elements.tagSearchInput) {
      elements.tagSearchInput.addEventListener("input", (event) => {
        state.tagSearchQuery = event.target.value;
        renderTagCloud();
      });
    }

    if (elements.sidebarResetBtn) {
      elements.sidebarResetBtn.addEventListener("click", resetAllFilters);
    }

    if (elements.langSelect) {
      elements.langSelect.addEventListener("change", (event) => {
        applyLanguage(event.target.value);
      });
    }

    if (elements.themeToggleBtn) {
      elements.themeToggleBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        applyTheme(current === "dark" ? "light" : "dark");
      });
    }

    if (elements.mobileFilterToggle && elements.filterSidebar) {
      elements.mobileFilterToggle.addEventListener("click", () => {
        const open = elements.filterSidebar.classList.toggle("is-open");
        elements.mobileFilterToggle.setAttribute("aria-expanded", String(open));
      });
    }

    document.querySelectorAll("[data-open-subscribe]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const plan = btn.getAttribute("data-open-subscribe") || "free";
        openSubscribeModal(plan);
      });
    });

    elements.proCheckoutBtn.addEventListener("click", () => {
      const checkoutUrl = safeHttpUrl(
        CONFIG.proPlan ? CONFIG.proPlan.checkoutUrl : ""
      );
      if (checkoutUrl) {
        window.open(checkoutUrl, "_blank", "noopener,noreferrer");
      } else {
        openSubscribeModal("pro");
      }
    });

    elements.closeModalBtn.addEventListener("click", closeSubscribeModal);
    elements.subscribeModal.addEventListener("click", (event) => {
      if (event.target === elements.subscribeModal) {
        closeSubscribeModal();
      }
    });

    elements.closeDetailBtn.addEventListener("click", closeDetailModal);
    elements.caseDetailModal.addEventListener("click", (event) => {
      if (event.target === elements.caseDetailModal) {
        closeDetailModal();
      }
    });

    let detailCopyTimer = null;
    elements.detailCopyPromptBtn.addEventListener("click", async () => {
      const item = state.activeDetailItem;
      if (!item) return;
      const ok = await copyToClipboard(String(item.prompt || ""));
      if (detailCopyTimer) clearTimeout(detailCopyTimer);
      elements.detailCopyPromptBtn.textContent = ok ? "已複製 ✓" : "請手動複製";
      elements.detailCopyPromptBtn.classList.toggle("copied", ok);
      if (ok) showCopyToast(t("copied"));
      detailCopyTimer = setTimeout(() => {
        elements.detailCopyPromptBtn.textContent = "一鍵複製 Prompt";
        elements.detailCopyPromptBtn.classList.remove("copied");
      }, 1500);
    });

    let detailShareTimer = null;
    elements.detailShareBtn.addEventListener("click", async () => {
      const item = state.activeDetailItem;
      if (!item || !item.id) return;
      const deepLink = `${window.location.origin}${window.location.pathname}#card-${item.id}`;
      const ok = await copyToClipboard(deepLink);
      if (detailShareTimer) clearTimeout(detailShareTimer);
      elements.detailShareBtn.textContent = ok ? "已複製連結 ✓" : "複製失敗";
      elements.detailShareBtn.classList.toggle("copied", ok);
      detailShareTimer = setTimeout(() => {
        elements.detailShareBtn.textContent = "複製卡片連結";
        elements.detailShareBtn.classList.remove("copied");
      }, 2000);
    });

    elements.detailSubscribeBtn.addEventListener("click", () => {
      closeDetailModal();
      openSubscribeModal("free");
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (!elements.subscribeModal.hidden) {
          closeSubscribeModal();
        } else if (!elements.caseDetailModal.hidden) {
          closeDetailModal();
        }
      }
    });

    elements.modalTabFree.addEventListener("click", () => setModalPlan("free"));
    elements.modalTabPro.addEventListener("click", () => setModalPlan("pro"));

    if (elements.heroSearchForm) {
      elements.heroSearchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        renderCards();
        const directory = document.getElementById("directory");
        if (directory) {
          directory.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    elements.modalSubscribeForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const ok = await handleSubscribe({
        email: elements.modalEmailInput.value,
        plan: state.modalPlan,
        role: elements.modalRoleSelect.value,
        feedbackEl: elements.modalSubscribeMsg,
        submitBtn: elements.modalSubmitBtn,
      });
      if (ok) {
        elements.modalEmailInput.value = "";
        elements.modalRoleSelect.value = "";
      }
    });
  }

  async function init() {
    let savedLang = "zh-HK";
    try {
      savedLang = localStorage.getItem(LANG_KEY) || "zh-HK";
    } catch {
      savedLang = "zh-HK";
    }
    initTheme();
    applySiteConfig();
    bindEvents();
    applyLanguage(savedLang);

    const cacheBust = Math.floor(Date.now() / 60000);
    try {
      const response = await fetch(`./data/cases.json?t=${cacheBust}`, {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      const cases = (Array.isArray(data.cases) ? data.cases : []).map((item) => ({
        ...item,
        _tags: computeItemTags(item),
      }));

      state.allCases = cases;
      elements.totalCount.textContent = `${cases.length} 張`;
      elements.lastUpdated.textContent = formatUpdatedTime(data.updated_at);

      renderCategoryFilters();
      renderSidebarDropdowns();
      renderTagCloud();
      renderCards();
      handleDeepLinkScroll();
    } catch (error) {
      elements.totalCount.textContent = "—";
      elements.lastUpdated.textContent = "讀取失敗";
      elements.resultSummary.textContent = "無法載入資料";
      showStatus(
        "暫時讀唔到案例資料",
        `請確認網站已透過網頁伺服器或 Vercel 開啟，而且 public/data/cases.json 存在。（錯誤：${error.message}）`,
        false
      );
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
