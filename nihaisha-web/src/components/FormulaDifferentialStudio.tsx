import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  FORMULA_DIFFERENTIAL_GROUPS,
  FormulaDifferentialGroup,
} from '../data/formulaDifferentials';
import { bencaoHerbsData } from '../data/bencaoHerbs';
import {
  buildPairwiseHerbDiff,
  buildDifferentialDuelDeck,
  getDifferentialStats,
  recordDifferentialAttempt,
  resetDifferentialStats,
  subscribeDifferentialStats,
  TOTAL_DIFFERENTIAL_SCENARIOS,
  DifferentialStats,
  DuelQuestionInstance,
} from '../utils/differentialEngine';
import { pinFormulaToCase } from '../utils/clinicalCaseSession';
import { addCustomFlashcard, recordStudyActivity } from '../utils/studyProgress';
import { TabId, RecentStudyItem } from '../utils/navigation';
import { PageHeader } from './PageHeader';
import { MobileBackBar } from './MobileBackBar';
import { ReferenceTarget } from './ReferenceDrawer';
import {
  Scale,
  Swords,
  Timer,
  Flame,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  ClipboardPlus,
  Check,
  BookOpen,
  BookmarkPlus,
  Search,
  AlertTriangle,
  Sparkles,
  Trophy,
  Columns3,
} from 'lucide-react';

interface FormulaDifferentialStudioProps {
  initialItemId?: string;
  onNavigate?: (tab: TabId, itemId?: string, meta?: Omit<RecentStudyItem, 'timestamp'>) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
}

type StudioMode = 'compare' | 'duel';
type TimerPreset = 0 | 60 | 90;

const MERIDIAN_FILTERS = ['全部', '太阳', '阳明', '少阳', '太阴', '少阴', '杂病'] as const;

function resolveBencaoId(baseHerb: string): string | null {
  const clean = baseHerb.replace(/[（(][^）)]*[）)]/g, '').trim();
  const exact = bencaoHerbsData.find(
    h => h.name === clean || h.name.replace(/[（(][^）)]*[）)]/g, '').trim() === clean
  );
  if (exact) return exact.id;
  const fuzzy = bencaoHerbsData.find(h => h.name.includes(clean) || clean.includes(h.name));
  return fuzzy ? fuzzy.id : null;
}

export const FormulaDifferentialStudio: React.FC<FormulaDifferentialStudioProps> = ({
  initialItemId,
  onOpenReference,
}) => {
  const [mode, setMode] = useState<StudioMode>(() =>
    initialItemId === 'duel' ? 'duel' : 'compare'
  );
  const [selectedGroupId, setSelectedGroupId] = useState<string>(() => {
    if (initialItemId && initialItemId !== 'duel') {
      const found = FORMULA_DIFFERENTIAL_GROUPS.find(g => g.id === initialItemId);
      if (found) return found.id;
    }
    return FORMULA_DIFFERENTIAL_GROUPS[0].id;
  });
  const [meridianFilter, setMeridianFilter] =
    useState<(typeof MERIDIAN_FILTERS)[number]>('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobilePane, setMobilePane] = useState<'list' | 'detail'>(() =>
    initialItemId && initialItemId !== 'duel' ? 'detail' : 'list'
  );
  const [pinnedFormulaId, setPinnedFormulaId] = useState<string | null>(null);

  // Live differential stats
  const [stats, setStats] = useState<DifferentialStats>(() => getDifferentialStats());

  // Timed Duel State
  const [duelGroupScope, setDuelGroupScope] = useState<string>('all');
  const [duelOnlyWrong, setDuelOnlyWrong] = useState(false);
  const [timerPreset, setTimerPreset] = useState<TimerPreset>(90);
  const [shuffleSalt, setShuffleSalt] = useState<string>(() => String(Date.now()));
  const [roundActive, setRoundActive] = useState(false);
  const [roundFinished, setRoundFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(90);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [roundScore, setRoundScore] = useState(0);
  const [roundCorrect, setRoundCorrect] = useState(0);
  const [roundAnswered, setRoundAnswered] = useState(0);
  const [roundStreak, setRoundStreak] = useState(0);
  const [roundBestStreak, setRoundBestStreak] = useState(0);
  const [roundMissed, setRoundMissed] = useState<DuelQuestionInstance[]>([]);
  const [flashcardSavedId, setFlashcardSavedId] = useState<string | null>(null);
  const [confirmResetStats, setConfirmResetStats] = useState(false);

  useEffect(() => {
    return subscribeDifferentialStats(setStats);
  }, []);

  useEffect(() => {
    if (!initialItemId) return;
    if (initialItemId === 'duel') {
      setMode('duel');
      return;
    }
    const found = FORMULA_DIFFERENTIAL_GROUPS.find(g => g.id === initialItemId);
    if (found) {
      setMode('compare');
      setSelectedGroupId(found.id);
      setMobilePane('detail');
    }
  }, [initialItemId]);

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FORMULA_DIFFERENTIAL_GROUPS.filter(g => {
      if (meridianFilter !== '全部' && g.meridian !== meridianFilter) return false;
      if (!q) return true;
      const hay = `${g.title} ${g.subtitle} ${g.summary} ${g.niDifferentiationMantra}`.toLowerCase();
      return hay.includes(q);
    });
  }, [meridianFilter, searchQuery]);

  const activeGroup: FormulaDifferentialGroup = useMemo(() => {
    return (
      FORMULA_DIFFERENTIAL_GROUPS.find(g => g.id === selectedGroupId) ||
      FORMULA_DIFFERENTIAL_GROUPS[0]
    );
  }, [selectedGroupId]);

  const herbDiff = useMemo(
    () => buildPairwiseHerbDiff(activeGroup.formulaIds),
    [activeGroup.formulaIds]
  );

  // Duel deck
  const duelDeck = useMemo(
    () =>
      buildDifferentialDuelDeck({
        groupId: duelOnlyWrong ? 'all' : duelGroupScope,
        onlyWrong: duelOnlyWrong,
        shuffleSalt,
      }),
    [duelGroupScope, duelOnlyWrong, shuffleSalt]
  );

  const currentQuestion: DuelQuestionInstance | null =
    duelDeck.length > 0 ? duelDeck[questionIdx % duelDeck.length] : null;

  const startDuelRound = useCallback(
    (opts?: { groupId?: string; onlyWrong?: boolean; timer?: TimerPreset }) => {
      const nextGroup = opts?.groupId !== undefined ? opts.groupId : duelGroupScope;
      const nextWrong = opts?.onlyWrong !== undefined ? opts.onlyWrong : duelOnlyWrong;
      const nextTimer = opts?.timer !== undefined ? opts.timer : timerPreset;
      setDuelGroupScope(nextGroup);
      setDuelOnlyWrong(nextWrong);
      setTimerPreset(nextTimer);
      setShuffleSalt(String(Date.now()));
      setQuestionIdx(0);
      setSelectedOptionId(null);
      setRoundScore(0);
      setRoundCorrect(0);
      setRoundAnswered(0);
      setRoundStreak(0);
      setRoundBestStreak(0);
      setRoundMissed([]);
      setSecondsLeft(nextTimer);
      setRoundFinished(false);
      setRoundActive(true);
      setMode('duel');
    },
    [duelGroupScope, duelOnlyWrong, timerPreset]
  );

  // Countdown tick when timed round is active
  useEffect(() => {
    if (!roundActive || roundFinished || timerPreset === 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRoundFinished(true);
          setRoundActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [roundActive, roundFinished, timerPreset]);

  const handleSelectDuelAnswer = useCallback(
    (formulaId: string) => {
      if (!currentQuestion || selectedOptionId !== null || roundFinished) return;
      const isCorrect = formulaId === currentQuestion.correctFormula.id;
      const nextStreak = isCorrect ? roundStreak + 1 : 0;
      const pointsEarned = isCorrect ? 10 + (nextStreak >= 2 ? (nextStreak - 1) * 5 : 0) : 0;
      const nextScore = roundScore + pointsEarned;

      setSelectedOptionId(formulaId);
      setRoundAnswered(a => a + 1);
      if (isCorrect) {
        setRoundCorrect(c => c + 1);
      } else {
        setRoundMissed(prev =>
          prev.some(item => item.scenario.id === currentQuestion.scenario.id)
            ? prev
            : [...prev, currentQuestion]
        );
      }
      setRoundStreak(nextStreak);
      setRoundBestStreak(b => Math.max(b, nextStreak));
      setRoundScore(nextScore);

      const updated = recordDifferentialAttempt(
        currentQuestion.scenario.id,
        currentQuestion.group.id,
        isCorrect,
        timerPreset > 0 ? nextScore : undefined
      );
      setStats(updated);
      recordStudyActivity(1);
    },
    [currentQuestion, selectedOptionId, roundFinished, roundStreak, roundScore, timerPreset]
  );

  const handleNextDuelQuestion = useCallback(() => {
    if (!currentQuestion) return;
    if (questionIdx + 1 >= duelDeck.length) {
      setRoundFinished(true);
      setRoundActive(false);
      return;
    }
    setQuestionIdx(i => i + 1);
    setSelectedOptionId(null);
  }, [currentQuestion, questionIdx, duelDeck.length]);

  // Keyboard shortcuts inside active duel (1-4 select, Enter/Space next)
  useEffect(() => {
    if (mode !== 'duel' || !roundActive || roundFinished || !currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (selectedOptionId === null) {
        const num = Number(e.key);
        if (num >= 1 && num <= currentQuestion.options.length) {
          e.preventDefault();
          handleSelectDuelAnswer(currentQuestion.options[num - 1].id);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNextDuelQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    mode,
    roundActive,
    roundFinished,
    currentQuestion,
    selectedOptionId,
    handleSelectDuelAnswer,
    handleNextDuelQuestion,
  ]);

  const handlePinFormula = (formulaId: string) => {
    pinFormulaToCase(formulaId, 'formula');
    setPinnedFormulaId(formulaId);
    window.setTimeout(() => {
      setPinnedFormulaId(prev => (prev === formulaId ? null : prev));
    }, 1800);
  };

  const handleCreateFlashcardFromDuel = (q: DuelQuestionInstance) => {
    addCustomFlashcard({
      frontTitle: `类方辨别：${q.group.title}`,
      frontSubtitle: `脉冲抓手 · ${q.scenario.pulseOrSign}`,
      frontContent: `${q.scenario.prompt}\n\n备选易混：${q.options.map(o => o.name).join(' / ')}`,
      backTitle: `正解：${q.correctFormula.name}（勿误用 ${q.trapFormula.name}）`,
      backAnalysis: `${q.scenario.rationale}\n\n【陷阱警戒】${q.scenario.trapWarning}`,
      niInsights: q.scenario.classicClause || q.group.niDifferentiationMantra,
      tags: ['类方鉴别', q.group.meridian, q.correctFormula.name],
      sourceKey: q.scenario.id,
    });
    setFlashcardSavedId(q.scenario.id);
    window.setTimeout(() => {
      setFlashcardSavedId(prev => (prev === q.scenario.id ? null : prev));
    }, 2200);
  };

  const accuracyPct =
    stats.totalAttempted > 0
      ? Math.round((stats.totalCorrect / stats.totalAttempted) * 100)
      : 0;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <PageHeader
        icon={Scale}
        badgeText="临证案台 · 伤寒金匮类方鉴别"
        badgeSubtext={`${FORMULA_DIFFERENTIAL_GROUPS.length} 大核心类方家族 · ${TOTAL_DIFFERENTIAL_SCENARIOS} 组易混方证对决`}
        title="经方类方并列鉴别与限时方证对决台"
        description="同源类方一药之差，主治迥异。左侧并列拆解君臣药味增减与辨证分水岭，右侧进入限时方证对决，在实战微案中锤炼一眼定方的硬功。"
      />

      {/* Top Mode Switcher & Archival Mastery Bar */}
      <div className="border border-[var(--card-border)] bg-[var(--card-bg)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[var(--card-border)]">
          <button
            type="button"
            onClick={() => setMode('compare')}
            className={`px-5 py-3.5 text-left transition-colors flex items-center justify-between gap-3 ${
              mode === 'compare'
                ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                : 'bg-[var(--card-bg)] text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Columns3 className="w-4 h-4 shrink-0" />
              <div>
                <div className="font-serif font-bold text-sm sm:text-base">类方并列鉴别台</div>
                <div
                  className={`text-[11px] font-serif ${
                    mode === 'compare'
                      ? 'text-[var(--accent-on-solid)] opacity-85'
                      : 'text-[var(--text-subtle)]'
                  }`}
                >
                  {FORMULA_DIFFERENTIAL_GROUPS.length} 大家族 · 辨证分水岭与药味增减矩阵
                </div>
              </div>
            </div>
            <span className="font-mono text-xs opacity-85">壹</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('duel')}
            className={`px-5 py-3.5 text-left transition-colors flex items-center justify-between gap-3 ${
              mode === 'duel'
                ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                : 'bg-[var(--card-bg)] text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Swords className="w-4 h-4 shrink-0" />
              <div>
                <div className="font-serif font-bold text-sm sm:text-base">限时方证对决</div>
                <div
                  className={`text-[11px] font-serif ${
                    mode === 'duel'
                      ? 'text-[var(--accent-on-solid)] opacity-85'
                      : 'text-[var(--text-subtle)]'
                  }`}
                >
                  60秒 / 90秒 / 精研模式 · 同源易混陷阱专训
                </div>
              </div>
            </div>
            <span className="font-mono text-xs opacity-85">贰</span>
          </button>
        </div>

        {/* Live Mastery Telemetry Strip */}
        <div className="border-t border-[var(--card-border)] bg-[var(--bg-surface-soft)] px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs font-serif">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[var(--text-muted)] tabular-nums">
            <span>
              已掌握{' '}
              <strong className="font-mono text-[var(--jade)]">
                {stats.masteredScenarioIds.length}/{TOTAL_DIFFERENTIAL_SCENARIOS}
              </strong>{' '}
              题
            </span>
            <span aria-hidden="true" className="text-[var(--card-border)]">|</span>
            <span>
              累计正确率 <strong className="font-mono text-[var(--accent)]">{accuracyPct}%</strong>
              <span className="text-[var(--text-subtle)] ml-1">
                ({stats.totalCorrect}/{stats.totalAttempted})
              </span>
            </span>
            <span aria-hidden="true" className="text-[var(--card-border)]">|</span>
            <span>
              最高连击 <strong className="font-mono text-[var(--gold)]">{stats.bestStreak}</strong>
            </span>
            {stats.bestTimedScore > 0 && (
              <>
                <span aria-hidden="true" className="text-[var(--card-border)]">|</span>
                <span>
                  限时最高分{' '}
                  <strong className="font-mono text-[var(--text-main)]">
                    {stats.bestTimedScore}
                  </strong>
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {stats.wrongScenarioIds.length > 0 && (
              <button
                type="button"
                onClick={() => startDuelRound({ groupId: 'all', onlyWrong: true, timer: 0 })}
                className="px-2.5 py-1 border border-[var(--accent-border)] bg-[var(--accent-light)] text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-[11px] font-bold transition-colors"
              >
                错题重练 ({stats.wrongScenarioIds.length})
              </button>
            )}
            {stats.totalAttempted > 0 &&
              (confirmResetStats ? (
                <span className="inline-flex items-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setStats(resetDifferentialStats());
                      setConfirmResetStats(false);
                    }}
                    className="px-2 py-0.5 bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold"
                  >
                    确认清零
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetStats(false)}
                    className="px-2 py-0.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)]"
                  >
                    取消
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmResetStats(true)}
                  className="text-[11px] text-[var(--text-subtle)] hover:text-[var(--accent)] transition-colors"
                >
                  重置战绩
                </button>
              ))}
          </div>
        </div>
      </div>

      {/* ========================= MODE 1: SIDE-BY-SIDE COMPARE ========================= */}
      {mode === 'compare' && (
        <>
          {mobilePane === 'detail' && (
            <MobileBackBar
              onBack={() => setMobilePane('list')}
              backLabel={`返回类方目录 (${filteredGroups.length})`}
              currentTitle={activeGroup.title}
              meta={`${activeGroup.meridian} · ${activeGroup.formulaIds.length} 首类方对照`}
            />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Left Sibling Family Ledger (4 cols) */}
            <aside
              className={`${
                mobilePane === 'detail' ? 'hidden lg:block' : 'block'
              } lg:col-span-4 lg:border-r lg:border-[var(--card-border)] lg:pr-6 space-y-3`}
            >
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-[var(--text-subtle)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="检索类方（如：承气、柴胡、四逆、泻心）..."
                  className="w-full pl-9 pr-3 py-2 bg-[var(--card-bg)] border border-[var(--card-border)] text-xs sm:text-sm text-[var(--text-main)] placeholder-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {MERIDIAN_FILTERS.map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMeridianFilter(m)}
                    className={`px-2.5 py-1 text-[11px] font-serif border transition-colors ${
                      meridianFilter === m
                        ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                        : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <div className="border-y border-[var(--card-border)] divide-y divide-[var(--card-border-subtle)] lg:max-h-[680px] lg:overflow-y-auto custom-scrollbar">
                {filteredGroups.map(group => {
                  const selected = group.id === activeGroup.id;
                  const masteredInGroup = group.duelScenarios.filter(s =>
                    stats.masteredScenarioIds.includes(s.id)
                  ).length;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => {
                        setSelectedGroupId(group.id);
                        setMobilePane('detail');
                      }}
                      className={`w-full text-left py-3.5 pr-2.5 transition-colors block ${
                        selected
                          ? 'border-l-2 border-[var(--accent)] pl-3 bg-[var(--bg-surface-soft)]'
                          : 'border-l-2 border-transparent pl-2.5 hover:bg-[var(--bg-surface-hover)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-serif font-bold text-[var(--accent)]">
                          {group.numeral} · {group.meridian}类方
                        </span>
                        <span className="text-[10px] font-mono tabular-nums text-[var(--text-subtle)]">
                          已过 {masteredInGroup}/{group.duelScenarios.length}
                        </span>
                      </div>
                      <div
                        className={`font-serif text-sm sm:text-[15px] mt-1 leading-snug ${
                          selected
                            ? 'font-bold text-[var(--accent)]'
                            : 'font-bold text-[var(--text-main)]'
                        }`}
                      >
                        {group.title}
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] mt-1 line-clamp-1">
                        {group.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Right Song Comparison Monograph (8 cols) */}
            <div
              className={`${
                mobilePane === 'list' ? 'hidden lg:block' : 'block'
              } lg:col-span-8 space-y-6`}
            >
              <article className="song-sheet p-5 sm:p-7 space-y-6">
                {/* Group Header */}
                <header className="border-b border-[var(--card-border)] pb-4 flex items-start justify-between flex-wrap gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="vermilion-stamp px-2 py-0.5 text-xs">
                        {activeGroup.numeral} · {activeGroup.meridian}
                      </span>
                      <span className="text-xs font-serif text-[var(--text-subtle)]">
                        {activeGroup.subtitle}
                      </span>
                    </div>
                    <h2 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] leading-snug">
                      {activeGroup.title}
                    </h2>
                    <p className="text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
                      {activeGroup.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      startDuelRound({ groupId: activeGroup.id, onlyWrong: false, timer: 60 })
                    }
                    className="px-4 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors shrink-0"
                  >
                    <Swords className="w-3.5 h-3.5" />
                    <span>专练本组对决 ({activeGroup.duelScenarios.length}题)</span>
                  </button>
                </header>

                {/* Ni's Differentiation Mantra */}
                <div className="song-marginalia-note space-y-1.5">
                  <div className="text-xs font-serif font-bold text-[var(--accent)] flex items-center gap-1.5 tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>倪师鉴方铁律 · 一言定分水岭</span>
                  </div>
                  <p className="text-sm sm:text-[15px] font-serif text-[var(--text-main)] leading-relaxed">
                    {activeGroup.niDifferentiationMantra}
                  </p>
                </div>

                {/* Side-by-Side Sibling Formula Cards */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-serif font-bold text-[var(--text-main)] tracking-[0.14em]">
                      【壹 · 同源类方核心档案并列】
                    </h3>
                    <span className="text-[11px] font-mono text-[var(--text-subtle)]">
                      共 {herbDiff.formulas.length} 方对照
                    </span>
                  </div>

                  <div
                    className={`grid grid-cols-1 ${
                      herbDiff.formulas.length >= 4
                        ? 'md:grid-cols-2'
                        : herbDiff.formulas.length === 3
                        ? 'md:grid-cols-3'
                        : 'md:grid-cols-2'
                    } gap-px bg-[var(--card-border)] border border-[var(--card-border)]`}
                  >
                    {herbDiff.formulas.map(f => (
                      <div
                        key={f.id}
                        className="p-4 bg-[var(--card-bg)] flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-[10px] font-serif text-[var(--accent)] font-bold">
                                {f.category}
                              </div>
                              <h4 className="font-serif font-bold text-base text-[var(--text-main)] mt-0.5">
                                {f.name}
                              </h4>
                            </div>
                            <span className="font-mono text-[10px] text-[var(--text-subtle)] shrink-0">
                              {f.ingredients.length}味
                            </span>
                          </div>

                          <div className="text-[11px] font-serif text-[var(--jade)] border-l-2 border-[var(--jade)] pl-2">
                            脉象：{f.pulse}
                          </div>

                          <p className="text-xs font-serif text-[var(--text-muted)] leading-relaxed line-clamp-3">
                            {f.indications}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-[var(--card-border-subtle)] flex items-center gap-1.5 flex-wrap">
                          {onOpenReference && (
                            <button
                              type="button"
                              onClick={() => onOpenReference({ type: 'formula', id: f.id })}
                              className="px-2 py-1 border border-[var(--card-border)] hover:border-[var(--accent)] text-[11px] font-serif font-bold text-[var(--accent)] transition-colors"
                            >
                              朱批浮笺
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handlePinFormula(f.id)}
                            className="px-2 py-1 border border-[var(--accent-border)] bg-[var(--accent-light)] hover:bg-[var(--accent-solid)] text-[11px] font-serif font-bold text-[var(--accent)] hover:text-[var(--accent-on-solid)] inline-flex items-center gap-1 transition-colors"
                          >
                            {pinnedFormulaId === f.id ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>已入案</span>
                              </>
                            ) : (
                              <>
                                <ClipboardPlus className="w-3 h-3" />
                                <span>加入案笺</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Differential Pivot Matrix */}
                <section className="space-y-3">
                  <h3 className="text-xs font-serif font-bold text-[var(--text-main)] tracking-[0.14em]">
                    【贰 · 关键辨证分水岭矩阵】
                  </h3>

                  <div className="overflow-x-auto border border-[var(--card-border)]">
                    <table className="w-full text-left border-collapse text-xs font-serif">
                      <thead>
                        <tr className="bg-[var(--bg-surface-soft)] border-b border-[var(--card-border)]">
                          <th className="py-2.5 px-3 font-bold text-[var(--text-subtle)] w-28 sm:w-32 border-r border-[var(--card-border)]">
                            鉴别维度
                          </th>
                          {herbDiff.formulas.map(f => (
                            <th
                              key={f.id}
                              className="py-2.5 px-3 font-bold text-[var(--accent)] border-r last:border-r-0 border-[var(--card-border)] min-w-[140px]"
                            >
                              {f.name.replace(/\s*\(.*?\)/g, '')}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--card-border-subtle)] bg-[var(--card-bg)]">
                        {activeGroup.pivotPoints.map(row => (
                          <tr key={row.axis} className="align-top">
                            <td className="py-3 px-3 font-bold text-[var(--text-main)] bg-[var(--bg-surface-soft)] border-r border-[var(--card-border)]">
                              {row.axis}
                            </td>
                            {herbDiff.formulas.map(f => (
                              <td
                                key={f.id}
                                className="py-3 px-3 text-[var(--text-main)] leading-relaxed border-r last:border-r-0 border-[var(--card-border-subtle)]"
                              >
                                {row.distinctions[f.id] || '—'}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Automated Herb-by-Herb Diff Matrix */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="text-xs font-serif font-bold text-[var(--text-main)] tracking-[0.14em]">
                      【叁 · 君臣药味加减自动对照（点击药名查现代药理与本草）】
                    </h3>
                    <div className="flex items-center gap-3 text-[11px] font-serif text-[var(--text-muted)]">
                      <span>
                        全方共有 <strong className="font-mono text-[var(--jade)]">{herbDiff.sharedAllCount}</strong>
                      </span>
                      <span>
                        部分重叠 <strong className="font-mono text-[var(--gold)]">{herbDiff.partialCount}</strong>
                      </span>
                      <span>
                        独有专药 <strong className="font-mono text-[var(--accent)]">{herbDiff.uniqueCount}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-[var(--card-border)]">
                    <table className="w-full text-left border-collapse text-xs font-serif">
                      <thead>
                        <tr className="bg-[var(--bg-surface-soft)] border-b border-[var(--card-border)]">
                          <th className="py-2 px-3 font-bold text-[var(--text-subtle)] border-r border-[var(--card-border)] w-32">
                            本草基药
                          </th>
                          <th className="py-2 px-2.5 font-bold text-[var(--text-subtle)] border-r border-[var(--card-border)] w-20 text-center">
                            属性
                          </th>
                          {herbDiff.formulas.map(f => (
                            <th
                              key={f.id}
                              className="py-2 px-3 font-bold text-[var(--text-main)] border-r last:border-r-0 border-[var(--card-border)] min-w-[125px]"
                            >
                              {f.name.replace(/\s*\(.*?\)/g, '')}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--card-border-subtle)] bg-[var(--card-bg)]">
                        {herbDiff.rows.map(row => {
                          const bencaoId = resolveBencaoId(row.baseHerb);
                          return (
                            <tr
                              key={row.baseHerb}
                              className={
                                row.presence === 'unique'
                                  ? 'bg-[var(--accent-light)]'
                                  : row.presence === 'all'
                                  ? 'bg-[var(--jade-soft)]'
                                  : ''
                              }
                            >
                              <td className="py-2 px-3 font-bold border-r border-[var(--card-border)]">
                                {onOpenReference && bencaoId ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onOpenReference({ type: 'bencao', id: bencaoId })
                                    }
                                    className="text-[var(--text-main)] hover:text-[var(--accent)] underline decoration-[var(--card-border)] hover:decoration-[var(--accent)] underline-offset-4 transition-colors"
                                  >
                                    {row.baseHerb}
                                  </button>
                                ) : (
                                  <span>{row.baseHerb}</span>
                                )}
                              </td>
                              <td className="py-2 px-2 text-center border-r border-[var(--card-border)] text-[10px] font-bold whitespace-nowrap">
                                {row.presence === 'all' ? (
                                  <span className="text-[var(--jade)]">共有核心</span>
                                ) : row.presence === 'partial' ? (
                                  <span className="text-[var(--gold)]">部分共享</span>
                                ) : (
                                  <span className="text-[var(--accent)]">鉴别专药</span>
                                )}
                              </td>
                              {herbDiff.formulas.map(f => {
                                const dose = row.dosageByFormulaId[f.id];
                                return (
                                  <td
                                    key={f.id}
                                    className="py-2 px-3 border-r last:border-r-0 border-[var(--card-border-subtle)]"
                                  >
                                    {dose ? (
                                      <span className="text-[var(--text-main)] font-medium">
                                        {dose}
                                      </span>
                                    ) : (
                                      <span className="text-[var(--text-subtle)] opacity-45">—</span>
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              </article>
            </div>
          </div>
        </>
      )}

      {/* ========================= MODE 2: TIMED DIFFERENTIAL DUEL ========================= */}
      {mode === 'duel' && (
        <div className="max-w-4xl mx-auto space-y-5">
          {/* Setup / Filter Bar */}
          <div className="song-sheet p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--card-border-subtle)] pb-3.5">
              <div className="flex items-center gap-2">
                <span className="vermilion-stamp px-2 py-0.5 text-xs">限时方证对决</span>
                <span className="text-xs font-serif text-[var(--text-muted)]">
                  键盘快捷键：数字 1–4 选方 · Enter 下一题
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {(
                  [
                    { val: 60 as const, label: '60秒极速' },
                    { val: 90 as const, label: '90秒标准' },
                    { val: 0 as const, label: '不限时精研' },
                  ] as const
                ).map(t => (
                  <button
                    key={t.val}
                    type="button"
                    onClick={() => {
                      setTimerPreset(t.val);
                      if (!roundActive) setSecondsLeft(t.val);
                    }}
                    className={`px-2.5 py-1 text-xs font-serif border transition-colors ${
                      timerPreset === t.val
                        ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                        : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <label className="text-xs font-serif font-bold text-[var(--text-muted)]">
                  演练范围：
                </label>
                <select
                  value={duelOnlyWrong ? '__wrong__' : duelGroupScope}
                  onChange={e => {
                    const val = e.target.value;
                    if (val === '__wrong__') {
                      setDuelOnlyWrong(true);
                      setDuelGroupScope('all');
                    } else {
                      setDuelOnlyWrong(false);
                      setDuelGroupScope(val);
                    }
                    setRoundActive(false);
                    setRoundFinished(false);
                  }}
                  className="px-2.5 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-xs font-serif text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                >
                  <option value="all">全部 12 大类方家族 ({TOTAL_DIFFERENTIAL_SCENARIOS} 题)</option>
                  {stats.wrongScenarioIds.length > 0 && (
                    <option value="__wrong__">
                      仅练历史错题 ({stats.wrongScenarioIds.length} 题)
                    </option>
                  )}
                  {FORMULA_DIFFERENTIAL_GROUPS.map(g => (
                    <option key={g.id} value={g.id}>
                      {g.numeral} · {g.title} ({g.duelScenarios.length} 题)
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => startDuelRound()}
                disabled={duelOnlyWrong && stats.wrongScenarioIds.length === 0}
                className="px-4 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] disabled:opacity-45 text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                {roundActive ? (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>重新开局</span>
                  </>
                ) : (
                  <>
                    <Swords className="w-3.5 h-3.5" />
                    <span>开始本轮方证对决</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Idle Landing Card before starting */}
          {!roundActive && !roundFinished && (
            <div className="song-sheet p-7 sm:p-10 text-center space-y-5">
              <div className="w-12 h-12 mx-auto border border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center">
                <Swords className="w-6 h-6" />
              </div>
              <div className="space-y-2 max-w-xl mx-auto">
                <h3 className="font-serif font-bold text-xl text-[var(--text-main)]">
                  高危易混类方 · 限时临证对决
                </h3>
                <p className="text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
                  每道题直接从同一类方家族（如桂枝 vs 麻黄 vs 葛根、大承气 vs 小承气 vs 调胃承气、四逆 vs 真武 vs 当归四逆）中提取临证微案，考验您在压力下瞬时捕捉「有汗/无汗」「小便利/不利」「心下痞/结胸」等核心辨证眼目。连击越高，单题加分越高！
                </p>
              </div>
              <div className="flex items-center justify-center flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => startDuelRound()}
                  className="px-6 py-2.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-sm font-serif font-bold inline-flex items-center gap-2 transition-colors"
                >
                  <Swords className="w-4 h-4" />
                  <span>
                    立即开战（{timerPreset === 0 ? '不限时精研' : `${timerPreset}秒限时`} · {duelDeck.length} 题池）
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Active Duel Question Card */}
          {roundActive && !roundFinished && currentQuestion && (
            <div className="song-sheet p-5 sm:p-7 space-y-5">
              {/* Live Duel HUD */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-serif">
                  <div className="flex items-center gap-3">
                    <span className="font-mono tabular-nums font-bold text-[var(--text-main)]">
                      第 {questionIdx + 1} / {duelDeck.length} 题
                    </span>
                    <span className="text-[var(--accent)] font-bold">
                      {currentQuestion.group.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1 text-[var(--gold)] font-bold">
                      <Flame className="w-3.5 h-3.5" />
                      <span>连击 ×{roundStreak}</span>
                    </span>
                    <span className="font-bold text-[var(--jade)]">得分 {roundScore}</span>
                    {timerPreset > 0 && (
                      <span
                        className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 border ${
                          secondsLeft <= 15
                            ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)]'
                            : 'border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-main)]'
                        }`}
                      >
                        <Timer className="w-3.5 h-3.5" />
                        <span>{formatTimer(secondsLeft)}</span>
                      </span>
                    )}
                  </div>
                </div>

                {timerPreset > 0 && (
                  <div className="w-full h-1.5 bg-[var(--card-border-subtle)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent-solid)] transition-all duration-1000 linear"
                      style={{ width: `${Math.max(0, (secondsLeft / timerPreset) * 100)}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Clinical Vignette */}
              <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-5 space-y-3">
                <div className="text-[11px] font-serif font-bold text-[var(--accent)] tracking-[0.14em]">
                  【临证微案 · 请即刻辨定主方】
                </div>
                <p className="font-serif text-base sm:text-lg text-[var(--text-main)] leading-relaxed">
                  {currentQuestion.scenario.prompt}
                </p>
                <div className="pt-2 border-t border-[var(--card-border-subtle)] text-xs sm:text-sm font-serif text-[var(--jade)] font-bold">
                  脉象与关键体征：{currentQuestion.scenario.pulseOrSign}
                </div>
              </div>

              {/* Sibling Formula Choices */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuestion.options.map((opt, idx) => {
                  const answered = selectedOptionId !== null;
                  const isPicked = selectedOptionId === opt.id;
                  const isRight = opt.id === currentQuestion.correctFormula.id;
                  let cardCls =
                    'border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-main)]';
                  if (answered) {
                    if (isRight) {
                      cardCls =
                        'border-[var(--jade)] bg-[var(--jade-soft)] text-[var(--text-main)]';
                    } else if (isPicked) {
                      cardCls =
                        'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--text-main)]';
                    } else {
                      cardCls =
                        'border-[var(--card-border-subtle)] bg-[var(--card-bg)] opacity-55 text-[var(--text-muted)]';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={answered}
                      onClick={() => handleSelectDuelAnswer(opt.id)}
                      className={`p-4 border text-left transition-colors flex items-start justify-between gap-3 ${cardCls}`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] px-1.5 py-0.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-subtle)]">
                            {idx + 1}
                          </span>
                          <span className="font-serif font-bold text-base text-[var(--text-main)]">
                            {opt.name}
                          </span>
                        </div>
                        <div className="text-[11px] font-serif text-[var(--text-muted)] line-clamp-1">
                          {opt.category} · {opt.ingredients.slice(0, 4).map(i => i.herb).join('、')}
                        </div>
                      </div>
                      {answered && isRight && (
                        <CheckCircle2 className="w-5 h-5 text-[var(--jade)] shrink-0 mt-0.5" />
                      )}
                      {answered && isPicked && !isRight && (
                        <XCircle className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Instant Differential Rationale Panel */}
              {selectedOptionId !== null && (
                <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-5 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--card-border-subtle)] pb-2.5">
                    {selectedOptionId === currentQuestion.correctFormula.id ? (
                      <div className="inline-flex items-center gap-2 font-serif font-bold text-sm sm:text-base text-[var(--jade)]">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>辨证精准！正解正是《{currentQuestion.correctFormula.name}》</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2 font-serif font-bold text-sm sm:text-base text-[var(--accent)]">
                        <XCircle className="w-4 h-4" />
                        <span>
                          落入易混陷阱 · 正解当为《{currentQuestion.correctFormula.name}》
                        </span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleNextDuelQuestion}
                      className="px-4 py-1.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>{questionIdx + 1 >= duelDeck.length ? '查看本轮结算' : '下一题'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2.5 text-xs sm:text-sm font-serif">
                    <p className="text-[var(--text-main)] leading-relaxed">
                      <strong className="text-[var(--jade)]">【定方眼目】</strong>
                      {currentQuestion.scenario.rationale}
                    </p>
                    <p className="text-[var(--text-main)] leading-relaxed border-l-2 border-[var(--accent)] pl-3">
                      <strong className="text-[var(--accent)] inline-flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>为何非《{currentQuestion.trapFormula.name}》：</span>
                      </strong>
                      {currentQuestion.scenario.trapWarning}
                    </p>
                    {currentQuestion.scenario.classicClause && (
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                        {currentQuestion.scenario.classicClause}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[var(--card-border-subtle)] flex flex-wrap items-center gap-2 text-xs font-serif">
                    {onOpenReference && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenReference({
                            type: 'formula',
                            id: currentQuestion.correctFormula.id,
                          })
                        }
                        className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-[var(--accent)] font-bold inline-flex items-center gap-1 transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>朱批浮笺查《{currentQuestion.correctFormula.name}》</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGroupId(currentQuestion.group.id);
                        setMode('compare');
                        setMobilePane('detail');
                      }}
                      className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-[var(--text-main)] hover:text-[var(--accent)] transition-colors"
                    >
                      打开本组并列对照表
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePinFormula(currentQuestion.correctFormula.id)}
                      className="px-2.5 py-1 border border-[var(--accent-border)] bg-[var(--accent-light)] text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] font-bold inline-flex items-center gap-1 transition-colors"
                    >
                      <ClipboardPlus className="w-3.5 h-3.5" />
                      <span>
                        {pinnedFormulaId === currentQuestion.correctFormula.id
                          ? '已收入案笺'
                          : '加入案笺'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCreateFlashcardFromDuel(currentQuestion)}
                      className="px-2.5 py-1 border border-[var(--jade-border)] bg-[var(--jade-soft)] text-[var(--jade)] hover:bg-[var(--jade-solid)] hover:text-[var(--accent-on-solid)] font-bold inline-flex items-center gap-1 transition-colors"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      <span>
                        {flashcardSavedId === currentQuestion.scenario.id
                          ? '已转为 SM-2 闪卡'
                          : '制为错题闪卡'}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Round Finished Summary */}
          {roundFinished && (
            <div className="song-sheet p-6 sm:p-8 space-y-6">
              <div className="text-center space-y-2 border-b border-[var(--card-border)] pb-5">
                <Trophy className="w-8 h-8 text-[var(--gold)] mx-auto" />
                <h3 className="font-serif font-bold text-2xl text-[var(--text-main)]">
                  本轮类方对决结算
                </h3>
                <p className="text-xs font-serif text-[var(--text-muted)]">
                  {timerPreset > 0 && secondsLeft === 0
                    ? '计时结束！'
                    : '本组全部易混微案已演练完毕。'}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[var(--card-border)] border border-[var(--card-border)] text-center">
                <div className="p-4 bg-[var(--card-bg)]">
                  <div className="font-mono text-2xl font-bold text-[var(--accent)]">
                    {roundScore}
                  </div>
                  <div className="text-xs font-serif text-[var(--text-muted)] mt-1">本轮得分</div>
                </div>
                <div className="p-4 bg-[var(--card-bg)]">
                  <div className="font-mono text-2xl font-bold text-[var(--jade)]">
                    {roundAnswered > 0 ? Math.round((roundCorrect / roundAnswered) * 100) : 0}%
                  </div>
                  <div className="text-xs font-serif text-[var(--text-muted)] mt-1">
                    正确率 ({roundCorrect}/{roundAnswered})
                  </div>
                </div>
                <div className="p-4 bg-[var(--card-bg)]">
                  <div className="font-mono text-2xl font-bold text-[var(--gold)]">
                    ×{roundBestStreak}
                  </div>
                  <div className="text-xs font-serif text-[var(--text-muted)] mt-1">本轮最高连击</div>
                </div>
                <div className="p-4 bg-[var(--card-bg)]">
                  <div className="font-mono text-2xl font-bold text-[var(--text-main)]">
                    {stats.masteredScenarioIds.length}/{TOTAL_DIFFERENTIAL_SCENARIOS}
                  </div>
                  <div className="text-xs font-serif text-[var(--text-muted)] mt-1">全库已掌握</div>
                </div>
              </div>

              {roundMissed.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-xs font-serif font-bold text-[var(--accent)]">
                    本轮易混错题复盘（共 {roundMissed.length} 题）：
                  </div>
                  <div className="divide-y divide-[var(--card-border-subtle)] border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                    {roundMissed.map(item => (
                      <div key={item.scenario.id} className="p-3.5 space-y-1 text-xs font-serif">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="font-bold text-[var(--jade)]">
                            正解：{item.correctFormula.name}（勿误用 {item.trapFormula.name}）
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCreateFlashcardFromDuel(item)}
                            className="text-[11px] text-[var(--accent)] hover:underline font-bold"
                          >
                            {flashcardSavedId === item.scenario.id ? '已加入闪卡' : '+ 制为闪卡'}
                          </button>
                        </div>
                        <p className="text-[var(--text-muted)]">{item.scenario.prompt}</p>
                        <p className="text-[var(--text-main)]">{item.scenario.rationale}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-center flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => startDuelRound()}
                  className="px-5 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>再来一轮</span>
                </button>
                {stats.wrongScenarioIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => startDuelRound({ groupId: 'all', onlyWrong: true, timer: 0 })}
                    className="px-5 py-2 border border-[var(--accent)] bg-[var(--card-bg)] text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold transition-colors"
                  >
                    专攻历史错题 ({stats.wrongScenarioIds.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMode('compare')}
                  className="px-5 py-2 border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-main)] hover:border-[var(--accent)] text-xs font-serif font-bold transition-colors"
                >
                  返回类方并列鉴别台
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
