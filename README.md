<div align="center">

# Ni Haisha Classical Formula Studio
### Digital Knowledge Base of *Renji* (Human Classics), *Tianji* (Heavenly Arts), and *Diji* (Clinical Legacy)

**English** | [简体中文](./README.zh-CN.md) | [繁體中文](./README.zh-TW.md) | [日本語](./README.ja.md) | [한국어](./README.ko.md)

*An offline-first classical Traditional Chinese Medicine (TCM) study & clinical reference workspace inspired by Southern Song woodblock print aesthetics.*

</div>

---

> **Academic Disclaimer**: This project is created strictly for classical Chinese medicine textual research, historical study, and cultural preservation. Clinical diagnosis and herbal prescribing must always be performed under the guidance of a licensed healthcare practitioner.

---

## Archive Scale at a Glance

| Domain | Structured Content |
| :--- | :--- |
| **Classical Canons** | **13** structured classics (*Renji* Five Classics, *Tianji* Three Arts, *Diji* legacy notes, *Zhongjing Heart Method*, Han-Tang formula lectures; 11 full-text corpus JSON volumes) |
| **Classical Formulas** | **143** deduplicated *Shanghan Lun* & *Jingui Yaolue* formulas with Six-Meridian differentiation, herb matrices, and Han-dynasty dosage conversion |
| **Shennong Bencao** | **104** structured *Shennong Bencao Jing* herbs (Superior / Middle / Inferior grades) + **16** classic paired herb combinations |
| **Modern Pharmacology** | **68** high-frequency classical herbs with active chemical constituents, pharmacological mechanisms, decoction/toxicology notes, and peer-reviewed / Pharmacopoeia citations |
| **Han-Tang Formulas** | **100** Han-Tang patent formulas (`HT-01` – `HT-100`) mapped to classical prototypes and clinical cases |
| **Clinical Cases** | **1,257** real Florida Han-Tang clinical cases with Blind Prescription Practice mode |
| **Acupuncture Atlas** | **169** structured acupoints (5-Shu, Yuan-Luo, Back-Shu, Front-Mu, Xi-Cleft, Eight Confluent, and Ni Haisha clinical extraordinary points) |
| **I Ching & Cosmic Arts** | **64** hexagrams (Jing Fang Najia, Six Relations, Six Spirits), **Ziwei Doushu** flying-star engine, **Xiangfa** diagnostics, **Yangzhai Feng Shui**, **12** Shichen Meridian Clock, and **24** Solar Terms |

---

## Core Architecture (Three Realms)

### I. Study Hall (`研经书房`)
- **Classical Canon Reader (`BookReader`)**: Full-text study of 13 canonical works with volume/chapter navigation, inline entity hyperlinks to the Vermilion Reference Drawer, personal margin notes, and one-click Simplified/Traditional Chinese conversion.
- **Shennong Bencao Atlas (`BencaoAtlas`)**: Browse 104 structured herbs across Superior, Middle, and Inferior grades with taste/nature profiles, processing (*paozhi*), clinical dosage guidance, and 16 classic paired herb synergies.
- **Spaced Repetition Flashcards (`StudyFlashcards`)**: Built-in **SM-2** spaced repetition engine turning bookmarks, formulas, herbs, and acupoints into scheduled review decks, backed by local `NI-SYNC-V1` transfer codes and JSON backup/restore (`StudyBackupModal`).

### II. Clinical Desk (`临证案台`)
- **Six-Meridian Differentiation & Reverse Herb Matrix (`FormulaMatcher` / `HerbMatrixExplorer`)**:
  - Symptom-based Six-Meridian lookup, classical differential comparison, and side-by-side 3-formula herb addition/subtraction matrix.
  - **Reverse Herb Lookup** with canonical herb synonym normalization and interactive **Modern Pharmacology Floating Annotations (`HerbPharmacologyTooltip`)** displaying active compounds, molecular targets, decoction/safety precautions, and literature citations on hover or click-to-pin.
- **Six-Meridian Transmission & Preventive Medicine (`TransmissionAtlas`)**: Interactive Six-Meridian disease progression map, Five-Element preventive transmission rules, and critical-condition clinical decision trees.
- **Pulse, Abdominal & Thoracic Diagnostics (`DiagnosticsAtlas`)**: Zhongjing pulse waveform reference, 9-zone abdominal palpation map, and thoracic spinal tenderness diagnostic markers.
- **Han-Tang Clinical Case Archive (`ClinicalCases`)**: Searchable database of 1,257 real clinical records featuring **Blind Prescription Practice** (formulate your own diagnosis before revealing the original prescription) and printable parchment cards.
- **Han-Tang 100 Formulas (`HanTangCatalog`)**: Complete catalog of `HT-01` through `HT-100` linked directly to classical formulas and matching clinical cases.
- **Dosage Converter & Herb Safety (`DosageConverter` / `HistoricalDosageChart` / `HerbSafetyModal`)**:
  - Dual conversion between Ni Haisha's clinical rule (`1 Liang = 1 Qian = 3g`) and Eastern Han archaeological weights (`1 Liang ≈ 15.625g`), plus a custom formula builder with real-time **18 Incompatibilities & 19 Antagonisms** conflict scanning.
  - Interactive **Recharts Historical Dosage Evolution Chart** comparing classical herb weights from the Eastern Han through Tang, Song, Ming, Qing, and modern clinical practice.
- **Six Health Standards Self-Check (`HealthAssessment`)**: Structured evaluation based on Ni Haisha's Ten Questions and Six Golden Health Standards with local history tracking.

### III. Cosmic & Acupoint Arts (`天时象数`)
- **Bronze Figure Acupuncture Atlas & Pairing Studio (`AcupunctureAtlas` / `AcupointPairingStudio` / `HumanBodyMap`)**: Multi-view anatomical plates covering 169 points, safe needling angles, and five interactive classical pairing studios (Five-Shu Mother-Child Tonification/Sedation, Shu-Mu, Yuan-Luo, Xi-Cleft, and Eight Confluent points).
- **I Ching 64-Hexagram Najia Matrix (`HexagramMatrix` & `iching/*`)**: Complete Jing Fang Eight-Palace Najia table, Six Relations/Six Spirits quick-reference modal (`NajiaMnemonicSheet`), Three-Coin & Plum Blossom divination rituals, multi-moving-line transformations (`Base → Mutual → Changed`), and a persistent Divination Archive with outcome tracking.
- **Ziwei Doushu & Four Pillars Engine (`TianjiCalculator` / `ziweiEngine`)**: Full 12-palace chart calculation with star brightness (*Miao/Wang/Ping/Xian*), all 6 malefic stars, Daxian / Xiaoxian / Liunian transit projection, Palace Flying Sihua (*Lu/Quan/Ke/Ji*), and saved chart profiles.
- **Xiangfa & Visual Diagnostics (`XiangfaAtlas`)**: Twelve Facial Palaces, Five-Color prognosis indicators, palm lines, and character-divination references.
- **Yangzhai Feng Shui Compass (`FengShuiCompass`)**: Eight-Mansions directional compass, Nine-Palace Bagua mapping, family role alignment checks, and saved floorplan evaluations.
- **Meridian Clock & 24 Solar Terms (`MeridianClock` / `SolarTermsHealth`)**: Real-time 12-Shichen active meridian dial with Xu Feng Najia & Linggui Bafa open-point calculation, alongside live Solar Term countdowns and seasonal regimen guidance.

### Global Experience
- **Dual Song-Edition Themes**: Instant switch between **Parchment Day** and **Pine-Soot Ink Night** (`html.theme-ink`), crafted with strict `0px` sharp right angles, hairline ink rules, and high-contrast semantic tokens.
- **Global Cross-Corpus Search (`Cmd / Ctrl + K`)** & **Vermilion Reference Drawer (`ReferenceDrawer`)**: Click any formula, herb, acupoint, or hexagram anywhere in the app to inspect full clinical context without losing your place.
- **Offline-First & Private**: 100% local `localStorage` persistence with PWA Service Worker caching, zero external backend requirements, and portable `NI-SYNC-V1` backup codes.

---

## Project Structure

```text
.
├── README.md                              # English documentation (primary)
├── README.zh-CN.md                        # Simplified Chinese documentation
├── README.zh-TW.md                        # Traditional Chinese documentation
├── README.ja.md                           # Japanese documentation
├── README.ko.md                           # Korean documentation
├── package.json                           # Workspace root configuration
├── bun.lock                               # Lockfile
├── nihaisha-web/                          # Frontend SPA (React 18 + Vite 5 + TS + Tailwind)
│   ├── README.md                          # Frontend architecture & developer guide
│   ├── docs/DESIGN_SYSTEM.md              # Song-edition visual design specification
│   ├── skills/song-edition-theme/SKILL.md # Theme design system constraints
│   ├── public/                            # PWA manifest, Service Worker & anatomical plates
│   ├── tests/coreEngines.test.ts          # Automated engine & dataset unit test suite
│   └── src/
│       ├── App.tsx                        # Top-level routing, Three-Realm nav & drawers
│       ├── index.css                      # Dual-theme semantic CSS variables & primitives
│       ├── components/                    # 40+ feature modules, atlases & iching/ studio
│       ├── context/                       # ThemeContext (parchment/ink) & LanguageContext
│       ├── data/                          # Structured TCM/I-Ching datasets + 11 corpus JSONs
│       └── utils/                         # 13 pure client-side calculation & sync engines
├── docs/                                  # Deployment guides & supplementary study notes
├── library/                               # Archival classical texts & lecture transcripts
└── scripts/                               # Local quick-start helper scripts
```

---

## Getting Started

### Prerequisites
- Node.js `>= 18` or Bun `>= 1.1`

### Installation & Local Development

Run from the repository root:

```bash
# 1. Install dependencies
npm install

# 2. Start the local dev server (http://localhost:3000)
npm run dev
```

Windows users can also double-click `scripts/启动本地知识库.bat` to launch the local workspace.

### Common Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server on port `3000` |
| `npm run build` | Run TypeScript type check and production build into `nihaisha-web/dist/` |
| `npm run lint` | Run full TypeScript static type validation (`tsc --noEmit`) |
| `npm run preview` | Preview the production bundle on port `3000` |
| `bun test nihaisha-web/tests/coreEngines.test.ts` | Run the automated engine & dataset integrity test suite (19 tests / 183 assertions) |

---

## Tech Stack & Documentation Index

- **Frontend**: React 18, TypeScript 5, Vite 5
- **Styling**: Tailwind CSS 3 + custom Southern Song woodblock CSS design system
- **Visualization & Markdown**: Recharts, Lucide React, React Markdown (`remark-gfm`)
- **Testing & PWA**: Bun Test, Vite PWA / Service Worker
- **Further Reading**:
  - Frontend Sub-Package Guide: [`nihaisha-web/README.md`](./nihaisha-web/README.md)
  - Visual Design Specification: [`nihaisha-web/docs/DESIGN_SYSTEM.md`](./nihaisha-web/docs/DESIGN_SYSTEM.md)
  - Theme Design Constraints: [`nihaisha-web/skills/song-edition-theme/SKILL.md`](./nihaisha-web/skills/song-edition-theme/SKILL.md)
  - Free Deployment Guide (Chinese): [`docs/guides/【使用教程】免费一键部署上线指南.md`](./docs/guides/【使用教程】免费一键部署上线指南.md)
