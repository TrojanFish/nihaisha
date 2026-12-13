---
name: song-edition-theme
description: Visual design system, sharp right-angle geometry, color tokens (parchment day + dark-ink night), spacing scale, typographic hierarchy, component format standards, CSS primitives, and dark-mode audit rules for the Ni Haisha TCM Study Web App (倪海厦经方书房). Read this skill before building, restyling, or auditing any page or component in nihaisha-web.
---

# Song-Edition Theme & Editorial System (`nihaisha-web`)

Always follow this design constitution when creating or editing UI inside `nihaisha-web/src/`. Full human-readable reference lives in `nihaisha-web/docs/DESIGN_SYSTEM.md`.

## 1. Visual Identity & Strict Right-Angle Geometry
- **Aesthetic**: Song-dynasty woodblock reading room & classical apothecary ledger (宋版雕版书房 + 汉唐临证案台).
- **Strict 0px Right-Angle Discipline (全面锐利直角)**:
  - **Every** `.song-sheet`, button, input, select, `<kbd>`, modal, drawer, loading indicator, `.vermilion-stamp`, `.ancient-seal`, and `.archival-tag` MUST use **0px sharp right-angle corners** (`border-radius: 0`; NEVER add `rounded`, `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-2xl`).
  - `rounded-full` is strictly limited to naturally circular glyphs ONLY: tiny live status dots (`w-1.5 h-1.5` / `w-2 h-2`) and Song copper coin glyphs (`w-7 h-7`).
- **Hairline Borders & Flat Elevation**: `1px` crisp ink rules (`border-[#D8C6A8]` / `divide-[#E8DBC5]`), near-zero shadows on page surfaces (only drawers/modals use `shadow-2xl`).
- **Anti-Patterns (Forbidden)**:
  - No rounded corners on buttons, tags, loading badges, search inputs, or toolbar controls.
  - No floating white SaaS cards (`bg-white rounded-2xl shadow-md`).
  - No yellow/amber rounded callout boxes (`bg-amber-50 border-amber-200 rounded-xl`) — ALWAYS use `.song-marginalia-note`.
  - No filled pill tabs (`rounded-full` / `rounded-lg bg-[#A6281D]` tab strips) — ALWAYS use bottom-underlined hairlined tabs (`border-b-2 border-[#A6281D] -mb-[1px]`).
  - Never add AI chat panels or deployment guide tabs.

## 2. Dual-Theme Token Table (`src/index.css`)
Theme toggles via `html.theme-ink`.

| Role | CSS Var | Parchment (Light) | Dark-Ink (`html.theme-ink`) |
| :--- | :--- | :--- | :--- |
| Page Canvas | `--bg-main` | `#F4EBD9` | `#16120E` |
| Secondary Fill | `--bg-secondary` | `#EFE4CE` | `#1E1914` |
| Reading Sheet | `--card-bg` | `#FBF6EB` | `#201A15` |
| Primary Rule | `--card-border` | `#D8C6A8` | `#3B3127` |
| Subtle Divider | `--card-border-subtle` | `#E8DBC5` | `#2F261E` |
| Primary Ink | `--text-main` | `#2A2016` | `#F2EAE0` |
| Muted Ink | `--text-muted` | `#5C4938` (mapped from `#6B5644`, `#8A7662` → `#6A5745`) | `#C6B7A2` |
| Vermilion Accent | `--accent` | `#A6281D` | `#E26D5E` / `#DC6456` |
| Celadon / Acupoint | `--green` | `#2C6A4F` | `#6CC29B` |
| Amber / Solar | `--gold` | `#B45309` | `#E3A857` |

## 3. Unified Spacing & Layout Rhythm (8px Grid)
Never improvise ad-hoc page padding (`py-5 sm:py-7`, `mb-7`, `mb-10`, `gap-7`, `p-6 sm:p-9 sm:pr-14`). Always use these exact spatial tokens:

| Slot | Canonical Class | Notes |
| :--- | :--- | :--- |
| **Interior Page Container** | `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8` | Mandatory across all interior pages |
| **Home Monograph Container** | `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-12 sm:space-y-14` | Front-page broadsheet rhythm (hero `song-frame py-7 sm:py-9`, `gap-8`) |
| **PageHeader Masthead** | `song-frame pt-5 pb-5 mb-8` | Rendered via `<PageHeader />` |
| **Mode / Category Tab Bar** | `flex items-center gap-5 sm:gap-6 mb-6 border-b border-[#D8C6A8] overflow-x-auto no-scrollbar` | Active tab: `border-b-2 border-[#A6281D] -mb-[1px]` |
| **Major Section Gap** | `mb-8` (32px) | Between stacked top-level `<section>` blocks |
| **Utility / Filter Strip Gap** | `mb-6` (24px) | Between toolbar/filter bars and content grid |
| **12-Col Split Workbench** | `grid grid-cols-1 lg:grid-cols-12 gap-8 items-start` | Left ledger `lg:border-r lg:border-[#D8C6A8] lg:pr-6` |
| **Primary `.song-sheet` (With Marginalia)** | `song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-6` | Main detail sheet (`BookReader` may use `space-y-8`). **NEVER add redundant inner `pr-0 xl:pr-5` or `mr-0 xl:mr-5` offsets**—`sm:pr-12` already clears the vertical marginalia. |
| **Primary `.song-sheet` (No Marginalia)** | `song-sheet p-6 sm:p-8 space-y-6` | Full-width calculation, chart, or diagnostic sheets |
| **Compact `.song-sheet` (Sub-panel / Tool)** | `song-sheet p-5 sm:p-6 space-y-4` (or `space-y-5`) | Secondary panels, notes drawer, side cards |
| **Song Hairline Ledger Card Grid** | `grid ... gap-px bg-[#D8C6A8] border border-[#D8C6A8]` | Cells use `bg-[#FBF6EB] p-5 sm:p-6 hover:bg-[#F4EBD9]/75`. Always prefer this symmetric 1px grid over `divide-x first:pl-0 last:pr-0`. |
| **Hairline Border Hierarchy** | Primary `#D8C6A8` vs Subtle `#E8DBC5` | Use `#D8C6A8` for outer frames, tab bars, column dividers, and grid hairlines; use `#E8DBC5` for internal section/list `divide-y` rules. |
| **Modal Shell & Sections** | Header `px-5 py-4 border-b border-[#D8C6A8] bg-[#F4EBD9]`, Body `p-6`, Footer `px-6 py-3.5 border-t border-[#D8C6A8]` | Sharp `0px` corners on `.song-sheet shadow-2xl` |

## 4. Dual-Script Typography & Title Scale (宋刻双体光学护眼 + 五级阶梯)
- **Webfont Architecture (`index.html` + `tailwind.config.js` + `src/index.css`)**:
  - **Display & Classical Reading (`font-serif`)**: `Noto Serif SC` loaded at **`wght@500;600;700` ONLY** (deliberately omitting thin `400` and jagged `SimSun`) so every serif glyph renders with balanced woodblock Medium (`500`) stroke weight at minimum (`:where(.font-serif, .font-classic) { font-weight: 500; }`).
  - **UI Controls, Metadata & Small Copy (`font-sans` / `≤12px`)**: `Noto Sans SC` (`wght@400;500;600;700`). Small UI elements using `font-serif` at `text-[10px]` / `text-[11px]` / `text-xs` automatically switch optically to `Noto Sans SC` (`500+`) in `src/index.css`, while `.vermilion-stamp`, `.ancient-seal`, `.vertical-marginalia`, `h1–h4`, and `≥14px` classical prose remain `Noto Serif SC`.
  - **Tabular Metrics & Codes (`font-mono`)**: `IBM Plex Mono` (`wght@400;500;600`) with `tabular-nums`.
  - **Optical Floor & Smoothing**: Never put `antialiased` on light-mode `<body>` (`-webkit-font-smoothing: antialiased` is restricted to `html.theme-ink` dark mode only, paired with `:where(html.theme-ink .font-serif):not(.vertical-marginalia) { letter-spacing: 0.015em; }`). `text-[10px]` is lifted optically to `11px` (`0.6875rem`).
- Maintain a disciplined ~1.25–1.33× visual step between heading levels. Never make an interior sheet `h3` the same size as the `PageHeader` `h2`.

| Tier | Role | Canonical Classes |
| :--- | :--- | :--- |
| **L0 Hero Display** | Home front-page `h1` only | `font-serif font-bold text-4xl sm:text-5xl lg:text-[54px] text-[#2A2016] leading-[1.15] tracking-tight` |
| **L1 Page Title** | `<PageHeader />` `h2` | `font-serif font-bold text-2xl sm:text-3xl text-[#2A2016] tracking-tight leading-snug` |
| **L1 Page Subtitle** | `<PageHeader />` description `<p>` | `text-xs sm:text-sm font-serif text-[#6B5644] leading-relaxed max-w-3xl` |
| **L2 Sheet / Entry Title** | Primary `h3` inside main `.song-sheet` or `ReferenceDrawer` | `font-serif font-bold text-xl sm:text-2xl text-[#2A2016] tracking-tight leading-snug` |
| **L3 Section / Modal Title** | Section headings, sub-bench titles, modal headers | `font-serif font-bold text-base sm:text-lg text-[#2A2016] leading-snug` |
| **L4 Field / Card Sub-Heading** | Inner sheet field titles (`原方组成`, `主治证候`) | `font-serif font-bold text-sm text-[#2A2016]` (or `text-xs font-serif font-bold text-[#6B5644] tracking-wider` for compact kickers) |
| **Classical Reading Prose** | Long-form texts, commentary, master insights inside `.song-sheet` | `text-sm sm:text-[15px] font-serif text-[#2A2016]` (`BookReader` defaults to `text-base sm:text-[17px]`; `.song-sheet` enforces CJK `line-height: 1.88`, `letter-spacing: 0.03em` day / `0.042em` night, and `hanging-punctuation: allow-end`) |
| **Secondary Copy / Subtitles** | Sheet sub-meta, list excerpts, helper text | `text-xs sm:text-sm font-serif text-[#6B5644] leading-relaxed` (or `text-xs`, rendered via crisp `Noto Sans SC` 500) |
| **Tabular Numbers & Codes** | Weights, dates, case IDs, `HT-XX`, hexagram indices | `font-mono tabular-nums` |

## 5. Standard Component & Control Formats
- **Toolbar / Secondary Button**: `px-2.5 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D] text-xs font-serif font-bold text-[#6B5644] hover:text-[#2A2016] transition-colors whitespace-nowrap` (0px radius).
- **Primary Action CTA Button**: `px-4 py-2 bg-[#A6281D] hover:bg-[#8F2016] text-[#FBF6EB] text-xs sm:text-sm font-serif font-bold transition-colors whitespace-nowrap` (0px radius).
- **Text / Select Input**: `px-3 py-2 border border-[#D8C6A8] bg-[#FBF6EB]` (or `bg-[#F4EBD9]/50`) `text-xs sm:text-sm font-serif text-[#2A2016] focus:outline-none focus:border-[#A6281D]` (0px radius).
- **`.vermilion-stamp`**: Carved stone seal (`padding: 2px 7px; font-size: 11px; letter-spacing: 0.1em; border: 1.5px solid #A6281D; box-shadow: inset 0 0 0 1px rgba(166,40,29,0.22); border-radius: 0;`). Only add `font-mono` for numeric IDs or explicit `w-8 h-8` for square emblem seals.
- **`.vertical-marginalia`**: Always `hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[#8A7662] opacity-60 select-none pointer-events-none`. Inside `.song-sheet`, CSS automatically supplies a `3.5rem` right gutter on `sm+`, a vertical spine hairline (`border-left`), and a miniature Song woodblock fishtail notch (`::before`).
- **`.song-kicker-mark`**: `6px × 6px` cinnabar woodblock square kicker (`.song-kicker-mark-jade` for celadon) used inside `.song-marginalia-note` headings instead of decorative SaaS icons (`Sparkles`, `Stethoscope`, `Info`).
- **`.song-fishtail-glyph` / `.song-fishtail-divider`**: Single-black-mouth Song woodblock fishtail ornament (`单黑鱼尾`) for section headers, `PageHeader` sub-kickers, and `Footer` colophon dividers.
- **`.song-wusilan`**: Ceremonial Song woodblock ruled-line frame (`乌丝栏`) synchronized with `2.15em` classical line-height for `BookReader` original text.
- **`.song-colophon-frame`**: Double-edged woodblock colophon tablet (`宋刻书末牌记`) used in `Footer`.
- **`.song-marginalia-note`**: `2.5px` vermilion left border, subtle top/bottom hairlines & warm parchment tint, `padding: 0.875rem 1.125rem 0.9375rem 1.25rem`, `line-height: 1.92`, `letter-spacing: 0.034em` (`0.045em` dark), and automatic `0.5rem` kicker-to-body breathing gap; use for Ni Haisha insights, pathogenesis notes, and classical takeaways.
- **Inline Cross-References**: `.annotated-entity` / `.annotated-entity-acu` (with `margin-inline: 0.07em` breathing room) or clickable formula/acupoint links calling `onOpenReference` (`ReferenceDrawer` 朱批浮笺).
- **Song-Edition Data Charts (`recharts`)**:
  - Wrap charts inside `.song-sheet p-6 sm:p-8 sm:pr-12 relative` with a framed hairline canvas (`border border-[#E8DBC5] bg-[#F4EBD9]/45 p-3 sm:p-4`).
  - Always read `const { theme } = useTheme()` (`theme === 'ink'`) to switch SVG stroke, axis, tick, dashed `<CartesianGrid strokeDasharray="3 3" vertical={false} />`, and custom tooltip colors dynamically between Parchment (`#A6281D`, `#2C6A4F`, `#2A2016`, `#B45309`, `#355C7D`, `#7C3A52`) and Dark-Ink (`#E26D5E`, `#6CC29B`, `#EDE4D4`, `#E3A857`, `#7EB2DD`, `#D48BA3`).
  - Custom `<Tooltip />` MUST have `borderRadius: 0`, crisp 1px border, serif labels, and `font-mono tabular-nums` metric values.

## 6. Dark-Mode & Right-Angle Audit Protocol
Before finishing ANY UI edit in `nihaisha-web/src/`:
1. **Zero-Radius Check**: Confirm no rounded stragglers were introduced on boxes/buttons/inputs:
   ```bash
   grep -rnIE 'rounded-(sm|md|lg|xl|2xl|3xl)|rounded[" ]' nihaisha-web/src/
   ```
   (Expected output: empty outside `src/index.css` zero-radius guardrails.)
2. **Duplicate Right-Offset Check**: Confirm no stale `pr-0 xl:pr-5` or `mr-0 xl:mr-5` remains inside `.song-sheet`:
   ```bash
   grep -rnE 'pr-0 xl:pr-5|mr-0 xl:mr-5' nihaisha-web/src/
   ```
3. **Dark-Mode Color Check**: Inspect all arbitrary hex/opacity utility classes:
   ```bash
   grep -rhEo '(hover:)?(bg|text|border|divide)-\[#[0-9A-Fa-f]+\](/[0-9]+)?' nihaisha-web/src/ | sort -u
   ```
4. Verify every light background (`bg-[#FBF6EB]*`, `bg-[#F4EBD9]*`, etc.), hover background, dark text, and border/divide class has an explicit `html.theme-ink` mapping in `nihaisha-web/src/index.css`.
5. Never use unmapped light hover classes like `hover:bg-emerald-50` — use `hover:bg-[#F4EBD9]` or `hover:bg-[#EFE4CE]` instead.
