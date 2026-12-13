<div align="center">

# 倪海厦经方书房
### 《人纪》《天纪》《地纪》离线优先数字化知识库

[English](./README.md) | **简体中文** | [繁體中文](./README.zh-TW.md) | [日本語](./README.ja.md) | [한국어](./README.ko.md)

*以南宋雕版书房与传统经方医馆案台为视觉基准打造的离线优先中医经典研习与临证参考系统。*

</div>

---

> **学术声明**：本项目仅用于中医经典文献整理、学术研读与文化交流；临证诊治与用药请在执业中医师指导下辨证施治。

---

## 典藏规模一览

| 领域 | 结构化内容 |
| :--- | :--- |
| **经典典籍** | **13** 部结构化典籍（《人纪》五经、《天纪》三道、《地纪》临床遗稿、《仲景心法》、汉唐方剂讲解；内置 11 份全本 JSON 语料） |
| **伤寒金匮经方** | **143** 首去重精校经典经方，支持六经辨证、三方药味对照矩阵与汉制剂量换算 |
| **神农本草典** | **104** 味《神农本草经》三品（上品/中品/下品）结构化单味药 + **16** 组经典药对 |
| **现代药理引证** | **68** 味高频经方中药现代药理学活性成分、分子作用机制、煎煮与毒理提示及权威药典/同行评审文献引用 |
| **汉唐百方谱** | **100** 首汉唐丸散专方（`HT-01` – `HT-100`），直连经方原型与临床医案 |
| **临床医案库** | **1,257** 例佛州汉唐临床真实医案，内置「隐方考校」实战训练模式 |
| **针灸腧穴图谱** | **169** 穴结构化定位与刺灸规范（五输、原络、背俞、腹募、郄穴、八脉交会穴及胆囊穴、阑尾穴等临床奇穴） |
| **易学与天时象数** | **64** 卦（京房八宫纳甲、六亲六神、速查口诀弹窗）、**紫微斗数**飞星排盘、**人相望诊**、**阳宅风水**、**12** 时辰子午流注与 **24** 节气 |

---

## 核心功能架构（三境全览）

### 壹 · 研经书房
- **人纪、天纪与地纪典籍精读（`BookReader`）**：内置 13 部经典与遗稿，支持分卷目录、原文词条实时朱批锚点、个人分卷笔记与繁简体一键切换。
- **神农本草典（`BencaoAtlas`）**：完整收录 104 味上品、中品、下品结构化本草，涵盖性味归经、炮制方法、临证剂量与 16 组经典药对配伍解析。
- **案头记忆复习卡（`StudyFlashcards`）**：内置 **SM-2** 间隔重复算法，支持将书签、经方、本草与穴位转化为复习计划，并提供本地 `NI-SYNC-V1` 同步码及 JSON 备份恢复（`StudyBackupModal`）。

### 贰 · 临证案台
- **六经辨证、以药反查与方剂矩阵（`FormulaMatcher` / `HerbMatrixExplorer`）**：
  - 支持症状辨证、六经类证鉴别与三方同屏药味加减病机对照矩阵。
  - **以药反查**支持炮制与别名归一化（如生地/干地黄、白芍/赤芍、丹皮/牡丹皮等），并在反查顶栏及三方矩阵中内嵌**现代药理学悬浮注释（`HerbPharmacologyTooltip`）**，悬停预览或点击固定即可查阅活性成分、作用机制、安全煎煮提示与期刊/药典文献引用。
- **六经传变与治未病图谱（`TransmissionAtlas`）**：交互式六经传变路径、五行生克治未病规律与危重症临证决策树。
- **脉诊、腹诊与胸椎压痛诊法（`DiagnosticsAtlas`）**：仲景脉波图解、腹诊九区定位与胸椎压痛点辅助辨证体系。
- **佛州汉唐临床医案库（`ClinicalCases`）**：收录 1,257 例临床真案，支持多维检索、**隐方考校**（先自拟病机处方再揭晓倪师原方）及宣纸版打印导出。
- **汉唐百方谱（`HanTangCatalog`）**：完整收录 `HT-01` 至 `HT-100` 汉唐丸散方剂、经方原型对照及医案实证反查。
- **经方剂量换算与本草安全（`DosageConverter` / `HistoricalDosageChart` / `HerbSafetyModal`）**：
  - 支持「倪师实战直换法（1两=1钱=3g）」与「东汉考古折算法（1两≈15.625g）」双轨换算，内置合方配伍台并实时扫描**十八反 / 十九畏**禁忌。
  - 集成 **Recharts 历代经方剂量演进折线图**，直观对比东汉、魏晋、唐代、宋明、清民至现代临证的克重演变。
- **十问与六大健康金标准自测（`HealthAssessment`）**：依据倪师十问歌与六大健康金标准逐项自评，生成调理建议并追踪历史记录。

### 叁 · 天时象数
- **天圣铜人经络与五大配穴工作室（`AcupunctureAtlas` / `AcupointPairingStudio` / `HumanBodyMap`）**：涵盖 169 穴多视角点穴图版与进针安全角度，并提供五输母子补泻、俞募配穴、原络配穴、郄穴救急与八脉交会穴五大推演工具。
- **64 卦京房纳甲变爻台（`HexagramMatrix` 与 `iching/*`）**：内置八宫纳甲世应六亲六神、**全卦六爻纳甲支干速查弹窗（`NajiaMnemonicSheet`）**、三枚铜钱起卦、梅花易数、多动爻「本卦→互卦→之卦」推演及带应验追踪的卦例档案。
- **紫微斗数飞星与四柱排盘（`TianjiCalculator` / `ziweiEngine`）**：完整 12 宫排盘、十四主星庙旺平陷、六煞星、大限/小限/流年三限推演、十二宫干飞星四化（禄权科忌）及命盘本地归档。
- **人相与望诊图谱（`XiangfaAtlas`）**：面相十二宫、五色辨生死、掌纹手诊与测字参验。
- **地脉道阳宅风水罗盘（`FengShuiCompass`）**：八宅方位、九宫八卦立极与家庭长幼名位格局自查，支持户型方案归档。
- **子午流注与二十四节气（`MeridianClock` / `SolarTermsHealth`）**：实时映射十二时辰当令经脉，内置徐凤纳甲法与灵龟八法开穴演算，以及当令节气倒计时与四时摄生经方要点。

### 全局交互特性
- **双主题宋版美学**：一键切换「仿古宣纸日间」与「松烟玄墨夜间（`html.theme-ink`）」，严格贯彻 `0px` 锐利直角与极细墨线。
- **全局跨卷检索（`Cmd / Ctrl + K`）** 与 **朱批浮笺（`ReferenceDrawer`）**：在任意页面点击经方、本草、穴位或卦象，右侧即时展笺对照药味克数、骨度取穴与同方真案。
- **完全离线与隐私优先**：全站数据纯本地 `localStorage` 持久化，支持 PWA Service Worker 离线缓存与 `NI-SYNC-V1` 便携备份同步码，不依赖任何外部云端数据库。

---

## 目录结构

```text
.
├── README.md                              # 英文主文档（默认）
├── README.zh-CN.md                        # 简体中文文档（本文件）
├── README.zh-TW.md                        # 繁体中文文档
├── README.ja.md                           # 日语文档
├── README.ko.md                           # 韩语文档
├── package.json                           # Workspace 根配置
├── bun.lock                               # 依赖锁文件
├── nihaisha-web/                          # 前端 Web 应用（React 18 + Vite 5 + TS + Tailwind）
│   ├── README.md                          # 前端子工程架构与开发说明
│   ├── docs/DESIGN_SYSTEM.md              # 宋版雕版视觉设计规范
│   ├── skills/song-edition-theme/SKILL.md # 主题开发设计约束
│   ├── public/                            # PWA manifest、Service Worker 与铜人解剖图版
│   ├── tests/coreEngines.test.ts          # 核心引擎与数据集单元测试套件
│   └── src/
│       ├── App.tsx                        # 顶层路由、三境导航与全局抽屉/弹窗调度
│       ├── index.css                      # 双主题语义 CSS 变量与宋版原语
│       ├── components/                    # 40+ 业务模块、交互图谱与 iching/ 推演台
│       ├── context/                       # ThemeContext（宣纸/玄墨）、LanguageContext（简/繁）
│       ├── data/                          # 结构化中医药与易学数据集 + 11 份典籍语料 JSON
│       └── utils/                         # 13 个纯前端推演与状态同步引擎
├── docs/                                  # 部署指南与补充研学笔记
├── library/                               # 原始典籍与视频文稿归档
└── scripts/                               # 本地快捷启动脚本
```

---

## 快速开始

### 环境要求
- Node.js `>= 18` 或 Bun `>= 1.1`

### 安装与本地启动

在仓库根目录执行：

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器（默认监听 http://localhost:3000）
npm run dev
```

Windows 用户也可直接双击 `scripts/启动本地知识库.bat` 一键启动本地服务。

### 常用命令

| 命令 | 说明 |
| :--- | :--- |
| `npm run dev` | 启动 Vite 开发服务器（端口 `3000`） |
| `npm run build` | 执行 TypeScript 类型编译并打包生产产物至 `nihaisha-web/dist/` |
| `npm run lint` | 运行全量 TypeScript 静态类型检查（`tsc --noEmit`） |
| `npm run preview` | 预览生产构建产物（端口 `3000`） |
| `bun test nihaisha-web/tests/coreEngines.test.ts` | 运行核心引擎与数据完整性自动化测试（19 项测试 / 183 项断言） |

---

## 技术栈与规范索引

- **前端框架**：React 18 + TypeScript 5 + Vite 5
- **样式体系**：Tailwind CSS 3 + 南宋雕版双主题语义样式体系
- **数据可视化与渲染**：Recharts、Lucide React、React Markdown (`remark-gfm`)
- **测试与离线支持**：Bun Test、Vite PWA / Service Worker
- **延伸文档**：
  - 前端子工程详情：[`nihaisha-web/README.md`](./nihaisha-web/README.md)
  - 宋版视觉设计规范：[`nihaisha-web/docs/DESIGN_SYSTEM.md`](./nihaisha-web/docs/DESIGN_SYSTEM.md)
  - 主题设计约束指南：[`nihaisha-web/skills/song-edition-theme/SKILL.md`](./nihaisha-web/skills/song-edition-theme/SKILL.md)
  - 免费一键部署上线指南：[`docs/guides/【使用教程】免费一键部署上线指南.md`](./docs/guides/【使用教程】免费一键部署上线指南.md)
