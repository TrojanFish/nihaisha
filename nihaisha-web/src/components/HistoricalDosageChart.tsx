import React, { useState, useMemo } from 'react';
import { TrendingDown, Layers, Check } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

type ChartViewMode = 'herbs' | 'unit';
type HerbKey = 'banxia' | 'fuling' | 'mahuang' | 'fuzi' | 'guizhi' | 'shigao';

interface HerbSeriesMeta {
  key: HerbKey;
  name: string;
  ancientMeasure: string;
  classicFormula: string;
  hanGrams: number;
  clinicalGrams: number;
  clinicalNote: string;
  lightColor: string;
  darkColor: string;
  strokeDasharray?: string;
}

const HERB_SERIES: HerbSeriesMeta[] = [
  {
    key: 'banxia',
    name: '生半夏',
    ancientMeasure: '半升（约合四两）',
    classicFormula: '小柴胡汤 / 小青龙汤',
    hanGrams: 60.0,
    clinicalGrams: 15.0,
    clinicalNote: '汉代半升干品约60g；倪师临床生半夏常用3~5钱（9~15g），必配生姜以制其戟喉之毒。',
    lightColor: '#A6281D',
    darkColor: '#E26D5E',
  },
  {
    key: 'fuling',
    name: '茯苓',
    ancientMeasure: '四两',
    classicFormula: '苓桂术甘汤',
    hanGrams: 62.5,
    clinicalGrams: 12.0,
    clinicalNote: '淡渗利水重镇心下水饮，汉代四两折合62.5g；现代实战直换四钱（12g），重证可用至五钱。',
    lightColor: '#2C6A4F',
    darkColor: '#6CC29B',
  },
  {
    key: 'mahuang',
    name: '麻黄',
    ancientMeasure: '三两',
    classicFormula: '麻黄汤 / 葛根汤',
    hanGrams: 46.9,
    clinicalGrams: 9.0,
    clinicalNote: '开毛孔发汗峻药，须先煮去上沫；倪师常规三两直换三钱（9g），大青龙汤六两可用至五~六钱。',
    lightColor: '#2A2016',
    darkColor: '#EDE4D4',
  },
  {
    key: 'fuzi',
    name: '生附子',
    ancientMeasure: '一枚（破八片）',
    classicFormula: '四逆汤 / 真武汤',
    hanGrams: 20.0,
    clinicalGrams: 9.0,
    clinicalNote: '清代以后慎用轻投致效力偏弱；倪师重用棉布包先煎，常证三钱（9g）起，危证可渐加至一两（30g）。',
    lightColor: '#B45309',
    darkColor: '#E3A857',
    strokeDasharray: '5 3',
  },
  {
    key: 'guizhi',
    name: '桂枝',
    ancientMeasure: '五两',
    classicFormula: '桂枝加桂汤',
    hanGrams: 78.1,
    clinicalGrams: 15.0,
    clinicalNote: '桂枝汤原量三两（今9g），奔豚桂枝加桂汤重用五两（今15g），温壮心阳以下降肾气。',
    lightColor: '#355C7D',
    darkColor: '#7EB2DD',
  },
  {
    key: 'shigao',
    name: '生石膏',
    ancientMeasure: '半斤（八两）',
    classicFormula: '越婢汤 / 竹叶石膏汤',
    hanGrams: 125.0,
    clinicalGrams: 24.0,
    clinicalNote: '矿物重质须碎绵裹先煎；阳明大热白虎汤一斤（十六两），临床每以一两至三两（30~90g）顿折热势。',
    lightColor: '#7C3A52',
    darkColor: '#D48BA3',
    strokeDasharray: '3 3',
  },
];

interface EraHerbPoint {
  era: string;
  shortEra: string;
  standardNote: string;
  banxia: number;
  fuling: number;
  mahuang: number;
  fuzi: number;
  guizhi: number;
  shigao: number;
}

const HERB_EVOLUTION_DATA: EraHerbPoint[] = [
  {
    era: '东汉·仲景原秤',
    shortEra: '东汉',
    standardNote: '出土东汉权衡考证：1斤=250g，1两≈15.625g（一剂三服）',
    banxia: 60.0,
    fuling: 62.5,
    mahuang: 46.9,
    fuzi: 20.0,
    guizhi: 78.1,
    shigao: 125.0,
  },
  {
    era: '魏晋·陶弘景',
    shortEra: '魏晋',
    standardNote: '《本草经集注》承古制略轻：1两≈13.9g',
    banxia: 52.0,
    fuling: 55.6,
    mahuang: 41.7,
    fuzi: 18.0,
    guizhi: 69.5,
    shigao: 111.2,
  },
  {
    era: '唐代·孙思邈药秤',
    shortEra: '唐代',
    standardNote: '《千金方》依神农古秤（1小两≈13.8g，大两为三倍）',
    banxia: 44.0,
    fuling: 55.2,
    mahuang: 41.4,
    fuzi: 16.5,
    guizhi: 69.0,
    shigao: 110.4,
  },
  {
    era: '宋明·局方煮散',
    shortEra: '宋明',
    standardNote: '官秤增至37.3g/两，临证改行煮散减量，约合今7.5g/古两',
    banxia: 24.0,
    fuling: 29.8,
    mahuang: 18.7,
    fuzi: 11.2,
    guizhi: 37.3,
    shigao: 59.7,
  },
  {
    era: '清末民初·传统台钱',
    shortEra: '清民',
    standardNote: '李时珍以来“古之一两今用一钱”，清库平1钱≈3.75g',
    banxia: 18.0,
    fuling: 15.0,
    mahuang: 11.3,
    fuzi: 7.5,
    guizhi: 18.8,
    shigao: 30.0,
  },
  {
    era: '现代·倪师实战折算',
    shortEra: '倪师实战',
    standardNote: '倪海厦铁律：古方1两直换1钱（3g），比例锁定、随证加减',
    banxia: 15.0,
    fuling: 12.0,
    mahuang: 9.0,
    fuzi: 9.0,
    guizhi: 15.0,
    shigao: 24.0,
  },
];

interface EraUnitPoint {
  era: string;
  shortEra: string;
  standardNote: string;
  officialLiang: number;
  clinicalPerAncientLiang: number;
}

const UNIT_EVOLUTION_DATA: EraUnitPoint[] = [
  {
    era: '东汉·仲景原秤',
    shortEra: '东汉',
    standardNote: '官秤与药秤合一，1两≈15.625g',
    officialLiang: 15.6,
    clinicalPerAncientLiang: 15.6,
  },
  {
    era: '魏晋·陶弘景',
    shortEra: '魏晋',
    standardNote: '南朝药秤沿袭汉制，1两≈13.9g',
    officialLiang: 13.9,
    clinicalPerAncientLiang: 13.9,
  },
  {
    era: '唐代·开元官秤',
    shortEra: '唐代',
    standardNote: '官秤骤增至41.3g/大两；医家仍守古药秤13.8g/小两',
    officialLiang: 41.3,
    clinicalPerAncientLiang: 13.8,
  },
  {
    era: '宋明·库平官秤',
    shortEra: '宋明',
    standardNote: '库平1两≈37.3g；《和剂局方》兴煮散，折汤约7.5g/古两',
    officialLiang: 37.3,
    clinicalPerAncientLiang: 7.5,
  },
  {
    era: '清末民初·十进钱制',
    shortEra: '清民',
    standardNote: '16两旧制1两≈37.3g；医界以1古两折1钱（3.75g）',
    officialLiang: 37.3,
    clinicalPerAncientLiang: 3.75,
  },
  {
    era: '现代·倪师实战折算',
    shortEra: '倪师实战',
    standardNote: '公制/台两仍约37.5g；倪师临床定“古1两=1钱=3g”',
    officialLiang: 37.5,
    clinicalPerAncientLiang: 3.0,
  },
];

interface PlotSeries {
  id: string;
  name: string;
  subTag?: string;
  color: string;
  strokeWidth: number;
  strokeDasharray?: string;
  values: number[];
}

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export const HistoricalDosageChart: React.FC = () => {
  const { theme } = useTheme();
  const isInk = theme === 'ink';

  const [viewMode, setViewMode] = useState<ChartViewMode>('herbs');
  const [selectedHerbs, setSelectedHerbs] = useState<HerbKey[]>([
    'banxia',
    'fuling',
    'mahuang',
    'fuzi',
  ]);
  const [hoveredIdx, setHoveredIdx] = useState<number>(5); // Default focus: 倪师实战

  const toggleHerb = (key: HerbKey) => {
    setSelectedHerbs(prev => {
      if (prev.includes(key)) {
        if (prev.length === 1) return prev;
        return prev.filter(k => k !== key);
      }
      return [...prev, key];
    });
  };

  const activeHerbMetas = useMemo(
    () => HERB_SERIES.filter(h => selectedHerbs.includes(h.key)),
    [selectedHerbs]
  );

  const palette = useMemo(
    () => ({
      grid: isInk ? '#3B3127' : '#E8DBC5',
      axis: isInk ? '#4E4134' : '#D8C6A8',
      tick: isInk ? '#C6B7A2' : '#5C4938',
      refLine: isInk ? '#E26D5E' : '#A6281D',
      officialLine: isInk ? '#9C8D79' : '#6A5745',
      clinicalLine: isInk ? '#E26D5E' : '#A6281D',
      dotBg: isInk ? '#201A15' : '#FBF6EB',
    }),
    [isInk]
  );

  const chartConfig = useMemo(() => {
    const eras = viewMode === 'herbs' ? HERB_EVOLUTION_DATA : UNIT_EVOLUTION_DATA;
    const series: PlotSeries[] =
      viewMode === 'herbs'
        ? activeHerbMetas.map(h => ({
            id: h.key,
            name: h.name,
            subTag: h.ancientMeasure.split('（')[0],
            color: isInk ? h.darkColor : h.lightColor,
            strokeWidth: 2.3,
            strokeDasharray: h.strokeDasharray,
            values: HERB_EVOLUTION_DATA.map(row => row[h.key]),
          }))
        : [
            {
              id: 'officialLiang',
              name: '历代法定官秤一两',
              color: palette.officialLine,
              strokeWidth: 2,
              strokeDasharray: '5 4',
              values: UNIT_EVOLUTION_DATA.map(row => row.officialLiang),
            },
            {
              id: 'clinicalPerAncientLiang',
              name: '临证古一两折合实投克重',
              color: palette.clinicalLine,
              strokeWidth: 2.5,
              values: UNIT_EVOLUTION_DATA.map(row => row.clinicalPerAncientLiang),
            },
          ];

    const rawMax = Math.max(
      10,
      ...series.flatMap(s => s.values)
    );
    const step = rawMax > 90 ? 30 : rawMax > 45 ? 20 : 10;
    const yMax = Math.ceil(rawMax / step) * step;
    const yTicks: number[] = [];
    for (let v = 0; v <= yMax; v += step) yTicks.push(v);

    return { eras, series, yMax, yTicks };
  }, [viewMode, activeHerbMetas, isInk, palette]);

  // Crisp 760x300 SVG viewBox coordinates
  const W = 760;
  const H = 290;
  const padL = 52;
  const padR = 26;
  const padT = 20;
  const padB = 38;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const getX = (idx: number) =>
    padL + (idx / Math.max(1, chartConfig.eras.length - 1)) * plotW;
  const getY = (val: number) =>
    padT + plotH - (val / Math.max(1, chartConfig.yMax)) * plotH;

  const activeEra = chartConfig.eras[hoveredIdx] || chartConfig.eras[0];

  return (
    <section className="song-sheet p-6 sm:p-8 sm:pr-12 relative mb-8 space-y-6">
      <div
        aria-hidden="true"
        className="hidden sm:block absolute top-7 right-4 vertical-marginalia text-[11px] font-serif text-[var(--text-subtle)] opacity-60 pointer-events-none"
      >
        历代权衡演进图
      </div>

      {/* Section Header & View Toggle */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[var(--card-border-subtle)]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">古今折线</span>
            <span className="text-xs font-serif text-[var(--text-muted)] tracking-wide">
              东汉考古实物 · 历代官秤变迁 · 倪师现代临床实战
            </span>
          </div>
          <h3 className="font-serif font-bold text-lg sm:text-xl text-[var(--text-main)] tracking-[0.03em] leading-snug flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span>历代金方常用药两数与现代克重演进对比</span>
          </h3>
        </div>

        {/* Sharp 0px Mode Switcher */}
        <div className="inline-flex border border-[var(--card-border)] bg-[var(--bg-surface-soft)] self-start md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('herbs')}
            className={`px-3.5 py-2 text-xs font-serif font-bold transition-colors border-r border-[var(--card-border)] ${
              viewMode === 'herbs'
                ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
            }`}
          >
            常用经方药克重曲线
          </button>
          <button
            type="button"
            onClick={() => setViewMode('unit')}
            className={`px-3.5 py-2 text-xs font-serif font-bold transition-colors ${
              viewMode === 'unit'
                ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
            }`}
          >
            历代“一两”官秤 vs 药秤
          </button>
        </div>
      </div>

      {/* Interactive Herb Selector Bar (Herbs Mode) */}
      {viewMode === 'herbs' ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-serif text-[var(--text-subtle)] inline-flex items-center gap-1 mr-1">
              <Layers className="w-3.5 h-3.5" />
              <span>勾选对比药味：</span>
            </span>
            {HERB_SERIES.map(herb => {
              const active = selectedHerbs.includes(herb.key);
              const strokeColor = isInk ? herb.darkColor : herb.lightColor;
              return (
                <button
                  key={herb.key}
                  type="button"
                  onClick={() => toggleHerb(herb.key)}
                  className={`px-2.5 py-1.5 border text-xs font-serif transition-colors inline-flex items-center gap-1.5 ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--bg-surface-soft)] text-[var(--text-main)] font-bold'
                      : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 border flex items-center justify-center shrink-0"
                    style={{
                      borderColor: strokeColor,
                      backgroundColor: active ? strokeColor : 'transparent',
                    }}
                  >
                    {active && <Check className="w-2 h-2 text-[var(--accent-on-solid)]" />}
                  </span>
                  <span>{herb.name}</span>
                  <span className="text-[10px] font-mono tabular-nums text-[var(--text-subtle)]">
                    {herb.ancientMeasure.split('（')[0]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-[11px] font-serif">
            <button
              type="button"
              onClick={() => setSelectedHerbs(HERB_SERIES.map(h => h.key))}
              className="text-[var(--text-muted)] hover:text-[var(--accent)] underline-offset-4 hover:underline"
            >
              全部六味
            </button>
            <span className="text-[var(--text-subtle)]">·</span>
            <button
              type="button"
              onClick={() => setSelectedHerbs(['banxia', 'fuling', 'mahuang', 'fuzi'])}
              className="text-[var(--text-muted)] hover:text-[var(--accent)] underline-offset-4 hover:underline"
            >
              核心四味
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-serif text-[var(--text-muted)] bg-[var(--bg-surface-soft)] border border-[var(--card-border-subtle)] px-4 py-2.5">
          <span>
            <strong className="text-[var(--text-main)]">为何唐宋之后“一两”不可直投？</strong>
            唐代起官秤由15.6g骤增至37~41g，若按官秤直抓仲景原方将暴增三倍；历代名医遂行古药秤与折钱法，至倪师定为「古1两=今1钱=3g」。
          </span>
        </div>
      )}

      {/* Lightweight Native Song-Edition SVG Chart + Synchronized Era Readout Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 border border-[var(--card-border-subtle)] bg-[var(--bg-surface-soft)] p-3 sm:p-4">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="历代金方药量演进折线图"
          >
            {/* Horizontal Y-Axis Gridlines & Ticks */}
            {chartConfig.yTicks.map(tick => {
              const y = getY(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    x2={W - padR}
                    y1={y}
                    y2={y}
                    stroke={palette.grid}
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill={palette.tick}
                    fontSize="11"
                    fontFamily="IBM Plex Mono, ui-monospace, monospace"
                  >
                    {tick}g
                  </text>
                </g>
              );
            })}

            {/* Bottom Baseline */}
            <line
              x1={padL}
              x2={W - padR}
              y1={padT + plotH}
              y2={padT + plotH}
              stroke={palette.axis}
              strokeWidth="1"
            />

            {/* Reference Line (唐代分水岭 or 倪师实战) */}
            {viewMode === 'unit' ? (
              <g>
                <line
                  x1={getX(2)}
                  x2={getX(2)}
                  y1={padT}
                  y2={padT + plotH}
                  stroke={palette.axis}
                  strokeDasharray="3 3"
                />
                <text
                  x={getX(2) + 6}
                  y={padT + 14}
                  fill={palette.tick}
                  fontSize="11"
                  fontFamily="Noto Sans SC, sans-serif"
                >
                  唐代大两分水岭
                </text>
              </g>
            ) : (
              <line
                x1={getX(5)}
                x2={getX(5)}
                y1={padT}
                y2={padT + plotH}
                stroke={palette.refLine}
                strokeDasharray="3 3"
                strokeOpacity="0.55"
              />
            )}

            {/* Active Hovered Vertical Cursor */}
            <line
              x1={getX(hoveredIdx)}
              x2={getX(hoveredIdx)}
              y1={padT}
              y2={padT + plotH}
              stroke={palette.refLine}
              strokeWidth="1"
              strokeDasharray="4 3"
              strokeOpacity="0.65"
            />

            {/* Series Curves & Nodes */}
            {chartConfig.series.map(s => {
              const pts = s.values.map((v, i) => ({ x: getX(i), y: getY(v) }));
              return (
                <g key={s.id}>
                  <path
                    d={buildSmoothPath(pts)}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={s.strokeWidth}
                    strokeDasharray={s.strokeDasharray}
                  />
                  {pts.map((pt, i) => {
                    const isActive = i === hoveredIdx;
                    return (
                      <circle
                        key={i}
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive ? 5.2 : 3.4}
                        fill={isActive ? s.color : palette.dotBg}
                        stroke={isActive ? palette.dotBg : s.color}
                        strokeWidth={2}
                      />
                    );
                  })}
                </g>
              );
            })}

            {/* X-Axis Era Labels & Invisible Hover Hit Columns */}
            {chartConfig.eras.map((era, idx) => {
              const x = getX(idx);
              const colW = plotW / chartConfig.eras.length;
              const isSelected = idx === hoveredIdx;
              return (
                <g
                  key={era.shortEra}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onClick={() => setHoveredIdx(idx)}
                >
                  <rect
                    x={x - colW / 2}
                    y={padT}
                    width={colW}
                    height={plotH + padB}
                    fill="transparent"
                  />
                  <text
                    x={x}
                    y={H - 12}
                    textAnchor="middle"
                    fill={isSelected ? palette.refLine : palette.tick}
                    fontSize="12"
                    fontWeight={isSelected ? 700 : 500}
                    fontFamily="Noto Serif SC, serif"
                  >
                    {era.shortEra}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Synchronized Song Ledger Inspection Panel for Active Era */}
        <div className="lg:col-span-4 border border-[var(--card-border)] bg-[var(--card-bg)] p-4 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="border-b border-[var(--card-border-subtle)] pb-2 flex items-center justify-between gap-2">
              <span className="font-serif font-bold text-sm text-[var(--text-main)]">{activeEra.era}</span>
              <span className="text-[10px] font-serif text-[var(--text-subtle)]">点选或悬停朝代切换</span>
            </div>

            <div className="space-y-2">
              {chartConfig.series.map(s => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-2 text-xs font-serif"
                >
                  <span className="inline-flex items-center gap-1.5 text-[var(--text-main)]">
                    <span
                      className="w-2.5 h-0.5 inline-block shrink-0"
                      style={{ backgroundColor: s.color }}
                    />
                    <span>{s.name}</span>
                    {s.subTag && (
                      <span className="text-[10px] text-[var(--text-subtle)]">({s.subTag})</span>
                    )}
                  </span>
                  <span className="font-mono font-bold tabular-nums" style={{ color: s.color }}>
                    {s.values[hoveredIdx]}g
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2.5 border-t border-[var(--card-border-subtle)] space-y-2">
            <p className="text-[11px] font-serif text-[var(--text-muted)] leading-relaxed">
              {activeEra.standardNote}
            </p>
            <div className="flex items-center gap-1 flex-wrap">
              {chartConfig.eras.map((era, idx) => (
                <button
                  key={era.shortEra}
                  type="button"
                  onClick={() => setHoveredIdx(idx)}
                  className={`px-1.5 py-0.5 border text-[10px] font-serif transition-colors ${
                    idx === hoveredIdx
                      ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                      : 'border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:border-[var(--accent)]'
                  }`}
                >
                  {era.shortEra}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Song Ledger Readout Strip for Selected Herbs */}
      {viewMode === 'herbs' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
          {activeHerbMetas.map(herb => {
            const strokeColor = isInk ? herb.darkColor : herb.lightColor;
            return (
              <div key={herb.key} className="bg-[var(--card-bg)] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-serif font-bold text-sm text-[var(--text-main)]">
                    <span
                      className="w-2.5 h-2.5 inline-block shrink-0"
                      style={{ backgroundColor: strokeColor }}
                    />
                    <span>{herb.name}</span>
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-[var(--text-subtle)]">
                    {herb.ancientMeasure.split('（')[0]}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2 text-xs font-mono tabular-nums border-y border-[var(--card-border-subtle)] py-1.5">
                  <span className="text-[var(--text-muted)]">
                    汉 <strong className="text-[var(--text-main)]">{herb.hanGrams}g</strong>
                  </span>
                  <span className="text-[var(--text-subtle)]">→</span>
                  <span className="text-[var(--accent)] font-bold">
                    今 {herb.clinicalGrams}g
                  </span>
                </div>
                <p className="text-[11px] font-serif text-[var(--text-muted)] leading-relaxed">
                  {herb.clinicalNote}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
