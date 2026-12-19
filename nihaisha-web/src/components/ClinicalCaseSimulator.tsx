import React, { useState, useMemo } from 'react';
import { MergedCase } from '../data/cases';
import {
  buildSimulatorPool,
  getSimulatorStats,
  recordSimulatorAttempt,
  SIX_MERIDIAN_STAGES,
  SixMeridianStage,
  BlindedCaseQuestion,
} from '../utils/caseSimulatorEngine';
import { pinFormulaToCase, pinFindingToCase } from '../utils/clinicalCaseSession';
import { addCustomFlashcard, recordStudyActivity } from '../utils/studyProgress';
import { ReferenceTarget } from './ReferenceDrawer';
import {
  Lightbulb,
  CheckCircle2,
  XCircle,
  Shuffle,
  ArrowRight,
  ClipboardPlus,
  BookOpen,
  Sparkles,
  Award,
  RotateCcw,
  Eye,
} from 'lucide-react';

interface ClinicalCaseSimulatorProps {
  allMergedCases: MergedCase[];
  casesLoading: boolean;
  onOpenReference?: (target: ReferenceTarget) => void;
}

type StageFilter = '全部' | SixMeridianStage | '错题重练';

export const ClinicalCaseSimulator: React.FC<ClinicalCaseSimulatorProps> = ({
  allMergedCases,
  casesLoading,
  onOpenReference,
}) => {
  const [stageFilter, setStageFilter] = useState<StageFilter>('全部');
  const [stats, setStats] = useState(() => getSimulatorStats());
  const [currentIdx, setCurrentIdx] = useState(0);
  const [revealedHintLevel, setRevealedHintLevel] = useState<0 | 1 | 2 | 3>(0);
  const [selectedStageGuess, setSelectedStageGuess] = useState<SixMeridianStage | null>(null);
  const [selectedFormulaId, setSelectedFormulaId] = useState<string | null>(null);
  const [pinnedFeedback, setPinnedFeedback] = useState(false);
  const [cardSavedFeedback, setCardSavedFeedback] = useState(false);

  const fullPool = useMemo(() => buildSimulatorPool(allMergedCases), [allMergedCases]);

  const filteredPool = useMemo(() => {
    if (stageFilter === '全部') return fullPool;
    if (stageFilter === '错题重练') {
      const wrongSet = new Set(stats.wrongUids);
      return fullPool.filter(q => wrongSet.has(q.uid));
    }
    return fullPool.filter(q => q.correctStage === stageFilter);
  }, [fullPool, stageFilter, stats.wrongUids]);

  const activeQuestion: BlindedCaseQuestion | null =
    filteredPool.length > 0 ? filteredPool[currentIdx % filteredPool.length] : null;

  const isAnswered = selectedFormulaId !== null;
  const isCorrect =
    isAnswered && activeQuestion !== null && selectedFormulaId === activeQuestion.correctFormula.id;
  const isStageCorrect =
    selectedStageGuess !== null &&
    activeQuestion !== null &&
    selectedStageGuess === activeQuestion.correctStage;

  const resetQuestionState = () => {
    setRevealedHintLevel(0);
    setSelectedStageGuess(null);
    setSelectedFormulaId(null);
    setPinnedFeedback(false);
    setCardSavedFeedback(false);
  };

  const handleSelectFilter = (nextFilter: StageFilter) => {
    setStageFilter(nextFilter);
    setCurrentIdx(0);
    resetQuestionState();
  };

  const handleSubmitOption = (formulaId: string) => {
    if (isAnswered || !activeQuestion) return;
    setSelectedFormulaId(formulaId);
    const correct = formulaId === activeQuestion.correctFormula.id;
    const nextStats = recordSimulatorAttempt(activeQuestion.uid, correct);
    setStats(nextStats);
    recordStudyActivity(1);
  };

  const handleNextCase = () => {
    if (filteredPool.length <= 1) {
      resetQuestionState();
      return;
    }
    setCurrentIdx(prev => (prev + 1) % filteredPool.length);
    resetQuestionState();
  };

  const handleRandomCase = () => {
    if (filteredPool.length <= 1) {
      resetQuestionState();
      return;
    }
    let next = Math.floor(Math.random() * filteredPool.length);
    if (next === currentIdx % filteredPool.length) {
      next = (next + 1) % filteredPool.length;
    }
    setCurrentIdx(next);
    resetQuestionState();
  };

  const handlePinToCaseSheet = () => {
    if (!activeQuestion) return;
    pinFindingToCase({
      id: `sim-case-${activeQuestion.caseId}`,
      category: 'symptom',
      title: `演练案 #${activeQuestion.caseId} · ${activeQuestion.correctStage}证`,
      summary: activeQuestion.blindedPathology.slice(0, 120),
    });
    pinFormulaToCase(activeQuestion.correctFormula.id, 'formula');
    setPinnedFeedback(true);
    window.setTimeout(() => setPinnedFeedback(false), 2400);
  };

  const handleSaveAsFlashcard = () => {
    if (!activeQuestion) return;
    const orig = activeQuestion.originalCase;
    addCustomFlashcard({
      frontTitle: `盲测真案 #${activeQuestion.caseId} · ${activeQuestion.correctStage}辨证`,
      frontSubtitle: `临证演练错题/精案转卡 · ${activeQuestion.sourceLabel}`,
      frontContent: `【患者】${activeQuestion.patient}\n【四诊表现】${activeQuestion.blindedPathology.slice(0, 260)}`,
      backTitle: `${activeQuestion.correctFormula.name}（${activeQuestion.correctFormula.category}）`,
      backAnalysis: [
        `【真实处方】${orig.formula || activeQuestion.correctFormula.name}`,
        orig.outcome ? `【临床转归】${orig.outcome}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
      niInsights:
        orig.insights ||
        activeQuestion.correctFormula.niInsights ||
        activeQuestion.correctFormula.indications,
      tags: ['盲测演练', activeQuestion.correctStage, activeQuestion.correctFormula.name],
      sourceKey: activeQuestion.uid,
    });
    recordStudyActivity(1);
    setCardSavedFeedback(true);
    window.setTimeout(() => setCardSavedFeedback(false), 2600);
  };

  const accuracyPct =
    stats.totalAttempted > 0
      ? Math.round((stats.totalCorrect / stats.totalAttempted) * 100)
      : 0;

  if (casesLoading && fullPool.length === 0) {
    return (
      <div className="song-sheet border border-[var(--card-border)] p-10 text-center text-sm font-serif text-[var(--text-muted)]">
        正在载入 1,257 例汉唐真案并构建六经盲测题库...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Scoreboard & Stage Filter Bar */}
      <div className="song-sheet border border-[var(--card-border)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--card-border-subtle)] pb-3.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="vermilion-stamp">盲测临证演练</span>
            <h2 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)]">
              真实汉唐医案 · 隐方三阶提示辨证台
            </h2>
            <span className="text-xs font-mono tabular-nums text-[var(--text-subtle)]">
              题库共 {fullPool.length} 例可盲测真案
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-serif tabular-nums flex-wrap">
            <span className="text-[var(--text-muted)]">
              已演练 <strong className="font-mono text-[var(--text-main)]">{stats.totalAttempted}</strong> 案
            </span>
            <span className="text-[var(--text-muted)]">
              命中率 <strong className="font-mono text-[var(--jade)]">{accuracyPct}%</strong>
            </span>
            <span className="text-[var(--text-muted)] inline-flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-[var(--gold)]" />
              连胜 <strong className="font-mono text-[var(--accent)]">{stats.currentStreak}</strong>
              <span className="text-[var(--text-subtle)]">（最高 {stats.bestStreak}）</span>
            </span>
          </div>
        </div>

        {/* Meridian / Stage Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['全部', ...SIX_MERIDIAN_STAGES, '错题重练'] as StageFilter[]).map(st => {
              const active = stageFilter === st;
              const count =
                st === '全部'
                  ? fullPool.length
                  : st === '错题重练'
                  ? fullPool.filter(q => stats.wrongUids.includes(q.uid)).length
                  : fullPool.filter(q => q.correctStage === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleSelectFilter(st)}
                  className={`px-2.5 py-1 text-xs font-serif border transition-colors ${
                    active
                      ? 'bg-[var(--accent-solid)] border-[var(--accent)] text-[var(--accent-on-solid)] font-bold'
                      : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {st} <span className="font-mono text-[10px] opacity-80">({count})</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleRandomCase}
            className="px-3 py-1.5 border border-[var(--accent-border)] bg-[var(--bg-surface-soft)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold text-[var(--accent)] inline-flex items-center gap-1.5 transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>随机换案</span>
          </button>
        </div>
      </div>

      {/* Active Case Drill Card */}
      {!activeQuestion ? (
        <div className="song-sheet border border-[var(--card-border)] p-10 text-center space-y-3">
          <p className="text-sm font-serif text-[var(--text-muted)]">
            {stageFilter === '错题重练'
              ? '当前尚无错题待复盘，太棒了！可切回「全部」继续演练真实汉唐医案。'
              : '该六经分类下暂无匹配盲测医案，请切换其他分类。'}
          </p>
          <button
            type="button"
            onClick={() => handleSelectFilter('全部')}
            className="px-4 py-2 bg-[var(--accent-solid)] text-[var(--accent-on-solid)] text-xs font-serif font-bold"
          >
            返回全部题库
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Blinded Clinical Presentation + Progressive 3-Stage Hints (7 cols) */}
          <div className="lg:col-span-7 song-sheet border border-[var(--card-border)] p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--card-border-subtle)] pb-3.5">
              <div className="flex items-center gap-2 text-xs font-serif">
                <span className="px-2 py-0.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-main)] font-bold">
                  {activeQuestion.sourceLabel}
                </span>
                <span className="font-mono text-[var(--text-subtle)]">
                  案号 #{activeQuestion.caseId} · 第 {(currentIdx % filteredPool.length) + 1} /{' '}
                  {filteredPool.length} 题
                </span>
              </div>
              {stats.masteredUids.includes(activeQuestion.uid) && (
                <span className="text-[11px] font-serif font-bold text-[var(--jade)] inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>曾命中过</span>
                </span>
              )}
            </div>

            {/* Blinded Patient & Four Exams */}
            <div className="space-y-4">
              <div>
                <div className="text-xs font-serif font-bold text-[var(--accent)] tracking-wider mb-1">
                  患者背景与主诉（原方已隐去）
                </div>
                <p className="text-sm font-serif text-[var(--text-main)] leading-relaxed">
                  {activeQuestion.patient}
                </p>
                {activeQuestion.blindedDiagnosis && (
                  <p className="text-xs font-serif text-[var(--text-muted)] mt-1.5">
                    【临证初诊印象】{activeQuestion.blindedDiagnosis}
                  </p>
                )}
              </div>

              <div className="p-4 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] space-y-2">
                <div className="text-xs font-serif font-bold text-[var(--text-main)] tracking-wider">
                  四诊实录与病机脉证
                </div>
                <p className="text-sm font-serif text-[var(--text-main)] leading-[1.9] whitespace-pre-line">
                  {activeQuestion.blindedPathology}
                </p>
              </div>
            </div>

            {/* Progressive 3-Stage Hints */}
            <div className="space-y-2.5 pt-2 border-t border-[var(--card-border-subtle)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-serif font-bold text-[var(--text-subtle)] inline-flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-[var(--gold)]" />
                  <span>三阶渐进提示（按需逐层揭开）</span>
                </span>
                {revealedHintLevel < 3 && !isAnswered && (
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedHintLevel(prev => Math.min(3, prev + 1) as 0 | 1 | 2 | 3)
                    }
                    className="px-2.5 py-1 border border-[var(--gold-border)] bg-[var(--gold-soft)] text-[var(--gold)] hover:bg-[var(--gold-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold transition-colors"
                  >
                    揭开第 {revealedHintLevel + 1} 阶提示
                  </button>
                )}
              </div>

              {revealedHintLevel > 0 ? (
                <div className="space-y-2">
                  {activeQuestion.hints.slice(0, revealedHintLevel).map(hint => (
                    <div
                      key={hint.level}
                      className="p-3 border-l-2 border-[var(--gold)] bg-[var(--gold-soft)] text-xs font-serif space-y-1"
                    >
                      <div className="font-bold text-[var(--gold)]">{hint.title}</div>
                      <div className="text-[var(--text-main)] leading-relaxed">{hint.content}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs font-serif text-[var(--text-subtle)]">
                  先独立思考六经归属与主方；若有犹豫，可点击上方按钮逐层查看提示。
                </p>
              )}
            </div>
          </div>

          {/* Right: Interactive Six-Meridian Guess + 4-Formula Differential Selection & Reveal (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* Step A: Optional Six-Meridian Stage Check */}
            <div className="song-sheet border border-[var(--card-border)] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-serif font-bold text-[var(--text-main)]">
                  第一步 · 先定六经病位（选填热身）
                </span>
                {isAnswered && selectedStageGuess && (
                  <span
                    className={`text-[11px] font-serif font-bold ${
                      isStageCorrect ? 'text-[var(--jade)]' : 'text-[var(--accent)]'
                    }`}
                  >
                    {isStageCorrect ? '六经定性准确' : `正解：${activeQuestion.correctStage}`}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {SIX_MERIDIAN_STAGES.map(st => {
                  const picked = selectedStageGuess === st;
                  const showCorrect = isAnswered && st === activeQuestion.correctStage;
                  return (
                    <button
                      key={st}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => setSelectedStageGuess(st)}
                      className={`py-1.5 text-xs font-serif border transition-colors ${
                        showCorrect
                          ? 'bg-[var(--jade-solid)] border-[var(--jade)] text-[var(--accent-on-solid)] font-bold'
                          : picked
                          ? 'bg-[var(--accent-solid)] border-[var(--accent)] text-[var(--accent-on-solid)] font-bold'
                          : 'bg-[var(--bg-surface-soft)] border-[var(--card-border)] text-[var(--text-main)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step B: 4-Formula Differential Choice */}
            <div className="song-sheet border border-[var(--card-border)] p-5 space-y-3.5">
              <div className="text-xs font-serif font-bold text-[var(--text-main)]">
                第二步 · 请从四首候选经方中抉择本案主方
              </div>

              <div className="space-y-2.5">
                {activeQuestion.options.map((opt, idx) => {
                  const letter = ['甲', '乙', '丙', '丁'][idx];
                  const isThisSelected = selectedFormulaId === opt.id;
                  const isThisCorrect = opt.id === activeQuestion.correctFormula.id;

                  let cardStyle =
                    'border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] hover:bg-[var(--bg-surface-hover)]';
                  if (isAnswered) {
                    if (isThisCorrect) {
                      cardStyle = 'border-[var(--jade)] bg-[var(--jade-soft)]';
                    } else if (isThisSelected && !isThisCorrect) {
                      cardStyle = 'border-[var(--accent)] bg-[var(--accent-light)]';
                    } else {
                      cardStyle = 'border-[var(--card-border-subtle)] bg-[var(--bg-surface-soft)] opacity-65';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSubmitOption(opt.id)}
                      className={`w-full text-left p-3.5 border transition-colors ${cardStyle}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-serif font-bold text-xs text-[var(--accent)] shrink-0">
                            {letter}、
                          </span>
                          <span className="font-serif font-bold text-sm text-[var(--text-main)] truncate">
                            {opt.name}
                          </span>
                        </div>
                        {isAnswered && isThisCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-[var(--jade)] shrink-0" />
                        )}
                        {isAnswered && isThisSelected && !isThisCorrect && (
                          <XCircle className="w-4 h-4 text-[var(--accent)] shrink-0" />
                        )}
                      </div>
                      {isAnswered && (
                        <p className="text-[11px] font-serif text-[var(--text-muted)] mt-1.5 leading-relaxed">
                          {opt.category} · {opt.indications}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step C: Reveal Panel (Ni Haisha's Actual Prescription & Bridge Actions) */}
            {isAnswered && (
              <div className="song-sheet border-2 border-[var(--accent)] p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-[var(--card-border-subtle)] pb-2.5">
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-[var(--jade)]" />
                    ) : (
                      <XCircle className="w-5 h-5 text-[var(--accent)]" />
                    )}
                    <span
                      className={`font-serif font-bold text-sm ${
                        isCorrect ? 'text-[var(--jade)]' : 'text-[var(--accent)]'
                      }`}
                    >
                      {isCorrect
                        ? '辨证精准！与倪师临证主方契合'
                        : `辨证偏差 · 本案主方为【${activeQuestion.correctFormula.name}】`}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs font-serif">
                  <div className="p-3 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                    <div className="font-bold text-[var(--accent)] mb-1">倪师原案处方实录</div>
                    <p className="text-[var(--text-main)] leading-relaxed">
                      {activeQuestion.originalCase.formula || activeQuestion.correctFormula.name}
                    </p>
                  </div>

                  {activeQuestion.originalCase.outcome && (
                    <div>
                      <span className="font-bold text-[var(--jade)]">临床转归：</span>
                      <span className="text-[var(--text-main)] leading-relaxed">
                        {activeQuestion.originalCase.outcome}
                      </span>
                    </div>
                  )}

                  {(activeQuestion.originalCase.insights ||
                    activeQuestion.correctFormula.niInsights) && (
                    <div className="song-marginalia-note text-xs">
                      <div className="font-bold text-[var(--accent)]">倪师按语与方证心法</div>
                      <p className="text-[var(--text-main)]">
                        {activeQuestion.originalCase.insights ||
                          activeQuestion.correctFormula.niInsights}
                      </p>
                    </div>
                  )}
                </div>

                {/* Action Strip */}
                <div className="pt-2 border-t border-[var(--card-border-subtle)] flex flex-wrap items-center gap-2">
                  {onOpenReference && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenReference({
                          type: 'formula',
                          id: activeQuestion.correctFormula.id,
                        })
                      }
                      className="px-2.5 py-1.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>朱批速览原方</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handlePinToCaseSheet}
                    className={`px-2.5 py-1.5 border text-xs font-serif font-bold inline-flex items-center gap-1 transition-colors ${
                      pinnedFeedback
                        ? 'border-[var(--jade)] bg-[var(--jade-solid)] text-[var(--accent-on-solid)]'
                        : 'border-[var(--accent-border)] bg-[var(--accent-light)] text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)]'
                    }`}
                  >
                    <ClipboardPlus className="w-3.5 h-3.5" />
                    <span>{pinnedFeedback ? '已收入案笺' : '收入临证案笺'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveAsFlashcard}
                    className={`px-2.5 py-1.5 border text-xs font-serif font-bold inline-flex items-center gap-1 transition-colors ${
                      cardSavedFeedback
                        ? 'border-[var(--jade)] bg-[var(--jade-solid)] text-[var(--accent-on-solid)]'
                        : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{cardSavedFeedback ? '已生成温习闪卡' : '转入错题闪卡'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextCase}
                    className="ml-auto px-4 py-1.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>下一例真案</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {!isAnswered && (
              <div className="flex items-center justify-between text-[11px] font-serif text-[var(--text-subtle)] px-1">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[var(--gold)]" />
                  <span>100% 本地离线经典规则引擎</span>
                </span>
                <button
                  type="button"
                  onClick={handleNextCase}
                  className="hover:text-[var(--accent)] inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>跳过此案</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
