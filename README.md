# 倪海厦经方书房 · 人纪与天纪数字化知识库

以南宋雕版书房与传统经方医馆案台为视觉基准打造的离线优先数字化研学与临证参考系统，系统整合《人纪》五经、《天纪》易理象数、320+ 经方与 100 首汉唐丸散、1,257 例佛州汉唐临床真案及十二时辰子午流注图谱。

> **学术声明**：本项目仅用于中医经典文献整理、学术研读与文化交流；临证诊治与用药请在执业中医师指导下辨证施治。

---

## 核心功能架构（三境全览）

### 壹 · 研经书房
- **人纪与天纪典籍精读（`BookReader`）**：内置 12 部经典全本语料（针灸、神农本草经、黄帝内经、伤寒论、金匮要略、仲景心法、汉唐方剂讲解、天机道、人间道、地脉道等），支持分卷目录、原文词条实时朱批锚点、个人分卷笔记与繁简体一键切换。
- **中医古籍名家诵读（`ClassicRecitationBar`）**：内置《内经》《伤寒》《金匮》《本草》《标幽赋》精选篇目与各阅读视图内嵌宣读控件，支持分句随点随诵、语速调节、开卷玉磬/拍板句读与五声古琴伴读音效。
- **案头记忆复习卡（`StudyFlashcards`）**：支持将收藏书签与阅读朱批一键转为间隔重复复习卡，并提供本地学习进度 JSON 备份与恢复（`StudyBackupModal`）。

### 贰 · 临证案台
- **六经辨证与经方鉴别台（`FormulaMatcher`）**：支持症状检索、六经八纲决策推导、仲景类证鉴别对药及双方案头药味加减并排对照，内嵌实时汉制克数换算。
- **经方剂量换算与本草安全（`DosageConverter` / `HistoricalDosageChart` / `HerbSafetyModal`）**：
  - 支持「倪师实战直换法（1两=1钱=3g）」与「东汉考古折算法（1两≈15.625g）」双向换算、15 首核心经方抓药清单与合方配伍台（实时扫描十八反/十九畏禁忌）。
  - 集成 **Recharts 历代金方剂量演进对比折线图**，可视化对比生半夏、茯苓、麻黄、生附子、桂枝、生石膏在东汉、魏晋、唐代、宋明、清民至倪师实战折算的克重曲线与历代官秤/药秤变迁。
- **佛州汉唐临床医案库（`ClinicalCases`）**：收录 1,257 例真实临床医案与深度析案，支持多维筛选、**隐方考校**（先自拟病机处方再揭晓倪师原方）及宣纸版打印导出。
- **汉唐百方谱（`HanTangCatalog`）**：完整收录 HT-1 至 HT-100 汉唐丸散方剂、经方原型对照及 1,257 医案实证反查。
- **人体经络铜人与针灸图谱（`AcupunctureAtlas` / `HumanBodyMap`）**：天圣铜人多视图点穴图版、太医局试针考校、《灵枢·骨度》定位、六经辨证针药合参与进针安全角度图解。
- **六大健康标准自查（`HealthAssessment`）**：依据倪海厦健康六大标准逐项自评，输出体质调理建议与历次记录追踪。

### 叁 · 天时象数
- **十二时辰子午流注（`MeridianClock` / `ShichenDial`）**：实时映射当前时辰当令经脉、五输穴与《难经》子母补泻法则。
- **二十四节气天时养生（`SolarTermsHealth`）**：自动计算当前当令节气与下一节气倒计时，提供四时调摄与食养经方要点。
- **天纪易经六十四卦矩阵（`HexagramMatrix`）**：集成京房八宫纳甲世应六亲六神、古法三枚铜钱起卦、梅花易数及多动爻「本卦→互卦→之卦」推演。
- **紫微斗数与四柱干支排盘（`TianjiCalculator`）**：支持干支历象与命宫盘面演算。
- **地脉道阳宅风水罗盘（`FengShuiCompass`）**：结合八宅方位与家庭成员卦位进行阳宅格局分析。

### 全局交互特性
- **双主题宋版美学**：默认「宣纸日间」，一键切换「玄墨夜间（`html.theme-ink`）」，全站严格贯彻 `0px` 锐利直角与极细墨线。
- **全局跨卷检索（`Cmd / Ctrl + K`）** 与 **朱批浮笺（`ReferenceDrawer`）**：在任意页面点击经方、丸散、穴位或卦象，右侧即时展笺核对药味克数、取穴骨度与同方真案。
- **繁简体实时切换** 与 **宣纸卡片导出 / 打印（`ExportCardModal`）**。

---

## 目录结构

```text
.
├── README.md                              # 项目总览与使用指南（本文件）
├── package.json                           # Workspace 根配置
├── bun.lock                               # 依赖锁文件
├── nihaisha-web/                          # 前端 Web 应用（React 18 + Vite 5 + TS + Tailwind）
│   ├── README.md                          # 前端子工程架构与开发说明
│   ├── docs/
│   │   └── DESIGN_SYSTEM.md               # 宋版雕版视觉规范（色板、间距、字号、图表）
│   ├── skills/
│   │   └── song-edition-theme/
│   │       └── SKILL.md                   # 宋版主题设计技能规范
│   ├── public/                            # PWA manifest、Service Worker 与解剖图版资源
│   └── src/
│       ├── App.tsx                        # 顶层路由、三境导航与全局抽屉/弹窗调度
│       ├── index.css                      # 双主题 CSS 变量、宋版原语与暗墨模式映射
│       ├── components/                    # 32 个业务模块、可视化图谱与通用宋版组件
│       ├── context/                       # ThemeContext（宣纸/玄墨）、LanguageContext（简/繁）
│       ├── data/                          # 经方、医案、穴位、64 卦、本草安全与 11 份典籍语料
│       └── utils/                         # 易经、紫微、子午流注、配伍禁忌、古典音效等引擎
├── docs/                                  # 使用指南与补充研学资料
│   ├── guides/
│   │   └── 【使用教程】免费一键部署上线指南.md
│   └── notes/                             # 经方速查、经典治验精选、梁冬对话与地脉道文本
├── library/                               # 原始典籍与学术文献归档（PDF / DOC）
│   ├── renji-simplified/                  # 人纪 · 简体横排文字版（伤寒、金匮、内经、本草、针灸）
│   ├── renji-traditional/                 # 人纪 · 繁体竖排原版
│   ├── renji-transcripts/                 # 人纪 · 视频同步文稿与《汉唐中医方剂讲解》
│   ├── tianji-simplified/                 # 天纪 · 简体横排文字版（天机道、人间道、64 卦、四柱）
│   ├── tianji-traditional/                # 天纪 · 繁体横排与竖排原版
│   └── tianji-notes/                      # 天纪易学、六神诀、紫微斗数与罗经易解笔记（.doc）
└── scripts/                               # 本地快捷脚本
    └── 启动本地知识库.bat                  # Windows 一键启动本地开发服务器
```

---

## 快速开始

### 环境要求
- Node.js `>= 18`（或 Bun `>= 1.1`）

### 安装与启动

在仓库根目录执行：

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器（默认监听 http://localhost:3000）
npm run dev
```

Windows 用户也可直接双击 `scripts/启动本地知识库.bat` 启动本地服务。

### 常用命令

| 命令 | 说明 |
| :--- | :--- |
| `npm run dev` | 启动 Vite 开发服务器（端口 `3000`） |
| `npm run build` | 执行 TypeScript 类型编译并打包生产产物至 `nihaisha-web/dist/` |
| `npm run lint` | 运行 TypeScript 全量类型校验（`tsc --noEmit`） |
| `npm run preview` | 预览生产构建产物（端口 `3000`） |

---

## 技术栈与设计规范

- **前端框架**：React 18 + TypeScript 5 + Vite 5
- **样式体系**：Tailwind CSS 3 + 自定义宋版雕版 CSS 原语（宣纸日间 / 玄墨夜间双主题）
- **数据可视化与图标**：Recharts、Lucide React、React Markdown (`remark-gfm`)
- **文档与规范索引**：
  - 前端子工程详情：`nihaisha-web/README.md`
  - 宋版视觉与组件设计规范：`nihaisha-web/docs/DESIGN_SYSTEM.md`
  - 主题设计技能约束：`nihaisha-web/skills/song-edition-theme/SKILL.md`
  - 免费部署上线指南：`docs/guides/【使用教程】免费一键部署上线指南.md`
