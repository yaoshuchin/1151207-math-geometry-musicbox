# ANTIGRAVITY.md — 專案開發規範與工作指引

## 專案基本資訊
- **專案名稱**：1151207 數學科－八音盒與立體展開圖成果展示系統
- **主辦單位**：南投國中
- **講師**：姚述勤
- **技術架構**：純前端 4+1 單頁應用 (SPA)，採 HTML5 + CSS3 + Vanilla JS + HTML5 Canvas + Web Audio API，部署於 GitHub Pages。

## 全域資安與開發規範
1. **通行驗證機制**：採用原生 Web Crypto API (`crypto.subtle.digest('SHA-256', ...)`) 進行通行金鑰雜湊驗證，原始碼與文件中嚴禁儲存或出現任何明文金鑰。
2. **無障礙與雙向連動**：支援三段根字級縮放（16px / 19px / 23px）、四色布景切換、全螢幕微型白板畫筆工具列 (`Esc` / `D` / `P`)，以及成果／問答卡片 `data-slide` 零延遲跳轉簡報。
3. **資源最佳化**：所有圖片存放於 `slides_img/`、`assets/`、`gallery/`，確保 GitHub Pages 靜態載入流暢。
