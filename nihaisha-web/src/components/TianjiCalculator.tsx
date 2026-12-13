import React, { useEffect, useMemo, useState } from 'react';
import { PageHeader } from './PageHeader';
import { ReferenceTarget } from './ReferenceDrawer';
import { ExportCardModal } from './ExportCardModal';
import { TabId } from '../utils/navigation';
import { resolveVerifiedFormulas } from '../data/acupointShanghan';
import {
  EARTHLY_BRANCHES,
  SHICHEN_RANGES,
  PALACE_MEANINGS,
  calculateZiweiChart,
  getSanFangSiZheng,
  getZiweiTransitForYear,
  getPalaceFlyingSihua,
  ZiweiPalace,
} from '../utils/ziweiEngine';
import {
  ZiweiProfileRecord,
  getZiweiProfiles,
  saveZiweiProfile,
  deleteZiweiProfile,
  subscribeZiweiProfiles,
} from '../utils/studyProgress';
import {
  Compass,
  Grid,
  Sparkles,
  ArrowUpRight,
  CalendarClock,
  BookmarkPlus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ScrollText,
  FolderOpen,
  Clock,
  Check,
} from 'lucide-react';

interface TianjiCalculatorProps {
  initialItemId?: string;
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
  禄: 'bg-[var(--jade-solid)] text-[var(--accent-on-solid)]',
  权: 'bg-[var(--gold)] text-[var(--accent-on-solid)]',
  科: 'bg-[var(--text-muted)] text-[var(--card-bg)]',
  忌: 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]',
};

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export const TianjiCalculator: React.FC<TianjiCalculatorProps> = ({
  initialItemId,
  onOpenReference,
  onNavigate,
}) => {
  const currentCalendarYear = useMemo(() => new Date().getFullYear(), []);
  const [birthYear, setBirthYear] = useState(1990);
  const [birthMonth, setBirthMonth] = useState(6);
  const [birthDay, setBirthDay] = useState(15);
  const [birthHour, setBirthHour] = useState(6);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [selectedBranchIdx, setSelectedBranchIdx] = useState<number | null>(null);

  // Daxian & Liunian transit state
  const [transitYear, setTransitYear] = useState<number>(currentCalendarYear);
  const [sihuaLayer, setSihuaLayer] = useState<'natal' | 'daxian' | 'liunian'>('natal');

  // Local Profile Archive state
  const [profiles, setProfiles] = useState<ZiweiProfileRecord[]>(() => getZiweiProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [profileName, setProfileName] = useState('');
  const [profileNote, setProfileNote] = useState('');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [showArchiveDrawer, setShowArchiveDrawer] = useState(false);

  // Export Card state
  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    return subscribeZiweiProfiles(setProfiles);
  }, []);

  // Handle deep-link from StudyBackupModal: profile:<id>
  useEffect(() => {
    if (!initialItemId || !initialItemId.startsWith('profile:')) return;
    const id = initialItemId.slice('profile:'.length);
    const match = getZiweiProfiles().find(p => p.id === id);
    if (!match) return;
    setBirthYear(match.birthYear);
    setBirthMonth(match.birthMonth);
    setBirthDay(match.birthDay);
    setBirthHour(match.birthHour);
    setGender(match.gender);
    setActiveProfileId(match.id);
    setProfileName(match.name);
    setProfileNote(match.note || '');
    setSelectedBranchIdx(null);
    setTransitYear(Math.max(match.birthYear, currentCalendarYear));
  }, [initialItemId, currentCalendarYear]);

  const safeDay = Math.min(birthDay, getDaysInMonth(birthYear, birthMonth));
  const safeTransitYear = Math.max(birthYear, Math.min(birthYear + 115, transitYear));

  const chart = useMemo(
    () => calculateZiweiChart(birthYear, birthMonth, safeDay, birthHour, gender),
    [birthYear, birthMonth, safeDay, birthHour, gender]
  );

  const transit = useMemo(
    () => getZiweiTransitForYear(chart, birthYear, safeTransitYear),
    [chart, birthYear, safeTransitYear]
  );

  // Ordered 12 Daxian steps for chronological decade ribbon
  const daxianSteps = useMemo(() => {
    const isClockwise = chart.daxianDirection === '顺行';
    return Array.from({ length: 12 }, (_, step) => {
      const branchIdx = isClockwise
        ? (chart.mingBranchIdx + step) % 12
        : (((chart.mingBranchIdx - step) % 12) + 12) % 12;
      const palace = chart.palacesByBranch[branchIdx];
      const startAge = chart.bureauNum + step * 10;
      const endAge = startAge + 9;
      return {
        step,
        branchIdx,
        palace,
        startAge,
        endAge,
        startYear: birthYear + startAge - 1,
      };
    });
  }, [chart, birthYear]);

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

  const activeSihuaBlock =
    sihuaLayer === 'daxian'
      ? {
          title: `大限「${transit.daxianPalace.ganzhi}·${transit.daxianPalace.palaceName}」四化`,
          data: transit.daxianSihua,
        }
      : sihuaLayer === 'liunian'
      ? {
          title: `流年「${transit.liunianGanzhi}·${transit.targetYear}年」四化`,
          data: transit.liunianSihua,
        }
      : {
          title: `生年「${chart.sihua.stem}」干四化`,
          data: chart.sihua,
        };

  const handleSetNow = () => {
    const now = new Date();
    const h = now.getHours();
    const shichenIdx = h === 23 ? 0 : Math.floor((h + 1) / 2) % 12;
    setBirthYear(now.getFullYear());
    setBirthMonth(now.getMonth() + 1);
    setBirthDay(now.getDate());
    setBirthHour(shichenIdx);
    setTransitYear(now.getFullYear());
    setActiveProfileId(null);
    setSelectedBranchIdx(null);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const mingPalace = chart.palacesByBranch[chart.mingBranchIdx];
    const mingSummary =
      mingPalace.majorStars.length > 0
        ? mingPalace.majorStars.map(s => s.name + (s.sihua ? `(${s.sihua})` : '')).join('·')
        : `空宫借${chart.palacesByBranch[(chart.mingBranchIdx + 6) % 12].majorStars.map(s => s.name).join('·') || '对宫'}`;
    const defaultLabel = `${gender === 'male' ? '乾造' : '坤造'} · ${birthYear}年${birthMonth}月${safeDay}日`;

    const { record } = saveZiweiProfile({
      id: activeProfileId || undefined,
      name: profileName.trim() || defaultLabel,
      birthYear,
      birthMonth,
      birthDay: safeDay,
      birthHour,
      gender,
      bureauName: chart.bureauName,
      fourPillarsSummary: `${chart.fourPillars.year} ${chart.fourPillars.month} ${chart.fourPillars.day} ${chart.fourPillars.hour}`,
      mingPalaceSummary: `${mingPalace.ganzhi}命宫 · ${mingSummary}`,
      note: profileNote.trim(),
    });
    setActiveProfileId(record.id);
    setProfileName(record.name);
    setSaveFeedback(`已归档命例「${record.name}」`);
    window.setTimeout(() => setSaveFeedback(null), 2600);
  };

  const handleLoadProfile = (rec: ZiweiProfileRecord) => {
    setBirthYear(rec.birthYear);
    setBirthMonth(rec.birthMonth);
    setBirthDay(rec.birthDay);
    setBirthHour(rec.birthHour);
    setGender(rec.gender);
    setActiveProfileId(rec.id);
    setProfileName(rec.name);
    setProfileNote(rec.note || '');
    setSelectedBranchIdx(null);
    setTransitYear(Math.max(rec.birthYear, currentCalendarYear));
  };

  const handleDeleteProfile = (id: string) => {
    deleteZiweiProfile(id);
    if (activeProfileId === id) {
      setActiveProfileId(null);
    }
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

  const flyingSihua = useMemo(
    () => getPalaceFlyingSihua(chart, activePalace.branchIdx),
    [chart, activePalace.branchIdx]
  );

  // Formatted text for Song-edition ExportCardModal
  const exportCardContent = useMemo(() => {
    const mingPalace = chart.palacesByBranch[chart.mingBranchIdx];
    const palaceLines = CLOCKWISE_BRANCH_ORDER.map(idx => {
      const p = chart.palacesByBranch[idx];
      const majors =
        p.majorStars.length > 0
          ? p.majorStars.map(s => `${s.name}${s.sihua ? `[${s.sihua}]` : ''}`).join('、')
          : '空宫';
      const minors =
        p.minorStars.length > 0
          ? ` ｜ 辅煞：${p.minorStars.map(s => s.name).join('、')}`
          : '';
      const flags = [
        p.isBodyPalace ? '身宫' : '',
        p.branchIdx === transit.daxianPalace.branchIdx ? '当前大限' : '',
        p.branchIdx === transit.liunianBranchIdx ? '当前流年' : '',
      ]
        .filter(Boolean)
        .join('·');
      return `${p.ganzhi}【${p.palaceName}${flags ? `·${flags}` : ''}】(${p.daxianRange})：${majors}${minors}`;
    }).join('\n');

    return [
      `【造化纲要】`,
      `命造：${gender === 'male' ? '乾造（男命）' : '坤造（女命）'}${profileName.trim() ? ` · ${profileName.trim()}` : ''}`,
      `公历：${birthYear}年${birthMonth}月${safeDay}日 ${EARTHLY_BRANCHES[birthHour]}时 (${SHICHEN_RANGES[birthHour]})`,
      `农历：${chart.lunar.label} ｜ 五行局：${chart.bureauName}（大限${chart.daxianDirection}）`,
      `命宫：${mingPalace.ganzhi} ｜ 命主：${chart.mingZhu} ｜ 身主：${chart.shenZhu}`,
      ``,
      `【四柱八字】`,
      `年柱 ${chart.fourPillars.year} ｜ 月柱 ${chart.fourPillars.month} ｜ 日柱 ${chart.fourPillars.day} ｜ 时柱 ${chart.fourPillars.hour}`,
      ``,
      `【生年与岁运四化】`,
      `生年(${chart.sihua.stem}干)：${chart.sihua.lu} · ${chart.sihua.quan} · ${chart.sihua.ke} · ${chart.sihua.ji}`,
      `大限(${transit.daxianPalace.ganzhi}·${transit.daxianPalace.palaceName} ${transit.daxianStartAge}–${transit.daxianEndAge}岁)：${transit.daxianSihua.lu} · ${transit.daxianSihua.quan} · ${transit.daxianSihua.ke} · ${transit.daxianSihua.ji}`,
      `流年(${transit.targetYear}年 ${transit.liunianGanzhi}·虚岁${transit.nominalAge}·入${transit.liunianPalace.palaceName})：${transit.liunianSihua.lu} · ${transit.liunianSihua.quan} · ${transit.liunianSihua.ke} · ${transit.liunianSihua.ji}`,
      ``,
      `【十二宫星曜一览】`,
      palaceLines,
      ``,
      `【天纪医易合参 · 疾厄宫脏腑象】`,
      `主参星曜：${chart.medicalInsight.focusStar}（${chart.medicalInsight.organElement}）`,
      `病机提示：${chart.medicalInsight.pathologyNote}`,
      `护养经方：${medFormulas.map(f => f.name.replace(/\s*\(.*?\)/g, '')).join('、') || chart.medicalInsight.formulas.join('、')}`,
      `参考要穴：${chart.medicalInsight.acupoints.join('、')}`,
      profileNote.trim() ? `\n【案头札记】\n${profileNote.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }, [
    chart,
    transit,
    gender,
    birthYear,
    birthMonth,
    safeDay,
    birthHour,
    profileName,
    profileNote,
    medFormulas,
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <PageHeader
        icon={Compass}
        badgeText="天时象数 · 天纪数术"
        badgeSubtext="真万年历四柱 · 紫微十二宫 · 大限流年 · 命例档案"
        title="天纪四柱八字与紫微斗数真盘"
        description="内置 1900–2050 公农历换算、节气换柱与紫微斗数安星引擎：支持生年、大限、流年三层四化推演、三方四正动态飞线、本地命例归档及宣纸命签雕版导出。"
        rightAction={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="px-3 py-1.5 border border-[var(--accent-border)] bg-[var(--accent-light)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold text-[var(--accent)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ScrollText className="w-3.5 h-3.5" />
              <span>宣纸命签</span>
            </button>
            <button
              type="button"
              onClick={handleSetNow}
              className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] hover:text-[var(--accent)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <CalendarClock className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>以当前时刻起盘</span>
            </button>
          </div>
        }
      />

      {/* Birth Parameters & Local Profile Archive Song Sheet */}
      <section className="song-sheet p-5 sm:p-6 mb-8 space-y-5">
        <div className="text-xs font-serif font-bold text-[var(--text-muted)] pb-3 border-b border-[var(--card-border-subtle)] flex items-center justify-between flex-wrap gap-2">
          <span>生辰四柱参数设定（公历输入 · 自动换算农历与节气）</span>
          <span className="font-mono text-[var(--accent)] font-bold">
            {gender === 'male' ? '乾造（男命）' : '坤造（女命）'} · {chart.lunar.label} · {chart.bureauName}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-serif font-bold text-[var(--text-muted)] mb-1.5">公历年份</label>
            <input
              type="number"
              min="1905"
              max="2045"
              value={birthYear}
              onChange={e => {
                const v = parseInt(e.target.value, 10);
                if (!Number.isNaN(v)) {
                  const clamped = Math.max(1905, Math.min(2045, v));
                  setBirthYear(clamped);
                  if (transitYear < clamped) setTransitYear(clamped);
                  setSelectedBranchIdx(null);
                }
              }}
              className="w-full px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-sm font-mono font-bold tabular-nums text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-serif font-bold text-[var(--text-muted)] mb-1.5">公历月份</label>
            <select
              value={birthMonth}
              onChange={e => {
                setBirthMonth(parseInt(e.target.value, 10));
                setSelectedBranchIdx(null);
              }}
              className="w-full px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-sm font-serif font-bold text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} 月
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-serif font-bold text-[var(--text-muted)] mb-1.5">公历日期</label>
            <select
              value={safeDay}
              onChange={e => {
                setBirthDay(parseInt(e.target.value, 10));
                setSelectedBranchIdx(null);
              }}
              className="w-full px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-sm font-serif font-bold text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
            >
              {Array.from({ length: getDaysInMonth(birthYear, birthMonth) }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} 日
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-serif font-bold text-[var(--text-muted)] mb-1.5">出生时辰</label>
            <select
              value={birthHour}
              onChange={e => {
                setBirthHour(parseInt(e.target.value, 10));
                setSelectedBranchIdx(null);
              }}
              className="w-full px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-sm font-serif font-bold text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
            >
              {EARTHLY_BRANCHES.map((b, idx) => (
                <option key={b} value={idx}>
                  {b}时 ({SHICHEN_RANGES[idx]})
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-serif font-bold text-[var(--text-muted)] mb-1.5">命造阴阳</label>
            <div className="grid grid-cols-2 border border-[var(--card-border)] divide-x divide-[var(--card-border)] overflow-hidden">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`py-2 text-xs font-serif font-bold transition-colors ${
                  gender === 'male'
                    ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                    : 'bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                乾造
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`py-2 text-xs font-serif font-bold transition-colors ${
                  gender === 'female'
                    ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                    : 'bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                坤造
              </button>
            </div>
          </div>
        </div>

        {/* Local Ziwei Profile Archive Bar */}
        <div className="pt-4 border-t border-[var(--card-border-subtle)] space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-xs font-serif">
              <FolderOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span className="font-bold text-[var(--text-main)]">本地命例档案簿</span>
              <span className="font-mono tabular-nums text-[11px] text-[var(--text-subtle)]">
                ({profiles.length} 份)
              </span>
              {saveFeedback && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--jade)]">
                  <Check className="w-3 h-3" />
                  <span>{saveFeedback}</span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {activeProfileId && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveProfileId(null);
                    setProfileName('');
                    setProfileNote('');
                  }}
                  className="text-[11px] font-serif text-[var(--text-subtle)] hover:text-[var(--accent)]"
                >
                  另建新命例
                </button>
              )}
              {profiles.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowArchiveDrawer(prev => !prev)}
                  className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] text-[11px] font-serif font-bold text-[var(--text-main)] hover:text-[var(--accent)] transition-colors"
                >
                  {showArchiveDrawer ? '收起已存命例' : `展开已存命例 (${profiles.length})`}
                </button>
              )}
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              value={profileName}
              onChange={e => setProfileName(e.target.value)}
              maxLength={28}
              placeholder="命例称谓（如：本人命盘、家父、案例甲）"
              className="sm:col-span-4 px-3 py-1.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)]"
            />
            <input
              type="text"
              value={profileNote}
              onChange={e => setProfileNote(e.target.value)}
              maxLength={180}
              placeholder="案头简注（可选，如：体质特征、重点大限、应验纪要）"
              className="sm:col-span-6 px-3 py-1.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              className="sm:col-span-2 px-3 py-1.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>{activeProfileId ? '更新命例' : '存为命例'}</span>
            </button>
          </form>

          {showArchiveDrawer && profiles.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
              {profiles.map(rec => {
                const isCurrent = rec.id === activeProfileId;
                return (
                  <div
                    key={rec.id}
                    className={`border p-3 flex flex-col justify-between gap-2 transition-colors ${
                      isCurrent
                        ? 'border-[var(--accent)] bg-[var(--accent-light)]'
                        : 'border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent-border)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleLoadProfile(rec)}
                        className="text-left min-w-0 flex-1 space-y-0.5"
                      >
                        <div className="font-serif font-bold text-xs sm:text-sm text-[var(--text-main)] truncate">
                          {rec.name}
                          {isCurrent && (
                            <span className="ml-1.5 text-[10px] text-[var(--accent)] font-normal">
                              · 当前载入
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                          {rec.birthYear}-{String(rec.birthMonth).padStart(2, '0')}-{String(rec.birthDay).padStart(2, '0')} · {EARTHLY_BRANCHES[rec.birthHour]}时 · {rec.gender === 'male' ? '乾' : '坤'}
                        </div>
                        <div className="text-[11px] font-serif text-[var(--accent)] truncate">
                          {rec.bureauName} · {rec.fourPillarsSummary}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProfile(rec.id)}
                        aria-label={`删除命例 ${rec.name}`}
                        className="p-1 text-[var(--text-subtle)] hover:text-[var(--accent)] transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {rec.note && (
                      <p className="text-[11px] font-serif text-[var(--text-muted)] line-clamp-1 border-t border-[var(--card-border-subtle)] pt-1.5">
                        {rec.note}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Four Pillars Classical Hairlined Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--card-border)] divide-x divide-y sm:divide-y-0 divide-[var(--card-border)] bg-[var(--card-bg)] mb-8">
        {[
          { label: '年柱 · 祖业根基', val: chart.fourPillars.year, desc: '以立春交节换年' },
          { label: '月柱 · 父母提纲', val: chart.fourPillars.month, desc: '十二节令五虎遁月' },
          { label: '日柱 · 本命元神', val: chart.fourPillars.day, desc: '精确儒略日推演' },
          { label: '时柱 · 后嗣归宿', val: chart.fourPillars.hour, desc: '日干五鼠遁起时' },
        ].map((col, idx) => (
          <div key={idx} className="p-4 sm:p-5 text-center space-y-1">
            <div className="text-xs font-serif text-[var(--text-muted)]">{col.label}</div>
            <div className="text-3xl sm:text-4xl font-serif font-bold text-[var(--accent)] py-1 tracking-widest">
              {col.val}
            </div>
            <div className="text-[11px] text-[var(--text-subtle)] font-serif">{col.desc}</div>
          </div>
        ))}
      </section>

      {/* Authentic Song-Edition 口字形 4×4 Zi Wei Dou Shu Plate + Daxian/Liunian Transit */}
      <section className="song-sheet p-5 sm:p-8 mb-8 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[var(--card-border-subtle)] pb-3.5">
          <div className="flex items-center gap-2">
            <Grid className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)]">
              紫微斗数十二宫真盘（口字形天盘 · 大限流年联动）
            </h3>
          </div>
          <div className="flex items-center gap-3 flex-wrap text-[11px] font-serif text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-0.5 bg-[var(--accent)] inline-block" />
              <span>对宫冲照</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-0.5 bg-[var(--jade)] inline-block" />
              <span>三合会照</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 border border-[var(--gold)] bg-[var(--gold-soft)] inline-block" />
              <span>大限宫</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 border border-[var(--jade)] bg-[var(--jade-soft)] inline-block" />
              <span>流年宫</span>
            </span>
          </div>
        </div>

        {/* Interactive Daxian & Liunian Control Ribbon */}
        <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-3.5 sm:p-4 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2 flex-wrap text-xs font-serif">
              <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span className="font-bold text-[var(--text-main)]">岁运推演年份：</span>
              <div className="inline-flex items-center border border-[var(--card-border)] bg-[var(--card-bg)] divide-x divide-[var(--card-border)]">
                <button
                  type="button"
                  onClick={() => setTransitYear(y => Math.max(birthYear, y - 1))}
                  aria-label="上一年"
                  className="px-2 py-1 text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  min={birthYear}
                  max={birthYear + 115}
                  value={safeTransitYear}
                  onChange={e => {
                    const v = parseInt(e.target.value, 10);
                    if (!Number.isNaN(v)) setTransitYear(v);
                  }}
                  aria-label="流年公历年份"
                  className="w-16 py-1 text-center font-mono tabular-nums font-bold text-xs bg-transparent text-[var(--text-main)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setTransitYear(y => Math.min(birthYear + 115, y + 1))}
                  aria-label="下一年"
                  className="px-2 py-1 text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setTransitYear(Math.max(birthYear, currentCalendarYear))}
                className="px-2 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-[11px] font-serif text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
              >
                今岁 ({currentCalendarYear})
              </button>
            </div>

            <div className="flex items-center gap-3 flex-wrap text-xs font-serif">
              <span className="text-[var(--text-muted)]">
                虚岁 <strong className="font-mono tabular-nums text-[var(--text-main)]">{transit.nominalAge}</strong> 岁
              </span>
              <span className="text-[var(--gold)] font-bold">
                大限：{transit.daxianPalace.ganzhi} {transit.daxianPalace.palaceName} ({transit.daxianStartAge}–{transit.daxianEndAge}岁)
              </span>
              <span className="text-[var(--jade)] font-bold">
                流年：{transit.liunianGanzhi} · 入{transit.liunianPalace.palaceName}
              </span>
              <span className="text-[var(--accent)] font-bold">
                小限：{transit.xiaoxianPalace.ganzhi} · 入{transit.xiaoxianPalace.palaceName}
              </span>
            </div>
          </div>

          {/* 12-Daxian Quick Decade Selector Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-[var(--card-border-subtle)]">
            {daxianSteps.map(item => {
              const isActiveDaxian = item.step === transit.daxianIndex;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => {
                    setTransitYear(item.startYear);
                    setSelectedBranchIdx(item.branchIdx);
                    setSihuaLayer('daxian');
                  }}
                  className={`px-2 py-1 border text-[11px] font-serif whitespace-nowrap transition-colors shrink-0 ${
                    isActiveDaxian
                      ? 'border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--gold)] font-bold'
                      : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <span className="font-mono tabular-nums">{item.startAge}–{item.endAge}</span>
                  <span className="ml-1">{item.palace.palaceName.replace('宫', '')}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4×4 Classical Square Plate */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-[var(--card-border)] border-2 border-[var(--card-border)]">
          {/* Center 2×2 Zhong Gong (中宫) with Fixed Semantic SVG 三方四正 Overlay */}
          <div className="col-span-2 md:col-start-2 md:col-span-2 md:row-start-2 md:row-span-2 bg-[var(--bg-surface-soft)] relative p-4 sm:p-6 flex flex-col justify-between min-h-[268px] sm:min-h-[320px] overflow-hidden">
            {/* SVG San Fang Si Zheng Connection Lines — semantic CSS variables work in BOTH Parchment & Dark-Ink */}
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
                stroke="var(--card-border)"
                strokeWidth="0.7"
                opacity="0.75"
              />
              {/* 三合 triangle (Self -> TrineA -> TrineB -> Self) */}
              <polygon
                points={`${pSelf.x},${pSelf.y} ${pTriA.x},${pTriA.y} ${pTriB.x},${pTriB.y}`}
                fill="var(--jade)"
                fillOpacity="0.09"
                stroke="var(--jade)"
                strokeWidth="1.4"
                strokeOpacity="0.78"
              />
              {/* 对宫 axis (Self -> Opposite) */}
              <line
                x1={pSelf.x}
                y1={pSelf.y}
                x2={pOpp.x}
                y2={pOpp.y}
                stroke="var(--accent)"
                strokeWidth="1.65"
                strokeDasharray="4 3"
                strokeOpacity="0.88"
              />
              {/* Endpoint anchor dots */}
              <circle cx={pSelf.x} cy={pSelf.y} r="3.8" fill="var(--accent)" />
              <circle cx={pOpp.x} cy={pOpp.y} r="3" fill="var(--accent)" opacity="0.88" />
              <circle cx={pTriA.x} cy={pTriA.y} r="2.7" fill="var(--jade)" opacity="0.9" />
              <circle cx={pTriB.x} cy={pTriB.y} r="2.7" fill="var(--jade)" opacity="0.9" />
            </svg>

            {/* Center Palace Content (above SVG) */}
            <div className="relative z-10 flex flex-col justify-between h-full space-y-3">
              <div className="flex items-start justify-between gap-2 border-b border-[var(--card-border)] pb-2.5">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">
                      {chart.bureauName}
                    </span>
                    <span className="text-xs font-serif font-bold text-[var(--text-main)]">
                      {gender === 'male' ? '乾造' : '坤造'} · 大限{chart.daxianDirection}
                    </span>
                  </div>
                  <p className="text-[11px] font-serif text-[var(--text-muted)] mt-1">
                    {chart.lunar.label} · {EARTHLY_BRANCHES[birthHour]}时
                  </p>
                </div>
                <div className="text-right text-[11px] font-serif text-[var(--text-muted)]">
                  <div>
                    命主：<strong className="text-[var(--text-main)]">{chart.mingZhu}</strong>
                  </div>
                  <div>
                    身主：<strong className="text-[var(--text-main)]">{chart.shenZhu}</strong>
                  </div>
                </div>
              </div>

              {/* 3-Layer Si Hua Switcher inside Center Palace (生年 / 大限 / 流年) */}
              <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[11px] font-serif font-bold text-[var(--accent)]">
                    {activeSihuaBlock.title}
                  </span>
                  <div className="inline-flex border border-[var(--card-border)] divide-x divide-[var(--card-border)] text-[10px] font-serif">
                    {(
                      [
                        { id: 'natal', label: '生年' },
                        { id: 'daxian', label: '大限' },
                        { id: 'liunian', label: '流年' },
                      ] as const
                    ).map(tab => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSihuaLayer(tab.id)}
                        className={`px-2 py-0.5 transition-colors ${
                          sihuaLayer === tab.id
                            ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                            : 'bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] font-serif">
                  <span className="text-[var(--jade)] font-bold">禄：{activeSihuaBlock.data.lu}</span>
                  <span className="text-[var(--gold)] font-bold">权：{activeSihuaBlock.data.quan}</span>
                  <span className="text-[var(--text-main)] font-bold">科：{activeSihuaBlock.data.ke}</span>
                  <span className="text-[var(--accent)] font-bold">忌：{activeSihuaBlock.data.ji}</span>
                </div>
              </div>

              {/* Active San Fang Si Zheng readout & quick jump */}
              <div className="text-[11px] font-serif text-[var(--text-muted)] flex items-center justify-between flex-wrap gap-1.5 border-t border-[var(--card-border)] pt-2">
                <span>
                  三方四正：
                  <strong className="text-[var(--accent)]">{activePalace.palaceName}</strong> · 对
                  <strong className="text-[var(--accent)]">{oppositePalace.palaceName}</strong> · 会
                  <strong className="text-[var(--jade)]">
                    {trineAPalace.palaceName}/{trineBPalace.palaceName}
                  </strong>
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedBranchIdx(chart.mingBranchIdx)}
                    className="text-[var(--accent)] hover:underline font-bold"
                  >
                    回看命宫
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedBranchIdx(transit.liunianBranchIdx)}
                    className="text-[var(--jade)] hover:underline font-bold"
                  >
                    看流年宫
                  </button>
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => onNavigate('fengshui', `ming:${birthYear}:${gender}`)}
                      className="text-[var(--text-main)] hover:text-[var(--accent)] hover:underline font-bold"
                      title="带入当前出生年与性别，前往阳宅罗盘合参本命卦与九宫格局"
                    >
                      带入阳宅 ↗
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
            const isActiveDaxian = branchIdx === transit.daxianPalace.branchIdx;
            const isActiveLiunian = branchIdx === transit.liunianBranchIdx;
            const isActiveXiaoxian = branchIdx === transit.xiaoxianBranchIdx;

            return (
              <button
                key={branchIdx}
                type="button"
                onClick={() => setSelectedBranchIdx(branchIdx)}
                className={`${GRID_POS_BY_BRANCH[branchIdx]} text-left p-3 sm:p-3.5 min-h-[138px] sm:min-h-[158px] flex flex-col justify-between transition-colors relative border-t-2 ${
                  isSelf
                    ? 'bg-[var(--bg-surface-soft)] border-t-[var(--accent)]'
                    : isOpp
                    ? 'bg-[var(--card-bg)] border-t-[var(--accent-border)]'
                    : isTrine
                    ? 'bg-[var(--card-bg)] border-t-[var(--jade)]'
                    : 'bg-[var(--card-bg)] border-t-transparent hover:bg-[var(--bg-surface-hover)]'
                }`}
              >
                {/* Top: Major & Minor Stars + Transit Tags */}
                <div className="space-y-1.5">
                  {(isActiveDaxian || isActiveLiunian || isActiveXiaoxian) && (
                    <div className="flex items-center gap-1 flex-wrap mb-1">
                      {isActiveDaxian && (
                        <span className="px-1.5 py-0 border border-[var(--gold)] bg-[var(--gold-soft)] text-[9px] font-serif font-bold text-[var(--gold)]">
                          大限
                        </span>
                      )}
                      {isActiveLiunian && (
                        <span className="px-1.5 py-0 border border-[var(--jade)] bg-[var(--jade-soft)] text-[9px] font-serif font-bold text-[var(--jade)]">
                          {transit.liunianGanzhi}流年
                        </span>
                      )}
                      {isActiveXiaoxian && (
                        <span className="px-1.5 py-0 border border-[var(--accent-border)] bg-[var(--accent-light)] text-[9px] font-serif font-bold text-[var(--accent)]">
                          小限
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                    {p.majorStars.length > 0 ? (
                      p.majorStars.map(st => (
                        <span
                          key={st.name}
                          className="inline-flex items-center gap-0.5 text-xs sm:text-sm font-serif font-bold text-[var(--accent)]"
                        >
                          <span>{st.name}</span>
                          {st.brightness && (
                            <span
                              className={`text-[9px] font-normal ${
                                st.brightness === '庙' || st.brightness === '旺'
                                  ? 'text-[var(--jade)]'
                                  : st.brightness === '陷' || st.brightness === '不'
                                  ? 'text-[var(--gold)]'
                                  : 'text-[var(--text-subtle)]'
                              }`}
                            >
                              {st.brightness}
                            </span>
                          )}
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
                      <span className="text-[11px] font-serif text-[var(--text-subtle)] italic">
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
                            st.tier === 'malefic' ? 'text-[var(--gold)] font-semibold' : 'text-[var(--jade)]'
                          }`}
                        >
                          <span>{st.name}</span>
                          {st.brightness && (
                            <span className="text-[8px] opacity-75">{st.brightness}</span>
                          )}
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
                <div className="pt-2 mt-2 border-t border-[var(--card-border-subtle)] flex items-end justify-between gap-1">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1 flex-wrap">
                      <strong
                        className={`text-xs font-serif font-bold ${
                          isSelf ? 'text-[var(--accent)]' : 'text-[var(--text-main)]'
                        }`}
                      >
                        {p.palaceName}
                      </strong>
                      {p.isBodyPalace && (
                        <span className="px-1 py-0 border border-[var(--accent-border)] text-[9px] font-serif font-bold text-[var(--accent)]">
                          身宫
                        </span>
                      )}
                      {role && (
                        <span
                          className={`text-[9px] font-serif font-bold ${
                            role === '三合' ? 'text-[var(--jade)]' : 'text-[var(--accent)]'
                          }`}
                        >
                          ·{role}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] font-mono tabular-nums text-[var(--text-subtle)]">
                      {p.daxianRange}
                    </div>
                  </div>
                  <span className="text-xs font-serif font-bold text-[var(--text-muted)] shrink-0">
                    {p.ganzhi}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom 2-Column Monograph: Selected Palace & Transit Analysis + Medical-Astrological Linkage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Selected Palace & San Fang Si Zheng Breakdown */}
        <section className="lg:col-span-7 song-sheet p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--card-border-subtle)] pb-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="vermilion-stamp px-1.5 py-0.5 text-[11px]">
                {activePalace.ganzhi}
              </span>
              <h4 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)]">
                {activePalace.palaceName}
                {activePalace.isBodyPalace ? '（兼身宫）' : ''} · 三方四正解盘
              </h4>
            </div>
            <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
              大限 {activePalace.daxianRange}
            </span>
          </div>

          <p className="text-xs sm:text-sm font-serif text-[var(--text-main)] leading-relaxed">
            {PALACE_MEANINGS[activePalace.palaceName]}
            {activePalace.majorStars.length > 0 ? (
              <>
                本宫坐守主星为
                <strong className="text-[var(--accent)]">
                  「{activePalace.majorStars.map(s => s.name + (s.sihua ? `化${s.sihua}` : '')).join('、')}」
                </strong>
                。
              </>
            ) : (
              <>
                本宫无正曜（空宫），依紫微古法当借对宫
                <strong className="text-[var(--accent)]">{oppositePalace.palaceName}</strong>主星
                <strong className="text-[var(--accent)]">
                  「{oppositePalace.majorStars.map(s => s.name).join('、') || '辅星'}」
                </strong>
                入内参断。
              </>
            )}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[var(--card-border-subtle)] border border-[var(--card-border-subtle)] text-xs font-serif">
            {[
              { tag: '对宫冲照', p: oppositePalace, tone: 'text-[var(--accent)]' },
              { tag: '三合会照（甲）', p: trineAPalace, tone: 'text-[var(--jade)]' },
              { tag: '三合会照（乙）', p: trineBPalace, tone: 'text-[var(--jade)]' },
            ].map(item => (
              <button
                key={item.tag}
                type="button"
                onClick={() => setSelectedBranchIdx(item.p.branchIdx)}
                className="bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] p-3 text-left space-y-1 transition-colors"
              >
                <div className={`text-[10px] font-bold ${item.tone}`}>
                  {item.tag} · {item.p.ganzhi}
                </div>
                <div className="font-bold text-[var(--text-main)]">{item.p.palaceName}</div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {item.p.majorStars.length > 0
                    ? item.p.majorStars.map(s => s.name + (s.sihua ? `(${s.sihua})` : '')).join(' · ')
                    : '空宫'}
                </div>
              </button>
            ))}
          </div>

          {/* Palace Flying Sihua & Self-Transformation Panel (宫干飞星四化与自化推演) */}
          <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-serif font-bold text-[var(--text-main)]">
                宫干飞星四化（{flyingSihua.sourcePalaceName} · {flyingSihua.sourceStem}干飞出）
              </span>
              <span className="text-[11px] font-serif text-[var(--text-subtle)]">
                点击飞入宫位可追踪流向
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
              {flyingSihua.flights.map(fl => (
                <button
                  key={fl.type}
                  type="button"
                  onClick={() => setSelectedBranchIdx(fl.targetBranchIdx)}
                  className="bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] p-2.5 text-left space-y-1 transition-colors"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className={`text-[10px] px-1 py-0 font-bold ${SIHUA_BADGE_STYLE[fl.type]}`}>
                      化{fl.type}
                    </span>
                    {fl.isSelfOutward ? (
                      <span className="text-[10px] font-serif font-bold text-[var(--accent)]">
                        离心自化
                      </span>
                    ) : fl.isIntoOpposite ? (
                      <span className="text-[10px] font-serif font-bold text-[var(--gold)]">
                        飞入对宫
                      </span>
                    ) : null}
                  </div>
                  <div className="text-xs font-serif font-bold text-[var(--text-main)]">
                    {fl.starName}
                  </div>
                  <div className="text-[11px] font-serif text-[var(--text-muted)]">
                    入{fl.targetPalaceName} ({fl.targetGanzhi})
                  </div>
                </button>
              ))}
            </div>

            {flyingSihua.inwardFromOpposite.length > 0 && (
              <div className="text-[11px] font-serif text-[var(--jade)] pt-1 border-t border-[var(--card-border-subtle)]">
                <strong>向心自化提示：</strong>
                对宫（{flyingSihua.inwardFromOpposite[0].fromPalaceName}）宫干飞入本宫：
                {flyingSihua.inwardFromOpposite
                  .map(item => `${item.starName}化${item.type}`)
                  .join('、')}
                ，主外缘力量回引本宫，逢大限流年引动尤显。
              </div>
            )}
          </div>

          <div className="song-marginalia-note space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-serif font-bold text-[var(--accent)]">
                {activeSihuaBlock.title}总断
              </span>
              <span className="text-[11px] font-serif text-[var(--text-subtle)]">
                {sihuaLayer === 'natal'
                  ? '先天格局垂象'
                  : sihuaLayer === 'daxian'
                  ? `十年运程重心 · ${transit.daxianStartAge}–${transit.daxianEndAge}岁`
                  : `${transit.targetYear}年流年应期`}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-serif text-[var(--text-main)] leading-relaxed">
              {activeSihuaBlock.data.desc}
            </p>
          </div>
        </section>

        {/* Right: Medical-Astrological Linkage (疾厄宫医易合参 · 直连经方/穴位浮笺) */}
        <section className="lg:col-span-5 song-sheet p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--card-border-subtle)] pb-3 flex-wrap">
            <h4 className="font-serif font-bold text-base sm:text-lg text-[var(--accent)] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>天纪医易合参 · 疾厄宫脏腑象</span>
            </h4>
            <span className="px-1.5 py-0.5 border border-[var(--jade)] bg-[var(--jade-soft)] text-[10px] font-serif font-bold text-[var(--jade)]">
              {chart.medicalInsight.organElement}
            </span>
          </div>

          <div className="space-y-2 text-xs sm:text-sm font-serif text-[var(--text-main)] leading-relaxed">
            <p>
              本命疾厄宫主参星曜为
              <strong className="text-[var(--accent)]">「{chart.medicalInsight.focusStar}」</strong>
              {chart.medicalInsight.borrowedFromOpposite && (
                <span className="text-xs text-[var(--text-muted)]">（疾厄空宫，借对宫父母宫主星参断）</span>
              )}
              。{chart.medicalInsight.pathologyNote}
            </p>
          </div>

          {medFormulas.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-[var(--card-border-subtle)]">
              <div className="text-[11px] font-serif font-bold text-[var(--text-muted)]">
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
                    className="px-2.5 py-1 border border-[var(--accent-border)] bg-[var(--card-bg)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold text-[var(--accent)] inline-flex items-center gap-1 transition-colors"
                  >
                    <span>{f.name.replace(/\s*\(.*?\)/g, '')}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5 pt-2 border-t border-[var(--card-border-subtle)]">
            <div className="text-[11px] font-serif font-bold text-[var(--text-muted)]">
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
                  className="px-2.5 py-1 border border-[var(--jade)] bg-[var(--jade-soft)] hover:bg-[var(--jade-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold text-[var(--jade)] inline-flex items-center gap-1 transition-colors"
                >
                  <span>{pt}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-[var(--text-subtle)] font-serif pt-1">
            注：医易合参重在“上工治未病”以察先天体质偏颇，临证施治须以《伤寒论》脉证合参为准。
          </p>
        </section>
      </div>

      {/* Song-Edition Ziwei Chart Export Card Modal */}
      <ExportCardModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        title={profileName.trim() ? `紫微命签 · ${profileName.trim()}` : `紫微四柱命签 · ${chart.fourPillars.year}年造`}
        subtitle={`${gender === 'male' ? '乾造' : '坤造'} · ${chart.lunar.label} · ${chart.bureauName} · ${transit.targetYear}年(${transit.liunianGanzhi})推演`}
        source="倪海厦经方书房 · 天纪紫微斗数推演台"
        content={exportCardContent}
        tags={[chart.bureauName, `${chart.fourPillars.year}年`, `${transit.daxianPalace.palaceName}大限`, chart.medicalInsight.organElement]}
      />
    </div>
  );
};
