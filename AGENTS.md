# Fish Drop Agent Guidelines

本文件適用於整個 `fish-drop` repository。所有自動化代理與協作者在修改專案前，必須先閱讀本文件。

## 專案目標

- 產品名稱：Fish Drop
- 穩定識別名稱：`fish-drop`
- 類型：單人、連續循環的物理釣魚遊戲
- 平台：直式手機 H5；桌面瀏覽器為次要平台
- 正式入口：`client/index.html`
- 設計座標：固定 `720 x 1280`

規格優先順序如下：

1. `AGENTS.md`
2. `docs/SPEC.md`
3. `docs/STATUS.md`
4. `README.md`

若文件與實際行為不一致，先確認差異，不要自行改變產品方向。

## 不可破壞的核心玩法

必須保留完整遊戲循環：

1. 玩家第一次操作拋出魚鉤。
2. 魚鉤入水並下沉。
3. 玩家必須再次操作才會收線。
4. 回收中的魚鉤可捕捉魚或特殊物件。
5. 收至水面後，依拉鉤深度產生彈射。
6. 漁獲落入反向移動的魚缸才可得分。
7. 完成或錯失後自動進入下一輪拋竿流程。

不得把收線改為全自動，也不得移除深度、彈射、移動魚缸或落點判定。

## 執行環境與版面

- 正式執行程式只能位於 `client/`。
- Canvas 內部尺寸必須維持 `720 x 1280`。
- 手機直式採滿版 cover scaling，並保留安全區計算。
- 桌面採 contain scaling，完整畫面必須置中且不可裁切。
- 手機橫向必須顯示旋轉裝置提示。
- 必須支援 pointer、滑鼠與觸控式輸入；遊戲區任意位置都能操作主要動作。
- 需保留 resize、orientation、visual viewport、focus、pageshow 與頁面背景中斷處理。

## 目錄責任

- `client/index.html`：正式頁面結構與無障礙標籤。
- `client/src/game.js`：遊戲狀態、物理、碰撞、計分、輸入與 Canvas 繪製。
- `client/styles/game.css`：固定舞台縮放、HUD、說明畫面與響應式配置。
- `client/config/assets.json`：正式執行素材清單。
- `client/assets/`：正式選用的 runtime 點陣素材。
- `tests/`：玩法與狀態合約測試。
- `scripts/`：本機伺服器、驗證與建置腳本。
- `docs/`：產品規格與目前狀態。
- `dist/`：由建置指令產生的輸出，不可直接手動修改。

不要建立第二套 runtime、封存版遊戲或平行入口。

## 視覺與素材規範

- 維持早期 2000 年代 Flash 遊戲風格：粗深色外框、飽和熱帶色彩、厚實輪廓與有趣表情。
- 遊戲場景、角色、魚、物件、介面、魚缸與特效使用點陣素材。
- Canvas 程式碼只負責素材擺放、變形、動畫、釣魚線與碰撞，不要用程式繪製幾何圖形取代正式美術。
- 不得新增 SVG 或外部 runtime 素材依賴。
- 新增、移除或重新命名素材時，必須同步更新 `client/config/assets.json`、引用程式、驗證與建置結果。
- 顯示文字可由瀏覽器渲染，以維持可讀性與無障礙支援。
- 目前 Logo 素材屬暫用版本；除非任務明確要求，不要自行重新設計品牌。

## 程式修改原則

- 優先維持現有原生 HTML、CSS、JavaScript 架構，不要為小功能導入框架或套件。
- 遊戲狀態限定為 `loading`、`ready`、`airborne`、`sinking`、`pulling`、`recovering`、`paused`，除非規格明確擴充。
- 魚的狀態限定為 `swimming`、`hooked`、`flying`。
- 修改物理參數時，要同時檢查手機與桌面行為，避免只針對單一畫面尺寸調整。
- 保持中文介面文字為有效 UTF-8。
- HUD、按鈕、暫停畫面與動態提示需保留正確的可見狀態及 ARIA 屬性。
- 不要在正式 runtime 留下 debug UI、測試捷徑或 `console.log`。
- 不要直接修改 `dist/pages/`；修改 `client/` 後重新執行建置。

## 驗證與交付

常用命令：

```text
npm run dev
npm run check
npm test
npm run build
```

任何影響 runtime 的修改，交付前至少必須：

1. 執行 `npm run check`。
2. 執行 `npm test`。
3. 執行 `npm run build`，確認 `dist/pages/` 與正式 client 一致。
4. 依修改風險實際測試瀏覽器操作。

玩法、版面或輸入修改還需檢查：

- 手機直式畫面沒有錯誤裁切重要 UI。
- 桌面畫面完整置中。
- 拋竿、下沉、收線、捕捉、彈射與魚缸計分仍可完成。
- 暫停、繼續、重新開始與頁面背景中斷狀態正確。
- 瀏覽器 console 沒有新增 warning 或 error。

若無法完成某項驗證，交付時要清楚說明未驗證項目與原因。

## 範圍限制

除非使用者明確指定，不得新增：

- 後端、資料庫、持久化或帳號系統
- 錢包、付費、廣告或分析追蹤
- Looty、CrazyGames 或其他平台 SDK
- GitHub、Cloudflare 或其他雲端部署流程
- 外部 CDN、遠端素材或執行期網路依賴
- 音樂授權素材、第三方美術或來源不明的資產

只處理任務要求的範圍，保留既有 Git 歷史與使用者未提交的變更。
