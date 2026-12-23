(() => {
  "use strict";

  const CATEGORIES = [
    "文書與會議",
    "內容與營銷",
    "數據與報表",
    "客戶與營運",
    "個人效率",
    "自動化串接",
  ];

  const CATEGORY_CLASS_MAP = {
    文書與會議: "cat-writing",
    內容與營銷: "cat-marketing",
    數據與報表: "cat-data",
    客戶與營運: "cat-ops",
    個人效率: "cat-personal",
    自動化串接: "cat-automation",
  };

  const state = {
    allCases: [],
    selectedCategory: "全部",
    searchQuery: "",
  };

  const elements = {
    totalCount: document.getElementById("totalCount"),
    lastUpdated: document.getElementById("lastUpdated"),
    searchInput: document.getElementById("searchInput"),
    clearSearch: document.getElementById("clearSearch"),
    resultSummary: document.getElementById("resultSummary"),
    categoryFilters: document.getElementById("categoryFilters"),
    cardsGrid: document.getElementById("cardsGrid"),
    statusMessage: document.getElementById("statusMessage"),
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

  function formatUpdatedTime(isoString) {
    if (!isoString) return "未有紀錄";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return String(isoString);
    try {
      return new Intl.DateTimeFormat("zh-HK", {
        timeZone: "Asia/Hong_Kong",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(date) + " HKT";
    } catch {
      return String(isoString).slice(0, 16).replace("T", " ");
    }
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
    ];
    return parts.join(" ").toLowerCase();
  }

  function getFilteredCases() {
    const q = state.searchQuery.trim().toLowerCase();
    return state.allCases.filter((item) => {
      const matchCat =
        state.selectedCategory === "全部" ||
        item.category === state.selectedCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return buildSearchText(item).includes(q);
    });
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
      btn.className = "filter-pill" + (state.selectedCategory === label ? " active" : "");
      btn.setAttribute("aria-pressed", state.selectedCategory === label ? "true" : "false");

      const textSpan = document.createElement("span");
      textSpan.textContent = label;

      const countSpan = document.createElement("span");
      countSpan.className = "filter-count";
      countSpan.textContent = String(counts[label] || 0);

      btn.append(textSpan, countSpan);
      btn.addEventListener("click", () => {
        state.selectedCategory = label;
        renderCategoryFilters();
        renderCards();
      });

      fragment.appendChild(btn);
    }

    elements.categoryFilters.appendChild(fragment);
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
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

  function createCardElement(item) {
    const article = document.createElement("article");
    article.className = "case-card";

    // Top meta row
    const topMeta = document.createElement("div");
    topMeta.className = "card-top-meta";

    const badge = document.createElement("span");
    const catClass = CATEGORY_CLASS_MAP[item.category] || "cat-personal";
    badge.className = `category-badge ${catClass}`;
    badge.textContent = item.category || "個人效率";

    const sourceDate = document.createElement("span");
    sourceDate.className = "source-date";
    const metaPieces = [item.source_name, item.added_date].filter(Boolean);
    sourceDate.textContent = metaPieces.join(" · ");

    topMeta.append(badge, sourceDate);

    // Title
    const title = document.createElement("h2");
    title.className = "card-title";
    title.textContent = item.title || "未命名工作流";

    // Audience
    const audienceRow = document.createElement("div");
    audienceRow.className = "audience-row";
    const audienceTag = document.createElement("span");
    audienceTag.className = "section-tag";
    audienceTag.textContent = "適合對象";
    const audienceText = document.createElement("span");
    audienceText.textContent = item.audience || "一般職場人士";
    audienceRow.append(audienceTag, audienceText);

    // Pain point
    const painBox = document.createElement("div");
    painBox.className = "pain-box";
    const painLabel = document.createElement("strong");
    painLabel.textContent = "解決痛點：";
    const painText = document.createTextNode(item.pain_point || "提升日常工作處理速度。");
    painBox.append(painLabel, painText);

    // 3 steps
    const stepsSection = document.createElement("div");
    stepsSection.className = "steps-section";
    const stepsHeading = document.createElement("div");
    stepsHeading.className = "steps-heading";
    stepsHeading.textContent = "3 步做法";
    const stepsList = document.createElement("ol");
    stepsList.className = "steps-list";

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
      stepsList.appendChild(li);
    });
    stepsSection.append(stepsHeading, stepsList);

    // Prompt block with copy button
    const promptBox = document.createElement("div");
    promptBox.className = "prompt-box";

    const promptHeader = document.createElement("div");
    promptHeader.className = "prompt-header";

    const promptLabel = document.createElement("span");
    promptLabel.className = "prompt-label";
    promptLabel.textContent = "可直接複製 Prompt";

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-btn";
    copyBtn.textContent = "一鍵複製 Prompt";

    let resetTimer = null;
    copyBtn.addEventListener("click", async () => {
      const ok = await copyToClipboard(String(item.prompt || ""));
      if (resetTimer) clearTimeout(resetTimer);
      if (ok) {
        copyBtn.textContent = "已複製 ✓";
        copyBtn.classList.add("copied");
      } else {
        copyBtn.textContent = "請手動複製";
      }
      resetTimer = setTimeout(() => {
        copyBtn.textContent = "一鍵複製 Prompt";
        copyBtn.classList.remove("copied");
      }, 2000);
    });

    promptHeader.append(promptLabel, copyBtn);

    const promptPre = document.createElement("pre");
    promptPre.className = "prompt-content";
    promptPre.textContent = String(item.prompt || "");

    promptBox.append(promptHeader, promptPre);

    // Footer with validated external link
    const footer = document.createElement("div");
    footer.className = "card-footer";

    const safeUrl = safeHttpUrl(item.source_url);
    if (safeUrl) {
      const link = document.createElement("a");
      link.className = "source-link";
      link.href = safeUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "閱讀原文 ↗";
      footer.appendChild(link);
    } else {
      const span = document.createElement("span");
      span.className = "pub-date";
      span.textContent = item.source_name || "公開來源";
      footer.appendChild(span);
    }

    const pubDate = document.createElement("span");
    pubDate.className = "pub-date";
    pubDate.textContent = item.published_date ? `發佈：${item.published_date}` : "";
    footer.appendChild(pubDate);

    article.append(
      topMeta,
      title,
      audienceRow,
      painBox,
      stepsSection,
      promptBox,
      footer
    );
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
      resetBtn.textContent = "重設篩選";
      resetBtn.addEventListener("click", () => {
        state.selectedCategory = "全部";
        state.searchQuery = "";
        elements.searchInput.value = "";
        elements.clearSearch.hidden = true;
        renderCategoryFilters();
        renderCards();
      });
      elements.statusMessage.appendChild(resetBtn);
    }

    elements.statusMessage.hidden = false;
  }

  function renderCards() {
    const filtered = getFilteredCases();
    elements.clearSearch.hidden = state.searchQuery.length === 0;

    if (state.searchQuery.trim() || state.selectedCategory !== "全部") {
      elements.resultSummary.textContent = `顯示 ${filtered.length} / ${state.allCases.length} 張卡片`;
    } else {
      elements.resultSummary.textContent = `共 ${state.allCases.length} 張實戰卡片`;
    }

    elements.cardsGrid.innerHTML = "";

    if (filtered.length === 0) {
      showStatus(
        "搵唔到符合條件嘅案例",
        "試吓轉另一個關鍵字或者撳返「重設篩選」睇晒全部工作流卡片。",
        true
      );
      return;
    }

    elements.statusMessage.hidden = true;
    const fragment = document.createDocumentFragment();
    for (const item of filtered) {
      fragment.appendChild(createCardElement(item));
    }
    elements.cardsGrid.appendChild(fragment);
  }

  async function init() {
    elements.searchInput.addEventListener("input", (event) => {
      state.searchQuery = event.target.value;
      renderCards();
    });

    elements.clearSearch.addEventListener("click", () => {
      state.searchQuery = "";
      elements.searchInput.value = "";
      elements.searchInput.focus();
      renderCards();
    });

    const cacheBust = Math.floor(Date.now() / 60000);
    try {
      const response = await fetch(`./data/cases.json?t=${cacheBust}`, {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      const cases = Array.isArray(data.cases) ? data.cases : [];

      state.allCases = cases;
      elements.totalCount.textContent = `${cases.length} 張`;
      elements.lastUpdated.textContent = formatUpdatedTime(data.updated_at);

      renderCategoryFilters();
      renderCards();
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
