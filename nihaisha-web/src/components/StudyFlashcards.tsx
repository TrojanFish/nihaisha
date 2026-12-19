import React, { useState, useMemo, useEffect } from 'react';
import { flashcardsData, Flashcard } from '../data/flashcards';
import { formulasData } from '../data/formulas';
import { hantangData } from '../data/hantangFormulas';
import { acupunctureData } from '../data/acupuncture';
import { hexagramsData } from '../data/hexagrams';
import {
  getBookmarks,
  subscribeBookmarks,
  SavedBookmark,
  CustomFlashcard,
  getCustomFlashcards,
  deleteCustomFlashcard,
  subscribeCustomFlashcards,
  FlashcardSrsState,
  SrsGrade,
  getFlashcardSrsMap,
  subscribeFlashcardSrs,
  rateFlashcardSrs,
  resetFlashcardSrsForIds,
  isCardDueForReview,
  previewSm2Intervals,
  formatIntervalLabel,
  StudyActivityLog,
  getStudyActivityLog,
  subscribeStudyActivity,
  getStudyStreak,
  getLocalDateKey,
} from '../utils/studyProgress';
import { PageHeader } from './PageHeader';
import { AnnotatedText } from './AnnotatedText';
import { ReferenceTarget } from './ReferenceDrawer';
import {
  RotateCw,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  BookCheck,
  Bookmark,
  Check,
  Shuffle,
  RotateCcw,
  Edit3,
  Trash2,
  Clock,
  Flame,
} from 'lucide-react';

interface StudyFlashcardsProps {
  onOpenReference?: (target: ReferenceTarget) => void;
}

function buildBookmarkFlashcards(bookmarks: SavedBookmark[]): Flashcard[] {
  return bookmarks.map(bm => {
    if (bm.tab === 'matcher') {
      const f = formulasData.find(item => item.id === bm.itemId || item.name === bm.title);
      if (f) {
        return {
          id: `bm-${bm.key}`,
          category: 'shanghan',
          categoryLabel: '我的收藏 · 经方',
          frontSubtitle: `${f.meridian} · 脉象：${f.pulse}`,
          frontTitle: f.name,
          frontContent: `请默念此方组成与主治：${f.symptoms.slice(0, 5).join('、') || f.category}`,
          backTitle: f.ingredients.map(i => `${i.herb}${i.dosage}`).join(' · '),
          backAnalysis: f.indications,
          niInsights: f.niInsights,
          tags: [f.meridian, '收藏复习'],
        };
      }
    }
    if (bm.tab === 'hantang') {
      const h = hantangData.find(item => item.code === bm.itemId);
      if (h) {
        return {
          id: `bm-${bm.key}`,
          category: 'shanghan',
          categoryLabel: `我的收藏 · ${h.code}`,
          frontSubtitle: h.category,
          frontTitle: `${h.code} · ${h.name}`,
          frontContent: '经方原型是什么？主治哪类证候？',
          backTitle: `经方原型：${h.prototype}`,
          backAnalysis: h.indications,
          niInsights: h.notes,
          tags: [h.code, h.category],
        };
      }
    }
    if (bm.tab === 'acupuncture') {
      const a = acupunctureData.find(item => item.name === bm.itemId);
      if (a) {
        return {
          id: `bm-${bm.key}`,
          category: 'bencao',
          categoryLabel: '我的收藏 · 穴位',
          frontSubtitle: `${a.meridian} · ${a.category}`,
          frontTitle: `${a.name} (${a.pinyin})`,
          frontContent: '请回想此穴的骨度取穴定位与核心主治。',
          backTitle: a.location,
          backAnalysis: a.indications,
          niInsights: a.niNeedleMethod,
          tags: [a.meridian, '针灸'],
        };
      }
    }
    if (bm.tab === 'hexagrams') {
      const hx = hexagramsData.find(item => String(item.num) === bm.itemId);
      if (hx) {
        return {
          id: `bm-${bm.key}`,
          category: 'shanghan',
          categoryLabel: '我的收藏 · 易经',
          frontSubtitle: `第 ${hx.num} 卦 · ${hx.upperTrigram} / ${hx.lowerTrigram}`,
          frontTitle: `${hx.symbol} ${hx.name}`,
          frontContent: hx.judgment,
          backTitle: hx.image,
          backAnalysis: hx.divinationKey,
          niInsights: hx.niTianjiInsights,
          tags: ['天纪易经', '收藏复习'],
        };
      }
    }
    return {
      id: `bm-${bm.key}`,
      category: 'shanghan',
      categoryLabel: `我的收藏 · ${bm.categoryLabel}`,
      frontSubtitle: bm.categoryLabel,
      frontTitle: bm.title,
      frontContent: '请默述此条目的核心要点与临证意义。',
      backTitle: bm.title,
      backAnalysis: bm.subtitle || '点击书签可回原处精读。',
      niInsights: '温故而知新，建议结合典籍原文与临床医案交叉复盘。',
      tags: [bm.categoryLabel, '收藏复习'],
    };
  });
}

export const StudyFlashcards: React.FC<StudyFlashcardsProps> = ({ onOpenReference }) => {
  const [bookmarks, setBookmarks] = useState<SavedBookmark[]>(() => getBookmarks());
  const [customNotes, setCustomNotes] = useState<CustomFlashcard[]>(() => getCustomFlashcards());
  const [srsMap, setSrsMap] = useState<Record<string, FlashcardSrsState>>(() => getFlashcardSrsMap());
  const [activityLog, setActivityLog] = useState<StudyActivityLog>(() => getStudyActivityLog());
  const [activeCategory, setActiveCategory] = useState<string>('due');
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [lastRatedFeedback, setLastRatedFeedback] = useState<string | null>(null);
  const [masteredIds, setMasteredIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nihaixia_mastered_cards');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  useEffect(() => subscribeBookmarks(setBookmarks), []);
  useEffect(() => subscribeCustomFlashcards(setCustomNotes), []);
  useEffect(() => subscribeFlashcardSrs(setSrsMap), []);
  useEffect(() => subscribeStudyActivity(setActivityLog), []);

  const bookmarkDeck = useMemo(() => buildBookmarkFlashcards(bookmarks), [bookmarks]);
  const customNoteDeck = useMemo<Flashcard[]>(
    () =>
      customNotes.map(c => ({
        id: c.id,
        category: 'shanghan',
        categoryLabel: '我的朱批 · 典籍随笔',
        frontSubtitle: c.frontSubtitle,
        frontTitle: c.frontTitle,
        frontContent: c.frontContent,
        backTitle: c.backTitle,
        backAnalysis: c.backAnalysis,
        niInsights: c.niInsights,
        tags: c.tags,
      })),
    [customNotes]
  );

  const allCombinedCards = useMemo<Flashcard[]>(
    () => [...customNoteDeck, ...bookmarkDeck, ...flashcardsData],
    [customNoteDeck, bookmarkDeck]
  );

  const dueTodayCards = useMemo(() => {
    const now = Date.now();
    return allCombinedCards.filter(c => isCardDueForReview(c.id, srsMap, now));
  }, [allCombinedCards, srsMap]);

  const baseCards = useMemo(() => {
    if (activeCategory === 'due') return dueTodayCards;
    if (activeCategory === 'bookmarks') return bookmarkDeck;
    if (activeCategory === 'notes') return customNoteDeck;
    if (activeCategory === 'all') return flashcardsData;
    return flashcardsData.filter(c => c.category === activeCategory);
  }, [activeCategory, dueTodayCards, bookmarkDeck, customNoteDeck]);

  const orderedBaseCards = useMemo(() => {
    if (shuffleSeed === 0) return baseCards;
    const copy = [...baseCards];
    let seed = shuffleSeed;
    for (let i = copy.length - 1; i > 0; i--) {
      seed = (seed * 9301 + 49297) % 233280;
      const j = seed % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [baseCards, shuffleSeed]);

  const filteredCards = useMemo(() => {
    if (!onlyUnmastered) return orderedBaseCards;
    return orderedBaseCards.filter(c => !masteredIds.includes(c.id));
  }, [orderedBaseCards, onlyUnmastered, masteredIds]);

  const safeIndex = filteredCards.length > 0 ? currentIndex % filteredCards.length : 0;
  const currentCard = filteredCards[safeIndex];
  const currentSrs = currentCard ? srsMap[currentCard.id] : undefined;
  const srsPreviews = useMemo(
    () => (currentCard ? previewSm2Intervals(currentCard.id, currentSrs) : null),
    [currentCard, currentSrs]
  );
  const isMastered = currentCard ? masteredIds.includes(currentCard.id) : false;

  const deckMasteredCount = useMemo(
    () => baseCards.filter(c => masteredIds.includes(c.id)).length,
    [baseCards, masteredIds]
  );
  const deckProgressPct =
    baseCards.length > 0 ? Math.round((deckMasteredCount / baseCards.length) * 100) : 100;
  const totalDeckCount = allCombinedCards.length;
  const streakInfo = useMemo(() => getStudyStreak(activityLog), [activityLog]);

  // Build 84-day (12 weeks) study heatmap grid
  const heatmapDays = useMemo(() => {
    const days: Array<{ key: string; count: number; label: string }> = [];
    const today = new Date();
    for (let offset = 83; offset >= 0; offset--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
      const key = getLocalDateKey(d);
      const count = activityLog[key] || 0;
      days.push({
        key,
        count,
        label: `${d.getMonth() + 1}月${d.getDate()}日 · 温习 ${count} 次`,
      });
    }
    return days;
  }, [activityLog]);

  const persistMastered = (updated: string[]) => {
    setMasteredIds(updated);
    try {
      localStorage.setItem('nihaixia_mastered_cards', JSON.stringify(updated));
    } catch {}
  };

  const handleRateCard = (grade: SrsGrade) => {
    if (!currentCard) return;
    const nextMap = rateFlashcardSrs(currentCard.id, grade);
    setSrsMap(nextMap);
    const updatedMastered =
      grade >= 3
        ? Array.from(new Set([...masteredIds, currentCard.id]))
        : grade === 1
        ? masteredIds.filter(id => id !== currentCard.id)
        : masteredIds;
    setMasteredIds(updatedMastered);

    const nextState = nextMap[currentCard.id];
    const gradeLabel = grade === 1 ? '重来' : grade === 2 ? '困难' : grade === 3 ? '良好' : '轻松';
    setLastRatedFeedback(
      `已按「${gradeLabel}」排程：下次复习 ${formatIntervalLabel(nextState.intervalDays)}`
    );
    setIsFlipped(false);

    // If not in 'due' queue (where card automatically leaves queue), advance index
    if (activeCategory !== 'due' && filteredCards.length > 1) {
      setCurrentIndex(i => (i + 1) % filteredCards.length);
    }
  };

  const handleResetCurrentDeck = () => {
    const deckIds = baseCards.map(c => c.id);
    const deckIdSet = new Set(deckIds);
    const updated = masteredIds.filter(id => !deckIdSet.has(id));
    persistMastered(updated);
    setSrsMap(resetFlashcardSrsForIds(deckIds));
    setConfirmReset(false);
    setCurrentIndex(0);
    setIsFlipped(false);
    setLastRatedFeedback('已重置当前卡组的间隔重复排程。');
  };

  const handleNext = () => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex(i => (i + 1) % filteredCards.length);
  };

  const handlePrev = () => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex(i => (i - 1 + filteredCards.length) % filteredCards.length);
  };

  const handleFlipClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Allow inline AnnotatedText buttons to open ReferenceDrawer without flipping
    if ((e.target as HTMLElement)?.closest('button')) return;
    setIsFlipped(f => !f);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (filteredCards.length === 0) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      if (e.key === 'ArrowRight') {
        setIsFlipped(false);
        setCurrentIndex(i => (i + 1) % filteredCards.length);
      } else if (e.key === 'ArrowLeft') {
        setIsFlipped(false);
        setCurrentIndex(i => (i - 1 + filteredCards.length) % filteredCards.length);
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsFlipped(f => !f);
      } else if (isFlipped && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleRateCard(Number(e.key) as SrsGrade);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredCards.length, isFlipped, currentCard, activeCategory, masteredIds]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <PageHeader
        icon={BookCheck}
        badgeText="研经书房 · 间隔重复记忆"
        badgeSubtext="SM-2 遗忘曲线排程 · 空格翻面 · 数字键 1–4 评分"
        title="经方条文与个人收藏温习笺"
        description="采用 SM-2 艾宾浩斯间隔重复算法，自动整合《伤寒》《本草》核心题库、全站收藏条目与分卷朱批随笔，每日推送到期温习队列并记录功课热力图。"
      />

      {/* Song-Edition Hairlined Deck Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6 border-b border-[var(--card-border)]">
        <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
          {[
            { id: 'due', label: `今日待复习 (${dueTodayCards.length})`, isDue: true },
            { id: 'all', label: `经典题库 (${flashcardsData.length})` },
            { id: 'shanghan', label: '伤寒六经提纲' },
            { id: 'bencao', label: '神农本草药性' },
            { id: 'bookmarks', label: `我的收藏 (${bookmarkDeck.length})`, isPersonal: true },
            { id: 'notes', label: `我的朱批 (${customNoteDeck.length})`, isNote: true },
          ].map(cat => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.id);
                  setCurrentIndex(0);
                  setIsFlipped(false);
                  setConfirmReset(false);
                }}
                className={`relative pb-3 pt-1 text-xs sm:text-sm font-serif whitespace-nowrap transition-colors inline-flex items-center gap-1.5 ${
                  active
                    ? 'text-[var(--accent)] font-bold border-b-2 border-[var(--accent)] -mb-[1px]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {cat.isDue && <Clock className="w-3.5 h-3.5" />}
                {cat.isPersonal && <Bookmark className="w-3.5 h-3.5" />}
                {cat.isNote && <Edit3 className="w-3.5 h-3.5" />}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pb-2.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setShuffleSeed(s => (s === 0 ? Date.now() % 100000 : 0));
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className={`px-2.5 py-1 border font-serif inline-flex items-center gap-1 transition-colors ${
              shuffleSeed > 0
                ? 'border-[var(--accent)] text-[var(--accent)] font-bold bg-[var(--bg-surface-soft)]'
                : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]'
            }`}
          >
            <Shuffle className="w-3 h-3" />
            <span>{shuffleSeed > 0 ? '已乱序' : '随机抽背'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setOnlyUnmastered(v => !v);
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className={`px-2.5 py-1 border font-serif transition-colors ${
              onlyUnmastered
                ? 'border-[var(--accent)] text-[var(--accent)] font-bold bg-[var(--bg-surface-soft)]'
                : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]'
            }`}
          >
            {onlyUnmastered ? '仅看未掌握' : '筛选未掌握'}
          </button>
        </div>
      </div>

      {/* Unified Song-Edition Review Statistics & 12-Week Study Heatmap Ledger */}
      <section className="border border-[var(--card-border)] bg-[var(--card-bg)] mb-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-[var(--card-border)]">
          <div className="px-4 py-3 space-y-0.5">
            <div className="text-[11px] font-serif text-[var(--text-muted)]">今日待复习</div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono tabular-nums text-lg font-bold text-[var(--accent)]">
                {dueTodayCards.length}
              </span>
              <span className="text-xs font-serif text-[var(--text-subtle)]">/ {totalDeckCount} 笺</span>
            </div>
          </div>

          <div className="px-4 py-3 space-y-0.5">
            <div className="text-[11px] font-serif text-[var(--text-muted)]">今日温习 / 连续打卡</div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono tabular-nums text-lg font-bold text-[var(--jade)]">
                {streakInfo.todayCount}
              </span>
              <span className="text-xs font-serif text-[var(--text-subtle)] inline-flex items-center gap-1">
                <Flame className="w-3 h-3 text-[var(--accent)]" />
                连修 {streakInfo.currentStreak} 日
              </span>
            </div>
          </div>

          <div className="px-4 py-3 space-y-0.5">
            <div className="text-[11px] font-serif text-[var(--text-muted)]">全库掌握 / 累计温习</div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono tabular-nums text-lg font-bold text-[var(--text-main)]">
                {masteredIds.length}
              </span>
              <span className="font-mono tabular-nums text-xs text-[var(--text-subtle)]">
                笺 · {streakInfo.totalReviews} 次
              </span>
            </div>
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] font-serif text-[var(--text-muted)]">本组进度管理</div>
              <div className="text-xs font-serif text-[var(--text-main)] truncate mt-0.5">
                {lastRatedFeedback || (deckMasteredCount === 0 ? 'SM-2 自动排程中' : `本组已掌握 ${deckProgressPct}%`)}
              </div>
            </div>
            {(deckMasteredCount > 0 || Object.keys(srsMap).length > 0) && (
              confirmReset ? (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={handleResetCurrentDeck}
                    className="px-2 py-1 bg-[var(--accent-solid)] text-[var(--accent-on-solid)] text-[11px] font-serif font-bold hover:bg-[var(--accent-hover)] transition-colors"
                  >
                    确认
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[11px] font-serif text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
                  >
                    取消
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-[11px] font-serif text-[var(--text-muted)] inline-flex items-center gap-1 shrink-0 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>重置</span>
                </button>
              )
            )}
          </div>
        </div>

        {/* 12-Week Song-Edition Study Heatmap (近 84 日研习功课热力图) */}
        <div className="px-4 py-3 border-t border-[var(--card-border-subtle)] bg-[var(--bg-surface-soft)] flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 text-[11px] font-serif text-[var(--text-muted)]">
            <span className="song-kicker-mark" aria-hidden="true" />
            <span className="font-bold text-[var(--text-main)]">近 84 日研习功课图</span>
            <span className="text-[var(--text-subtle)]">（累计活跃 {streakInfo.activeDays} 天）</span>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
            <div
              className="grid grid-flow-col grid-rows-7 gap-[3px]"
              aria-label="近 84 日研习功课热力图"
            >
              {heatmapDays.map(day => {
                const levelClass =
                  day.count === 0
                    ? 'bg-[#EAE0CE] border border-[#DFD2BC]'
                    : day.count <= 2
                    ? 'bg-[#D99B8C] border border-[#C77E6D]'
                    : day.count <= 5
                    ? 'bg-[#C4594B] border border-[var(--accent)]'
                    : 'bg-[var(--accent-solid)] border border-[#7E1B13]';
                return (
                  <span
                    key={day.key}
                    title={day.label}
                    className={`w-2.5 h-2.5 block ${levelClass}`}
                  />
                );
              })}
            </div>
            <div className="hidden sm:flex items-center gap-1 pl-2 text-[10px] font-serif text-[var(--text-subtle)]">
              <span>少</span>
              <span className="w-2.5 h-2.5 bg-[#EAE0CE] border border-[#DFD2BC]" />
              <span className="w-2.5 h-2.5 bg-[#D99B8C] border border-[#C77E6D]" />
              <span className="w-2.5 h-2.5 bg-[#C4594B] border border-[var(--accent)]" />
              <span className="w-2.5 h-2.5 bg-[var(--accent-solid)] border border-[#7E1B13]" />
              <span>多</span>
            </div>
          </div>
        </div>

        {/* Hairline Mastery Progress Bar */}
        <div className="h-[3px] w-full bg-[var(--card-border-subtle)] overflow-hidden">
          <div
            className="h-full bg-[var(--jade-solid)] transition-all duration-300"
            style={{ width: `${deckProgressPct}%` }}
          />
        </div>
      </section>

      {/* Empty States */}
      {activeCategory === 'due' && dueTodayCards.length === 0 ? (
        <div className="song-sheet max-w-2xl mx-auto p-10 text-center space-y-3">
          <CheckCircle2 className="w-6 h-6 text-[var(--jade)] mx-auto" />
          <h3 className="font-serif font-bold text-base text-[var(--text-main)]">今日到期温习队列已全部清空</h3>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
            SM-2 遗忘曲线已为您排好后续复习日程。您也可以切换至「经典题库」「我的收藏」或「我的朱批」提前巩固。
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setCurrentIndex(0);
            }}
            className="px-3.5 py-1.5 border border-[var(--accent)] text-xs font-serif text-[var(--accent)] hover:bg-[var(--bg-surface-hover)] transition-colors"
          >
            浏览全部经典题库
          </button>
        </div>
      ) : activeCategory === 'bookmarks' && bookmarkDeck.length === 0 ? (
        <div className="song-sheet max-w-2xl mx-auto p-10 text-center space-y-2.5">
          <Bookmark className="w-6 h-6 text-[var(--accent)] mx-auto opacity-80" />
          <h3 className="font-serif font-bold text-base text-[var(--text-main)]">尚未收藏任何条目</h3>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
            在「研经书房」「临证案台」或「天时象数」中点击任意经方、穴位、卦象的「收藏」按钮，此处便会自动生成对应的个人温习卡片。
          </p>
        </div>
      ) : activeCategory === 'notes' && customNoteDeck.length === 0 ? (
        <div className="song-sheet max-w-2xl mx-auto p-10 text-center space-y-2.5">
          <Edit3 className="w-6 h-6 text-[var(--accent)] mx-auto opacity-80" />
          <h3 className="font-serif font-bold text-base text-[var(--text-main)]">尚未将分卷朱批转为复习卡</h3>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
            在「典籍经阁」精读《人纪》《天纪》时划选任意经文即可一键制卡，或在「分卷朱批」中点击「转为记忆复习卡」自动归入此卡组。
          </p>
        </div>
      ) : filteredCards.length === 0 ? (
        <div className="song-sheet max-w-2xl mx-auto p-10 text-center space-y-3">
          <CheckCircle2 className="w-6 h-6 text-[var(--jade)] mx-auto" />
          <h3 className="font-serif font-bold text-base text-[var(--text-main)]">当前卡组已全部掌握</h3>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            您已完成此分类下的全部温习条目，可关闭「仅看未掌握」重新复习。
          </p>
          <button
            type="button"
            onClick={() => setOnlyUnmastered(false)}
            className="px-3.5 py-1.5 border border-[var(--accent)] text-xs font-serif text-[var(--accent)] hover:bg-[var(--bg-surface-hover)] transition-colors"
          >
            显示全部条目
          </button>
        </div>
      ) : currentCard ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Hairlined Card Index Ledger */}
          <aside className="order-2 lg:order-1 lg:col-span-4 lg:border-r lg:border-[var(--card-border)] lg:pr-6">
            <div className="flex items-center justify-between pb-2.5 border-b border-[var(--card-border)] text-xs text-[var(--text-muted)]">
              <span className="font-serif font-bold text-[var(--text-main)]">温习册目录</span>
              <span className="font-mono tabular-nums">{filteredCards.length} 笺</span>
            </div>

            <div className="divide-y divide-[var(--card-border-subtle)] max-h-[540px] overflow-y-auto pr-1">
              {filteredCards.map((card, idx) => {
                const active = idx === safeIndex;
                const done = masteredIds.includes(card.id);
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setIsFlipped(false);
                    }}
                    className={`w-full text-left py-2.5 pl-3 pr-2 transition-colors flex items-start justify-between gap-2 ${
                      active
                        ? 'border-l-2 border-[var(--accent)] bg-[var(--bg-surface-soft)] text-[var(--text-main)]'
                        : 'border-l-2 border-transparent hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono tabular-nums text-[var(--text-subtle)] shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`font-serif text-sm truncate ${
                            active ? 'font-bold text-[var(--accent)]' : 'font-medium text-[var(--text-main)]'
                          }`}
                        >
                          {card.frontTitle}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5 pl-6">
                        {card.frontSubtitle}
                      </p>
                    </div>
                    {done && (
                      <span
                        title="已掌握"
                        className="mt-0.5 shrink-0 inline-flex items-center justify-center w-4 h-4 border border-[var(--jade-border)] text-[var(--jade)]"
                      >
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Tactile 3D Song-Edition Flip Slip */}
          <div className="order-1 lg:order-2 lg:col-span-8 space-y-5">
            <div className="flashcard-perspective">
              <div
                onClick={handleFlipClick}
                className={`flashcard-inner cursor-pointer ${isFlipped ? 'is-flipped' : ''}`}
              >
                {/* FRONT FACE (题面) */}
                <div className="flashcard-face song-sheet min-h-[400px] p-6 sm:p-8 sm:pr-12 relative flex flex-col justify-between select-none">
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[var(--text-subtle)] opacity-60 pointer-events-none"
                  >
                    经方温习笺 · 题面
                  </div>

                  {/* Top Hairlined Indicator */}
                  <div className="flex items-center justify-between border-b border-[var(--card-border-subtle)] pb-3.5 gap-2 flex-wrap">
                    <div className="flex items-center gap-2.5">
                      <span className="vermilion-stamp font-mono tabular-nums">
                        {String(safeIndex + 1).padStart(2, '0')}
                      </span>
                      <span className="text-xs font-serif text-[var(--text-muted)]">
                        {currentCard.categoryLabel}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-[var(--text-subtle)]">
                        / {String(filteredCards.length).padStart(2, '0')}
                      </span>
                      {isMastered && (
                        <span className="px-1.5 py-0.5 border border-[var(--jade-border)] text-[10px] font-serif font-bold text-[var(--jade)]">
                          已掌握
                        </span>
                      )}
                    </div>

                    <span className="text-xs text-[var(--text-muted)] inline-flex items-center gap-1.5 font-serif">
                      <RotateCw className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>题面 · 点击纸面或空格翻看朱批</span>
                    </span>
                  </div>

                  {/* Front Body */}
                  <div className="py-8 space-y-5 my-auto">
                    <div className="text-xs tracking-[0.12em] text-[var(--text-subtle)] font-serif">
                      {currentCard.frontSubtitle}
                    </div>
                    <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] tracking-tight leading-snug">
                      {currentCard.frontTitle}
                    </h3>
                    <div className="song-marginalia-note font-serif text-base sm:text-lg text-[var(--text-main)] leading-loose">
                      {onOpenReference ? (
                        <AnnotatedText
                          text={currentCard.frontContent}
                          onOpenReference={onOpenReference}
                        />
                      ) : (
                        currentCard.frontContent
                      )}
                    </div>
                  </div>

                  {/* Front Footer */}
                  <div className="pt-4 border-t border-[var(--card-border-subtle)] flex items-center justify-between flex-wrap gap-2 text-xs">
                    <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-[var(--text-muted)] font-serif">
                      {currentCard.tags.map((t, i) => (
                        <React.Fragment key={t}>
                          {i > 0 && <span className="opacity-45">·</span>}
                          <span>{t}</span>
                        </React.Fragment>
                      ))}
                    </div>
                    <span className="text-[var(--accent)] font-serif font-semibold">
                      翻看朱批解析 →
                    </span>
                  </div>
                </div>

                {/* BACK FACE (朱批解析) */}
                <div className="flashcard-face flashcard-face-back song-sheet min-h-[400px] p-6 sm:p-8 sm:pr-12 relative flex flex-col justify-between select-none">
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[var(--accent)] opacity-65 pointer-events-none"
                  >
                    经方温习笺 · 朱批解析
                  </div>

                  {/* Top Hairlined Indicator */}
                  <div className="flex items-center justify-between border-b border-[var(--card-border-subtle)] pb-3.5 gap-2 flex-wrap">
                    <div className="flex items-center gap-2.5">
                      <span className="vermilion-stamp px-1.5 py-0.5 text-[11px]">朱批</span>
                      <span className="text-xs font-serif font-bold text-[var(--text-main)]">
                        {currentCard.frontTitle}
                      </span>
                    </div>

                    <span className="text-xs text-[var(--text-muted)] inline-flex items-center gap-1.5 font-serif">
                      <RotateCw className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>解析 · 点击纸面或空格翻回题面</span>
                    </span>
                  </div>

                  {/* Back Body */}
                  <div className="py-6 space-y-6 my-auto">
                    <div className="space-y-2.5">
                      <div className="text-xs font-serif font-bold tracking-[0.12em] text-[var(--text-muted)]">
                        核心义理 · 组成主治
                      </div>
                      <h4 className="font-serif font-bold text-lg sm:text-xl text-[var(--text-main)] leading-snug">
                        {currentCard.backTitle}
                      </h4>
                      <p className="text-sm sm:text-[15px] font-serif text-[var(--text-muted)]">
                        {onOpenReference ? (
                          <AnnotatedText
                            text={currentCard.backAnalysis}
                            onOpenReference={onOpenReference}
                          />
                        ) : (
                          currentCard.backAnalysis
                        )}
                      </p>
                    </div>

                    <div className="song-marginalia-note">
                      <div className="text-xs font-serif font-bold text-[var(--accent)] tracking-[0.14em] flex items-center gap-2">
                        <span className="song-kicker-mark" aria-hidden="true" />
                        <span>倪海厦先生临证心法</span>
                      </div>
                      <p className="text-sm sm:text-[15px] font-serif text-[var(--text-main)]">
                        {onOpenReference ? (
                          <AnnotatedText
                            text={currentCard.niInsights}
                            onOpenReference={onOpenReference}
                          />
                        ) : (
                          currentCard.niInsights
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Back Footer */}
                  <div className="pt-4 border-t border-[var(--card-border-subtle)] flex items-center justify-between flex-wrap gap-2 text-xs">
                    <span className="text-[var(--text-muted)] font-serif">
                      点击文内朱砂/青黛虚线词可直开「朱批浮笺」
                    </span>
                    <span className="text-[var(--accent)] font-serif font-semibold">
                      ← 翻回题面
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* SM-2 4-Grade Spaced Repetition Recall Bar */}
            {srsPreviews && (
              <div className="border border-[var(--card-border)] bg-[var(--card-bg)] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] font-serif text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="song-kicker-mark" aria-hidden="true" />
                    <span className="font-bold text-[var(--text-main)]">SM-2 熟练度评分</span>
                    <span>（翻面后可按键盘 1–4 快捷评分）</span>
                  </span>
                  {currentSrs ? (
                    <span className="font-mono tabular-nums text-[var(--text-subtle)]">
                      已复习 {currentSrs.repetitions} 次 · 易度 {currentSrs.easeFactor} · 下次{' '}
                      {formatIntervalLabel(currentSrs.intervalDays)}
                    </span>
                  ) : (
                    <span className="text-[var(--text-subtle)]">新笺 · 首次背诵</span>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      {
                        grade: 1 as SrsGrade,
                        label: '重来',
                        sub: srsPreviews[1],
                        cls: 'border-[var(--accent-border)] text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)]',
                      },
                      {
                        grade: 2 as SrsGrade,
                        label: '困难',
                        sub: srsPreviews[2],
                        cls: 'border-[var(--gold-border)] text-[var(--gold)] hover:bg-[var(--gold-solid)] hover:text-[var(--accent-on-solid)]',
                      },
                      {
                        grade: 3 as SrsGrade,
                        label: '良好',
                        sub: srsPreviews[3],
                        cls: 'border-[var(--jade-border)] text-[var(--jade)] hover:bg-[var(--jade-solid)] hover:text-[var(--accent-on-solid)]',
                      },
                      {
                        grade: 4 as SrsGrade,
                        label: '轻松',
                        sub: srsPreviews[4],
                        cls: 'border-[var(--card-border)] text-[var(--text-main)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)]',
                      },
                    ] as const
                  ).map(opt => (
                    <button
                      key={opt.grade}
                      type="button"
                      onClick={() => handleRateCard(opt.grade)}
                      className={`px-3 py-2 border bg-[var(--bg-surface-soft)] transition-colors flex flex-col items-center justify-center gap-0.5 ${opt.cls}`}
                    >
                      <span className="text-xs sm:text-sm font-serif font-bold inline-flex items-center gap-1.5">
                        <span className="font-mono text-[10px] opacity-65">[{opt.grade}]</span>
                        <span>{opt.label}</span>
                      </span>
                      <span className="text-[10px] font-mono tabular-nums opacity-80">
                        {opt.sub}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Crisp Hairlined Navigation Bar */}
            <div className="flex items-center justify-between flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={handlePrev}
                className="px-3.5 py-2 bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[var(--accent)] hover:bg-[var(--bg-surface-hover)] text-xs sm:text-sm font-serif text-[var(--text-main)] inline-flex items-center gap-1.5 transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-[var(--text-muted)]" />
                <span>上一笺</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsFlipped(f => !f)}
                  className="px-3.5 py-2 bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[var(--accent)] hover:bg-[var(--bg-surface-hover)] text-xs sm:text-sm font-serif text-[var(--text-main)] inline-flex items-center gap-1.5 transition-colors"
                >
                  <RotateCw className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>{isFlipped ? '翻回题面' : '翻看朱批'}</span>
                </button>

                {currentCard.id.startsWith('note-card-') && (
                  <button
                    type="button"
                    onClick={() => {
                      deleteCustomFlashcard(currentCard.id);
                      setIsFlipped(false);
                      setCurrentIndex(0);
                    }}
                    title="移除此自定义朱批复习卡"
                    className="px-2.5 py-2 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif text-[var(--text-subtle)] inline-flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">移除</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 bg-[var(--accent-solid)] border border-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs sm:text-sm font-serif font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <span>跳过 / 下一笺</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
