import React, { useMemo, useState } from 'react';
import { PageHeader } from './PageHeader';
import { ReferenceTarget } from './ReferenceDrawer';
import { TabId } from '../utils/navigation';
import { resolveVerifiedFormulas } from '../data/acupointShanghan';
import {
  EARTHLY_BRANCHES,
  SHICHEN_RANGES,
  PALACE_MEANINGS,
  calculateZiweiChart,
  getSanFangSiZheng,
  ZiweiPalace,
} from '../utils/ziweiEngine';
import { Compass, Grid, Sparkles, ArrowUpRight, CalendarClock } from 'lucide-react';

interface TianjiCalculatorProps {
  onOpenReference?: (target: ReferenceTarget) => void;
  onNavigate?: (tab: TabId, itemId?: string) => void;
}

// Classical 4×4 square layout grid placement for the 12 Earthly Branch palaces
const GRID_POS_BY_BRANCH: Record<number, string> = {
  5: 'md:col-start-1 md:row-start-1', // 巳
  6: 'md:col-start-2 md:row-start-1', // 午
  7: 'md:col-start-3 md:row-start-1', // 未
  8: 'md:col-start-4 md:row-start-1', // 申
  9: 'md:col-start-4 md:row-start-2', // 酉
  10: 'md:col-start-4 md:row-start-3', // 戌
  11: 'md:col-start-4 md:row-start-4', // 亥
  0: 'md:col-start-3 md:row-start-4', // 子
  1: 'md:col-start-2 md:row-start-4', // 丑
  2: 'md:col-start-1 md:row-start-4', // 寅
  3: 'md:col-start-1 md:row-start-3', // 卯
  4: 'md:col-start-1 md:row-start-2', // 辰
};

// Display order in mobile 2-col grid (from 巳 clockwise)
const CLOCKWISE_BRANCH_ORDER = [5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4];

// Exact anchor points on the inner 2×2 center palace SVG boundary (viewBox 0 0 200 200)
const CENTER_EDGE_ANCHOR: Record<number, { x: number; y: number }> = {
  5: { x: 4, y: 4 },
  6: { x: 50, y: 4 },
  7: { x: 150, y: 4 },
  8: { x: 196, y: 4 },
  9: { x: 196, y: 50 },
  10: { x: 196, y: 150 },
  11: { x: 196, y: 196 },
  0: { x: 150, y: 196 },
  1: { x: 50, y: 196 },
  2: { x: 4, y: 196 },
  3: { x: 4, y: 150 },
  4: { x: 4, y: 50 },
};

const SIHUA_BADGE_STYLE: Record<'禄' | '权' | '科' | '忌', string> = {
  禄: 'bg-[#2C6A4F] text-[#FBF6EB]',
  权: 'bg-[#B45309] text-[#FBF6EB]',
  科: 'bg-[#4A3B2C] text-[#FBF6EB]',
  忌: 'bg-[#A6281D] text-[#FBF6EB]',
};

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export const TianjiCalculator: React.FC<TianjiCalculatorProps> = ({
  onOpenReference,
  onNavigate,
}) => {
  const [birthYear, setBirthYear] = useState(1990);
  const [birthMonth, setBirthMonth] = useState(6);
  const [birthDay, setBirthDay] = useState(15);
  const [birthHour, setBirthHour] = useState(6);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [selectedBranchIdx, setSelectedBranchIdx] = useState<number | null>(null);

  const safeDay = Math.min(birthDay, getDaysInMonth(birthYear, birthMonth));

  const chart = useMemo(
    () => calculateZiweiChart(birthYear, birthMonth, safeDay, birthHour, gender),
    [birthYear, birthMonth, safeDay, birthHour, gender]
  );

  // Default focus to Ming Palace whenever chart recomputes if user hasn't clicked a specific branch
  const activeBranchIdx = selectedBranchIdx !== null ? selectedBranchIdx : chart.mingBranchIdx;
  const activePalace: ZiweiPalace = chart.palacesByBranch[activeBranchIdx];
  const sfsz = getSanFangSiZheng(activeBranchIdx);

  const oppositePalace = chart.palacesByBranch[sfsz.opposite];
  const trineAPalace = chart.palacesByBranch[sfsz.trineA];
  const trineBPalace = chart.palacesByBranch[sfsz.trineB];

  const medFormulas = useMemo(
    () => resolveVerifiedFormulas(chart.medicalInsight.formulas),
    [chart.medicalInsight.formulas]
  );

  const handleSetNow = () => {
    const now = new Date();
    const h = now.getHours();
    const shichenIdx = h === 23 ? 0 : Math.floor((h + 1) / 2) % 12;
    setBirthYear(now.getFullYear());
    setBirthMonth(now.getMonth() + 1);
    setBirthDay(now.getDate());
    setBirthHour(shichenIdx);
    setSelectedBranchIdx(null);
  };

  const getRoleInSfsz = (branchIdx: number): '本宫' | '对宫' | '三合' | null => {
    if (branchIdx === sfsz.self) return '本宫';
    if (branchIdx === sfsz.opposite) return '对宫';
    if (branchIdx === sfsz.trineA || branchIdx === sfsz.trineB) return '三合';
    return null;
  };

  const pSelf = CENTER_EDGE_ANCHOR[sfsz.self];
  const pOpp = CENTER_EDGE_ANCHOR[sfsz.opposite];
  const pTriA = CENTER_EDGE_ANCHOR[sfsz.trineA];
  const pTriB = CENTER_EDGE_ANCHOR[sfsz.trineB];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <PageHeader
        icon={Compass}
        badgeText="天时象数 · 天纪数术"
        badgeSubtext="真万年历四柱 · 紫微口字形十二宫 · 三方四正"
        title="天纪四柱八字与紫微斗数真盘"
        description="内置 1900–2050 精确公农历转换、节气换柱与紫微斗数安星算法：自动定命身宫、起纳音五行局、安十四主星与辅煞四化，点选任意宫位即时连线三方四正并参看疾厄医易要诀。"
        rightAction={
          <button
            type="button"
            onClick={handleSetNow}
            className="px-3 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D] text-xs font-serif font-bold text-[#A6281D] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <CalendarClock className="w-3.5 h-3.5" />
            <span>以当前时刻起盘</span>
          </button>
        }
      />

      {/* Birth Parameters Song Sheet */}
      <section className="song-sheet p-5 sm:p-6 mb-8">
        <div className="text-xs font-serif font-bold text-[#6B5644] pb-3 mb-4 border-b border-[#E8DBC5] flex items-center justify-between flex-wrap gap-2">
          <span>生辰四柱参数设定（公历输入 · 自动换算农历与节气）</span>
          <span className="font-mono text-[#A6281D] font-bold">
            {gender === 'male' ? '乾造（男命）' : '坤造（女命）'} · {chart.lunar.label} · {chart.bureauName}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-serif font-bold text-[#6B5644] mb-1.5">公历年份</label>
            <input
              type="number"
              min="1905"
              max="2045"
              value={birthYear}
              onChange={e => {
                const v = parseInt(e.target.value, 10);
                if (!Number.isNaN(v)) {
                  setBirthYear(Math.max(1905, Math.min(2045, v)));
                  setSelectedBranchIdx(null);
                }
              }}
              className="w-full px-3 py-2 border border-[#D8C6A8] bg-[#F4EBD9]/50 text-sm font-mono font-bold tabular-nums text-[#2A2016] focus:outline-none focus:border-[#A6281D]"
            />
          </div>

          <div>
            <label className="block text-xs font-serif font-bold text-[#6B5644] mb-1.5">公历月份</label>
            <select
              value={birthMonth}
              onChange={e => {
                setBirthMonth(parseInt(e.target.value, 10));
                setSelectedBranchIdx(null);
              }}
              className="w-full px-3 py-2 border border-[#D8C6A8] bg-[#F4EBD9]/50 text-sm font-serif font-bold text-[#2A2016] focus:outline-none focus:border-[#A6281D]"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} 月
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-serif font-bold text-[#6B5644] mb-1.5">公历日期</label>
            <select
              value={safeDay}
              onChange={e => {
                setBirthDay(parseInt(e.target.value, 10));
                setSelectedBranchIdx(null);
              }}
              className="w-full px-3 py-2 border border-[#D8C6A8] bg-[#F4EBD9]/50 text-sm font-serif font-bold text-[#2A2016] focus:outline-none focus:border-[#A6281D]"
            >
              {Array.from({ length: getDaysInMonth(birthYear, birthMonth) }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} 日
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-serif font-bold text-[#6B5644] mb-1.5">出生时辰</label>
            <select
              value={birthHour}
              onChange={e => {
                setBirthHour(parseInt(e.target.value, 10));
                setSelectedBranchIdx(null);
              }}
              className="w-full px-3 py-2 border border-[#D8C6A8] bg-[#F4EBD9]/50 text-sm font-serif font-bold text-[#2A2016] focus:outline-none focus:border-[#A6281D]"
            >
              {EARTHLY_BRANCHES.map((b, idx) => (
                <option key={b} value={idx}>
                  {b}时 ({SHICHEN_RANGES[idx]})
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-serif font-bold text-[#6B5644] mb-1.5">命造阴阳</label>
            <div className="grid grid-cols-2 border border-[#D8C6A8] divide-x divide-[#D8C6A8] overflow-hidden">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`py-2 text-xs font-serif font-bold transition-colors ${
                  gender === 'male'
                    ? 'bg-[#A6281D] text-[#FBF6EB]'
                    : 'bg-[#F4EBD9]/60 text-[#6B5644] hover:text-[#2A2016]'
                }`}
              >
                乾造
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`py-2 text-xs font-serif font-bold transition-colors ${
                  gender === 'female'
                    ? 'bg-[#A6281D] text-[#FBF6EB]'
                    : 'bg-[#F4EBD9]/60 text-[#6B5644] hover:text-[#2A2016]'
                }`}
              >
                坤造
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Four Pillars Classical Hairlined Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-4 border border-[#D8C6A8] divide-x divide-y sm:divide-y-0 divide-[#D8C6A8] bg-[#FBF6EB] mb-8">
        {[
          { label: '年柱 · 祖业根基', val: chart.fourPillars.year, desc: '以立春交节换年' },
          { label: '月柱 · 父母提纲', val: chart.fourPillars.month, desc: '十二节令五虎遁月' },
          { label: '日柱 · 本命元神', val: chart.fourPillars.day, desc: '精确儒略日推演' },
          { label: '时柱 · 后嗣归宿', val: chart.fourPillars.hour, desc: '日干五鼠遁起时' },
        ].map((col, idx) => (
          <div key={idx} className="p-4 sm:p-5 text-center space-y-1">
            <div className="text-xs font-serif text-[#6B5644]">{col.label}</div>
            <div className="text-3xl sm:text-4xl font-serif font-bold text-[#A6281D] py-1 tracking-widest">
              {col.val}
            </div>
            <div className="text-[11px] text-[#8A7662] font-serif">{col.desc}</div>
          </div>
        ))}
      </section>

      {/* Authentic Song-Edition 口字形 4×4 Zi Wei Dou Shu Plate */}
      <section className="song-sheet p-6 sm:p-8 mb-8 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#E8DBC5] pb-3.5">
          <div className="flex items-center gap-2">
            <Grid className="w-4 h-4 text-[#A6281D]" />
            <h3 className="font-serif font-bold text-base sm:text-lg text-[#2A2016]">
              紫微斗数十二宫真盘（标准口字形天盘）
            </h3>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-serif text-[#6B5644]">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-0.5 bg-[#A6281D] inline-block" />
              <span>对宫冲照</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-0.5 bg-[#2C6A4F] inline-block" />
              <span>三合会照</span>
            </span>
            <span className="hidden sm:inline text-[#8A7662]">点击任意宫位切换三方四正</span>
          </div>
        </div>

        {/* 4×4 Classical Square Plate */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-[#D8C6A8] border-2 border-[#D8C6A8]">
          {/* Center 2×2 Zhong Gong (中宫) with SVG 三方四正 Overlay */}
          <div className="col-span-2 md:col-start-2 md:col-span-2 md:row-start-2 md:row-span-2 bg-[#F4EBD9] relative p-4 sm:p-6 flex flex-col justify-between min-h-[250px] sm:min-h-[300px] overflow-hidden">
            {/* SVG San Fang Si Zheng Connection Lines */}
            <svg
              viewBox="0 0 200 200"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="hidden md:block absolute inset-0 w-full h-full pointer-events-none"
            >
              {/* Subtle double inner border frame */}
              <rect
                x="4"
                y="4"
                width="192"
                height="192"
                fill="none"
                stroke="var(--bronze-detail)"
                strokeWidth="0.6"
                opacity="0.35"
              />
              {/* 三合 triangle (Self -> TrineA -> TrineB -> Self) */}
              <polygon
                points={`${pSelf.x},${pSelf.y} ${pTriA.x},${pTriA.y} ${pTriB.x},${pTriB.y}`}
                fill="var(--meridian-jade)"
                fillOpacity="0.06"
                stroke="var(--meridian-jade)"
                strokeWidth="1.25"
                strokeOpacity="0.65"
              />
              {/* 对宫 axis (Self -> Opposite) */}
              <line
                x1={pSelf.x}
                y1={pSelf.y}
                x2={pOpp.x}
                y2={pOpp.y}
                stroke="var(--meridian-cinnabar)"
                strokeWidth="1.4"
                strokeDasharray="4 3"
                strokeOpacity="0.82"
              />
              {/* Endpoint dots */}
              <circle cx={pSelf.x} cy={pSelf.y} r="3.4" fill="var(--meridian-cinnabar)" />
              <circle cx={pOpp.x} cy={pOpp.y} r="2.8" fill="var(--meridian-cinnabar)" opacity="0.85" />
              <circle cx={pTriA.x} cy={pTriA.y} r="2.5" fill="var(--meridian-jade)" opacity="0.85" />
              <circle cx={pTriB.x} cy={pTriB.y} r="2.5" fill="var(--meridian-jade)" opacity="0.85" />
            </svg>

            {/* Center Palace Content (above SVG) */}
            <div className="relative z-10 flex flex-col justify-between h-full space-y-3">
              <div className="flex items-start justify-between gap-2 border-b border-[#D8C6A8]/70 pb-2.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">
                      {chart.bureauName}
                    </span>
                    <span className="text-xs font-serif font-bold text-[#2A2016]">
                      {gender === 'male' ? '乾造' : '坤造'} · 大限{chart.daxianDirection}
                    </span>
                  </div>
                  <p className="text-[11px] font-serif text-[#6B5644] mt-1">
                    {chart.lunar.label} · {EARTHLY_BRANCHES[birthHour]}时
                  </p>
                </div>
                <div className="text-right text-[11px] font-serif text-[#6B5644]">
                  <div>
                    命主：<strong className="text-[#2A2016]">{chart.mingZhu}</strong>
                  </div>
                  <div>
                    身主：<strong className="text-[#2A2016]">{chart.shenZhu}</strong>
                  </div>
                </div>
              </div>

              {/* Si Hua Summary inside Center Palace */}
              <div className="bg-[#FBF6EB]/85 border border-[#D8C6A8] p-3 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-serif">
                  <span className="font-bold text-[#A6281D]">
                    生年「{chart.sihua.stem}」干四化
                  </span>
                  <span className="text-[#8A7662]">禄 · 权 · 科 · 忌</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] font-serif">
                  <span className="text-[#2C6A4F] font-bold">禄：{chart.sihua.lu}</span>
                  <span className="text-[#B45309] font-bold">权：{chart.sihua.quan}</span>
                  <span className="text-[#4A3B2C] font-bold">科：{chart.sihua.ke}</span>
                  <span className="text-[#A6281D] font-bold">忌：{chart.sihua.ji}</span>
                </div>
              </div>

              {/* Active San Fang Si Zheng readout */}
              <div className="text-[11px] font-serif text-[#6B5644] flex items-center justify-between flex-wrap gap-1.5 border-t border-[#D8C6A8]/70 pt-2">
                <span>
                  三方四正：
                  <strong className="text-[#A6281D]">{activePalace.palaceName}</strong> · 对
                  <strong className="text-[#A6281D]">{oppositePalace.palaceName}</strong> · 会
                  <strong className="text-[#2C6A4F]">
                    {trineAPalace.palaceName}/{trineBPalace.palaceName}
                  </strong>
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedBranchIdx(chart.mingBranchIdx)}
                    className="text-[#A6281D] hover:underline font-bold"
                  >
                    回看命宫
                  </button>
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => onNavigate('fengshui', `ming:${birthYear}:${gender}`)}
                      className="text-[#2C6A4F] hover:underline font-bold"
                      title="带入当前出生年与性别，前往阳宅罗盘合参本命卦与九宫格局"
                    >
                      带入阳宅推演 ↗
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Outer 12 Palaces */}
          {CLOCKWISE_BRANCH_ORDER.map(branchIdx => {
            const p = chart.palacesByBranch[branchIdx];
            const role = getRoleInSfsz(branchIdx);
            const isSelf = role === '本宫';
            const isOpp = role === '对宫';
            const isTrine = role === '三合';

            return (
              <button
                key={branchIdx}
                type="button"
                onClick={() => setSelectedBranchIdx(branchIdx)}
                className={`${GRID_POS_BY_BRANCH[branchIdx]} text-left p-3 sm:p-3.5 min-h-[126px] sm:min-h-[146px] flex flex-col justify-between transition-colors relative border-t-2 ${
                  isSelf
                    ? 'bg-[#F4EBD9] border-t-[#A6281D]'
                    : isOpp
                    ? 'bg-[#FBF6EB] border-t-[#A6281D]/65'
                    : isTrine
                    ? 'bg-[#FBF6EB] border-t-[#2C6A4F]/70'
                    : 'bg-[#FBF6EB] border-t-transparent hover:bg-[#F4EBD9]/55'
                }`}
              >
                {/* Top: Major & Minor Stars */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                    {p.majorStars.length > 0 ? (
                      p.majorStars.map(st => (
                        <span
                          key={st.name}
                          className="inline-flex items-center gap-0.5 text-xs sm:text-sm font-serif font-bold text-[#A6281D]"
                        >
                          <span>{st.name}</span>
                          {st.sihua && (
                            <span
                              className={`text-[9px] px-1 py-0 leading-tight font-bold ${SIHUA_BADGE_STYLE[st.sihua]}`}
                            >
                              {st.sihua}
                            </span>
                          )}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] font-serif text-[#8A7662] italic">
                        空宫（借对宫）
                      </span>
                    )}
                  </div>

                  {p.minorStars.length > 0 && (
                    <div className="flex flex-wrap gap-x-1.5 gap-y-0.5">
                      {p.minorStars.map(st => (
                        <span
                          key={st.name}
                          className={`inline-flex items-center gap-0.5 text-[10px] font-serif ${
                            st.tier === 'malefic' ? 'text-[#B45309] font-semibold' : 'text-[#2C6A4F]'
                          }`}
                        >
                          <span>{st.name}</span>
                          {st.sihua && (
                            <span
                              className={`text-[8px] px-0.5 leading-tight font-bold ${SIHUA_BADGE_STYLE[st.sihua]}`}
                            >
                              {st.sihua}
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bottom: Palace Name, Body Badge, Daxian & Ganzhi */}
                <div className="pt-2 mt-2 border-t border-[#E8DBC5]/80 flex items-end justify-between gap-1">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1 flex-wrap">
                      <strong
                        className={`text-xs font-serif font-bold ${
                          isSelf ? 'text-[#A6281D]' : 'text-[#2A2016]'
                        }`}
                      >
                        {p.palaceName}
                      </strong>
                      {p.isBodyPalace && (
                        <span className="px-1 py-0 border border-[#A6281D]/60 text-[9px] font-serif font-bold text-[#A6281D]">
                          身宫
                        </span>
                      )}
                      {role && (
                        <span
                          className={`text-[9px] font-serif font-bold ${
                            role === '三合' ? 'text-[#2C6A4F]' : 'text-[#A6281D]'
                          }`}
                        >
                          ·{role}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] font-mono tabular-nums text-[#8A7662]">
                      {p.daxianRange}
                    </div>
                  </div>
                  <span className="text-xs font-serif font-bold text-[#6B5644] shrink-0">
                    {p.ganzhi}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom 2-Column Monograph: Selected Palace Analysis + Medical-Astrological ReferenceDrawer Linkage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Selected Palace & San Fang Si Zheng Breakdown */}
        <section className="lg:col-span-7 song-sheet p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#E8DBC5] pb-3">
            <div className="flex items-center gap-2">
              <span className="vermilion-stamp px-1.5 py-0.5 text-[11px]">
                {activePalace.ganzhi}
              </span>
              <h4 className="font-serif font-bold text-base sm:text-lg text-[#2A2016]">
                {activePalace.palaceName}
                {activePalace.isBodyPalace ? '（兼身宫）' : ''} · 三方四正解盘
              </h4>
            </div>
            <span className="text-xs font-mono text-[#6B5644]">
              大限 {activePalace.daxianRange}
            </span>
          </div>

          <p className="text-xs sm:text-sm font-serif text-[#2A2016] leading-relaxed">
            {PALACE_MEANINGS[activePalace.palaceName]}
            {activePalace.majorStars.length > 0 ? (
              <>
                本宫坐守主星为
                <strong className="text-[#A6281D]">
                  「{activePalace.majorStars.map(s => s.name + (s.sihua ? `化${s.sihua}` : '')).join('、')}」
                </strong>
                。
              </>
            ) : (
              <>
                本宫无正曜（空宫），依紫微古法当借对宫
                <strong className="text-[#A6281D]">{oppositePalace.palaceName}</strong>主星
                <strong className="text-[#A6281D]">
                  「{oppositePalace.majorStars.map(s => s.name).join('、') || '辅星'}」
                </strong>
                入内参断。
              </>
            )}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[#E8DBC5] border border-[#E8DBC5] text-xs font-serif">
            {[
              { tag: '对宫冲照', p: oppositePalace, tone: 'text-[#A6281D]' },
              { tag: '三合会照（甲）', p: trineAPalace, tone: 'text-[#2C6A4F]' },
              { tag: '三合会照（乙）', p: trineBPalace, tone: 'text-[#2C6A4F]' },
            ].map(item => (
              <button
                key={item.tag}
                type="button"
                onClick={() => setSelectedBranchIdx(item.p.branchIdx)}
                className="bg-[#FBF6EB] hover:bg-[#F4EBD9]/75 p-3 text-left space-y-1 transition-colors"
              >
                <div className={`text-[10px] font-bold ${item.tone}`}>
                  {item.tag} · {item.p.ganzhi}
                </div>
                <div className="font-bold text-[#2A2016]">{item.p.palaceName}</div>
                <div className="text-[11px] text-[#6B5644]">
                  {item.p.majorStars.length > 0
                    ? item.p.majorStars.map(s => s.name + (s.sihua ? `(${s.sihua})` : '')).join(' · ')
                    : '空宫'}
                </div>
              </button>
            ))}
          </div>

          <div className="song-marginalia-note space-y-1">
            <div className="text-xs font-serif font-bold text-[#A6281D]">
              生年「{chart.sihua.stem}」干四化总断
            </div>
            <p className="text-xs sm:text-sm font-serif text-[#2A2016] leading-relaxed">
              {chart.sihua.desc}
            </p>
          </div>
        </section>

        {/* Right: Medical-Astrological Linkage (疾厄宫医易合参 · 直连经方/穴位浮笺) */}
        <section className="lg:col-span-5 song-sheet p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#E8DBC5] pb-3">
            <h4 className="font-serif font-bold text-base sm:text-lg text-[#A6281D] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>天纪医易合参 · 疾厄宫脏腑象</span>
            </h4>
            <span className="px-1.5 py-0.5 border border-[#2C6A4F]/50 text-[10px] font-serif font-bold text-[#2C6A4F]">
              {chart.medicalInsight.organElement}
            </span>
          </div>

          <div className="space-y-2 text-xs sm:text-sm font-serif text-[#2A2016] leading-relaxed">
            <p>
              本命疾厄宫主参星曜为
              <strong className="text-[#A6281D]">「{chart.medicalInsight.focusStar}」</strong>
              {chart.medicalInsight.borrowedFromOpposite && (
                <span className="text-xs text-[#6B5644]">（疾厄空宫，借对宫父母宫主星参断）</span>
              )}
              。{chart.medicalInsight.pathologyNote}
            </p>
          </div>

          {medFormulas.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-[#E8DBC5]">
              <div className="text-[11px] font-serif font-bold text-[#6B5644]">
                对应护养经方（点击即开朱批浮笺）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {medFormulas.map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      if (onOpenReference) {
                        onOpenReference({ type: 'formula', id: f.id });
                      } else if (onNavigate) {
                        onNavigate('matcher', f.id);
                      }
                    }}
                    className="px-2.5 py-1 border border-[#A6281D]/45 bg-[#FBF6EB] hover:bg-[#A6281D] hover:text-[#FBF6EB] text-xs font-serif font-bold text-[#A6281D] inline-flex items-center gap-1 transition-colors"
                  >
                    <span>{f.name.replace(/\s*\(.*?\)/g, '')}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5 pt-2 border-t border-[#E8DBC5]">
            <div className="text-[11px] font-serif font-bold text-[#6B5644]">
              对应经络要穴（点击定位与针灸心法）
            </div>
            <div className="flex flex-wrap gap-1.5">
              {chart.medicalInsight.acupoints.map(pt => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => {
                    if (onOpenReference) {
                      onOpenReference({ type: 'acupoint', id: pt });
                    } else if (onNavigate) {
                      onNavigate('acupuncture', pt);
                    }
                  }}
                  className="px-2.5 py-1 border border-[#2C6A4F]/45 bg-[#F4EBD9]/75 hover:bg-[#2C6A4F] hover:text-[#FBF6EB] text-xs font-serif font-bold text-[#2C6A4F] inline-flex items-center gap-1 transition-colors"
                >
                  <span>{pt}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-[#8A7662] font-serif pt-1">
            注：医易合参重在“上工治未病”以察先天体质偏颇，临证施治须以《伤寒论》脉证合参为准。
          </p>
        </section>
      </div>
    </div>
  );
};
