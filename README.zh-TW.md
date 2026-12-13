<div align="center">

# 倪海廈經方書房
### 《人紀》《天紀》《地紀》離線優先數位化知識庫

[English](./README.md) | [简体中文](./README.zh-CN.md) | **繁體中文** | [日本語](./README.ja.md) | [한국어](./README.ko.md)

*以南宋雕版書房與傳統經方醫館案臺為視覺基準打造的離線優先中醫經典研習與臨證參考系統。*

</div>

---

> **學術聲明**：本專案僅供中醫經典文獻整理、學術研讀與文化交流之用；臨床診斷與處方用藥請務必在執業中醫師指導下辨證施治。

---

## 典藏規模一覽

| 領域 | 結構化內容 |
| :--- | :--- |
| **經典典籍** | **13** 部結構化典籍（《人紀》五經、《天紀》三道、《地紀》臨床遺稿、《仲景心法》、漢唐方劑講解；內建 11 份全本 JSON 語料） |
| **傷寒金匱經方** | **143** 首去重精校經典經方，支援六經辨證、三方藥味對照矩陣與漢制劑量換算 |
| **神農本草典** | **104** 味《神農本草經》三品（上品／中品／下品）結構化單味藥 + **16** 組經典藥對 |
| **現代藥理引證** | **68** 味高頻經方中藥現代藥理學活性成分、分子作用機制、煎煮與毒理提示及權威藥典／同儕審查文獻引用 |
| **漢唐百方譜** | **100** 首漢唐丸散專方（`HT-01` – `HT-100`），直連經方原型與臨床醫案 |
| **臨床醫案庫** | **1,257** 例佛州漢唐臨床真實醫案，內建「隱方考校」實戰訓練模式 |
| **針灸腧穴圖譜** | **169** 穴結構化定位與刺灸規範（五輸、原絡、背俞、腹募、郄穴、八脈交會穴及膽囊穴、闌尾穴等臨床奇穴） |
| **易學與天時象數** | **64** 卦（京房八宮納甲、六親六神、速查口訣彈窗）、**紫微斗數**飛星排盤、**人相望診**、**陽宅風水**、**12** 時辰子午流注與 **24** 節氣 |

---

## 核心功能架構（三境全覽）

### 壹 · 研經書房
- **人紀、天紀與地紀典籍精讀（`BookReader`）**：內建 13 部經典與遺稿，支援分卷目錄、原文詞條即時朱批錨點、個人分卷筆記與繁簡體一鍵切換。
- **神農本草典（`BencaoAtlas`）**：完整收錄 104 味上品、中品、下品結構化本草，涵蓋性味歸經、炮製方法、臨證劑量與 16 組經典藥對配伍解析。
- **案頭記憶複習卡（`StudyFlashcards`）**：內建 **SM-2** 間隔重複演算法，支援將書籤、經方、本草與穴位轉化為複習排程，並提供本地 `NI-SYNC-V1` 同步碼及 JSON 備份還原（`StudyBackupModal`）。

### 貳 · 臨證案臺
- **六經辨證、以藥反查與方劑矩陣（`FormulaMatcher` / `HerbMatrixExplorer`）**：
  - 支援症狀辨證、六經類證鑑別與三方同屏藥味加減病機對照矩陣。
  - **以藥反查**支援炮製與別名歸一化（如生地／乾地黃、白芍／赤芍、丹皮／牡丹皮等），並在反查頂欄與三方矩陣內嵌**現代藥理學懸浮註釋（`HerbPharmacologyTooltip`）**，滑鼠懸停預覽或點擊固定即可查閱活性成分、作用機制、安全煎煮提示與期刊／藥典文獻引用。
- **六經傳變與治未病圖譜（`TransmissionAtlas`）**：互動式六經傳變路徑、五行生剋治未病規律與危重症臨證決策樹。
- **脈診、腹診與胸椎壓痛診法（`DiagnosticsAtlas`）**：仲景脈波圖解、腹診九區定位與胸椎壓痛點輔助辨證體系。
- **佛州漢唐臨床醫案庫（`ClinicalCases`）**：收錄 1,257 例臨床真案，支援多維檢索、**隱方考校**（先自擬病機處方再揭曉倪師原方）及宣紙版列印匯出。
- **漢唐百方譜（`HanTangCatalog`）**：完整收錄 `HT-01` 至 `HT-100` 漢唐丸散方劑、經方原型對照及醫案實證反查。
- **經方劑量換算與本草安全（`DosageConverter` / `HistoricalDosageChart` / `HerbSafetyModal`）**：
  - 支援「倪師實戰直換法（1兩=1錢=3g）」與「東漢考古折算法（1兩≈15.625g）」雙軌換算，內建合方配伍臺並即時掃描**十八反／十九畏**禁忌。
  - 整合 **Recharts 歷代經方劑量演進折線圖**，直觀對比東漢、魏晉、唐代、宋明、清民至現代臨證的克重演變。
- **十問與六大健康金標準自測（`HealthAssessment`）**：依據倪師十問歌與六大健康金標準逐項自評，產出調理建議並追蹤歷次紀錄。

### 參 · 天時象數
- **天聖銅人經絡與五大配穴工作室（`AcupunctureAtlas` / `AcupointPairingStudio` / `HumanBodyMap`）**：涵蓋 169 穴多視角點穴圖版與進針安全角度，並提供五輸母子補瀉、俞募配穴、原絡配穴、郄穴救急與八脈交會穴五大推演工具。
- **64 卦京房納甲變爻臺（`HexagramMatrix` 與 `iching/*`）**：內建八宮納甲世應六親六神、**全卦六爻納甲支干速查彈窗（`NajiaMnemonicSheet`）**、三枚銅錢起卦、梅花易數、多動爻「本卦→互卦→之卦」推演及具應驗追蹤的卦例檔案。
- **紫微斗數飛星與四柱排盤（`TianjiCalculator` / `ziweiEngine`）**：完整 12 宮排盤、十四主星廟旺平陷、六煞星、大限／小限／流年三限推演、十二宮干飛星四化（祿權科忌）及命盤本地歸檔。
- **人相與望診圖譜（`XiangfaAtlas`）**：面相十二宮、五色辨生死、掌紋手診與測字參驗。
- **地脈道陽宅風水羅盤（`FengShuiCompass`）**：八宅方位、九宮八卦立極與家庭長幼名位格局自查，支援格局方案歸檔。
- **子午流注與二十四節氣（`MeridianClock` / `SolarTermsHealth`）**：即時對應十二時辰當令經脈，內建徐鳳納甲法與靈龜八法開穴演算，以及當令節氣倒數與四時攝生經方要點。

### 全域互動特色
- **雙主題宋版美學**：一鍵切換「仿古宣紙日間」與「松煙玄墨夜間（`html.theme-ink`）」，嚴格貫徹 `0px` 銳利直角與極細墨線。
- **全域跨卷檢索（`Cmd / Ctrl + K`）** 與 **朱批浮箋（`ReferenceDrawer`）**：在任意頁面點擊經方、本草、穴位或卦象，右側即時展箋對照藥味克數、骨度取穴與同方真案。
- **完全離線與隱私優先**：全站資料純本地 `localStorage` 持久化，支援 PWA Service Worker 離線快取與 `NI-SYNC-V1` 攜帶式備份同步碼，無須仰賴任何外部雲端資料庫。

---

## 目錄結構

```text
.
├── README.md                              # 英文主文件（預設）
├── README.zh-CN.md                        # 簡體中文文件
├── README.zh-TW.md                        # 繁體中文文件（本檔案）
├── README.ja.md                           # 日文文件
├── README.ko.md                           # 韓文文件
├── package.json                           # Workspace 根設定
├── bun.lock                               # 套件鎖定檔
├── nihaisha-web/                          # 前端 Web 應用程式（React 18 + Vite 5 + TS + Tailwind）
│   ├── README.md                          # 前端子專案架構與開發說明
│   ├── docs/DESIGN_SYSTEM.md              # 宋版雕版視覺設計規範
│   ├── skills/song-edition-theme/SKILL.md # 主題開發設計約束
│   ├── public/                            # PWA manifest、Service Worker 與銅人解剖圖版
│   ├── tests/coreEngines.test.ts          # 核心引擎與資料集單元測試套件
│   └── src/
│       ├── App.tsx                        # 頂層路由、三境導覽與全域抽屜／彈窗排程
│       ├── index.css                      # 雙主題語意 CSS 變數與宋版原語
│       ├── components/                    # 40+ 功能模組、互動圖譜與 iching/ 推演臺
│       ├── context/                       # ThemeContext（宣紙／玄墨）、LanguageContext（簡／繁）
│       ├── data/                          # 結構化中醫藥與易學資料集 + 11 份典籍語料 JSON
│       └── utils/                         # 13 個純前端推演與狀態同步引擎
├── docs/                                  # 部署指南與補充研學筆記
├── library/                               # 原始典籍與影音文稿歸檔
└── scripts/                               # 本地快捷啟動腳本
```

---

## 快速開始

### 環境需求
- Node.js `>= 18` 或 Bun `>= 1.1`

### 安裝與本地啟動

於儲存庫根目錄執行：

```bash
# 1. 安裝相依套件
npm install

# 2. 啟動本地開發伺服器（預設監聽 http://localhost:3000）
npm run dev
```

Windows 使用者亦可直接雙擊 `scripts/启动本地知识库.bat` 一鍵啟動本地服務。

### 常用指令

| 指令 | 說明 |
| :--- | :--- |
| `npm run dev` | 啟動 Vite 開發伺服器（連接埠 `3000`） |
| `npm run build` | 執行 TypeScript 型別編譯並建置正式產物至 `nihaisha-web/dist/` |
| `npm run lint` | 執行全量 TypeScript 靜態型別檢查（`tsc --noEmit`） |
| `npm run preview` | 預覽正式建置產物（連接埠 `3000`） |
| `bun test nihaisha-web/tests/coreEngines.test.ts` | 執行核心引擎與資料完整性自動化測試（19 項測試／183 項斷言） |

---

## 技術堆疊與規範索引

- **前端框架**：React 18 + TypeScript 5 + Vite 5
- **樣式體系**：Tailwind CSS 3 + 南宋雕版雙主題語意樣式系統
- **資料視覺化與渲染**：Recharts、Lucide React、React Markdown (`remark-gfm`)
- **測試與離線支援**：Bun Test、Vite PWA / Service Worker
- **延伸閱讀**：
  - 前端子專案詳情：[`nihaisha-web/README.md`](./nihaisha-web/README.md)
  - 宋版視覺設計規範：[`nihaisha-web/docs/DESIGN_SYSTEM.md`](./nihaisha-web/docs/DESIGN_SYSTEM.md)
  - 主題設計約束指南：[`nihaisha-web/skills/song-edition-theme/SKILL.md`](./nihaisha-web/skills/song-edition-theme/SKILL.md)
  - 免費一鍵部署上線指南：[`docs/guides/【使用教程】免费一键部署上线指南.md`](./docs/guides/【使用教程】免费一键部署上线指南.md)
