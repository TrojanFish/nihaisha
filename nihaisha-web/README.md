# nihaisha-web · 倪海厦经方书房前端应用

本目录为「倪海厦经方书房」前端单页应用（SPA），基于 **React 18 + TypeScript + Vite 5 + Tailwind CSS 3 + Recharts** 构建，采用离线优先架构（内置完整典籍语料与 PWA Service Worker）。

---

## 源码目录结构

```text
nihaisha-web/
├── docs/
│   └── DESIGN_SYSTEM.md             # 宋版雕版视觉规范与验收清单
├── skills/
│   └── song-edition-theme/
│       └── SKILL.md                 # 主题开发约束（直角、间距、五级字号、暗墨审计、Recharts 配色）
├── public/
│   ├── assets/images/               # 铜人多视角经络解剖底图（正/背/头/手/足）
│   ├── manifest.json                # PWA 应用清单
│   └── sw.js                        # 离线缓存 Service Worker
├── src/
│   ├── main.tsx                     # React 挂载入口
│   ├── App.tsx                      # 全局 Provider、三境路由与懒加载错误边界
│   ├── index.css                    # 宣纸/玄墨双主题变量、宋版原语与暗黑模式样式映射
│   ├── context/
│   │   ├── ThemeContext.tsx         # 双主题状态管理（parchment / ink）
│   │   └── LanguageContext.tsx      # 简繁切换上下文
│   ├── components/                  # 页面模块与通用 UI 原语（共 32 个组件）
│   ├── data/                        # 结构化中医药与易学数据 + corpus/（11 份全本典籍 JSON）
│   └── utils/                       # 纯前端业务与推演引擎（共 10 个模块）
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## 核心模块速览

### 布局与全局交互
- `Navbar.tsx` / `SpaceSubNav.tsx` / `MobileBackBar.tsx` / `Footer.tsx`：顶栏三境主导航、二级子导航与移动端返回栏
- `PageHeader.tsx`：全站统一宋刻版心页头（L1 主副标题与朱砂方印）
- `GlobalSearchModal.tsx`：全站跨典籍/经方/医案/穴位/卦象即时检索（`Cmd/Ctrl + K`）
- `ReferenceDrawer.tsx` / `AnnotatedText.tsx`：右侧滑出「朱批浮笺」与行内实体锚点
- `BookmarkButton.tsx` / `StudyBackupModal.tsx` / `ExportCardModal.tsx`：书签收藏、本地数据导入导出与宣纸卡片打印

### 业务功能页
- **首页与研经**：`HomeMonograph.tsx`、`BookReader.tsx`、`ClassicRecitationBar.tsx`、`MarkdownRenderer.tsx`、`StudyFlashcards.tsx`
- **临证与本草**：`FormulaMatcher.tsx`、`DosageConverter.tsx`、`HistoricalDosageChart.tsx`、`HerbSafetyModal.tsx`、`ClinicalCases.tsx`、`HanTangCatalog.tsx`、`AcupunctureAtlas.tsx`、`HumanBodyMap.tsx`、`bronzeFigurePlates.tsx`、`HealthAssessment.tsx`
- **天时与象数**：`MeridianClock.tsx`、`ShichenDial.tsx`、`SolarTermsHealth.tsx`、`HexagramMatrix.tsx`、`TianjiCalculator.tsx`、`FengShuiCompass.tsx`

### 纯前端计算与推演引擎 (`src/utils/`)
- `herbSafetyEngine.ts`：十八反 / 十九畏实时配伍冲突扫描
- `meridianOpenEngine.ts` / `timeContext.ts`：十二时辰、干支历象与二十四节气实时推算
- `ichingEngine.ts` / `ziweiEngine.ts`：京房纳甲八宫、六亲六神、动爻变卦与紫微排盘引擎
- `classicalAudio.ts`：Web Audio API 合成开卷玉磬、句读拍板与五声古琴伴读音效
- `chineseConverter.ts` / `pinyin.ts`：简繁转换与拼音检索支持
- `navigation.ts` / `studyProgress.ts`：Hash 路由解析、最近阅读与复习进度持久化

---

## 开发与构建命令

可在仓库根目录或本目录下运行：

```bash
# 本地开发（监听 0.0.0.0:3000）
npm run dev

# TypeScript 类型检查
npm run lint

# 生产构建（输出至 dist/）
npm run build

# 预览生产构建
npm run preview
```

---

## 视觉开发规范提醒

修改或新增任何页面组件前，请先查阅：
1. [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md) — 完整设计体系与新增页面验收清单
2. [`skills/song-edition-theme/SKILL.md`](./skills/song-edition-theme/SKILL.md) — 严格 `0px` 直角规范、8px 间距标尺、五级字号阶梯、宋版细线方格矩阵与 Recharts 双主题配色规范
