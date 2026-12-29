# 888wiki

**從 Markdown 出發、可部署在自己 Cloudflare 帳戶中的知識工作區。** 先用純文字 Markdown 記錄，再匯入錄音、檔案與網頁；需要不同表達方式時，可切換 Block、Canvas 或 Whiteboard。

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/tbdavid2019/888wiki)

[線上網站](https://wiki.david888.com) · [API](https://wiki.david888.com/api) · [Agent Skill](https://wiki.david888.com/.well-known/agent-skills/david888-wiki-publisher/SKILL.md)

## 自動化部署

每次推送至 `main` 或手動執行 `workflow_dispatch` 都會啟動 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)。工作流程會安裝依賴、執行 `npm test`（包含正式編輯器 bundle 編譯）、部署 `cloud-notepad` Worker，並透過 HTTPS 檢查 `/api/health` 與 `/js/suite-bridge.mjs`。部署使用 GitHub Actions Secrets 中的 `CLOUDFLARE_API_TOKEN` 與 `CLOUDFLARE_ACCOUNT_ID`，只在 runner 暫存產生正式 Wrangler 設定，並以 `keep_vars` 保留 Cloudflare 現有執行期變數；本機 `wrangler.owner.toml` 維持忽略，嚴禁提交至 Git。

## Passkey、個人空間與分享圈

設定 D1 後，可建立 Passkey 帳號，將個人空間（`/_space`）打造成跨 Markdown、Block、Canvas 與 Whiteboard 的**免打字知識工作台**。登入時建立、編輯、收藏或瀏覽的公開筆記都會自動歸檔並**自動產生主題標籤（Auto-Tags）**，於「收藏」彈窗與空間卡片中即時推薦**跨筆記知識聯想（相關筆記）**、提供一鍵依自動主題建立分享圈（完全無需手動打字），並可點擊「**✨ 智慧整理標籤與關聯**」（`POST /api/space/ai-organize`，採嚴格確定性規則重整：`share_only` 僅做唯讀驗證絕不覆寫原作者 metadata、`edit` 採 CAS 安全更新，且不將筆記內容送往外部 LLM）一次補齊主題標籤與聚類。空間介面支援「清單／主題關聯圖譜」雙視圖切換、自動主題標籤雲、跨裝置**置頂 ★**、關鍵字即時搜尋、7 種排序模式、0ms 本地即時篩選（搭配 `modulepreload` 預載與分類計數）、一鍵複製連結、跨分頁即時同步，以及開放式 Wiki 分享項目直接透過 `/share/:shareId/edit` 點擊「編輯」。註冊或登入 `/_space` 時可預覽匯入此瀏覽器曾編輯的已發布筆記與訪客紀錄；未發布草稿只保留在原裝置，並可於「本機草稿」一鍵發布同步。帳號登入不會繞過筆記密碼或 Seal。批註可選擇署名或匿名。

收藏預設為私人；須明確選擇分享圈才能加入符合資格的公開筆記。分享圈預設關閉，可立即停用或旋轉公開連結。請在仍可登入時新增第二個 Passkey：目前無法透過電子郵件或電話復原。Passkey 綁定網站網域，管理員 FIDO 憑證與使用者帳號分開。

個人空間會將已刪除或被替換的筆記標示為無法使用，並允許移除過期項目與僅含批註的項目。僅設定 View Lock 的筆記也須提供編輯權限證明才能將收藏升級為編輯權限；受保護的收藏維持遮罩。分享圈排除所有 Seal 模式，即使時間鎖或安全開關的時間已過也不例外。

帳號、個人空間與分享圈需要 D1；刻意採用純 KV 模式時會自動停用。管理者須初始化正確綁定、設定 `SCN_SECRET`，並依[安裝指南](docs/INSTALLATION.zh-TW.md)完成必要的單向舊資料遷移、固定 D1 失效保護、選用的 Turnstile 成對金鑰及密鑰管理。

啟用 `SCN_MAINTENANCE_MODE=1` 時，筆記與分享讀取、匯出、批註、個人空間、分享圈及 MCP 筆記工具會回傳維護錯誤；靜態資源與 `/api/health` 仍可使用。舊版 `MD5(path)` `/share/<hash>` 連結預設維持向下相容（可設 `SCN_ALLOW_LEGACY_MD5_SHARE="0"` 停用），同時維持不加入公開分享圈且不為新筆記產生 MD5 別名。要求或固定筆記登錄時，D1 無法使用會阻止刪除 KV 資料。使用 `db:init --env` 或舊資料遷移的 `--env` 時，須在指定環境明確設定 vars 與 KV、R2、D1 綁定，不會繼承根設定。

## 一個選單，收進語音、檔案與網頁

**＋ 新增**選單可將不同來源的內容直接帶進筆記：

- **即時錄音：** 錄音與播放器先保存在 IndexedDB；連線後轉錄，發布／同步時再上傳至 888box 附件服務。
- **匯入音訊（逐字稿）：** 取得忠實原音、附時間標記的逐字稿。
- **匯入音訊（智慧排版）：** 使用 AI 將語音整理成段落與章節。
- **匯入檔案：** 將 Markdown、Office 文件、PDF、試算表等轉成筆記。支援的文件可在瀏覽器本機轉換；若想保留原始檔，可拖曳檔案並選擇上傳為附件。圖片支援純端側 PaddleOCR.js Web Worker 文字／表格辨識（可於命令面板切換「**匯入圖片時自動啟用端側 OCR**」與「**增強 `PP-OCRv6 small`（約 30 MB）／輕量 `PP-OCRv6 tiny` 模型**」，採按需載入與內部互斥鎖串行排隊）。
- **匯入網站：** 擷取支援的公開網頁並轉成 Markdown；可插入／取代目前筆記，或在空白編輯器建立筆記。

同一套匯入功能可建立 Markdown 筆記，或將內容轉成可編輯的 Block 文件。

## AI 代理與 LLM 整合（Skill 安裝／更新）

一鍵為本機 Claude Code、Codex、Antigravity、Gemini、Cursor、OpenCode 安裝或更新官方 **David888 Wiki Skill**（涵蓋 Markdown、Block、JSON Canvas 1.0、Excalidraw 白板、Share Vault 與原生 `/mcp`）。

> **建議習慣**：由於本站語法與 MCP 工具持續演進，建議每次讓 AI 使用前先執行一次以下指令，確保本機 Skill 永遠是線上最新版：

```bash
# 一鍵從線上拉取最新 SKILL.md 並更新本機全域各 Agent 目錄（推薦每次使用前執行）
npx --yes 888wiki-skill update --global -y

# 或直接透過 Agent Skills CLI 從 GitHub 安裝
npx --yes skills add tbdavid2019/888wiki -g -y
```

## 依想法選擇創作空間

| 模式 | 適合用途 | 主要特色 |
| --- | --- | --- |
| **Markdown** | 文章、研究與技術筆記 | 即時預覽、Google Docs 風格懸浮 AI 協作列（`Cmd/Ctrl + J` 支援大綱／會議記錄／待辦晶片與即時預覽插入）、數學公式、Pele/Mermaid 極速向量圖表（0.2ms 渲染與主題自適應 PNG/SVG 匯出）、引用、匯入、搜尋取代與彈性版面。 |
| **Block** | 結構化頁面與多媒體內容 | 可編輯內容區塊，完整支援深／淺雙模式、預覽欄寬調整與 20 套主題配色、Google Docs 風格懸浮 AI 協作列（`Cmd/Ctrl + J` 或 `/ai` 支援大綱／會議記錄／待辦晶片與即時預覽插入）、Slash 指令、浮動格式化工具列、拖曳排序、可編輯嵌入內容與直接匯出。 |
| **Canvas** | 心智圖、計畫與關聯整理 | 八種思考卡片、關係連線、多媒體卡片、懸浮 AI 圖表協作（`Cmd/Ctrl + J` 一鍵生成心智圖／流程圖／便籤／延伸節點／原地翻譯取代）、原子化復原／重做，以及 `.canvas`／PNG／SVG 匯出。 |
| **Whiteboard** | 草圖與視覺說明 | Excalidraw 繪圖工具、懸浮 AI 手繪協作（`Cmd/Ctrl + J` 一鍵繪製流程圖／系統架構／心智圖／便籤牆，並支援保留筆跡與樣式的就地翻譯）、唯讀分享，以及 PNG／SVG 匯出。 |

## Seal：預約發布，或讓規則決定釋出時機

Seal 將內容密碼與釋出時機分開設定。可預約時間解鎖（自動偵測瀏覽器時區並提供時區選單與即時生效預覽，訪客倒數頁亦以本地時區顯示）、設定瀏覽次數後銷毀公開分享、作者漏掉簽到後自動釋出，或設定連結到期（僅在實際啟用 Seal 或有效期限時才於分享頁上方顯示作者預覽提示橫幅）。10 種範本涵蓋單次瀏覽憑據分享（含「一次性密碼」範本；1 小時到期）、機密金鑰分享（1 天到期）、加密資產傳承、緊急災備、吹哨揭弊、產品發布、生日驚喜、司法保全、闖關線索與課程教材。「一次性密碼」範本控制分享連結，不會產生或驗證 OTP 驗證碼。範本不會改寫筆記內文；分享銷毀後，作者原始筆記仍保留。

**協作編輯與 Seal／LLM 隔離邊界：** 一般開放式 Wiki 分享連結（無 `pw`/`vpw`、非 Seal／限時）預設為協作模式：人類在 `/share/:shareId` 左下角可直接點「**編輯**」（有 `pw` 則先驗證編輯密碼），底欄的「我的空間」與「最近分享紀錄」統一收整至最右側 Passkey 下拉選單；AI 代理與腳本則可透過 `GET /share/:shareId`（`Accept: text/markdown`）或 `GET /api/shares/:shareId` 取得 `note_path`／`editUrl`，並直接使用 `POST /api/shares/:shareId` 或 MCP（`read_note`／`write_note`／`append_note` 支援 `share_id`、`share_url` 或 `/share/<shareId>`）讀寫與追加內文（匿名開放式編輯禁止設定密碼、取消分享、修改 Vault 模式或核發 `cn_author_*` 憑證）。相對地，受密碼（`pw`/`vpw`）、**Seal 或有效期限**保護的筆記對未授權訪客完全隱藏編輯區 `path` 與「編輯」按鈕。作者憑證（`cn_author_*`）僅於首次建立存檔或通過 `edit` 權限驗證後簽發（匿名 `GET` 載入不發放）；存放極高機密之 6 碼短網址建議同步搭配閱讀密碼（`vpw`）。詳見 [分享編輯與 Seal 隔離說明](docs/USAGE.zh-TW.md#分享編輯與-seal-隔離邊界)。

## 寫作與發布工作區

- **搜尋與取代。** Markdown 搜尋列使用加大的導覽及取代按鈕。
- **媒體嵌入**支援從 Markdown 工具列右側插入 YouTube、X、CodePen 和 Spotify。
- **AI 寫作與智慧助手：** 整理格式、校稿改寫與翻譯草稿，AI 編輯面板整合快速排版、多輪澄清與改稿預覽；閱讀頁隨選「詢問 AI」即時解答；全站 AI 運算全面升級為三層高可用容錯管線（Tier 1 `llm.glsoft.ai` 旗艦模型 `group/talk` 開啟 Fast 優先加速模式、Tier 2 Groq `openai/gpt-oss-120b` 與 Tier 3 Workers AI 原生運算），內建分層熔斷器、隨機退避抖動與單飛請求合併（Single-Flight），全面防止驚群效應。音訊轉錄以 Groq 為主並以 Workers AI 為備援，產生含時間戳記與智慧章節之逐字稿。
- **發布與展示：** 支援簡潔好記的 **6 碼英數短網址（`/share/xxxxxx`）**（並向下相容既有 22 碼與舊版 MD5 分享連結），於分享頁閱讀區上方提供輕量 **頂部文章 Meta 列（`#share-meta-bar`）** 顯示 D1 不重複裝置瀏覽數（作者本人檢視採只讀不寫入，不灌水也能即時查看）、本地時區更新時間與作者檢視徽章，完全不佔用底欄空間；未設密碼的 Wiki 公開筆記於分享頁左下角常駐「**編輯**」按鈕直接跳回編輯區，設有編輯密碼（`pw`）的筆記則可於分享頁點擊鎖頭按鈕輸入密碼後直接進入 `/${path}` 編輯；底欄與工具列支援桌面版可點擊左右箭頭（`<`／`>`）與滑鼠滾輪水平捲動。編輯模式升級為 **單層 IDE 底部工作列**，整合明確文字標籤按鈕（`[ ＋ 新增 ▾ ]`、`[ 📄 草稿／🌐 已發布 ▾ ]`）與專為寫作中急需分享設計的 **一鍵 `[ 發布並複製連結 ／ 複製連結 ]`**（草稿可一鍵發布並複製網址、已發布可立即複製並於背景靜默同步最新內容，完全不中斷編輯）、行數／字元狀態顯示、平面分段視圖切換（`預覽`、`左右／上下`、`桌面／手機`）、獨立一體化的 **`[ 🎨 主題 ▾ ]`** 選單（集中整合深淺外觀、獨立分區的 **中文字體 (CJK)**（2 款本機字體並存：預設 `888wiki Gothic TW`（明確標註衍生自 `Transparence1/JetGothic` v0.60 `JetGothic-TW` 之去韓文 WOFF2 輕量化版，採 SIL OFL 1.1 授權）與保留還原之 `源柔黑體 GenJyuu`）與 **英文字體 (English)** 切換區（12 款：`3 本機 + 9 Google Fonts 按需載入`，預設為內建 `JetBrains Mono`，並提供 `Maple Mono` / `Luciole Mono` 及 9 款 Google Fonts 按需載入：`Fira Code`、`Google Sans Code`、`Geist Mono`、`Source Code Pro`、`Intel One Mono`、`Lilex`、`Atkinson Hyperlegible Mono`、`Atkinson Hyperlegible`、`Anonymous Pro`）、預覽寬度與 20 套排版主題（深色主題統一標註 `🌙`，切換東京夜景／`catppuccin-macchiato` 等深色主題立即同步暗化左側編輯區）、複製／匯出選單（支援 **一鍵匯出可編輯 16:9 `.pptx` 簡報** 與自動等候圖片載入且排除 WebTalk 懸浮元件之純淨列印／PDF）、精簡零重複的 **`Cmd/Ctrl + Shift + P` 工具與文件面板**（字數統計、引用 `Cite`、公式複製格式、**紙本與簡報排版範本**：單頁簡報 One-Pager／技術白皮書／履歷／會議紀錄／簡報骨架，以及 `/docs` / `API` / `SKILL.md` / `GitHub` 與 PWA 安裝）以及精簡單圖示 **`[ 文A ]`** 雙語一鍵切換。閱讀檢視配備層級里程碑圓點導軌與推擠式全高目錄抽屜（`?toc=1` 同步）、InsightFlare 流量統計、D1 歷史還原、劃線批註，並可一鍵切換書本或 **簡報模式**（支援即時切換過場動畫 `fade`/`slide`/`convex`/`zoom`/`none`、**12 秒無縫循環 Canvas 動態背景** `aurora`/`mesh`/`orbits`（預設自動播放遵循 `prefers-reduced-motion` 並支援手動按鈕切換覆寫，同時驅動 `wiki.david888.com` 首頁著陸／載入動態背景），以及 `.pptx`/PDF/PNG 簡報匯出）。
- **離線工作與智慧同步：** 草稿即時保存於瀏覽器 IndexedDB，並透過單一按鈕上的「雲端狀態徽章」（`[ ☁️🟢 已發布 ▾ ]` 或草稿時 `[ ☁️⚪ 發布 ▾ ]`，無文字佔位且防版面跳動）常駐掌握即時同步狀態（0ms 本機存檔／雲端已同步），並根據草稿與已發布動態切換文案（未發布顯示「發布並同步至雲端」，已發布顯示「立即同步至雲端」），提供一鍵強制同步、閒置自動儲存開關（支援圖片上傳／插入後立即觸發雲端存檔、切換分頁經回應驗證的安全沖刷，以及憑證過期時自動彈出 Turnstile 驗證後接續存檔）與快速調閱 D1 雲端歷史修訂版本（可由儲存選單或發布狀態列之保留版本指標一鍵開啟）及本機發布歷史。
- **防刷與帳單防護：** 支援 Cloudflare Turnstile 機器人防禦，為筆記保存、發布、檔案上傳與 AI 運算建立邊緣防線。配備專屬「🛡️ 安全驗證」對話框與完成後自動接續重試機制，具備全方位**降階可用（Fail-Open Fallback）**容錯能力，遇 Cloudflare 服務異常或客戶端廣告攔截器時自動放行不中斷編輯；搭配綁定用戶端 IP 的智慧 Clearance Cookie、嚴格 FIDO2/Passkey 註冊與 `signCount` 校驗、SSRF／XSS／SVG 沙盒防護，同時豁免 REST 與 MCP API 確保自動化生態無縫運作。
- **自行管理技術堆疊：** 一鍵部署 Worker、KV／D1 筆記資料與 R2 圖片儲存至自己的 Cloudflare 帳戶（未設定 `SCN_R2_DOMAIN` 時亦可透過原生 `/img/*` 路由安全提供 R2 圖片）。貼上或拖曳圖片可選擇**上傳圖片**、**OCR 轉文字**或**辨識表格**，支援勾選「**記住我的選擇**」以 `localStorage` 保存預設處理偏好（並可於 `Cmd/Ctrl + Shift + P` 工具面板隨時切換或重設）。核心筆記與圖片留在自己的帳戶；錄音發布／同步及大型附件使用外部 888box 服務。

## Markdown 起家的寫作空間

Markdown 是 888wiki 的起點：以可攜的純文字撰寫，即時預覽數學公式、圖表（導入 Obsidian 次世代 Pele 極速向量引擎，實現 0.2ms 超快渲染、20 款主題色彩自適應與原生 Mermaid 雙引擎優雅降級）、引用、註腳、提示區塊與擴充語法。全站介面全面採用精緻洗鍊的 Lucide 與 Tabler 向量圖示，在工具列、下拉選單與彈窗中實現像素級水平垂直置中。編輯器外殼（App Shell、工具列、發布狀態列、底欄與彈窗系統）全面導入 `2md.aiurl.tw` 旗艦配色系統（亮色 Saffron Warm Cream `#fff9e8` 搭配番紅赤褐重點色，深色 Saffron Midnight `#131b24` 搭配曜金琥珀，且嚴格符合 WCAG AA/AAA 高對比度標準），依據費茨法則最佳化高頻視覺動線，儲存狀態升級為極簡雲端圖標微型膠囊，以克制的色彩呈現目前選取狀態；控制群組也改為一致的方角矩形。空白筆記隨機呈現泰戈爾《飛鳥集》詩句與雙語小訣竅，陪伴寫作靈感。可選擇 20 款繽紛深淺主題（全數通過真實 CSS Cascade 與 WCAG 2.1 AA 自動化校準，涵蓋內文、標題、行內程式碼、引用、表格標頭／儲存格與 5 類 GitHub Alerts 雙層對比 >= 4.5:1，搭配 `:where()` 低特異性表格／提示框隔離、`overflow-x: auto` 水平捲動支援、`16px` 基準字級與繁體中文字體回退，包含 Retro 主題之經典 Win95 內凹白底文件視窗）、字體、預覽寬度與分割版面；Mermaid 與 ECharts 亦全面支援深淺環境動態配色適配。同一份 Markdown 也能整理成書本或簡報。

從工具列或圈選選單開啟 **AI 編輯**。面板會顯示這次處理選取文字或整份筆記。按 **整理排版** 可保留原文並調整 Markdown 格式，也可以輸入多行改寫需求。AI 需要澄清時，可以點選建議回答或自行輸入。看完 Markdown 預覽後，還可以接著要求修改，按 **套用改稿** 才會更新筆記。

在工具列右側的 **上傳附件** 旁點 **嵌入內容**，選擇平台並貼上網址。編輯器會插入 Markdown 連結，預覽與公開分享頁則會顯示播放器、貼文或作品，並提供連回原站的連結。

點 Markdown 工具列的放大鏡開啟 **搜尋與取代**。可用上下箭頭瀏覽結果，或按 Enter 跳到下一筆、Shift+Enter 回到上一筆。點雙箭頭可展開取代欄位。

- **全域 IME（中文／日韓輸入法）組字防護：** 涵蓋搜尋窗、內嵌表單、對話框、AI 協作列、命令面板、`/_space` 搜尋、離線工作區、管理後台與 Canvas v2 卡片／連線標籤；全面防護 `isComposing`、`keyCode === 229`、`compositionstart`/`compositionend` 追蹤與 Safari 組字結束後緊接的 `Enter`／`Escape` 時間窗，確保選字時絕不誤觸送出、取代、跳轉或關閉彈窗。

## 為 Agents 與自動化而設

相容的 Agent／LLM 可透過原生 `/mcp`、瀏覽器 WebMCP 工具、REST API 與 OpenAPI 規格、`/llms.txt` 或已發布的 [Agent Skill](https://wiki.david888.com/.well-known/agent-skills/david888-wiki-publisher/SKILL.md) 讀取、建立及發布 Markdown、Block、Canvas 與 Excalidraw 內容（隨時執行 `npx --yes 888wiki-skill update --global -y` 即可保持同步），並依照文件定義的格式與權限操作。

## 開始使用

- [部署與設定 888wiki](docs/INSTALLATION.zh-TW.md) · [English installation guide](docs/INSTALLATION.md)
- [從擷取、撰寫到發布與 Seal](docs/USAGE.zh-TW.md) · [English usage guide](docs/USAGE.md)
- [完整功能詳情](docs/FEATURES.zh-TW.md) · [English feature guide](docs/FEATURES.md)
- [English project homepage](README.md) · [更新紀錄](CHANGELOG.md)

安裝指南列出必填 Secrets、所有選填參數，以及部署設定中已提供的預設值。

## 專案連結

- [原始碼](https://github.com/tbdavid2019/888wiki)
- [回報問題](https://github.com/tbdavid2019/888wiki/issues)
- 授權：AGPL-3.0
