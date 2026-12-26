# pet-toxic-check 專案規則

此為獨立的 GitHub Pages 靜態 Web App（**貓狗飲食禁忌速查表 Pet Safe Foods**）。開工先讀相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節；無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。協作與交接使用繁體中文（台灣），公開 README 與預設 HTML 使用英文。

- 開工固定順序：`README.md` → `docs/HANDOFF.md` → `docs/KNOWLEDGE.md`（必先完整讀完第一、二層，絕不擅改真人原話與憲法）→ `docs/RIGHTS.md` → Git 工作區。嚴格隔離不讀其他專案。
- 交付內容修改後先執行 `node tools/prepare-preview.mjs` 準備版號與 `offline.html`，再跑 `node --test tools/verify.mjs` 與共用庫 `stability-lint.mjs`／`stability-smoke.mjs`；本機預覽使用 `node tools/preview.mjs`。
- 版號 `version.js` 維持嚴格格式 `const RELEASE = 'v001';`（供 SW、`prepare-preview.mjs`、`verify.mjs`、`history.mjs` 解析）；試作期頁首於 `#version` 低調顯示 `v001 · Beta`。
- **新 App 首發 GH 單線解耦**：首發建倉、推送、啟用 Pages 與投遞 `directory-queue` 統一由常駐窗口「**GH 發布員**」單線執行；個別開發對話不各自執行 `gh repo create` 或空等 `gh-throttle`。

## 本專案特有需求與定位

- **分類**：(C) 可泛化工具（不標記硬地區限定 `data-region`），雖收錄部分台灣日常高頻小吃（如鹹酥雞、滷味、油蔥酥、珍奶、文旦柚子帽提醒），整體面向全球貓狗飼主。
- **80/20 核心**：100% 純前端離線秒搜 243 項常見蔬果、零食、調味飲品與居家誤食植物，紅黃綠燈**獨立標示狗與貓**的食用安全與中毒症狀，並提供「誤食急救 4 步驟」、單筆詳情複製／分享連結、本地收藏與一鍵 JSON 備份。
- **醫療免責紅線**：嚴禁捏造未查證的在地急診電話或 DIY 劑量安全保證計算器；所有內容明確標註「僅供快速參考，不能取代獸醫師診斷」。
- **Beta 階段範圍**：`v001 · Beta` 已完整實作繁體中文＋英文雙語介面與 243 項雙語資料庫，以及 `tools/directory-names.json` 全 18 語系公開目錄名稱；轉正移除 `Beta` 標記前需補齊其餘 16 語系 UI／資料並通過 5 角色黑盒假人驗貨（Persona QA）。
- **離線與隱私**：無後端、無廣告、零外部 CDN、無 AI 模型、`offline.html` 內嵌完整 240 項資料庫可從 `file://` 直接運作。GoatCounter 僅於 `https://peterkuo.github.io/pet-toxic-check/` 連線開啟時計次瀏覽。
