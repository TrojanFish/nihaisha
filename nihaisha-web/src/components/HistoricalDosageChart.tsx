import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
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

interface TooltipPayloadEntry {
  dataKey?: string;
  name?: string;
  value?: number;
  color?: string;
  payload?: EraHerbPoint | EraUnitPoint;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  viewMode: ChartViewMode;
  isInk: boolean;
}

const SongChartTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  viewMode,
  isInk,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div
      className="border p-3.5 min-w-[230px] max-w-[290px] shadow-sm"
      style={{
        backgroundColor: isInk ? '#201A15' : '#FBF6EB',
        borderColor: isInk ? '#4E4134' : '#D8C6A8',
        color: isInk ? '#EDE4D4' : '#2A2016',
        borderRadius: 0,
      }}
    >
      <div
        className="font-serif font-bold text-xs pb-1.5 mb-2 border-b"
        style={{ borderColor: isInk ? '#3B3127' : '#E8DBC5' }}
      >
        {row.era}
      </div>
      <div className="space-y-1.5">
        {payload.map(entry => {
          const herbMeta =
            viewMode === 'herbs'
              ? HERB_SERIES.find(h => h.key === entry.dataKey)
              : undefined;
          return (
            <div key={String(entry.dataKey)} className="flex items-center justify-between gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 font-serif">
                <span
                  className="w-2.5 h-0.5 shrink-0 inline-block"
                  style={{ backgroundColor: entry.color }}
                />
                <span>{entry.name}</span>
                {herbMeta && (
                  <span
                    className="text-[10px]"
                    style={{ color: isInk ? '#9C8D79' : '#8A7662' }}
                  >
                    ({herbMeta.ancientMeasure.split('（')[0]})
                  </span>
                )}
              </span>
              <span
                className="font-mono font-bold tabular-nums"
                style={{ color: entry.color }}
              >
                {entry.value}g
              </span>
            </div>
          );
        })}
      </div>
      <p
        className="text-[11px] font-serif leading-relaxed mt-2.5 pt-2 border-t"
        style={{
          borderColor: isInk ? '#3B3127' : '#E8DBC5',
          color: isInk ? '#B6A690' : '#6B5644',
        }}
      >
        {row.standardNote}
      </p>
    </div>
  );
};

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

  const toggleHerb = (key: HerbKey) => {
    setSelectedHerbs(prev => {
      if (prev.includes(key)) {
        if (prev.length === 1) return prev; // Keep at least one curve visible
        return prev.filter(k => k !== key);
      }
      return [...prev, key];
    });
  };

  const activeHerbMetas = useMemo(
    () => HERB_SERIES.filter(h => selectedHerbs.includes(h.key)),
    [selectedHerbs]
  );

  // Dual-theme Song SVG palette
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

  return (
    <section className="song-sheet p-6 sm:p-8 sm:pr-12 relative mb-8 space-y-6">
      <div
        aria-hidden="true"
        className="hidden sm:block absolute top-7 right-4 vertical-marginalia text-[11px] font-serif text-[#8A7662] opacity-60 pointer-events-none"
      >
        历代权衡演进图
      </div>

      {/* Section Header & View Toggle */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#E8DBC5]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">古今折线</span>
            <span className="text-xs font-serif text-[#6B5644] tracking-wide">
              东汉考古实物 · 历代官秤变迁 · 倪师现代临床实战
            </span>
          </div>
          <h3 className="font-serif font-bold text-lg sm:text-xl text-[#2A2016] tracking-tight leading-snug flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-[#A6281D] shrink-0" />
            <span>历代金方常用药两数与现代克重演进对比</span>
          </h3>
        </div>

        {/* Sharp 0px Mode Switcher */}
        <div className="inline-flex border border-[#D8C6A8] bg-[#F4EBD9]/60 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('herbs')}
            className={`px-3.5 py-2 text-xs font-serif font-bold transition-colors border-r border-[#D8C6A8] ${
              viewMode === 'herbs'
                ? 'bg-[#A6281D] text-[#FBF6EB]'
                : 'text-[#6B5644] hover:text-[#2A2016] hover:bg-[#FBF6EB]/70'
            }`}
          >
            常用经方药克重曲线
          </button>
          <button
            type="button"
            onClick={() => setViewMode('unit')}
            className={`px-3.5 py-2 text-xs font-serif font-bold transition-colors ${
              viewMode === 'unit'
                ? 'bg-[#A6281D] text-[#FBF6EB]'
                : 'text-[#6B5644] hover:text-[#2A2016] hover:bg-[#FBF6EB]/70'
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
            <span className="text-[11px] font-serif text-[#8A7662] inline-flex items-center gap-1 mr-1">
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
                      ? 'border-[#2A2016] bg-[#F4EBD9]/75 text-[#2A2016] font-bold'
                      : 'border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644] hover:border-[#A6281D] hover:text-[#2A2016]'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 border flex items-center justify-center shrink-0"
                    style={{
                      borderColor: strokeColor,
                      backgroundColor: active ? strokeColor : 'transparent',
                    }}
                  >
                    {active && <Check className="w-2 h-2 text-[#FBF6EB]" />}
                  </span>
                  <span>{herb.name}</span>
                  <span className="text-[10px] font-mono tabular-nums text-[#8A7662]">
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
              className="text-[#6B5644] hover:text-[#A6281D] underline-offset-4 hover:underline"
            >
              全部六味
            </button>
            <span className="text-[#D8C6A8]">·</span>
            <button
              type="button"
              onClick={() => setSelectedHerbs(['banxia', 'fuling', 'mahuang', 'fuzi'])}
              className="text-[#6B5644] hover:text-[#A6281D] underline-offset-4 hover:underline"
            >
              核心四味
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-serif text-[#6B5644] bg-[#F4EBD9]/50 border border-[#E8DBC5] px-4 py-2.5">
          <span>
            <strong className="text-[#2A2016]">为何唐宋之后“一两”不可直投？</strong>
            唐代起官秤由15.6g骤增至37~41g，若按官秤直抓仲景原方将暴增三倍；历代名医遂行古药秤与折钱法，至倪师定为「古1两=今1钱=3g」。
          </span>
        </div>
      )}

      {/* Recharts Line Chart Container */}
      <div className="w-full h-[300px] sm:h-[340px] border border-[#E8DBC5] bg-[#F4EBD9]/45 p-3 sm:p-4">
        <ResponsiveContainer width="100%" height="100%">
          {viewMode === 'herbs' ? (
            <LineChart
              data={HERB_EVOLUTION_DATA}
              margin={{ top: 14, right: 18, left: 0, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={palette.grid}
                vertical={false}
              />
              <XAxis
                dataKey="shortEra"
                stroke={palette.axis}
                tick={{ fill: palette.tick, fontSize: 12, fontWeight: 500, fontFamily: '"Noto Sans SC", "PingFang SC", sans-serif' }}
                tickLine={false}
                dy={8}
              />
              <YAxis
                stroke={palette.axis}
                tick={{ fill: palette.tick, fontSize: 11, fontWeight: 500, fontFamily: '"IBM Plex Mono", ui-monospace, monospace' }}
                tickLine={false}
                axisLine={false}
                unit="g"
                width={46}
              />
              <Tooltip
                content={<SongChartTooltip viewMode="herbs" isInk={isInk} />}
                cursor={{ stroke: palette.axis, strokeWidth: 1, strokeDasharray: '4 4' }}
              />
              <ReferenceLine
                x="倪师实战"
                stroke={palette.refLine}
                strokeDasharray="3 3"
                strokeOpacity={0.55}
              />
              {activeHerbMetas.map(herb => {
                const strokeColor = isInk ? herb.darkColor : herb.lightColor;
                return (
                  <Line
                    key={herb.key}
                    type="monotone"
                    dataKey={herb.key}
                    name={herb.name}
                    stroke={strokeColor}
                    strokeWidth={2.25}
                    strokeDasharray={herb.strokeDasharray}
                    dot={{
                      r: 3.5,
                      fill: palette.dotBg,
                      stroke: strokeColor,
                      strokeWidth: 2,
                    }}
                    activeDot={{
                      r: 5.5,
                      fill: strokeColor,
                      stroke: palette.dotBg,
                      strokeWidth: 2,
                    }}
                    isAnimationActive={false}
                  />
                );
              })}
            </LineChart>
          ) : (
            <LineChart
              data={UNIT_EVOLUTION_DATA}
              margin={{ top: 14, right: 18, left: 0, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={palette.grid}
                vertical={false}
              />
              <XAxis
                dataKey="shortEra"
                stroke={palette.axis}
                tick={{ fill: palette.tick, fontSize: 12, fontWeight: 500, fontFamily: '"Noto Sans SC", "PingFang SC", sans-serif' }}
                tickLine={false}
                dy={8}
              />
              <YAxis
                stroke={palette.axis}
                tick={{ fill: palette.tick, fontSize: 11, fontWeight: 500, fontFamily: '"IBM Plex Mono", ui-monospace, monospace' }}
                tickLine={false}
                axisLine={false}
                unit="g"
                width={46}
              />
              <Tooltip
                content={<SongChartTooltip viewMode="unit" isInk={isInk} />}
                cursor={{ stroke: palette.axis, strokeWidth: 1, strokeDasharray: '4 4' }}
              />
              <ReferenceLine
                x="唐代"
                stroke={palette.axis}
                strokeDasharray="3 3"
                label={{
                  value: '唐代大两分水岭',
                  position: 'insideTopRight',
                  fill: palette.tick,
                  fontSize: 11,
                  fontWeight: 500,
                  fontFamily: '"Noto Sans SC", "PingFang SC", sans-serif',
                }}
              />
              <Line
                type="monotone"
                dataKey="officialLiang"
                name="历代法定官秤一两"
                stroke={palette.officialLine}
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={{
                  r: 3.5,
                  fill: palette.dotBg,
                  stroke: palette.officialLine,
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 5.5,
                  fill: palette.officialLine,
                  stroke: palette.dotBg,
                  strokeWidth: 2,
                }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="clinicalPerAncientLiang"
                name="临证古一两折合实投克重"
                stroke={palette.clinicalLine}
                strokeWidth={2.5}
                dot={{
                  r: 4,
                  fill: palette.dotBg,
                  stroke: palette.clinicalLine,
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 6,
                  fill: palette.clinicalLine,
                  stroke: palette.dotBg,
                  strokeWidth: 2,
                }}
                isAnimationActive={false}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Bottom Song Ledger Readout Strip for Selected Herbs */}
      {viewMode === 'herbs' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#D8C6A8] border border-[#D8C6A8]">
          {activeHerbMetas.map(herb => {
            const strokeColor = isInk ? herb.darkColor : herb.lightColor;
            return (
              <div key={herb.key} className="bg-[#FBF6EB] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-serif font-bold text-sm text-[#2A2016]">
                    <span
                      className="w-2.5 h-2.5 inline-block shrink-0"
                      style={{ backgroundColor: strokeColor }}
                    />
                    <span>{herb.name}</span>
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-[#8A7662]">
                    {herb.ancientMeasure.split('（')[0]}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2 text-xs font-mono tabular-nums border-y border-[#E8DBC5] py-1.5">
                  <span className="text-[#6B5644]">
                    汉 <strong className="text-[#2A2016]">{herb.hanGrams}g</strong>
                  </span>
                  <span className="text-[#8A7662]">→</span>
                  <span className="text-[#A6281D] font-bold">
                    今 {herb.clinicalGrams}g
                  </span>
                </div>
                <p className="text-[11px] font-serif text-[#6B5644] leading-relaxed">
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
