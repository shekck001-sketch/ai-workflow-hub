# AI 實戰工作流目錄（繁體中文・香港職場版）

一個極簡、**零伺服器成本**嘅自動化網站專案：
- 每日 **香港時間早上 08:00** 由 GitHub Actions 自動執行
- 從免費公開 RSS / Atom 來源抓取最新 AI 工作流同自動化文章並自動去重
- 呼叫 **OpenRouter 免費 AI**（香港直接用到，預設自動免費路由 `openrouter/free`；亦保留選用 Gemini API）改寫成「繁體中文（香港職場易讀語氣）」結構化卡片（標題、適合對象、解決痛點、3 步做法、一鍵複製 Prompt、原文連結）
- 自動更新 `public/data/cases.json`，並由免費嘅 **Vercel** 自動重新部署上線

---

## 📁 資料夾結構（每個檔案做咩）

```text
ai-workflow-hub/
├── .github/
│   └── workflows/
│       └── daily-update.yml   # GitHub Actions 每日香港時間 08:00 自動排程
├── public/                    # Vercel 對外發布嘅靜態網站資料夾
│   ├── index.html             # 網站主頁面
│   ├── styles.css             # 簡潔介面樣式
│   ├── app.js                 # 搜尋、分類篩選、一鍵複製 Prompt 邏輯
│   └── data/
│       └── cases.json         # 全部工作流卡片資料（已預先放咗 6 張示範卡片）
├── scripts/
│   ├── fetch_cases.py         # 每日抓 RSS、去重、呼叫 OpenRouter（或備用 Gemini）改寫卡片嘅腳本
│   └── sources.json           # RSS 來源清單（唔識寫程式都可以自由改網址）
├── requirements.txt           # Python 需要嘅套件清單
├── vercel.json                # 話畀 Vercel 聽直接發布 public/ 資料夾
└── README.md                  # 你而家睇緊嘅新手教學
```

---

## ⚠️ 重要提示：點解冇用 Reddit RSS？

Reddit 已於 **2026 年 11 月**正式關閉全部公開 RSS 來源（實測 `/r/ChatGPT/top/.rss` 會回傳 `404 Not Found`）。
為咗令你嘅排程每日穩定運作唔會出錯，我已經喺 `scripts/sources.json` 預設咗 **7 個穩定、免費、公開且實測可正常讀取（HTTP 200）** 嘅 AI 與自動化 RSS/Atom 來源：

1. **n8n Blog** — `https://blog.n8n.io/rss/`
2. **Zapier Blog** — `https://zapier.com/blog/feeds/latest/`
3. **Dev.to - AI** — `https://dev.to/feed/tag/ai`
4. **Dev.to - Automation** — `https://dev.to/feed/tag/automation`
5. **Hacker News (AI Automation)** — `https://hnrss.org/newest?q=AI+workflow+OR+automation`
6. **Hacker News (Show HN AI)** — `https://hnrss.org/show?q=AI`
7. **Simon Willison** — `https://simonwillison.net/atom/everything/`

### 想自己加減來源點做？
直接打開 `scripts/sources.json`：
- 想暫停某個來源：將 `"enabled": true` 改成 `"enabled": false`
- 想新增來源：照樣加一段 `{ "name": "網站名稱", "url": "RSS網址", "enabled": true }`（記得上一項結尾要有逗號 `,`）

---

## 🚀 零基礎上線教學（4 步搞掂）

### Step 1：免費申請 OpenRouter API Key（香港直接用到）
1. 打開 [OpenRouter Keys](https://openrouter.ai/keys) 並登入（支援 Google 或 GitHub 帳號一鍵登入）。
   > **好處**：香港地區完全支援，免費帳號每日有 **50 次免費呼叫**（本網站每日只需約 6 次，完全夠用，唔使綁信用卡）。
2. 點選 **Create API Key**。
3. **Name** 隨便填（例如 `ai-workflow`），按 **Create**。
4. 複製該條以 `sk-or-v1-...` 開頭嘅金鑰，暫時放喺安全嘅記事本備用。
   > **提示**：千祈唔好將 API Key 直接貼入任何程式碼或公開嘅 GitHub 檔案！

---

### Step 2：上傳專案到 GitHub（唔使打指令！）
1. 登入 [GitHub](https://github.com/)（未有帳戶就免費註冊一個）。
2. 按右上角 **+** → **New repository**。
3. **Repository name** 填 `ai-workflow-hub`，選擇 **Public**（免費帳號用 Public 唔會有 Actions 分鐘數壓力，亦都可以揀 Private，每月都有免費額度），按 **Create repository**。
4. 喺新開嘅空頁面，按 **uploading an existing file**。
5. 將 `ai-workflow-hub` 資料夾**入面**嘅所有檔案同資料夾（包括 `public`、`scripts`、`requirements.txt`、`vercel.json`、`README.md`）直接拖拉上去。
6. **重要細節（隱藏資料夾 `.github`）**：
   Windows 拖拉有時會漏咗點開頭嘅 `.github` 資料夾！如果上傳完見唔到 `.github`：
   - 喺 GitHub 頁面按 **Add file** → **Create new file**
   - 檔名欄直接打：`.github/workflows/daily-update.yml`
   - 複製本機 `ai-workflow-hub/.github/workflows/daily-update.yml` 嘅全部內容貼入去，按 **Commit changes**。
7. 確認頁面最底綠色掣 **Commit changes** 撳咗就完成上傳！

---

### Step 3：設定 `OPENROUTER_API_KEY` 並手動測試一次
1. 喺你嘅 GitHub 專案頁面，按頂部 **Settings** → 左邊 **Secrets and variables** → **Actions**。
2. 按 **New repository secret**：
   - **Name**：`OPENROUTER_API_KEY`（必須一字不差大楷）
   - **Secret**：貼上 Step 1 申請嘅 `sk-or-v1-...` 金鑰
   - 按 **Add secret**。
3. 檢查寫入權限（避免 bot push 失敗）：
   - 去 **Settings** → 左邊 **Actions** → **General**
   - 拉到最底 **Workflow permissions**
   - 揀選 **Read and write permissions**，按 **Save**。
4. 立即測試一次：
   - 去專案頂部 **Actions** 分頁
   - 左邊點選 **Daily AI Cases Update**
   - 右邊按 **Run workflow** → 綠色掣 **Run workflow**
   - 等大約 1–2 分鐘變成綠色剔 ✅，返去 **Code** 頁面睇 `public/data/cases.json`，應該會見到最新抓取同改寫咗嘅繁體中文案例！
   - 之後 GitHub 就會逢**每日香港時間早上 08:00**（UTC `00:00`）自動執行。

---

### Step 4：接駁免費 Vercel 上線
1. 前往 [Vercel](https://vercel.com/)，揀 **Continue with GitHub** 登入。
2. 進入 Dashboard 後按 **Add New…** → **Project**。
3. 喺 **Import Git Repository** 搵到 `ai-workflow-hub`，按 **Import**。
4. Vercel 會自動讀取本專案嘅 `vercel.json`（已預設發布 `public/` 資料夾，免安裝、免 Build Command）：
   - **Framework Preset**：保持 `Other`
   - **Build Command**：留空
   - **Output Directory**：`public`
5. 直接按 **Deploy**，等大約 10–30 秒，你就會拎到一條永久免費嘅網址（例如 `https://ai-workflow-hub.vercel.app`）！
6. **全自動更新**：以後每日香港時間早上 8 點，GitHub Actions 更新 `public/data/cases.json` 後，Vercel 會自動偵測新 Commit 並喺半分鐘內更新網站，你咩都唔使撳！

---

## 🛠️ 常見問題排查

### 1. 想換另一個 AI 模型點算？
腳本預設會使用 OpenRouter 嘅自動免費路由 `openrouter/free`（亦支援選用 `GEMINI_API_KEY`）。
如果你想指定某個特定嘅 OpenRouter 免費模型（唔使改程式碼）：
去 GitHub **Settings** → **Secrets and variables** → **Actions** → 轉去 **Variables** 分頁 → 按 **New repository variable**：
- Name：`OPENROUTER_MODEL`
- Value：例如你想用嘅免費模型 ID（結尾有 `:free` 嘅免費模型）

### 2. GitHub Actions 出現紅叉或 429 錯誤
- **出現 `429` 限流**：代表免費模型暫時繁忙或當日 50 次額度已用完。腳本已經內建自動退避重試（5 秒、15 秒、30 秒）同 JSON 自動修復機制，通常聽日排程就會恢復正常。
- **出現 `permission denied` / `403`**：請返去 Step 3 第 3 點，確認 **Workflow permissions** 已設定為 **Read and write permissions**。
- **出現「`No new cases to commit`」但係顯示綠色剔**：代表嗰日所有 RSS 來源嘅最新文章之前已經收錄過，屬於正常去重行為。

### 3. GitHub 定時排程唔係 08:00 準時觸發？
GitHub 免費排程（`cron`）喺每日 UTC `00:00` 高峰期有時會延遲 5–30 分鐘執行，呢個係 GitHub 平台正常現象，唔代表壞咗。

### 4. 點解我雙擊 `public/index.html` 開啟會顯示「讀唔到案例資料」？
現代瀏覽器基於安全限制，唔俾直接雙擊打開嘅本機檔案（`file://`）去讀取旁邊嘅 `cases.json`。放上 Vercel 之後就完全正常；如果喺本機想預覽，可以喺電腦用簡易伺服器開（例如有裝 Node.js 嘅話可以喺終端機行 `npx serve public`）。

### 5. 想改每次抓幾多張？
打開 `.github/workflows/daily-update.yml`，搵到：
```yaml
run: python scripts/fetch_cases.py --limit 5
```
將 `5` 改成你想要嘅數字（例如 `3` 或 `8`，上限為 `15`）。
