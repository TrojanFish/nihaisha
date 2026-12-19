import React, { useState, useEffect, useMemo } from 'react';
import { formulasData } from '../data/formulas';
import { bencaoHerbsData, CLASSIC_HERB_PAIRS } from '../data/bencaoHerbs';
import { hantangData } from '../data/hantangFormulas';
import { acupunctureData } from '../data/acupuncture';
import { hexagramsData } from '../data/hexagrams';
import { booksData } from '../data/books';
import { ZHONGJING_PULSES, ABDOMINAL_ZONES, TENDER_POINT_DIAGNOSTICS } from '../data/diagnostics';
import { FACE_ZONES } from '../data/xiangfa';
import { loadAllMergedCases, MergedCase } from '../data/cases';
import { matchPinyinQuery } from '../utils/pinyin';
import {
  RENJI_SYLLABUS,
  SPACE_DEFINITIONS,
  RecentStudyItem,
  TabId,
} from '../utils/navigation';
import {
  SavedBookmark,
  toggleBookmark,
  getAllChapterNotes,
  getCustomFlashcards,
  getFlashcardSrsMap,
  isCardDueForReview,
  getStudyStreak,
  getSavedPrescriptions,
  subscribeFlashcardSrs,
  subscribeStudyActivity,
  subscribeSavedPrescriptions,
} from '../utils/studyProgress';
import {
  getClinicalCaseDraft,
  getClinicalCaseDraftCount,
  getSavedClinicalRecords,
  subscribeClinicalCaseDraft,
  subscribeSavedClinicalRecords,
} from '../utils/clinicalCaseSession';
import {
  getDifferentialStats,
  subscribeDifferentialStats,
  TOTAL_DIFFERENTIAL_SCENARIOS,
} from '../utils/differentialEngine';
import { FORMULA_DIFFERENTIAL_GROUPS } from '../data/formulaDifferentials';
import { flashcardsData } from '../data/flashcards';
import {
  calculateFourPillars,
  solarToLunar,
  getSolarTermDay,
  SOLAR_TERM_NAMES_BY_JAN,
} from '../utils/ziweiEngine';
import { ShichenDial } from './ShichenDial';
import { ReferenceTarget } from './ReferenceDrawer';
import { StudyArchiveTab } from './StudyBackupModal';
import {
  Search,
  ArrowRight,
  ArrowUpRight,
  History,
  Bookmark,
  Compass,
  Database,
  Tag,
  X,
  BookOpen,
  ClipboardList,
  Scale,
  Timer,
} from 'lucide-react';

interface HomeMonographProps {
  onNavigate: (tab: TabId, itemId?: string, meta?: Omit<RecentStudyItem, 'timestamp'>) => void;
  onOpenReference: (target: ReferenceTarget) => void;
  recentItems: RecentStudyItem[];
  bookmarks: SavedBookmark[];
  onOpenBackup?: (tab?: StudyArchiveTab) => void;
  onOpenCaseDrawer?: () => void;
}

const NEWCOMER_PATHS: Array<{
  key: string;
  numeral: string;
  goalLabel: string;
  tab: TabId;
  itemId?: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  cta: string;
}> = [
  {
    key: 'path-symptom',
    numeral: '壹',
    goalLabel: '查日常不适',
    tab: 'matcher',
    title: '按症状查经方与克数',
    subtitle: '失眠、怕冷、胃痛或外感风寒？输入口语症状，同步查看方解、汉制换算与真案。',
    categoryLabel: '临证案台',
    cta: '进入案台',
  },
  {
    key: 'path-renji',
    numeral: '贰',
    goalLabel: '零基础系统学',
    tab: 'reader',
    itemId: 'zhenjiu',
    title: '依倪师次序读《人纪》',
    subtitle: '先针灸，次本草、内经，再读伤寒与金匮；文中经方与穴位随点即开「朱批浮笺」。',
    categoryLabel: '研经书房',
    cta: '翻开针灸卷',
  },
  {
    key: 'path-health',
    numeral: '叁',
    goalLabel: '测当下体质',
    tab: 'health',
    title: '3 分钟倪师十问自测',
    subtitle: '对照六大健康金标准与十问歌，记录睡眠、寒热、二便与胃口基线。',
    categoryLabel: '临证案台',
    cta: '开始自测',
  },
  {
    key: 'path-cosmos',
    numeral: '肆',
    goalLabel: '观象数天时',
    tab: 'hexagrams',
    title: '64 卦互动变爻与经络',
    subtitle: '拨动六爻实时推演卦变，或按十二时辰子午流注查当下当令经脉。',
    categoryLabel: '天时象数',
    cta: '打开图谱',
  },
];

const QUICK_QUERIES = [
  { label: '失眠', query: '失眠' },
  { label: '怕冷', query: '怕冷' },
  { label: '生附子', query: '生附子' },
  { label: '桂枝汤', query: '桂枝汤' },
  { label: '足三里', query: '足三里' },
  { label: '乾为天', query: '乾为天' },
];

const SPECIALTY_HALLS: Array<{
  id: string;
  numeral: string;
  kicker: string;
  tab: TabId;
  itemId?: string;
  title: string;
  desc: string;
  metric: string;
}> = [
  {
    id: 'hall-bencao',
    numeral: '甲',
    kicker: '研经书房 · 药性配伍',
    tab: 'bencao',
    title: '神农本草典与药对台',
    desc: '三品气味归经、生熟炮制剂量禁忌，与经方十六组经典药对协同机理对照。',
    metric: `${bencaoHerbsData.length} 味本草 · ${CLASSIC_HERB_PAIRS.length} 组药对`,
  },
  {
    id: 'hall-transmission',
    numeral: '乙',
    kicker: '临证案台 · 治未病',
    tab: 'transmission',
    title: '六经传变与危重决策树',
    desc: '六经传变路径、见肝传脾五行截断轮，与阴虚→阳虚→阴实重症四径辨治。',
    metric: '六经图谱 · 五行截断 · 四大危重',
  },
  {
    id: 'hall-diagnostics',
    numeral: '丙',
    kicker: '临证案台 · 切诊腹诊',
    tab: 'diagnostics',
    title: '仲景脉波 · 腹诊 · 压痛点',
    desc: '十二核心脉象波形、胸腹九区按诊鉴别，及胸椎 T3–T10 与胆囊/阑尾压痛铁证。',
    metric: `${ZHONGJING_PULSES.length} 脉 · ${ABDOMINAL_ZONES.length} 腹区 · ${TENDER_POINT_DIAGNOSTICS.length} 压痛`,
  },
  {
    id: 'hall-xiangfa',
    numeral: '丁',
    kicker: '天时象数 · 医相同参',
    tab: 'xiangfa',
    title: '天纪相法与望诊气色台',
    desc: '面相十二宫望诊、五色入五脏辨常病真脏色、额凉足温阴阳手诊与测字拆字。',
    metric: `${FACE_ZONES.length} 宫望诊 · 五色手诊 · 测字`,
  },
];

export const HomeMonograph: React.FC<HomeMonographProps> = ({
  onNavigate,
  onOpenReference,
  recentItems,
  bookmarks,
  onOpenBackup,
  onOpenCaseDrawer,
}) => {
  const [query, setQuery] = useState('');
  const [mergedCases, setMergedCases] = useState<MergedCase[]>([]);
  const [casesLoading, setCasesLoading] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [deskTab, setDeskTab] = useState<'starter' | 'recent' | 'bookmarks' | 'case'>(() =>
    getClinicalCaseDraftCount(getClinicalCaseDraft()) > 0
      ? 'case'
      : recentItems.length > 0
      ? 'recent'
      : 'starter'
  );

  const [studyVersion, setStudyVersion] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    const bump = () => setStudyVersion(v => v + 1);
    const u1 = subscribeFlashcardSrs(bump);
    const u2 = subscribeStudyActivity(bump);
    const u3 = subscribeSavedPrescriptions(bump);
    const u4 = subscribeClinicalCaseDraft(bump);
    const u5 = subscribeSavedClinicalRecords(bump);
    const u6 = subscribeDifferentialStats(bump);
    return () => {
      clearInterval(timer);
      u1();
      u2();
      u3();
      u4();
      u5();
      u6();
    };
  }, []);

  const todayCelestial = useMemo(() => {
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const h = now.getHours();
    const hourBranchIdx = Math.floor(((h + 1) % 24) / 2);

    const pillars = calculateFourPillars(y, m, d, hourBranchIdx);
    const lunar = solarToLunar(y, m, d);

    // Current solar term + days until next solar term
    const todayUtc = Date.UTC(y, m - 1, d);
    const events: Array<{ name: string; utc: number }> = [];
    for (const yr of [y - 1, y, y + 1]) {
      for (let i = 0; i < 24; i++) {
        const dt = getSolarTermDay(yr, i);
        events.push({
          name: SOLAR_TERM_NAMES_BY_JAN[i],
          utc: Date.UTC(yr, dt.month - 1, dt.day),
        });
      }
    }
    let currentTerm = '大雪';
    let nextTerm = '冬至';
    let daysToNext = 0;
    for (let i = 0; i < events.length; i++) {
      if (events[i].utc <= todayUtc) {
        currentTerm = events[i].name;
      } else {
        nextTerm = events[i].name;
        daysToNext = Math.max(1, Math.round((events[i].utc - todayUtc) / 86_400_000));
        break;
      }
    }

    const srsMap = getFlashcardSrsMap();
    const customCards = getCustomFlashcards();
    const allCardIds: string[] = [
      ...flashcardsData.map(c => c.id),
      ...bookmarks.map(b => `bm-${b.key}`),
      ...customCards.map(c => c.id),
    ];
    const nowTs = now.getTime();
    const dueTodayCount = allCardIds.filter(id => isCardDueForReview(id, srsMap, nowTs)).length;
    const streak = getStudyStreak();
    const chapterNotesCount = Object.values(getAllChapterNotes()).filter(
      n => n.content.trim().length > 0
    ).length;
    const savedRxCount = getSavedPrescriptions().length;
    const caseDraft = getClinicalCaseDraft();
    const caseDraftCount = getClinicalCaseDraftCount(caseDraft);
    const savedCasesCount = getSavedClinicalRecords().length;
    const diffStats = getDifferentialStats();

    const shortLunar = lunar.label.replace(/^农历\s*\d+年/, '');

    return {
      currentTerm,
      nextTerm,
      daysToNext,
      yearGanzhi: pillars.year,
      monthGanzhi: pillars.month,
      dayGanzhi: pillars.day,
      shortLunar,
      dueTodayCount,
      streakDays: streak.currentStreak,
      todayReviews: streak.todayCount,
      chapterNotesCount,
      savedRxCount,
      caseDraft,
      caseDraftCount,
      savedCasesCount,
      diffMasteredCount: diffStats.masteredScenarioIds.length,
      diffBestScore: diffStats.bestTimedScore,
      diffTotalCount: TOTAL_DIFFERENTIAL_SCENARIOS,
    };
  }, [now, bookmarks, studyVersion]);

  useEffect(() => {
    if (!query.trim() || mergedCases.length > 0 || casesLoading) return;
    let cancelled = false;
    setCasesLoading(true);
    loadAllMergedCases()
      .then(data => {
        if (!cancelled) setMergedCases(data);
      })
      .finally(() => {
        if (!cancelled) setCasesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [query, mergedCases.length, casesLoading]);

  const q = query.trim();

  const searchResults = useMemo(() => {
    if (!q) return [];
    const results: Array<{
      key: string;
      tab: TabId;
      itemId: string;
      title: string;
      subtitle: string;
      categoryLabel: string;
      refTarget?: ReferenceTarget;
    }> = [];

    formulasData
      .filter(
        f =>
          matchPinyinQuery(f.name, q) ||
          matchPinyinQuery(f.indications, q) ||
          f.symptoms.some(s => matchPinyinQuery(s, q))
      )
      .slice(0, 3)
      .forEach(f => {
        results.push({
          key: `formula-${f.id}`,
          tab: 'matcher',
          itemId: f.id,
          title: f.name,
          subtitle: f.indications,
          categoryLabel: '经方',
          refTarget: { type: 'formula', id: f.id },
        });
      });

    bencaoHerbsData
      .filter(
        h =>
          matchPinyinQuery(h.name, q) ||
          (h.alias && matchPinyinQuery(h.alias, q)) ||
          matchPinyinQuery(h.niCommentary, q)
      )
      .slice(0, 2)
      .forEach(h => {
        results.push({
          key: `bencao-${h.id}`,
          tab: 'bencao',
          itemId: h.id,
          title: `${h.name} · ${h.grade}`,
          subtitle: h.niCommentary,
          categoryLabel: '本草',
          refTarget: { type: 'bencao', id: h.id },
        });
      });

    hantangData
      .filter(
        h =>
          matchPinyinQuery(h.code, q) ||
          matchPinyinQuery(h.name, q) ||
          matchPinyinQuery(h.indications, q)
      )
      .slice(0, 2)
      .forEach(h => {
        results.push({
          key: `hantang-${h.code}`,
          tab: 'hantang',
          itemId: h.code,
          title: `${h.code} · ${h.name}`,
          subtitle: h.indications,
          categoryLabel: '汉唐方',
          refTarget: { type: 'hantang', id: h.code },
        });
      });

    acupunctureData
      .filter(a => matchPinyinQuery(a.name, q) || matchPinyinQuery(a.indications, q))
      .slice(0, 2)
      .forEach(a => {
        results.push({
          key: `acu-${a.name}`,
          tab: 'acupuncture',
          itemId: a.name,
          title: `${a.name} · ${a.meridian}`,
          subtitle: a.indications,
          categoryLabel: '穴位',
          refTarget: { type: 'acupoint', id: a.name },
        });
      });

    hexagramsData
      .filter(
        hx =>
          matchPinyinQuery(hx.name, q) ||
          matchPinyinQuery(hx.image, q) ||
          matchPinyinQuery(hx.niTianjiInsights, q)
      )
      .slice(0, 2)
      .forEach(hx => {
        results.push({
          key: `hex-${hx.num}`,
          tab: 'hexagrams',
          itemId: String(hx.num),
          title: `${hx.symbol} ${hx.name}`,
          subtitle: hx.niTianjiInsights,
          categoryLabel: '易经',
          refTarget: { type: 'hexagram', id: String(hx.num) },
        });
      });

    booksData
      .filter(b => matchPinyinQuery(b.title, q) || matchPinyinQuery(b.subtitle, q))
      .slice(0, 2)
      .forEach(b => {
        results.push({
          key: `book-${b.id}`,
          tab: 'reader',
          itemId: b.id,
          title: b.title,
          subtitle: b.subtitle,
          categoryLabel: '典籍',
        });
      });

    mergedCases
      .filter(
        c =>
          matchPinyinQuery(c.diagnosis, q) ||
          matchPinyinQuery(c.formula, q) ||
          matchPinyinQuery(c.pathology, q) ||
          String(c.id) === q
      )
      .slice(0, 3)
      .forEach(c => {
        results.push({
          key: `case-${c.id}`,
          tab: 'cases',
          itemId: String(c.id),
          title: `医案 #${c.id} · ${c.diagnosis || '临证施治'}`,
          subtitle: c.formula || c.pathology,
          categoryLabel: '医案',
        });
      });

    return results;
  }, [q, mergedCases]);

  const handleSelectItem = (item: {
    tab: TabId;
    itemId?: string;
    title: string;
    subtitle: string;
    categoryLabel: string;
  }) => {
    onNavigate(item.tab, item.itemId, {
      tab: item.tab,
      itemId: item.itemId,
      title: item.title,
      subtitle: item.subtitle,
      categoryLabel: item.categoryLabel,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-11 sm:space-y-12">
      {/* 1. Asymmetric Song-Edition Opening Spread */}
      <section className="song-frame py-7 sm:py-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Editorial Column (7 cols) */}
          <div className="lg:col-span-7 flex gap-5 sm:gap-6 items-start">
            {/* Subtle Vertical Marginalia Strip (desktop) */}
            <div
              aria-hidden="true"
              className="hidden sm:flex flex-col items-center gap-3 pt-1 select-none shrink-0"
            >
              <span className="vermilion-stamp text-[11px] px-1 py-1.5 vertical-marginalia">
                漢唐經方
              </span>
              <span className="song-fishtail-glyph song-fishtail-glyph-accent opacity-80" />
              <span className="w-px h-8 bg-[var(--card-border)]" />
              <span className="vertical-marginalia text-[11px] text-[var(--text-subtle)] font-serif opacity-75">
                陽化氣陰成形
              </span>
            </div>

            <div className="flex-1 min-w-0 space-y-5">
              <div className="text-xs font-serif tracking-[0.2em] text-[var(--text-muted)]">
                人纪五经 · 天纪三道 · 地纪药石 · 佛州汉唐医案
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-bold text-[var(--text-main)] leading-[1.2] tracking-[0.03em]">
                经方书房，
                <span className="text-[var(--accent)] block sm:inline">案头即临证</span>
              </h1>

              <p className="text-sm sm:text-base font-serif text-[var(--text-muted)] max-w-xl leading-[1.88] tracking-[0.03em]">
                贯通人纪、天纪与地纪药石，融十三部典籍朱批、伤寒金匮经方、本草药对、脉腹诊法、针灸配穴、1,257 例汉唐真案与紫微易理相法于一案。
              </p>

              {/* Unified Context Search Bar */}
              <div className="relative pt-1 max-w-xl">
                <form
                  onSubmit={e => {
                    e.preventDefault();
                    if (searchResults.length > 0) {
                      const first = searchResults[0];
                      if (first.refTarget) {
                        onOpenReference(first.refTarget);
                      } else {
                        handleSelectItem(first);
                      }
                    }
                  }}
                  className="flex items-center bg-[var(--card-bg)] border-b-2 border-[var(--text-main)] focus-within:border-[var(--accent)] px-3 py-2.5 transition-colors"
                >
                  <Search className="w-4 h-4 text-[var(--accent)] shrink-0 mr-2.5" />
                  <input
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="搜日常症状（失眠、怕冷、胃痛），或方名、本草、穴位、卦象..."
                    className="w-full bg-transparent text-sm sm:text-base text-[var(--text-main)] placeholder-[var(--text-subtle)] focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="p-1 text-[var(--text-muted)] hover:text-[var(--text-main)]"
                      aria-label="清空检索"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="ml-2 px-3.5 py-1.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-medium whitespace-nowrap transition-colors"
                  >
                    检阅
                  </button>
                </form>

                {/* Live Search Dropdown with Dual Actions (朱批浮笺 preview OR Full Page) */}
                {q && (
                  <div className="absolute left-0 right-0 z-30 mt-1 bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xl divide-y divide-[var(--card-border-subtle)] max-h-80 overflow-y-auto">
                    {searchResults.length === 0 ? (
                      <div className="px-4 py-5 text-center text-xs text-[var(--text-muted)]">
                        {casesLoading
                          ? '正在检索 1,257 例医案与典籍...'
                          : `未找到与 “${q}” 匹配的条目`}
                      </div>
                    ) : (
                      searchResults.map(item => (
                        <div
                          key={item.key}
                          className="px-4 py-2.5 hover:bg-[var(--bg-surface-hover)] transition-colors flex items-center justify-between gap-3"
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectItem(item)}
                            className="text-left min-w-0 flex-1 group"
                          >
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-[var(--accent)] font-medium shrink-0">
                                {item.categoryLabel}
                              </span>
                              <span className="font-serif font-bold text-sm text-[var(--text-main)] group-hover:text-[var(--accent)] truncate">
                                {item.title}
                              </span>
                            </div>
                            <p className="text-[11px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                              {item.subtitle}
                            </p>
                          </button>

                          {item.refTarget && (
                            <button
                              type="button"
                              onClick={() => onOpenReference(item.refTarget!)}
                              className="px-2 py-1 text-[11px] border border-[var(--card-border)] text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] transition-colors shrink-0"
                            >
                              朱批速览
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Quiet Quick Query Strip */}
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[var(--text-muted)]">
                  <span>速查示例：</span>
                  {QUICK_QUERIES.map(item => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setQuery(item.query)}
                      className="text-[var(--text-main)] hover:text-[var(--accent)] underline decoration-[var(--card-border)] hover:decoration-[var(--accent)] underline-offset-4 transition-colors"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Unboxed Archival Metrics + Trust Note (Live Dataset Counts) */}
              <div className="pt-3 border-t border-[var(--card-border-subtle)] flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-[var(--text-muted)] tabular-nums">
                <span>{booksData.length} 部典籍</span>
                <span aria-hidden="true" className="text-[var(--card-border)]">·</span>
                <span>{formulasData.length} 首经方</span>
                <span aria-hidden="true" className="text-[var(--card-border)]">·</span>
                <span>{bencaoHerbsData.length} 味本草</span>
                <span aria-hidden="true" className="text-[var(--card-border)]">·</span>
                <span>{hantangData.length} 首 HT 方</span>
                <span aria-hidden="true" className="text-[var(--card-border)]">·</span>
                <span>{acupunctureData.length} 穴位</span>
                <span aria-hidden="true" className="text-[var(--card-border)]">·</span>
                <span>1,257 例医案</span>
                <span aria-hidden="true" className="text-[var(--card-border)]">·</span>
                <span>{hexagramsData.length} 卦象数</span>
                <span className="w-full text-[11px] text-[var(--text-subtle)] mt-1">
                  学术研读与文化整理 · 临证用药请在执业中医师指导下辨证施治
                </span>
              </div>
            </div>
          </div>

          {/* Right Celestial Dial Column (5 cols) */}
          <div className="lg:col-span-5 lg:border-l lg:border-[var(--card-border)] lg:pl-8 flex flex-col items-center justify-between gap-5">
            <ShichenDial
              now={now}
              onNavigate={onNavigate}
              onOpenReference={onOpenReference}
            />

            {/* Today's Astronomical & Study Desk Strip (今日天时案头) */}
            <div className="w-full max-w-[340px] border-t border-b border-[var(--card-border)] py-3 grid grid-cols-3 divide-x divide-[var(--card-border-subtle)] text-center">
              <button
                type="button"
                onClick={() => onNavigate('solar_terms')}
                className="px-1.5 group transition-colors"
                title="查看二十四节气天时养生"
              >
                <div className="text-[10px] font-serif text-[var(--text-subtle)] tracking-wider">今日节气</div>
                <div className="font-serif font-bold text-sm text-[var(--accent)] group-hover:underline mt-0.5">
                  {todayCelestial.currentTerm}
                </div>
                <div className="text-[10px] font-mono tabular-nums text-[var(--text-muted)] mt-0.5 truncate">
                  距{todayCelestial.nextTerm}{todayCelestial.daysToNext}日
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('tianji_calc')}
                className="px-1.5 group transition-colors"
                title="进入紫微斗数与四柱干支排盘"
              >
                <div className="text-[10px] font-serif text-[var(--text-subtle)] tracking-wider">干支历象</div>
                <div className="font-serif font-bold text-sm text-[var(--text-main)] group-hover:text-[var(--accent)] mt-0.5">
                  {todayCelestial.dayGanzhi}日
                </div>
                <div className="text-[10px] font-serif text-[var(--text-muted)] mt-0.5 truncate">
                  {todayCelestial.yearGanzhi} · {todayCelestial.shortLunar}
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('flashcards')}
                className="px-1.5 group transition-colors"
                title="进入案头记忆复习卡与分卷朱批"
              >
                <div className="text-[10px] font-serif text-[var(--text-subtle)] tracking-wider">今日案头</div>
                <div className="font-mono tabular-nums font-bold text-sm text-[var(--jade)] group-hover:underline mt-0.5">
                  待温 {todayCelestial.dueTodayCount}
                </div>
                <div className="text-[10px] font-serif text-[var(--text-muted)] mt-0.5 truncate">
                  连续 {todayCelestial.streakDays} 日
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Personal Study Desk: Active Case Sheet / Starter Paths / Continue Studying / Bookmarks */}
      <section className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[var(--card-border)] pb-2.5">
          <div className="flex items-center gap-5 sm:gap-6 flex-wrap">
            <button
              type="button"
              onClick={() => setDeskTab('starter')}
              className={`font-serif font-bold text-base flex items-center gap-1.5 pb-2.5 -mb-[11px] border-b-2 transition-colors ${
                deskTab === 'starter'
                  ? 'border-[var(--accent)] text-[var(--text-main)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <Compass className="w-4 h-4 text-[var(--accent)]" />
              <span>{recentItems.length === 0 ? '初次来访 · 从哪起手' : '四径起手'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDeskTab('case')}
              className={`font-serif font-bold text-base flex items-center gap-1.5 pb-2.5 -mb-[11px] border-b-2 transition-colors ${
                deskTab === 'case'
                  ? 'border-[var(--accent)] text-[var(--text-main)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <ClipboardList className="w-4 h-4 text-[var(--accent)]" />
              <span>当前案笺</span>
              {(todayCelestial.caseDraftCount > 0 || todayCelestial.savedCasesCount > 0) && (
                <span className="font-mono tabular-nums text-xs text-[var(--accent)]">
                  ({todayCelestial.caseDraftCount})
                </span>
              )}
            </button>

            {recentItems.length > 0 && (
              <button
                type="button"
                onClick={() => setDeskTab('recent')}
                className={`font-serif font-bold text-base flex items-center gap-1.5 pb-2.5 -mb-[11px] border-b-2 transition-colors ${
                  deskTab === 'recent'
                    ? 'border-[var(--accent)] text-[var(--text-main)]'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                <History className="w-4 h-4 text-[var(--accent)]" />
                <span>继续研习</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setDeskTab('bookmarks')}
              className={`font-serif font-bold text-base flex items-center gap-1.5 pb-2.5 -mb-[11px] border-b-2 transition-colors ${
                deskTab === 'bookmarks'
                  ? 'border-[var(--accent)] text-[var(--text-main)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <Bookmark className="w-4 h-4 text-[var(--accent)]" />
              <span>我的书签</span>
              <span className="font-mono tabular-nums text-xs text-[var(--text-muted)]">({bookmarks.length})</span>
            </button>
          </div>

          <div className="flex items-center flex-wrap gap-2.5">
            {bookmarks.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('flashcards')}
                className="text-xs text-[var(--accent)] hover:underline flex items-center gap-1"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>用收藏做闪卡复习</span>
              </button>
            )}
            {onOpenBackup && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    onOpenBackup(deskTab === 'recent' ? 'recent' : 'bookmarks')
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] text-xs font-serif font-bold text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                >
                  <Tag className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>藏书阁检索 / 标类</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenBackup('backup')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] text-xs text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>备份 / 恢复</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Integrated Compact Daily Study & Archive Strip (unboxed, eliminates stacked KPI bloat) */}
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 px-3.5 py-2 border border-[var(--card-border-subtle)] bg-[var(--bg-surface-soft)] text-xs font-serif">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[var(--text-muted)] tabular-nums">
            <button
              type="button"
              onClick={() => onNavigate('flashcards')}
              className="hover:text-[var(--accent)] transition-colors"
            >
              待温闪卡 <strong className="font-mono text-[var(--accent)]">{todayCelestial.dueTodayCount}</strong> 张
              <span className="text-[var(--text-subtle)] ml-1">（今日已温 {todayCelestial.todayReviews}）</span>
            </button>
            <span aria-hidden="true" className="text-[var(--card-border)]">|</span>
            <button
              type="button"
              onClick={() => onNavigate('reader')}
              className="hover:text-[var(--accent)] transition-colors"
            >
              典籍眉批 <strong className="font-mono text-[var(--text-main)]">{todayCelestial.chapterNotesCount}</strong> 篇
            </button>
            <span aria-hidden="true" className="text-[var(--card-border)]">|</span>
            <button
              type="button"
              onClick={() => onNavigate('converter')}
              className="hover:text-[var(--accent)] transition-colors"
            >
              合方验方 <strong className="font-mono text-[var(--gold)]">{todayCelestial.savedRxCount}</strong> 首
            </button>
            <span aria-hidden="true" className="text-[var(--card-border)]">|</span>
            <button
              type="button"
              onClick={() => (onOpenCaseDrawer ? onOpenCaseDrawer() : setDeskTab('case'))}
              className="hover:text-[var(--accent)] transition-colors"
            >
              归档医案 <strong className="font-mono text-[var(--jade)]">{todayCelestial.savedCasesCount}</strong> 份
            </button>
            <span aria-hidden="true" className="text-[var(--card-border)]">|</span>
            <button
              type="button"
              onClick={() => onNavigate('differentials')}
              className="hover:text-[var(--accent)] transition-colors"
            >
              类方通关{' '}
              <strong className="font-mono text-[var(--accent)]">
                {todayCelestial.diffMasteredCount}/{todayCelestial.diffTotalCount}
              </strong>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('differentials', 'duel')}
              className="text-xs font-serif font-bold text-[var(--accent)] hover:underline underline-offset-4 inline-flex items-center gap-1"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>类方限时对决</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('cases', 'simulator')}
              className="text-xs font-serif font-bold text-[var(--jade)] hover:underline underline-offset-4 inline-flex items-center gap-1"
            >
              <span>盲测真案演练</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('flashcards')}
              className="text-xs font-serif font-bold text-[var(--text-main)] hover:text-[var(--accent)] hover:underline underline-offset-4 inline-flex items-center gap-1"
            >
              <span>今日日课温习</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Homepage Desk Featured Studio Bar: Classical Formula Differential & Duel Drills */}
        <div className="song-sheet border border-[var(--card-border)] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">经方类方鉴别台</span>
              <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug">
                {FORMULA_DIFFERENTIAL_GROUPS.length} 大核心经方家族并列对照 · 辨证分水岭与限时对决
              </h3>
            </div>
            <p className="text-xs font-serif text-[var(--text-muted)] leading-relaxed">
              桂枝/麻黄/葛根、三承气、三柴胡、四逆/真武、三泻心、小青龙/射干麻黄等{' '}
              <span className="font-mono tabular-nums text-[var(--text-main)] font-semibold">
                {FORMULA_DIFFERENTIAL_GROUPS.length}
              </span>{' '}
              组易混类方：自动标出同异药味与抓独主症，支持 60 秒连击限时对决与错题转闪卡。
              {todayCelestial.diffBestScore > 0 && (
                <span className="ml-2 text-[var(--accent)] font-mono tabular-nums font-bold">
                  历史最高 {todayCelestial.diffBestScore} 分
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                handleSelectItem({
                  tab: 'differentials',
                  itemId: 'compare',
                  title: '经方类方并列鉴别台',
                  subtitle: '12大经方家族辨证分水岭与药味自动差异对照',
                  categoryLabel: '临证案台',
                })
              }
              className="px-3.5 py-2 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1.5 transition-colors"
            >
              <Scale className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>并列方证对照</span>
            </button>
            <button
              type="button"
              onClick={() =>
                handleSelectItem({
                  tab: 'differentials',
                  itemId: 'duel',
                  title: '经方类方限时对决',
                  subtitle: '60秒限时连击演练 · 误方警示与错题重练',
                  categoryLabel: '临证案台',
                })
              }
              className="px-4 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Timer className="w-3.5 h-3.5" />
              <span>60秒限时对决</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {deskTab === 'case' ? (
          <div className="song-sheet border border-[var(--card-border)] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--card-border-subtle)] pb-4">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">临证合参案笺</span>
                  <span className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)]">
                    {todayCelestial.caseDraft.title || '未命名临证案笺'}
                  </span>
                </div>
                <p className="text-xs font-serif text-[var(--text-muted)] leading-relaxed">
                  {todayCelestial.caseDraft.chiefComplaint
                    ? `主诉摘要：${todayCelestial.caseDraft.chiefComplaint}`
                    : '跨脉腹诊法、经方反查、本草药对与针灸配穴随时收入本案，实时校验十八反十九畏并一键送入剂量合方算盘。'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {onOpenCaseDrawer && (
                  <button
                    type="button"
                    onClick={onOpenCaseDrawer}
                    className="px-4 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <ClipboardList className="w-3.5 h-3.5" />
                    <span>{todayCelestial.caseDraftCount > 0 ? '展开案笺合参' : '新建 / 查看归档案笺'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
              <button
                type="button"
                onClick={() => onNavigate('diagnostics')}
                className="p-3.5 bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] text-left transition-colors group"
              >
                <div className="text-[11px] font-serif text-[var(--text-subtle)]">诊法体征（脉/腹/压痛）</div>
                <div className="mt-1 font-mono tabular-nums text-lg font-bold text-[var(--text-main)] group-hover:text-[var(--accent)]">
                  {todayCelestial.caseDraft.findings.length} 项
                </div>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('matcher')}
                className="p-3.5 bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] text-left transition-colors group"
              >
                <div className="text-[11px] font-serif text-[var(--text-subtle)]">候选经方</div>
                <div className="mt-1 font-mono tabular-nums text-lg font-bold text-[var(--accent)]">
                  {todayCelestial.caseDraft.formulas.length} 首
                </div>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('bencao')}
                className="p-3.5 bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] text-left transition-colors group"
              >
                <div className="text-[11px] font-serif text-[var(--text-subtle)]">自动合并药味</div>
                <div className="mt-1 font-mono tabular-nums text-lg font-bold text-[var(--gold)]">
                  {todayCelestial.caseDraft.herbs.length} 味
                </div>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('acupuncture', 'pairing')}
                className="p-3.5 bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] text-left transition-colors group"
              >
                <div className="text-[11px] font-serif text-[var(--text-subtle)]">配伍针灸穴位</div>
                <div className="mt-1 font-mono tabular-nums text-lg font-bold text-[var(--jade)]">
                  {todayCelestial.caseDraft.acupoints.length} 穴
                </div>
              </button>
            </div>

            {todayCelestial.caseDraftCount > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-serif">
                {todayCelestial.caseDraft.findings.slice(0, 4).map(f => (
                  <span
                    key={f.id}
                    className="px-2 py-0.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-main)]"
                  >
                    {f.category === 'pulse'
                      ? '脉诊'
                      : f.category === 'abdomen'
                      ? '腹诊'
                      : f.category === 'tender'
                      ? '压痛'
                      : f.category === 'xiangfa'
                      ? '望诊'
                      : '症候'}{' '}
                    · {f.title}
                  </span>
                ))}
                {todayCelestial.caseDraft.formulas.slice(0, 4).map(f => (
                  <span
                    key={f.id}
                    className="px-2 py-0.5 border border-[var(--accent-border)] bg-[var(--accent-light)] text-[var(--accent)] font-bold"
                  >
                    经方 · {f.name}
                  </span>
                ))}
                {todayCelestial.caseDraft.acupoints.slice(0, 4).map(a => (
                  <span
                    key={a.name}
                    className="px-2 py-0.5 border border-[var(--jade-border)] bg-[var(--jade-soft)] text-[var(--jade)]"
                  >
                    针法 · {a.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : deskTab === 'starter' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
            {NEWCOMER_PATHS.map(path => (
              <button
                key={path.key}
                type="button"
                onClick={() => handleSelectItem(path)}
                className="text-left p-5 sm:p-6 bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] group flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-serif font-bold text-[var(--accent)]">{path.goalLabel}</span>
                    <span className="font-serif text-[var(--text-subtle)]">{path.numeral}</span>
                  </div>
                  <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug group-hover:text-[var(--accent)] transition-colors">
                    {path.title}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">{path.subtitle}</p>
                </div>
                <div className="text-xs font-serif font-bold text-[var(--text-main)] group-hover:text-[var(--accent)] inline-flex items-center gap-1">
                  <span>{path.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>
        ) : deskTab === 'recent' ? (
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
              {recentItems.slice(0, 3).map((item, idx) => (
                <button
                  key={`${item.tab}-${item.itemId || idx}`}
                  type="button"
                  onClick={() => handleSelectItem(item)}
                  className="text-left p-5 sm:p-6 bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] group flex flex-col justify-between gap-3 transition-colors"
                >
                  <div>
                    <div className="text-xs font-serif font-bold text-[var(--accent)]">{item.categoryLabel}</div>
                    <div className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug group-hover:text-[var(--accent)] mt-1.5">
                      {item.title}
                    </div>
                    <p className="text-xs text-[var(--text-muted)] line-clamp-2 mt-1.5 leading-relaxed">
                      {item.subtitle}
                    </p>
                  </div>
                  <div className="text-xs font-serif text-[var(--text-muted)] group-hover:text-[var(--accent)] inline-flex items-center gap-1">
                    <span>继续研读</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              ))}
            </div>
            {onOpenBackup && recentItems.length > 3 && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onOpenBackup('recent')}
                  className="inline-flex items-center gap-1 text-xs font-serif font-bold text-[var(--accent)] hover:underline underline-offset-4"
                >
                  <span>在藏书阁侧边栏查看与检索全部 {recentItems.length} 条足迹</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="py-8 px-6 text-center text-xs sm:text-sm font-serif text-[var(--text-muted)] border border-[var(--card-border)] bg-[var(--card-bg)]">
            暂无书签收藏。阅读典籍或查看经方、医案、穴位、卦象时点击「收藏」，即可归档到此处并生成复习闪卡。
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
              {bookmarks.slice(0, 6).map(bm => {
                const tags = bm.tags || [];
                return (
                  <div
                    key={bm.key}
                    className="p-4 sm:p-5 bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] flex items-start justify-between gap-3 group transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectItem(bm)}
                      className="text-left min-w-0 flex-1"
                    >
                      <div className="text-[11px] font-serif font-bold text-[var(--accent)]">{bm.categoryLabel}</div>
                      <div className="font-serif font-bold text-sm text-[var(--text-main)] group-hover:text-[var(--accent)] truncate mt-1">
                        {bm.title}
                      </div>
                      <p className="text-xs text-[var(--text-muted)] line-clamp-1 mt-1">{bm.subtitle}</p>
                      {tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1 mt-2">
                          {tags.slice(0, 3).map(tag => (
                            <span
                              key={tag}
                              className="px-1.5 py-0.5 text-[10px] border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)]"
                            >
                              #{tag}
                            </span>
                          ))}
                          {tags.length > 3 && (
                            <span className="text-[10px] font-mono text-[var(--text-subtle)]">
                              +{tags.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        toggleBookmark({
                          tab: bm.tab,
                          itemId: bm.itemId,
                          title: bm.title,
                          subtitle: bm.subtitle,
                          categoryLabel: bm.categoryLabel,
                        })
                      }
                      title="移除书签"
                      className="p-1 text-[var(--text-subtle)] hover:text-[var(--accent)]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
            {onOpenBackup && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onOpenBackup('bookmarks')}
                  className="inline-flex items-center gap-1 text-xs font-serif font-bold text-[var(--accent)] hover:underline underline-offset-4"
                >
                  <span>
                    {bookmarks.length > 6
                      ? `在藏书阁侧边栏检索与标类全部 ${bookmarks.length} 条收藏`
                      : '在藏书阁侧边栏为收藏条目打标分类'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 3. Three Spaces Editorial Architecture (三境导览 — Hairlined, Zero Box Fatigue) */}
      <section className="space-y-8">
        <div className="flex items-baseline justify-between flex-wrap gap-2 border-b-2 border-[var(--text-main)] pb-3.5">
          <h2 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] tracking-[0.03em] leading-snug inline-flex items-center gap-2.5">
            <span className="song-fishtail-glyph song-fishtail-glyph-accent" aria-hidden="true" />
            <span>三境全览 · 研学与临证架构</span>
          </h2>
          <span className="text-xs sm:text-sm font-serif text-[var(--text-muted)] tracking-[0.02em]">
            从「人纪五经」顺序研读，到「临证案台」实时辨证，再到「天时象数」可视化图谱
          </span>
        </div>

        {/* Renji 5-Book Authentic Syllabus Strip */}
        <div className="song-sheet p-6 sm:p-8 space-y-5">
          <div className="flex items-baseline justify-between flex-wrap gap-3 pb-3.5 border-b border-[var(--card-border-subtle)]">
            <div>
              <span className="text-xs font-serif font-bold text-[var(--accent)] tracking-wider">
                倪师授业原定次序 · 人纪五经阶梯
              </span>
              <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug mt-1">
                零基础系统学习，建议自第一卷《针灸》依次渐进
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reader', 'zhenjiu')}
              className="text-xs font-serif font-bold text-[var(--accent)] hover:underline inline-flex items-center gap-1"
            >
              <span>进入研经书房</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
            {RENJI_SYLLABUS.map(step => (
              <button
                key={step.bookId}
                type="button"
                onClick={() =>
                  handleSelectItem({
                    tab: 'reader',
                    itemId: step.bookId,
                    title: step.title,
                    subtitle: step.note,
                    categoryLabel: '研经书房',
                  })
                }
                className="text-left p-4 sm:p-5 bg-[var(--bg-surface-soft)] hover:bg-[var(--card-bg)] transition-colors group flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between text-xs font-serif text-[var(--text-muted)]">
                  <span>第{step.order}阶</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 group-hover:text-[var(--accent)]" />
                </div>
                <div>
                  <div className="font-serif font-bold text-base text-[var(--text-main)] leading-snug group-hover:text-[var(--accent)]">
                    {step.shortTitle}
                  </div>
                  <div className="text-[11px] font-serif text-[var(--text-muted)] leading-relaxed mt-1">
                    {step.note}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Direct Companion Bridges: Diji Canon + Acupuncture 5-Law Pairing Studio */}
          <div className="pt-3 border-t border-[var(--card-border-subtle)] flex flex-wrap items-center justify-between gap-3 text-xs font-serif">
            <span className="text-[var(--text-muted)]">
              进阶拓展：读完人纪五经，可续参《地纪》药石遗稿与针灸五大配穴实操
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  handleSelectItem({
                    tab: 'reader',
                    itemId: 'diji-canon',
                    title: '地纪·遗稿与经方药石考',
                    subtitle: '山河风土、地道药材与扶阳破阴实心法',
                    categoryLabel: '研经书房',
                  })
                }
                className="font-bold text-[var(--accent)] hover:underline underline-offset-4 inline-flex items-center gap-1"
              >
                <span>展读《地纪·遗稿考》</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  handleSelectItem({
                    tab: 'acupuncture',
                    itemId: 'pairing',
                    title: '针灸五大配穴心法推演台',
                    subtitle: '五输母子补泻、俞募、原络、会郄与对称针法',
                    categoryLabel: '天时象数',
                  })
                }
                className="font-bold text-[var(--jade)] hover:underline underline-offset-4 inline-flex items-center gap-1"
              >
                <span>进入针灸五大配穴推演</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 4 Newly Completed Specialty Halls (本草 · 传变 · 脉腹 · 相法) */}
        <div className="space-y-3">
          <div className="flex items-baseline justify-between flex-wrap gap-2">
            <div className="text-xs font-serif font-bold text-[var(--accent)] tracking-[0.14em]">
              精研专席 · 本草药对 · 传变治未病 · 脉腹诊法 · 医相同参
            </div>
            <span className="text-xs font-serif text-[var(--text-subtle)]">
              直达四大新开临证与象数案台
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
            {SPECIALTY_HALLS.map(hall => (
              <button
                key={hall.id}
                type="button"
                onClick={() =>
                  handleSelectItem({
                    tab: hall.tab,
                    itemId: hall.itemId,
                    title: hall.title,
                    subtitle: hall.desc,
                    categoryLabel: hall.kicker.split(' · ')[0],
                  })
                }
                className="text-left p-5 sm:p-6 bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] group flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-serif">
                    <span className="text-[var(--accent)] font-bold">{hall.kicker}</span>
                    <span className="text-[var(--text-subtle)]">{hall.numeral}</span>
                  </div>
                  <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug group-hover:text-[var(--accent)] transition-colors">
                    {hall.title}
                  </h3>
                  <p className="text-xs font-serif text-[var(--text-muted)] leading-relaxed">
                    {hall.desc}
                  </p>
                </div>
                <div className="pt-3 border-t border-[var(--card-border)] flex items-center justify-between gap-2 text-xs font-serif">
                  <span className="text-[var(--text-subtle)] tabular-nums truncate">
                    {hall.metric}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--text-subtle)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Three Architectural Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {SPACE_DEFINITIONS.map(space => (
            <div key={space.id} className="space-y-4">
              <div className="pb-3 border-b border-[var(--card-border)] flex items-baseline justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate(space.defaultTab)}
                  className="text-left group"
                >
                  <span className="font-serif text-xs text-[var(--accent)] mr-2">{space.numeral}</span>
                  <span className="font-serif font-bold text-lg sm:text-xl text-[var(--text-main)] tracking-tight leading-snug group-hover:text-[var(--accent)] transition-colors">
                    {space.label}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(space.defaultTab)}
                  className="text-xs font-serif text-[var(--text-muted)] hover:text-[var(--accent)] inline-flex items-center gap-0.5"
                >
                  <span>进入</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>

              <p className="text-xs font-serif text-[var(--text-muted)] leading-relaxed">{space.subtitle}</p>

              <div className="divide-y divide-[var(--card-border-subtle)] border-t border-[var(--card-border-subtle)]">
                {space.subTabs.map(sub => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => onNavigate(sub.id)}
                    className="w-full text-left py-3 flex items-center justify-between gap-3 group hover:pl-1 transition-all"
                  >
                    <div className="min-w-0">
                      <div className="font-serif font-bold text-sm text-[var(--text-main)] group-hover:text-[var(--accent)]">
                        {sub.label}
                      </div>
                      <div className="text-xs font-serif text-[var(--text-muted)] mt-0.5 truncate">{sub.shortDesc}</div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--text-subtle)] group-hover:text-[var(--accent)] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
