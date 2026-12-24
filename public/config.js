/**
 * 網站設定檔（新手友善：只需改引號入面嘅文字，唔使掂其他程式碼！）
 * 改完後上傳到 GitHub 嘅 public/config.js，Vercel 就會自動更新。
 */
window.SITE_CONFIG = {
  // 品牌名稱與副標
  brandName: "朝八 AI 實戰庫",
  brandTagline: "HK WORKFLOW HUB",

  // Email 訂閱設定
  // mode 可揀：
  //   "formspree" → 直接喺網頁提交（適合 Formspree / 自訂 Webhook）
  //   "redirect"  → 另開新分頁前往 Beehiiv / Substack 訂閱頁
  // endpoint 留空時，網站會先用本機示範模式儲存，方便你隨時先展示俾人睇。
  subscribe: {
    mode: "formspree",
    endpoint: "", // 例如："https://formspree.io/f/xxxxxxx" 或 "https://yourname.beehiiv.com/subscribe"
  },

  // Pro 付費訂閱方案設定
  proPlan: {
    priceMonthly: "HK$68",
    priceYearlyNote: "年繳折合 HK$55 / 月",
    // 準備好收款連結（Stripe Payment Link / Gumroad / Patreon）後貼入下面；
    // 留空時，撳掣會自動打開「Pro 早鳥優先通知」登記視窗。
    checkoutUrl: "",
  },

  // 免費版原生夥伴／廣告贊助位（可放 AI 工具 Affiliate 推薦連結或香港企業贊助）
  sponsorSlot: {
    enabled: true,
    badge: "精選夥伴 · 贊助位",
    title: "用自動化工具將每日重複工作交俾 AI 代跑",
    description:
      "呢個原生贊助位專為高關聯 AI 工具聯盟連結（Affiliate）或香港品牌合作設計，唔彈廣告、唔遮內容，同時為免費版創造穩定收益。",
    ctaText: "查詢廣告贊助",
    ctaUrl: "#sponsor",
  },

  // 廣告贊助／B2B 企業代建聯絡電郵（記得改成你真實電郵）
  contactEmail: "hello@example.com",
};
