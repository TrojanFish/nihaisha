# `nihaisha-web` — Frontend Application

**English** | [Root README (EN)](../README.md) | [简体中文](../README.zh-CN.md) | [繁體中文](../README.zh-TW.md) | [日本語](../README.ja.md) | [한국어](../README.ko.md)

This directory contains the offline-first Single Page Application (SPA) for **Ni Haisha Classical Formula Studio**, built with **React 18, TypeScript 5, Vite 5, Tailwind CSS 3, and Recharts**.

---

## Directory Structure

```text
nihaisha-web/
├── docs/
│   └── DESIGN_SYSTEM.md             # Song-edition visual design system & QA checklist
├── skills/
│   └── song-edition-theme/
│       └── SKILL.md                 # Theme rules (0px corners, 8px scale, ink mode, Recharts)
├── public/
│   ├── assets/images/               # Multi-view Bronze Figure anatomical plates
│   ├── manifest.json                # PWA manifest
│   └── sw.js                        # Offline caching Service Worker
├── tests/
│   └── coreEngines.test.ts          # 19-test / 183-assertion Bun unit test suite
├── src/
│   ├── main.tsx                     # React entry point
│   ├── App.tsx                      # Root providers, Three-Realm hash routing & error boundary
│   ├── index.css                    # Parchment & Pine-Soot Ink semantic CSS variables
│   ├── context/
│   │   ├── ThemeContext.tsx         # Dual-theme state (parchment / ink)
│   │   └── LanguageContext.tsx      # Simplified / Traditional Chinese text toggle
│   ├── components/                  # 40 top-level components + iching/ studio (5 modules)
│   ├── data/                        # Structured TCM/I-Ching datasets + 11 full-text JSON corpora
│   └── utils/                       # 13 pure client-side engines & state utilities
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Core Modules

### Navigation & Global Overlays
- `Navbar.tsx`, `SpaceSubNav.tsx`, `MobileBackBar.tsx`, `Footer.tsx`: Three-Realm top navigation, secondary sub-navigation, mobile bar, and archival colophon.
- `PageHeader.tsx`: Unified Song-edition page header with typography hierarchy and vermilion seal.
- `GlobalSearchModal.tsx` & `KeyboardShortcutsModal.tsx`: Cross-corpus instant search (`Cmd/Ctrl + K`) and keyboard shortcuts cheat sheet.
- `ReferenceDrawer.tsx` & `AnnotatedText.tsx`: Slide-over Vermilion Reference Drawer and inline entity hyperlinking.
- `BookmarkButton.tsx`, `StudyBackupModal.tsx`, `ExportCardModal.tsx`, `OfflineIndicator.tsx`, `PWAInstallButton.tsx`: Bookmarks, `NI-SYNC-V1` backup/restore, printable parchment cards, and PWA status.

### Study Hall (`研经书房`)
- `HomeMonograph.tsx`: Live archival dashboard with quick-entry specialty halls and study telemetry.
- `BookReader.tsx` & `MarkdownRenderer.tsx`: 13-book classical corpus reader with margin annotations.
- `BencaoAtlas.tsx`: 104 structured *Shennong Bencao Jing* herbs and 16 classic paired herbs.
- `StudyFlashcards.tsx`: SM-2 spaced repetition review decks.

### Clinical Desk (`临证案台`)
- `FormulaMatcher.tsx`, `HerbMatrixExplorer.tsx`, `HerbPharmacologyTooltip.tsx`: 143 classical formulas, reverse herb lookup, 3-formula side-by-side matrix, and portal-rendered modern pharmacology & literature citation popovers (68 covered herbs).
- `TransmissionAtlas.tsx`: Six-Meridian disease progression, Five-Element preventive medicine, and emergency decision trees.
- `DiagnosticsAtlas.tsx`: Zhongjing pulse waveforms, 9-zone abdominal palpation, and thoracic spinal tenderness markers.
- `ClinicalCases.tsx` & `HanTangCatalog.tsx`: 1,257 Han-Tang clinical cases (with Blind Prescription Practice) and `HT-01`–`HT-100` patent formulas.
- `DosageConverter.tsx`, `HistoricalDosageChart.tsx`, `HerbSafetyModal.tsx`, `HealthAssessment.tsx`: Han-dynasty dosage conversion, Recharts historical dosage chart, 18-Incompatibilities/19-Antagonisms scanner, and Six Health Standards self-check.

### Cosmic & Acupoint Arts (`天时象数`)
- `AcupunctureAtlas.tsx`, `AcupointPairingStudio.tsx`, `HumanBodyMap.tsx`, `bronzeFigurePlates.tsx`: 169 acupoints, interactive Bronze Figure plates, and five classical point-pairing calculators.
- `HexagramMatrix.tsx` & `iching/*` (`DivinationRitualStudio`, `HexagramAtlasMatrix`, `NajiaMnemonicSheet`, `DivinationArchivePanel`, `YaoSublimationParticles`): 64 hexagrams, Najia cheat sheet, coin/plum-blossom rituals, and divination journal.
- `TianjiCalculator.tsx`, `XiangfaAtlas.tsx`, `FengShuiCompass.tsx`, `MeridianClock.tsx`, `ShichenDial.tsx`, `SolarTermsHealth.tsx`: Ziwei Doushu flying stars, Xiangfa diagnostics, Yangzhai Feng Shui, 12-Shichen meridian open points, and 24 Solar Terms.

### Pure Client-Side Engines (`src/utils/`)
- `herbIndex.ts` & `herbSafetyEngine.ts`: Canonical herb normalization, reverse lookup index, comparison matrix builder, and 18-Incompatibilities / 19-Antagonisms conflict scanner.
- `ichingEngine.ts` & `ichingSoundEngine.ts`: Jing Fang Eight-Palace Najia, moving-line Five-Element evaluation, and subtle ritual sound cues.
- `ziweiEngine.ts`: Lunar calendar conversion, Four Pillars, 12-palace Ziwei chart, star brightness, 6 malefics, Daxian/Xiaoxian/Liunian transit, and Palace Flying Sihua.
- `meridianOpenEngine.ts` & `timeContext.ts`: Xu Feng Najia, Linggui Bafa open-point calculations, and live solar/shichen context.
- `studyProgress.ts`, `navigation.ts`, `corpusSearch.ts`, `chineseConverter.ts`, `pinyin.ts`, `useBodyScrollLock.ts`: SM-2 scheduler, `NI-SYNC-V1` sync serializer, hash router, and search utilities.

---

## Development & Testing

```bash
# Development server (0.0.0.0:3000)
npm run dev

# Static TypeScript type check
npm run lint

# Production build (outputs to dist/)
npm run build

# Preview production build
npm run preview

# Run unit tests
bun test tests/coreEngines.test.ts
```

---

## Visual Design Guidelines

Before adding or modifying UI components, review:
1. [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md) — Complete Song-edition design architecture & QA checklist.
2. [`skills/song-edition-theme/SKILL.md`](./skills/song-edition-theme/SKILL.md) — Strict `0px` right angles, 8px spacing rhythm, semantic dual-theme tokens, and Recharts palette rules.
