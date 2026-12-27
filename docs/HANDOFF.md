# pet-toxic-check 專案交接

> **目前狀態：本機已驗收提交，待 GH 發布員單線建倉與 Pages 發布（未執行 `gh repo create`、未推送 GitHub、未修改 `webApps` 公開清單）**

## 目標與使用情境
- 專案：**貓狗飲食禁忌速查表 Pet Safe Foods**（#037），獨立靜態 Web App，資料夾 `C:\projects\webApp\pet-toxic-check`。
- 痛點解法：對標 ASPCA Poison / Can My Dog Eat，改以離線繁中＋英文秒搜 **243 項**常見蔬果、零食、調味飲品與居家誤食植物，紅黃綠燈**獨立標示狗與貓**能否食用、處理建議與中毒症狀。
- 目標裝置：全裝置 RWD（桌面 `1280×800`、手機直向 `390×844`、橫向 `844×390`），零外部 CDN、開箱即用、支援 `file://offline.html`。

## 使用者已確認的偏好、專案例外及原因
- 使用者當次明確授權一次完成：實作、自動化測試驗收、本機 Git 首次提交、填妥 18 語目錄名稱與交接文件、登記 Local `catalog.mjs`、釋放鎖。
- **嚴守 GH 單線發布解耦**：未執行 `gh repo create`、未等待 `gh-throttle.mjs`、未推送遠端、未動 `webApps`。
- 試作版標記：`v001 · Beta`（`version.js` 保持嚴格 `const RELEASE = 'v001';`，頁首 `#version` 低調顯示 `v001 · Beta`）。
- 語系範圍：Beta 版提供完整 **繁體中文（`zh-TW`）＋英文（`en`）** 介面與 240 項雙語資料庫；其餘 16 語系保留範本外殼翻譯並暫以英文作為食材欄位備援；`tools/directory-names.json` 已填妥全 18 語系名稱。

## 檔案分工、資料保存、版本與快取機制
- `index.html` / `style.css` / `app.js`：主畫面、雙寵獨立紅黃綠燈、即時搜尋（支援繁簡俗名與症狀）、詳情／急救／說明三個 `<dialog>`、複製摘要與分享連結、R098 `popover="manual"` Toast。
- `foods.js`：243 項靜態離線食材與植物資料（8 大分類：水果 44、蔬菜菇類 46、肉蛋海鮮 38、穀物堅果 34、乳製品 14、零食甜點 26、飲品調味 24、植物精油 17）。
- `locales.js`：18 語系字典（`en`、`zh-TW` 完整雙語；其餘 16 語系保留外殼翻譯＋Beta 英文備援）。
- `site.js`：SW 更新控制（`canApplyUpdate` 避開詳情／急救彈窗操作中斷，明確核對 `#helpDialog`）＋ GoatCounter（僅限 `https://peterkuo.github.io/pet-toxic-check/`）。
- `sw.js`：已將 `./foods.js` 納入預快取清單，瀏覽器與主畫面安裝版快取嚴格隔離。
- `localStorage`：`pet-toxic-check.language`（語系偏好）、`pet-toxic-check.saved`（收藏項目 ID 陣列），全部包於 `try/catch` 並具損毀 JSON 自癒能力，且支援一鍵匯出／匯入 JSON 備份。
- 版本：`v001`（頁首顯示 `v001 · Beta`）。

## 單檔離線版產生與驗收、授權和素材來源
- `node tools/prepare-preview.mjs` 自動將 `style.css`、`version.js`、`locales.js`、`foods.js`、`app.js` 內嵌產生 `offline.html`，移除統計與 SW，保留 `LICENSE` 全文與允許清單內的回饋連結。
- 圖示由 `tools/icons.mjs` 純 Node `zlib` 繪製；介面圖示全為自製單線 SVG；MIT License（© 2026 TaiOne）。詳見 `docs/RIGHTS.md`。

## 本次更新的通用偏好與範本同步狀態
- 2026-12-26 開工前已讀取 `C:\projects\webApp\AGENTS.md`、`webapp-kit/AGENTS.md`、`START.md`、`publishing.md`、`docs/TASTE.md`、`languages.md`、`legal.md`、`tools/stability-lint.mjs`、`tools/stability-smoke.mjs`、`template/tools/verify.mjs` 與 `template/tools/smoke.mjs`。
- 本專案保留 `.webapp-kit` 基準與 `docs/WEBAPP-RULES.md` 規則快照。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- **Local `catalog.mjs`**：將於本輪驗證提交後執行 `node tools/catalog.mjs --add pet-toxic-check` 與 `--refresh` 登記（見下方最終回報）。
- **GitHub 公開 `webApps` 目錄**：**待 GH 發布員單線建倉、發布並投遞 `directory-queue`**（18 語系名稱已填妥於 `tools/directory-names.json`）。

## 本機預覽、測試、建置及發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫驗證指令（於 `C:\projects\webApp\webapp-kit` 執行）：
```sh
node tools/stability-lint.mjs pet-toxic-check --strict
node tools/stability-smoke.mjs pet-toxic-check
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- **待 GH 發布**：預期目標為公開儲存庫 `peterkuo/pet-toxic-check`，分支 `main` 根目錄，GitHub Pages 正式網址 `https://peterkuo.github.io/pet-toxic-check/`（GoatCounter 路徑 `/pet-toxic-check/`）。
- 目前僅完成本機 `git init -b main` 與首次提交，尚無 remote `origin`。

## 如何查核線上版本與本機待發布內容
- 本機：`git status --short --branch`、`git log -1 --oneline`、`version.js`（`v001`）。
- 線上：待 GH 發布員完成首次推送與 Pages 啟用後查核 `https://peterkuo.github.io/pet-toxic-check/version.js`。

## 統計、搜尋驗證及索引狀態
- GoatCounter 程式已接上 `https://taione.goatcounter.com/count`（路徑 `/pet-toxic-check/`），已通過 `verify.mjs` 模擬隔離測試。
- 正式站尚未發布，後台入帳、Search Console 與 Sitemap 皆待首發後辦理。

## 已測項目與結果、實機待測項目
- 自動化驗證全部通過（2026-12-26）：
  - `node tools/prepare-preview.mjs`：`Preview v001`，`offline.html` 完整內嵌 `foods.js`（243 項）。
  - `node --test tools/verify.mjs`：**20 / 20 PASS**（含 18 語完整度、目錄名稱、離線單檔潔淨度、SW 快取隔離、GoatCounter 隔離、互動控件無孤兒、200+ 筆資料結構與唯一性）。
  - `stability-lint.mjs pet-toxic-check --strict`：**0 error(s), 0 warn(s)**。
  - `stability-smoke.mjs pet-toxic-check`：**5 / 5 gates PASS**（乾淨載入、損毀 `localStorage` 自癒、桌面/手機直/手機橫零水平溢位、離線互動、連點防呆）。
  - 無頭瀏覽器深度流程驗證（已刪暫存腳本）：繁簡中英與症狀搜尋、狗（93 禁忌/72 注意/78 安心）與貓（95 禁忌/108 注意/40 安心）數學總和正確、百合花雙寵差異化顯示、`localStorage` 收藏重整保留、急救 4 步驟、說明頁回饋連結、手機 Hit-Test 零遮擋、`de` 與 `ar`（`dir="rtl"`）零溢位、`file://offline.html` 可直接搜尋開詳情、0 `console.error`/`pageerror`/HTTP 錯誤。
- 待實機項目：iPhone Safari / Android Chrome 加入主畫面、離線重新開啟、分享面板實機體驗；Beta 轉正式版前須補齊其餘 16 語系與 5 角色黑盒假人驗貨（Persona QA）。

## 已知限制與下一步
1. **待 GH 發布員**：單線排隊執行 `gh repo create peterkuo/pet-toxic-check --public`、推送 `main`、啟用 Pages、線上驗收與投遞 `directory-queue`（建議公開清單分類：生活／美食居家寵物，免加 `data-region`）。
2. Beta 期間若收到飼主回饋，可補充更多區域食材俗名與貓狗特定處方飲食提示；轉正前補齊 16 語系翻譯與 Persona QA。
3. 本表屬公開共識速查，不可取代執業獸醫師診斷。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T13:08:57.675Z
- **GitHub 儲存庫**：https://github.com/peterkuo/pet-toxic-check（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/pet-toxic-check/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs pet-toxic-check --sync --queue` 投遞至 `webApps` 待合批收錄。

## Wave 2 P0/P1 修繕（v002 · Beta，2026-12-27）
- **解除卡片與收藏星號巢狀按鈕重疊**：`.fav-btn` 由 `position: absolute` 覆疊改為 flex 並列獨立區塊（`44×44px`），零重疊（`smallCount` 由 267 降至 24）。
- **緊湊化手機首屏篩選區**：將 `<select id="language">` 移入 `#helpDialog` 頂部（`hdrH=44px`），手機端 `.quick-chips`／`.status-tabs`／`.category-tabs` 改為單行橫向滑動，大幅減少首屏篩選佔比。
- **移除原生對話框與補齊 R105／R110／R053／R168／R095**：`style.css` 新增全域 `[hidden] { display: none !important; }`；`app.js` `clearSaved()` 原生 `window.confirm()` 改為 `<dialog id="confirmDialog">`、`t()` fallback 改 `''`、快捷鍵 `/` 改以明確對話框陣列檢查；`#helpDialog` 移至首位、底部補 `#moreApps`（18 語系 `locales.js` 與 `tools/verify.mjs`／`tools/history.mjs` 精確白名單同步）、頂端補 `#helpShareBtn`（`data-role="share"`）且 `#detailShareBtn` 補 `data-role="share"`。
- **驗收**：`verify.mjs` 20/20、`stability-lint` 0 error / 0 warn、`stability-smoke` 8/8 gates；已封存 `history/v001.html`。
