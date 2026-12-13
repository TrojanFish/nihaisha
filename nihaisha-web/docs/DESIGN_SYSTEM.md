# 倪海厦经方书房 · 宋版雕版视觉规范（Design System）

本规范定义「倪海厦经方书房」前端界面的核心美学基准、双主题（宣纸日间 / 玄墨夜间）色彩体系、严格直角几何、间距体系、五级字号阶梯、组件原语与内页结构标准。**后续任何新页面、新组件拓展或样式重构，均须严格对照本文档与主题技能 `skills/song-edition-theme/SKILL.md` 校对。**

---

## 一、核心设计哲学

- **气质定位**：南宋雕版古籍书房 + 传统经方医馆案台（Museum-Editorial Monograph & Apothecary Ledger），而非通用 SaaS 仪表盘。
- **结构原则**：
  - **线框取代浮卡**：用极细墨线（`1px solid` / `divide-y`）和版心双栏横线（`.song-frame` / `.song-sheet`）划分层次，拒绝圆角卡片套卡片和弥散大阴影。
  - **全站锐利直角（`0px`）**：页面正文纸面、所有按钮、检索框、`<kbd>` 快捷键标、加载提示条、弹窗、抽屉、印章与标引一律采用 **0px 锐利直角边框**，仅天然圆形元素（极小状态圆点 `w-1.5 h-1.5` / `w-2 h-2` 与摇卦铜钱 `w-7 h-7`）保留 `rounded-full`。
  - **克制印记**：用朱砂方印（`.vermilion-stamp`）和朱砂左竖线（`.song-marginalia-note`）标示重点，禁止大面积高饱和彩色背景框（如黄色/粉色圆角警示卡）与彩色胶囊气泡。
  - **书房即参考**：所有内页统一「左细线名录 + 右宋版宣纸正文页」的双栏结构，并将专业术语（经方、汉唐丸散、穴位、64 卦）接入全局「朱批浮笺」（`ReferenceDrawer`）。

---

## 二、双主题色彩令牌（Color Tokens）

主题由 `html` 根元素的类控制：默认宣纸日间模式，添加 `html.theme-ink` 切换为玄墨夜间模式（全局定义位于 `src/index.css`）。

| 语义用途 | CSS 变量 | 宣纸日间（默认） | 玄墨夜间（`html.theme-ink`） | 典型使用场景 |
| :--- | :--- | :--- | :--- | :--- |
| 页面主纸底 | `--bg-main` | `#F4EBD9` | `#16120E` | 全局 `body`、柔和次级底色 |
| 较深宣纸底 | `--bg-secondary` | `#EFE4CE` | `#1E1914` | 悬停底色、表头底色、激活微底 |
| 正文纸面底 | `--card-bg` | `#FBF6EB` | `#201A15` | `.song-sheet`、顶部栏、二级导航条、按钮底 |
| 主分割细线 | `--card-border` | `#D8C6A8` | `#3B3127` | 栏间竖线、区块下划线、按钮描边 |
| 极细辅助线 | `--card-border-subtle` | `#E8DBC5` | `#2F261E` | 列表内 `divide-y`、页脚分割线 |
| 主墨正文色 | `--text-main` | `#2A2016` | `#F2EAE0` | 标题、原文、核心数据 |
| 辅助墨灰字 | `--text-muted` | `#5C4938`（`#8A7662` 自动加深至 `#6A5745`） | `#C6B7A2` | 副标题、索引号、释义说明（AA+ 对比度） |
| 朱砂核心强调 | `--accent` | `#A6281D` | `#E26D5E` / `#DC6456` | 当前选中下划线、印章、眉注竖线、核心按钮 |
| 青黛针灸/良效 | `--green` | `#2C6A4F` | `#6CC29B` | 针灸要穴、已掌握状态、医案转归 |
| 琥珀辅色 | `--gold` | `#B45309` | `#E3A857` | 辅助节气/象数标示 |

### 色彩使用铁律（防夜间漏底）
1. **优先使用规范色值或 CSS 变量**：不要随意发明新的十六进制色值或新的透明后缀（如 `bg-[#FBF6EB]/85`）。
2. **如果必须新增带透明度或新色值的 Tailwind 工具类**，必须同步检查 `src/index.css` 中 `html.theme-ink` 块是否已覆盖该类（特别是 `bg-[#...]/XX`、`hover:bg-...`、`text-[#...]`、`divide-[#...]`）。
3. **禁止使用未在暗墨模式映射的亮色悬停类**（例如 `hover:bg-emerald-50`、`hover:bg-amber-50`），统一改用 `hover:bg-[#F4EBD9]` 或 `hover:bg-[#EFE4CE]`。

---

## 三、统一间距与布局节律（8px 基准栅格）

禁止各页面自行发明不一致的外边距与内边距（如混用 `py-5 sm:py-7`、`mb-7`、`mb-10`、`gap-7`、`p-6 sm:p-10 sm:pr-14`）。所有页面必须遵守以下统一尺度：

| 结构位 | 统一类名 | 说明 |
| :--- | :--- | :--- |
| **内页外层容器** | `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8` | 全站所有内页统一上下留白 |
| **首页长卷容器** | `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-12 sm:space-y-14` | 首页专刊节律（头图 `song-frame py-7 sm:py-9`、栏距 `gap-8`） |
| **页头版心框（`PageHeader`）** | `song-frame pt-5 pb-5 mb-8` | 页头下方统一 `32px` 呼吸间距 |
| **模式 / 分类下划线 Tab 条** | `flex items-center gap-5 sm:gap-6 mb-6 border-b border-[#D8C6A8] overflow-x-auto no-scrollbar` | 激活态 `border-b-2 border-[#A6281D] -mb-[1px]` |
| **主区块纵向间距** | `mb-8`（32px） | 堆叠的主 `<section>` 之间统一间距 |
| **工具条 / 筛选栏下间距** | `mb-6`（24px） | 筛选栏与下方工作台之间 |
| **双栏工作台栏距** | `grid grid-cols-1 lg:grid-cols-12 gap-8 items-start` | 统一 `gap-8`，左栏配 `lg:border-r lg:border-[#D8C6A8] lg:pr-6` |
| **主展卷 `.song-sheet`（带竖排题签）** | `song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-6` | 右侧主正文页（典籍长文阅读可用 `space-y-8`）；**严禁在内部子区块重复叠加 `pr-0 xl:pr-5` / `mr-0 xl:mr-5`** |
| **主展卷 `.song-sheet`（无竖排题签）** | `song-sheet p-6 sm:p-8 space-y-6` | 通栏排盘、剂量折线图、配伍计算、自查台 |
| **紧凑型 `.song-sheet`（辅助/工具面）** | `song-sheet p-5 sm:p-6 space-y-4`（或 `space-y-5`） | 辅助分卷、笔记条、次级说明卡 |
| **宋版细线方格矩阵（多卡并列）** | `grid ... gap-px bg-[#D8C6A8] border border-[#D8C6A8]` | 单元格统一 `bg-[#FBF6EB] p-5 sm:p-6 hover:bg-[#F4EBD9]/75`，取代不对称的 `divide-x first:pl-0 last:pr-0` |
| **边界线条层级** | 主线 `#D8C6A8` / 辅线 `#E8DBC5` | 外框、Tab 下线、栏间竖线与方格细线用 `#D8C6A8`；内部段落与列表 `divide-y` 用 `#E8DBC5` |
| **弹窗标准内距** | 顶栏 `px-5 py-4 border-b bg-[#F4EBD9]`、内容 `p-6`、底栏 `px-6 py-3.5 border-t` | `.song-sheet shadow-2xl`，严格直角 |

---

## 四、宋刻双体光学字体方案与五级字号阶梯（Typography System）

### 1. 双体光学字体架构（拒绝细弱宋体伤眼）
- **标题与经典正文（`font-serif`）**：加载 `Noto Serif SC` **`500 / 600 / 700`**（刻意不加载极细的 `400` 字重，并彻底移除锯齿过细的 `SimSun` 回退），通过零优先级 `:where(.font-serif, .font-classic) { font-weight: 500; }` 确保所有宋版衬线字最低以饱满的 **500 中宋** 呈现，同时不干扰 `font-semibold` / `font-bold`。
- **界面控件与小号辅文（`font-sans` / `≤12px`）**：加载 `Noto Sans SC`（`400 / 500 / 600 / 700`）。全站 `10px–12px`（`text-[10px]` / `text-[11px]` / `text-xs`）的小号标签、按钮、辅助说明自动以光学清晰度更高的 `Noto Sans SC` 500 渲染（同时保留 `.vermilion-stamp`、`.ancient-seal`、`.vertical-marginalia`、`h1–h4` 与 `≥14px` 典籍正文为 `Noto Serif SC`），并将 `text-[10px]` 光学底线抬升至 `11px`（`0.6875rem`）。
- **等宽数字与编码（`font-mono`）**：加载 `IBM Plex Mono`（`400 / 500 / 600`）配 `tabular-nums`，克重、案号、穴位编号整齐清晰。
- **渲染防削细与夜间光学补偿**：宣纸日间模式禁止在 `<body>` 使用会削细中文笔画的 `antialiased`；仅在玄墨夜间模式（`html.theme-ink`）开启抗锯齿平滑，并附加 `0.015em` 衬线字距补偿与更明亮的墨色阶（主墨 `#F2EAE0` / 辅墨 `#C6B7A2`）。

### 2. 主副标题与五级字号阶梯
建立约 `1.25×–1.33×` 的严密字号梯度，**严禁内页右侧正文标题（`h3`）与页头主标题（`PageHeader` `h2`）同号抢主次**：

| 层级 | 语义角色 | 标准类名 |
| :--- | :--- | :--- |
| **L0 首页大标题** | 仅首页主视觉 `h1` | `font-serif font-bold text-4xl sm:text-5xl lg:text-[54px] text-[#2A2016] leading-[1.15] tracking-tight` |
| **L1 页面主标题** | `PageHeader` `h2` | `font-serif font-bold text-2xl sm:text-3xl text-[#2A2016] tracking-tight leading-snug` |
| **L1 页面副标题/导语** | `PageHeader` `<p>` | `text-xs sm:text-sm font-serif text-[#6B5644] leading-relaxed max-w-3xl` |
| **L2 正文卷首主标题** | 主 `.song-sheet` / 浮笺内 `h3` | `font-serif font-bold text-xl sm:text-2xl text-[#2A2016] tracking-tight leading-snug` |
| **L3 区块/案台/弹窗标题** | 分区标题、辅助案台、弹窗头 | `font-serif font-bold text-base sm:text-lg text-[#2A2016] leading-snug` |
| **L4 卷内分项小标题** | 原方组成、主治证候、按语标题 | `font-serif font-bold text-sm text-[#2A2016]`（紧凑字段标可用 `text-xs font-serif font-bold text-[#6B5644] tracking-wider`） |
| **经典正文与按语** | 典籍原文、心法讲解、病机分析 | `text-[15px] sm:text-base font-serif text-[#2A2016] leading-relaxed`（`BookReader` 默认中号 `text-base sm:text-[17px]`） |
| **副标题与辅助说明** | 元数据、列表摘要、说明文字 | `text-xs sm:text-sm font-serif text-[#6B5644]` 或 `text-xs`（小号自动切 `Noto Sans SC` 500） |
| **等宽数字与编号** | 克重、案号、`HT-XX`、卦序、时刻 | `font-mono tabular-nums` |

---

## 五、核心样式原语与标准控件格式

### 1. CSS 样式原语（定义于 `src/index.css`）

| 类名 | 视觉效果 | 适用场景 |
| :--- | :--- | :--- |
| `.song-frame` | 上粗下细双横线宋刻版心框 | 首页头图框架、`PageHeader` 栏头 |
| `.song-sheet` | 宋版双边乌丝栏（上 `2px` 墨线 + 内缩 `1px` 双栏细线）+ 柔和宣纸质感；内置中文行高 `1.88`、字距 `0.03em`（夜间 `0.042em`）、标题平衡字距 `0.028em` 与标点悬挂 | 所有内页正文区、处方笺、医案卷、温习笺 |
| `.song-marginalia-note` | 左侧 `2.5px` 朱砂竖线 + 上下极细框线与淡宣底色 + 规范内距（左 `20px` / 上下 `14–15px`）+ `1.92` 行高与 `0.5rem` 题注间距 | 倪海厦临床心法、条文按语、病机要点（**全面取代圆角黄框**） |
| `.vermilion-stamp` | 汉唐朱砂金石方印（`1.5px` 边框 + 内缩微刻双边阴影 + `0.1em` 印文字距 + `0px` 直角） | 页头印、案号、`HT-XX`、经络/卦序标 |
| `.vertical-marginalia` | `.song-sheet` 内自动配右侧 `3.5rem` 书耳留白、竖向版心分割线与顶部朱砂小鱼尾（`::before`） | `.song-sheet` 右上角静默竖排题签 |
| `.song-kicker-mark` | `6px × 6px` 朱砂/青黛木刻方点题记 | 取代 `.song-marginalia-note` 内的现代装饰图标（星芒/听诊器等） |
| `.song-fishtail-glyph` / `.song-fishtail-divider` | 宋刻版心单黑/朱砂鱼尾纹与分割线 | 页头副标、首页大节标题、页脚牌记分隔 |
| `.song-wusilan` | 宋刻乌丝栏双边行格（与 `2.15em` 经文行高严格对齐） | `BookReader` 经典原著经文可切换沉浸精读模式 |
| `.song-colophon-frame` | 宋刻书末牌记双边墨框 | `Footer` 藏书阁牌记落款 |
| `.annotated-entity` / `.annotated-entity-acu` | 朱砂/青黛点状下划线交互词（含 `0.07em` 左右留白，避免下划线粘连汉字笔画） | 原文/医案中可点击呼出 `ReferenceDrawer` 的经方/丸散/穴位 |
| `.archival-tag` | 0px 直角细线典籍标引 | 少量元数据标签（优先用 `·` 分隔纯文字，非必要不套框） |

### 2. 控件格式规范（全部 0px 直角）
- **工具栏 / 次级按钮**：`px-2.5 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D] text-xs font-serif font-bold text-[#6B5644] hover:text-[#2A2016] transition-colors whitespace-nowrap`。
- **主操作 CTA 按钮**：`px-4 py-2 bg-[#A6281D] hover:bg-[#8F2016] text-[#FBF6EB] text-xs sm:text-sm font-serif font-bold transition-colors whitespace-nowrap`。
- **输入框 / 下拉选择框**：`px-3 py-2 border border-[#D8C6A8] bg-[#FBF6EB]`（或 `bg-[#F4EBD9]/50`）`text-xs sm:text-sm font-serif text-[#2A2016] focus:outline-none focus:border-[#A6281D]`。

### 3. 宋版数据图表规范（Recharts 双主题）
- **外框容器**：图表承载于标准 `.song-sheet p-6 sm:p-8 sm:pr-12 relative` 内，画布区用 `border border-[#E8DBC5] bg-[#F4EBD9]/45 p-3 sm:p-4` 勾勒细线图框。
- **双主题配色**：必须通过 `useTheme()` 感知 `theme === 'ink'`，同步切换 SVG 折线、坐标轴、虚线网格（`<CartesianGrid strokeDasharray="3 3" vertical={false} />`）与自定义悬浮笺色板（日间 `#A6281D / #2C6A4F / #2A2016 / #B45309 / #355C7D / #7C3A52`，夜间 `#E26D5E / #6CC29B / #EDE4D4 / #E3A857 / #7EB2DD / #D48BA3`）。
- **悬浮提示笺（Tooltip）**：强制 `borderRadius: 0` 直角细线宣纸卡片，标题与药名使用衬线体，克重数值使用 `font-mono tabular-nums`。

---

## 六、禁止反模式（Anti-Patterns）

- ❌ 在按钮、输入框、加载条、图表 Tooltip、弹窗或标引上残留 `rounded` / `rounded-sm` / `rounded-md` / `rounded-lg` / `rounded-xl` / `rounded-2xl`。
- ❌ 在纸面上再套一层圆角白卡（`bg-white rounded-2xl shadow-md`）。
- ❌ 在 `.song-sheet p-6 sm:p-8 sm:pr-12` 内部子区块重复书写 `pr-0 xl:pr-5` 或 `mr-0 xl:mr-5` 造成桌面端右侧双重缩进。
- ❌ 用黄色圆角警告框（`bg-amber-50 border-amber-200 rounded-xl`）放倪师心法或按语——一律改用 `.song-marginalia-note`。
- ❌ 用实心红/绿胶囊按钮（`rounded-full bg-[#A6281D]`）做标签页切换——一律改用底部朱砂细线 Tab。
- ❌ 让内页右侧 `h3` 标题使用 `text-2xl sm:text-3xl` 与 `PageHeader` `h2` 同号竞争，或随意混用 `py-5 sm:py-7` / `mb-7` / `p-6 sm:p-10 sm:pr-14` 等非标准间距。
- ❌ 在页面里添加 AI 聊天框、系统日志、状态徽章或「部署上线」等无关入口。
- ❌ 仅在日间模式验证就提交——任何新页面与图表必须在 `html.theme-ink` 下逐项核查。

---

## 七、新增页面 / 改造验收清单（Checklist）

- [ ] 顶部使用统一 `PageHeader`（`mb-8`），页面外层容器为 `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8`。
- [ ] 全页零圆角残留（除天然圆形状态点与铜钱外，无 `rounded*` 类）。
- [ ] `.song-sheet` 严格归入「主展卷 `p-6 sm:p-8 sm:pr-12`」或「紧凑面 `p-5 sm:p-6`」两档，内部无冗余 `pr-0 xl:pr-5` / `mr-0 xl:mr-5`，竖排题签样式统一。
- [ ] 多卡网格统一采用 `gap-px bg-[#D8C6A8] border border-[#D8C6A8]` 宋版细线方格，外框 `#D8C6A8`、内线 `#E8DBC5` 层次分明。
- [ ] 标题字号严格遵守 L1（`2xl/3xl`）→ L2（`xl/2xl`）→ L3（`base/lg`）→ L4（`sm`）梯度，主副标题行高、字距与衬线字体统一。
- [ ] 一级/二级 Tab 采用细线下划线激活态，无彩色胶囊或圆角堆积按钮。
- [ ] 正文区使用 `.song-sheet`，按语/心法使用 `.song-marginalia-note`，经方/丸散/穴位接入 `onOpenReference`。
- [ ] Recharts 图表接入 `useTheme()` 双主题色板与 `0px` 直角自定义 Tooltip。
- [ ] 切换至**玄墨夜间模式（`html.theme-ink`）**核查无残留亮底、无低对比度文字、无刺眼白闪悬停态。
