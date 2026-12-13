import React, { useEffect, useMemo, useRef, useState } from 'react';
import { hexagramsData, Hexagram } from '../data/hexagrams';
import {
  XIANTIAN_TRIGRAMS_META,
  buildHexagramNajia,
  evaluateMovingYaoTransform,
  findHexByLines,
  getHexLines,
  getSixRelation,
  MeihuaReading,
} from '../utils/ichingEngine';
import {
  isHapticSupported,
  isIchingHapticEnabled,
  isIchingSoundEnabled,
  playYaoToggleSound,
  setIchingHapticEnabled,
  setIchingSoundEnabled,
} from '../utils/ichingSoundEngine';
import {
  DIVINATION_CATEGORIES,
  DivinationRecord,
  DivinationReviewOutcome,
  PRESET_DIVINATION_TAGS,
  getDivinationRecords,
  saveDivinationRecord,
  subscribeDivinationRecords,
  updateDivinationRecord,
} from '../utils/studyProgress';
import { PageHeader } from './PageHeader';
import { BookmarkButton } from './BookmarkButton';
import { ExportCardModal } from './ExportCardModal';
import { HexagramAtlasMatrix } from './iching/HexagramAtlasMatrix';
import {
  DivinationOutcomePayload,
  DivinationRitualStudio,
} from './iching/DivinationRitualStudio';
import {
  REVIEW_OUTCOME_META,
  formatDivinationDate,
} from './iching/DivinationArchivePanel';
import { NajiaMnemonicSheet } from './iching/NajiaMnemonicSheet';
import {
  YaoSublimationParticles,
  YaoSublimationParticlesHandle,
} from './iching/YaoSublimationParticles';
import { TabId, RecentStudyItem, recordRecentStudyItem } from '../utils/navigation';
import {
  Archive,
  ArchiveRestore,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Coins,
  Compass,
  Copy,
  FileText,
  Grid3X3,
  History,
  Layers,
  PenLine,
  Plus,
  RotateCcw,
  ScrollText,
  Vibrate,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

type StageAct = 'deduce' | 'divine' | 'atlas';

const YAO_POS_LABELS = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

/** Zhuxi (朱熹《易学启蒙》) classical moving-line oracle interpretation rule */
function getZhuxiOracleGuidance(
  baseHex: Hexagram,
  changedHex: Hexagram | null,
  movingYaos: number[],
  baseClassicalNames: string[],
  changedClassicalNames: string[]
): { ruleTag: string; detail: string } {
  const count = movingYaos.length;
  if (count === 0) {
    return {
      ruleTag: '六爻安静',
      detail: `依《易学启蒙》古法，六爻皆静则专以本卦「${baseHex.name}」卦辞与大象断事。`,
    };
  }
  if (count === 1) {
    const idx = movingYaos[0];
    return {
      ruleTag: '一爻动',
      detail: `以本卦「${baseHex.name}」变爻【${baseClassicalNames[idx]}】之爻位辞理与纳甲化出六亲为主断。`,
    };
  }
  if (count === 2) {
    const [low, high] = movingYaos;
    return {
      ruleTag: '二爻动',
      detail: `参看本卦【${baseClassicalNames[low]}】【${baseClassicalNames[high]}】两变爻，以上位【${baseClassicalNames[high]}】为主断。`,
    };
  }
  if (count === 3) {
    return {
      ruleTag: '三爻动',
      detail: `贞悔并观：以本卦「${baseHex.name}」卦辞为贞（当前），之卦「${changedHex?.name || baseHex.name}」卦辞为悔（趋向），主看本卦。`,
    };
  }
  if (count === 4) {
    const staticYaos = [0, 1, 2, 3, 4, 5].filter(i => !movingYaos.includes(i));
    const lowStatic = staticYaos[0];
    return {
      ruleTag: '四爻动',
      detail: `动极反静：改看之卦「${changedHex?.name || baseHex.name}」二静爻，以下位静爻【${changedClassicalNames[lowStatic]}】为主断。`,
    };
  }
  if (count === 5) {
    const onlyStatic = [0, 1, 2, 3, 4, 5].find(i => !movingYaos.includes(i)) ?? 0;
    return {
      ruleTag: '五爻动',
      detail: `专取之卦「${changedHex?.name || baseHex.name}」唯一静爻【${changedClassicalNames[onlyStatic]}】之象数义理为主断。`,
    };
  }
  if (baseHex.num === 1) {
    return {
      ruleTag: '六爻皆动 · 乾用九',
      detail: '乾卦六爻全动，用「用九：见群龙无首，吉」断之，刚健而不自居其首。',
    };
  }
  if (baseHex.num === 2) {
    return {
      ruleTag: '六爻皆动 · 坤用六',
      detail: '坤卦六爻全动，用「用六：利永贞」断之，守柔顺正道而终成大业。',
    };
  }
  return {
    ruleTag: '六爻皆动',
    detail: `物极必反：全变而化之卦「${changedHex?.name || baseHex.name}」，直以之卦卦辞与大象为主断。`,
  };
}

const MiniYaoGlyph: React.FC<{ lines: number[]; movingSet?: Set<number> }> = ({
  lines,
  movingSet,
}) => (
  <div className="w-8 flex flex-col gap-[2.5px] shrink-0" aria-hidden="true">
    {[5, 4, 3, 2, 1, 0].map(idx => {
      const isMoving = movingSet?.has(idx);
      return lines[idx] === 1 ? (
        <span
          key={idx}
          className={`h-[3px] w-full block ${
            isMoving ? 'bg-[var(--yao-moving)]' : 'bg-[var(--yao-yang)]'
          }`}
        />
      ) : (
        <span key={idx} className="h-[3px] w-full flex items-center gap-[3.5px]">
          <span
            className={`h-full flex-1 block ${
              isMoving ? 'bg-[var(--yao-moving)]' : 'bg-[var(--yao-yin)]'
            }`}
          />
          <span
            className={`h-full flex-1 block ${
              isMoving ? 'bg-[var(--yao-moving)]' : 'bg-[var(--yao-yin)]'
            }`}
          />
        </span>
      );
    })}
  </div>
);

/** Monumental interactive carved 6-Yao Seal Altar in the Hero Plaque */
const HeroCarvedHexMonument: React.FC<{
  lines: number[];
  movingSet: Set<number>;
  lastToggled: { idx: number; tick: number } | null;
  onToggleYao: (yaoIdx: number) => void;
}> = ({ lines, movingSet, lastToggled, onToggleYao }) => (
  <div className="song-colophon-frame song-xuan-plaque p-4 w-36 sm:w-44 shrink-0 select-none">
    <div className="flex items-center justify-between text-[10px] font-serif text-[var(--text-subtle)] mb-2.5 border-b border-[var(--card-border-subtle)] pb-1.5">
      <span className="font-bold text-[var(--text-muted)]">卦象立极</span>
      <span>点爻设动</span>
    </div>
    <div className="flex flex-col gap-2">
      {[5, 4, 3, 2, 1, 0].map(yaoIdx => {
        const isYang = lines[yaoIdx] === 1;
        const isMoving = movingSet.has(yaoIdx);
        const isJustToggled = lastToggled?.idx === yaoIdx;
        return (
          <React.Fragment key={yaoIdx}>
            <button
              type="button"
              onClick={() => onToggleYao(yaoIdx)}
              title={`点击切换${YAO_POS_LABELS[yaoIdx]}为动爻`}
              className="w-full py-0.5 flex items-center gap-1.5 group focus:outline-none"
            >
              <div
                key={isJustToggled ? `hero-yao-${yaoIdx}-${lastToggled.tick}` : `hero-yao-${yaoIdx}`}
                className={`w-full relative flex items-center ${isJustToggled ? 'song-yao-morph' : ''}`}
              >
                {isJustToggled && isMoving && (
                  <span aria-hidden="true" className="song-seam-flare" />
                )}
                {isYang ? (
                  <span
                    className={`h-3.5 w-full block transition-colors ${
                      isMoving
                        ? 'bg-[var(--yao-moving)] song-yao-sweep-bar'
                        : 'bg-[var(--yao-yang)] group-hover:bg-[var(--yao-moving)]'
                    }`}
                  />
                ) : (
                  <span className="h-3.5 w-full flex items-center gap-3">
                    <span
                      className={`h-full flex-1 block transition-colors ${
                        isMoving
                          ? 'bg-[var(--yao-moving)] song-yao-sweep-bar'
                          : 'bg-[var(--yao-yin)] group-hover:bg-[var(--yao-moving)]'
                      }`}
                    />
                    <span
                      className={`h-full flex-1 block transition-colors ${
                        isMoving
                          ? 'bg-[var(--yao-moving)] song-yao-sweep-bar'
                          : 'bg-[var(--yao-yin)] group-hover:bg-[var(--yao-moving)]'
                      }`}
                    />
                  </span>
                )}
              </div>
            </button>
            {yaoIdx === 3 && (
              <div
                aria-hidden="true"
                className="border-t border-dashed border-[var(--card-border)] my-0.5"
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  </div>
);

/** Visual Resonance Brackets connecting 初↔四, 二↔五, 三↔上 in Zhouyi Yili mode */
const ResonanceArcRail: React.FC<{ lines: number[] }> = ({ lines }) => {
  const pairs = [
    { topRow: 0, bottomRow: 3, resonant: lines[5] !== lines[2], x: 16, label: '三上' },
    { topRow: 1, bottomRow: 4, resonant: lines[4] !== lines[1], x: 40, label: '二五' },
    { topRow: 2, bottomRow: 5, resonant: lines[3] !== lines[0], x: 64, label: '初四' },
  ];
  const rowY = (r: number) => r * 52 + 26;

  return (
    <div
      className="hidden md:flex flex-col items-center justify-between w-24 shrink-0 border-l border-[var(--card-border-subtle)] pl-2"
      aria-label="上下卦相应图谱"
    >
      <svg viewBox="0 0 88 312" className="w-full h-[312px]">
        {pairs.map(p => {
          const y1 = rowY(p.topRow);
          const y2 = rowY(p.bottomRow);
          const midY = (y1 + y2) / 2;
          const strokeColor = p.resonant ? 'var(--jade)' : 'var(--text-subtle)';
          return (
            <g key={p.label}>
              <path
                d={`M 4 ${y1} L ${p.x} ${y1} L ${p.x} ${y2} L 4 ${y2}`}
                fill="none"
                stroke={strokeColor}
                strokeWidth={p.resonant ? 1.8 : 1.1}
                strokeDasharray={p.resonant ? undefined : '3 3'}
                strokeOpacity={p.resonant ? 0.92 : 0.6}
              />
              <circle cx="4" cy={y1} r="2.5" fill={strokeColor} />
              <circle cx="4" cy={y2} r="2.5" fill={strokeColor} />
              <rect
                x={p.x - 9}
                y={midY - 9}
                width="18"
                height="18"
                fill="var(--card-bg)"
                stroke={strokeColor}
                strokeWidth="1"
              />
              <text
                x={p.x}
                y={midY + 3.5}
                textAnchor="middle"
                fontSize="9.5"
                fontFamily="serif"
                fontWeight="700"
                fill={strokeColor}
              >
                {p.resonant ? '应' : '敌'}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const findHexById = (itemId?: string): Hexagram | undefined => {
  if (!itemId) return undefined;
  return hexagramsData.find(h => String(h.num) === itemId || h.name === itemId);
};

interface HexagramMatrixProps {
  initialItemId?: string;
  onNavigate?: (tab: TabId, itemId?: string, meta?: Omit<RecentStudyItem, 'timestamp'>) => void;
}

export const HexagramMatrix: React.FC<HexagramMatrixProps> = ({ initialItemId, onNavigate }) => {
  const [activeAct, setActiveAct] = useState<StageAct>('deduce');
  const [selectedHex, setSelectedHex] = useState<Hexagram>(
    () => findHexById(initialItemId) || hexagramsData[0]
  );
  const [movingYaos, setMovingYaos] = useState<number[]>([]);
  const [lastToggledYao, setLastToggledYao] = useState<{ idx: number; tick: number } | null>(null);
  const [yaoViewMode, setYaoViewMode] = useState<'najia' | 'yili'>('najia');
  const [copied, setCopied] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showMnemonicSheet, setShowMnemonicSheet] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => isIchingSoundEnabled());
  const [hapticEnabled, setHapticEnabled] = useState<boolean>(() => isIchingHapticEnabled());
  const hapticSupported = useMemo(() => isHapticSupported(), []);
  const altarParticlesRef = useRef<YaoSublimationParticlesHandle | null>(null);
  const burstTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
    };
  }, []);

  // Active cast context banner (from Divination Studio, replayed record, or manual archive)
  const [castQuestion, setCastQuestion] = useState<string | null>(null);
  const [castSourceLabel, setCastSourceLabel] = useState<string | null>(null);
  const [meihuaReading, setMeihuaReading] = useState<MeihuaReading | null>(null);
  const [records, setRecords] = useState<DivinationRecord[]>(() => getDivinationRecords());
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);
  const [showInlineReview, setShowInlineReview] = useState(false);
  const [inlineCategory, setInlineCategory] = useState<string>('观象自占');
  const [inlineOutcome, setInlineOutcome] = useState<DivinationReviewOutcome>('pending');
  const [inlineNote, setInlineNote] = useState('');
  const [inlineTags, setInlineTags] = useState<string[]>([]);
  const [inlineTagInput, setInlineTagInput] = useState('');
  const [inlineSavedNotice, setInlineSavedNotice] = useState(false);
  const [manualArchivedNotice, setManualArchivedNotice] = useState(false);

  const archiveCount = records.length;
  const activeRecord = useMemo(
    () => (activeRecordId ? records.find(r => r.id === activeRecordId) || null : null),
    [activeRecordId, records]
  );

  useEffect(() => {
    return subscribeDivinationRecords(setRecords);
  }, []);

  useEffect(() => {
    if (!activeRecord) {
      setShowInlineReview(false);
      return;
    }
    setInlineCategory(activeRecord.category || '观象自占');
    setInlineOutcome(activeRecord.reviewOutcome || 'pending');
    setInlineNote(activeRecord.reviewNote || '');
    setInlineTags(activeRecord.tags || []);
  }, [activeRecord]);

  useEffect(() => {
    if (initialItemId && initialItemId.startsWith('record:')) {
      const targetId = initialItemId.slice('record:'.length);
      const matched = getDivinationRecords().find(r => r.id === targetId);
      if (matched) {
        const hex = hexagramsData.find(h => h.num === matched.baseHexNum) || hexagramsData[0];
        setSelectedHex(hex);
        setMovingYaos(matched.movingYaos);
        setLastToggledYao(null);
        setCastQuestion(matched.question);
        setCastSourceLabel(matched.sourceLabel);
        setMeihuaReading(null);
        setActiveRecordId(matched.id);
        setShowInlineReview(false);
        setActiveAct('deduce');
        return;
      }
    }
    const found = findHexById(initialItemId);
    if (found) {
      setSelectedHex(found);
      setMovingYaos([]);
      setLastToggledYao(null);
      setCastQuestion(null);
      setCastSourceLabel(null);
      setMeihuaReading(null);
      setActiveRecordId(null);
      setShowInlineReview(false);
      setActiveAct('deduce');
    }
  }, [initialItemId]);

  const handleToggleSound = () => {
    setSoundEnabled(prev => {
      const next = !prev;
      setIchingSoundEnabled(next);
      return next;
    });
  };

  const handleToggleHaptic = () => {
    setHapticEnabled(prev => {
      const next = !prev;
      setIchingHapticEnabled(next);
      return next;
    });
  };

  const selectHexAndTrack = (hex: Hexagram, nextMoving: number[] = [], keepCastContext = false) => {
    setSelectedHex(hex);
    setMovingYaos(nextMoving);
    setLastToggledYao(null);
    if (!keepCastContext) {
      setCastQuestion(null);
      setCastSourceLabel(null);
      setMeihuaReading(null);
      setActiveRecordId(null);
      setShowInlineReview(false);
    }
    setActiveAct('deduce');
    recordRecentStudyItem({
      tab: 'hexagrams',
      itemId: String(hex.num),
      title: `${hex.symbol} ${hex.name} · 第${hex.num}卦`,
      subtitle: hex.niTianjiInsights,
      categoryLabel: '天纪易经',
    });
  };

  const handleApplyDivination = (payload: DivinationOutcomePayload) => {
    setCastQuestion(payload.question);
    setCastSourceLabel(payload.sourceLabel);
    setMeihuaReading(payload.meihuaReading);
    setActiveRecordId(payload.recordId || null);
    setShowInlineReview(false);
    selectHexAndTrack(payload.baseHex, payload.movingYaos, true);
  };

  const handleStepHex = (delta: number) => {
    const idx = hexagramsData.findIndex(h => h.num === selectedHex.num);
    const nextIdx = (idx + delta + hexagramsData.length) % hexagramsData.length;
    selectHexAndTrack(hexagramsData[nextIdx], []);
  };

  const currentLines = useMemo(() => getHexLines(selectedHex), [selectedHex]);
  const movingSet = useMemo(() => new Set(movingYaos), [movingYaos]);

  // Complete Jing Fang Najia profile for base hexagram
  const najia = useMemo(() => buildHexagramNajia(selectedHex), [selectedHex]);

  // Nuclear (互卦), Opposite (错卦), Overturned (综卦), and Changed (之卦)
  const nuclearLines = useMemo(
    () => [
      currentLines[1],
      currentLines[2],
      currentLines[3],
      currentLines[2],
      currentLines[3],
      currentLines[4],
    ],
    [currentLines]
  );
  const nuclearHex = useMemo(
    () => findHexByLines(nuclearLines) || selectedHex,
    [nuclearLines, selectedHex]
  );

  const changedLines = useMemo(() => {
    if (movingYaos.length === 0) return currentLines;
    return currentLines.map((bit, idx) => (movingSet.has(idx) ? (bit === 1 ? 0 : 1) : bit));
  }, [currentLines, movingYaos.length, movingSet]);

  const changedHex = useMemo(
    () => (movingYaos.length > 0 ? findHexByLines(changedLines) || selectedHex : null),
    [movingYaos.length, changedLines, selectedHex]
  );

  const changedNajia = useMemo(
    () => (changedHex ? buildHexagramNajia(changedHex) : null),
    [changedHex]
  );

  const zhuxiGuidance = useMemo(
    () =>
      getZhuxiOracleGuidance(
        selectedHex,
        changedHex,
        movingYaos,
        najia.lines.map(l => l.classicalName),
        (changedNajia || najia).lines.map(l => l.classicalName)
      ),
    [selectedHex, changedHex, movingYaos, najia, changedNajia]
  );

  const upperMeta = useMemo(
    () => XIANTIAN_TRIGRAMS_META.find(t => t.key === selectedHex.upperTrigram),
    [selectedHex.upperTrigram]
  );
  const lowerMeta = useMemo(
    () => XIANTIAN_TRIGRAMS_META.find(t => t.key === selectedHex.lowerTrigram),
    [selectedHex.lowerTrigram]
  );

  const evolutionChain = useMemo(() => {
    const oppositeLines = currentLines.map(b => (b === 1 ? 0 : 1));
    const overturnedLines = [...currentLines].reverse();
    const list: Array<{
      tag: string;
      note: string;
      hex: Hexagram | undefined;
      lines: number[];
      highlight?: boolean;
      hlSet?: Set<number>;
    }> = [
      {
        tag: '互卦 · 过程',
        note: '二三四五中爻藏机',
        hex: nuclearHex,
        lines: nuclearLines,
      },
      {
        tag: '错卦 · 旁通',
        note: '六爻阴阳尽反，换位省察',
        hex: findHexByLines(oppositeLines),
        lines: oppositeLines,
      },
      {
        tag: '综卦 · 反覆',
        note: '上下倒置，观彼方立场',
        hex: findHexByLines(overturnedLines),
        lines: overturnedLines,
      },
    ];
    if (changedHex) {
      list.unshift({
        tag: '之卦 · 归宿',
        note: `动${movingYaos.map(i => i + 1).join('·')}爻所化终局`,
        hex: changedHex,
        lines: changedLines,
        highlight: true,
        hlSet: movingSet,
      });
    }
    return list;
  }, [currentLines, nuclearHex, nuclearLines, changedHex, changedLines, movingYaos, movingSet]);

  const handleToggleMovingYao = (yaoIdx: number) => {
    setMeihuaReading(null);
    const willBeMoving = !movingYaos.includes(yaoIdx);
    const isYang = currentLines[yaoIdx] === 1;
    const willBeDual = willBeMoving || movingYaos.length > 1;
    playYaoToggleSound(willBeMoving, isYang);
    setLastToggledYao(prev => ({ idx: yaoIdx, tick: (prev?.tick ?? 0) + 1 }));
    setMovingYaos(prev =>
      prev.includes(yaoIdx)
        ? prev.filter(i => i !== yaoIdx)
        : [...prev, yaoIdx].sort((a, b) => a - b)
    );

    // Fire ink-cinnabar & gold-leaf sublimation particles aligned to the toggled Yao row
    const rowRatioY = (5 - yaoIdx + 0.5) / 6;
    const mode = willBeMoving ? (isYang ? 'yang-to-yin' : 'yin-to-yang') : 'settle';
    altarParticlesRef.current?.burstYaoSublimation({
      rowRatioY,
      centerRatioX: willBeDual ? 0.32 : 0.5,
      mode,
    });
    if (willBeMoving) {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
      burstTimerRef.current = window.setTimeout(() => {
        altarParticlesRef.current?.burstYaoSublimation({
          rowRatioY,
          centerRatioX: 0.7,
          mode: isYang ? 'yang-to-yin' : 'yin-to-yang',
        });
      }, 125);
    }
  };

  const buildFormattedReadingText = () => {
    const linesArr: string[] = [];
    if (castQuestion) {
      linesArr.push(`【所问占题】${castQuestion}`);
    }
    if (castSourceLabel) {
      linesArr.push(`【起卦源流】${castSourceLabel}`);
    }
    linesArr.push(
      `【本卦象数】第${selectedHex.num}卦 ${selectedHex.name}（${selectedHex.symbol}）· ${najia.palaceLabel}（五行属${najia.palaceElement}）· ${najia.rankLabel} · 日辰${najia.todayDayGanzhi}`
    );
    linesArr.push(`【上下经卦】上${selectedHex.upperTrigram} · 下${selectedHex.lowerTrigram}`);
    linesArr.push(`【朱熹占断法则 · ${zhuxiGuidance.ruleTag}】${zhuxiGuidance.detail}`);
    if (changedHex && changedNajia) {
      linesArr.push(
        `【本互之三联】本卦「${selectedHex.name}」→ 互卦「${nuclearHex.name}」→ 之卦「${changedHex.name}」（动爻：${movingYaos
          .map(i => YAO_POS_LABELS[i])
          .join('、')}）`
      );
      const transformSummary = movingYaos
        .map(idx => {
          const b = najia.lines[idx];
          const c = changedNajia.lines[idx];
          const rel = getSixRelation(najia.palaceElement, c.element);
          const evalRes = evaluateMovingYaoTransform(b.element, c.element);
          return `  · ${b.classicalName}（${b.sixRelation}${b.stemBranch}${b.element}）${
            b.isYang ? '○' : '×'
          } 化 ${rel}${c.stemBranch}${c.element}【${evalRes.label}】`;
        })
        .join('\n');
      linesArr.push(`【动爻化出六亲与生克】\n${transformSummary}`);
    }
    if (meihuaReading) {
      linesArr.push(`【梅花体用】${meihuaReading.verdictTitle} — ${meihuaReading.verdictDetail}`);
    }
    linesArr.push(`\n【卦辞 · 彖传】\n${selectedHex.judgment}`);
    linesArr.push(`\n【大象传 · 君子以】\n${selectedHex.image}`);
    linesArr.push(`\n【占断要诀】\n${selectedHex.divinationKey}`);
    linesArr.push(`\n【倪海厦《天纪 · 人间道》心法】\n${selectedHex.niTianjiInsights}`);
    return linesArr.join('\n');
  };

  const handleCopyHex = () => {
    navigator.clipboard.writeText(buildFormattedReadingText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleArchiveCurrentHex = () => {
    const label = `主台手动留档 · ${
      movingYaos.length > 0
        ? `动爻：${movingYaos.map(i => YAO_POS_LABELS[i]).join('、')}`
        : '六爻安静'
    }`;
    const saved = saveDivinationRecord({
      question:
        castQuestion ||
        `观象留档 · ${selectedHex.name}${changedHex ? ` 之 ${changedHex.name}` : ''}`,
      method: 'manual',
      sourceLabel: label,
      baseHexNum: selectedHex.num,
      baseHexName: selectedHex.name,
      changedHexName: changedHex?.name,
      movingYaos: [...movingYaos],
      verdictSummary: zhuxiGuidance.ruleTag,
      category: '观象自占',
      tags: movingYaos.length === 0 ? ['静爻观象'] : movingYaos.length >= 3 ? ['多爻乱动'] : [],
    });
    setActiveRecordId(saved.record.id);
    setCastQuestion(saved.record.question);
    setCastSourceLabel(saved.record.sourceLabel);
    setShowInlineReview(true);
    setManualArchivedNotice(true);
    window.setTimeout(() => setManualArchivedNotice(false), 2000);
  };

  const handleAddInlineTag = (raw: string) => {
    const cleaned = raw.trim().replace(/^#+/, '').slice(0, 16);
    if (!cleaned || inlineTags.includes(cleaned) || inlineTags.length >= 8) return;
    setInlineTags(prev => [...prev, cleaned]);
    setInlineTagInput('');
  };

  const handleSaveInlineReview = () => {
    if (!activeRecord) return;
    updateDivinationRecord(activeRecord.id, {
      category: inlineCategory,
      tags: inlineTags,
      reviewOutcome: inlineOutcome,
      reviewNote: inlineNote,
      reviewedAt: Date.now(),
    });
    setInlineSavedNotice(true);
    window.setTimeout(() => setInlineSavedNotice(false), 2000);
  };

  const resonantPairsCount = useMemo(() => {
    let count = 0;
    if (currentLines[0] !== currentLines[3]) count++;
    if (currentLines[1] !== currentLines[4]) count++;
    if (currentLines[2] !== currentLines[5]) count++;
    return count;
  }, [currentLines]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <PageHeader
        icon={Compass}
        badgeText="天纪象数 · 宋刻推演殿"
        badgeSubtext="京房纳甲全盘 · 古法金钱课与梅花易数 · 先天 8×8 重卦阵"
        title="易经六十四卦纳甲变爻与起卦推演台"
        description="三幕式宋刻宽屏象数研习殿：一幕主台全景装卦与本之生克对照，二幕开元铜钱与梅花体用起卦并留存占例簿，三幕先天 8×8 重卦与京房八宫全景选卦。"
        rightAction={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowMnemonicSheet(prev => !prev)}
              className={`px-3 py-1.5 border text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                showMnemonicSheet
                  ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                  : 'border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-[var(--text-main)] hover:text-[var(--accent)]'
              }`}
              title="展开或收起京房纳甲、八宫寻世与日干起六神案头口诀"
            >
              <ScrollText className="w-3.5 h-3.5" />
              <span>{showMnemonicSheet ? '收起口诀' : '纳甲口诀'}</span>
            </button>
            <button
              type="button"
              onClick={handleToggleSound}
              className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] hover:text-[var(--accent)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              title={soundEnabled ? '点击静音（铜钱落盘与变爻磬音）' : '点击开启铜钱与变爻雅乐音效'}
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>掷卦磬音：开</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[var(--text-subtle)]" />
                  <span>掷卦磬音：静</span>
                </>
              )}
            </button>
            {hapticSupported && (
              <button
                type="button"
                onClick={handleToggleHaptic}
                className="px-2.5 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] hover:text-[var(--accent)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                title={hapticEnabled ? '关闭触觉震动反馈' : '开启铜钱落地与变爻触觉震动'}
              >
                <Vibrate
                  className={`w-3.5 h-3.5 ${
                    hapticEnabled ? 'text-[var(--jade)]' : 'text-[var(--text-subtle)]'
                  }`}
                />
                <span className="hidden sm:inline">
                  {hapticEnabled ? '震动：开' : '震动：关'}
                </span>
              </button>
            )}
          </div>
        }
      />

      {/* Three-Act Ceremonial Navigation Bar */}
      <nav
        aria-label="易经推演台三幕切换"
        className="grid grid-cols-3 border border-[var(--card-border)] divide-x divide-[var(--card-border)] bg-[var(--card-bg)]"
      >
        <button
          type="button"
          onClick={() => setActiveAct('deduce')}
          className={`px-3 sm:px-5 py-3 text-left transition-colors relative ${
            activeAct === 'deduce'
              ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
              : 'bg-[var(--card-bg)] text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-serif font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap">
              <Layers className="w-4 h-4 shrink-0" />
              <span>一 · 推演主台</span>
            </span>
            <span
              className={`hidden md:inline text-[11px] font-serif whitespace-nowrap ${
                activeAct === 'deduce' ? 'opacity-90' : 'text-[var(--text-muted)]'
              }`}
            >
              {selectedHex.symbol} {selectedHex.name}
              {movingYaos.length > 0 ? ` · ${movingYaos.length}动` : ''}
            </span>
          </div>
          <div
            className={`text-[10px] sm:text-[11px] font-serif mt-0.5 truncate ${
              activeAct === 'deduce' ? 'opacity-80' : 'text-[var(--text-subtle)]'
            }`}
          >
            本之纳甲对照 · 互错综演化 · 人间道朱批
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveAct('divine')}
          className={`px-3 sm:px-5 py-3 text-left transition-colors relative ${
            activeAct === 'divine'
              ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
              : 'bg-[var(--card-bg)] text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-serif font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap">
              <Coins className="w-4 h-4 shrink-0" />
              <span>二 · 起卦仪轨</span>
            </span>
            {archiveCount > 0 && (
              <span
                className={`hidden md:inline text-[11px] font-mono tabular-nums ${
                  activeAct === 'divine' ? 'opacity-90' : 'text-[var(--accent)]'
                }`}
              >
                占例 {archiveCount}
              </span>
            )}
          </div>
          <div
            className={`text-[10px] sm:text-[11px] font-serif mt-0.5 truncate ${
              activeAct === 'divine' ? 'opacity-80' : 'text-[var(--text-subtle)]'
            }`}
          >
            开元通宝六掷 · 梅花体用图解 · 案头占例簿
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveAct('atlas')}
          className={`px-3 sm:px-5 py-3 text-left transition-colors relative ${
            activeAct === 'atlas'
              ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
              : 'bg-[var(--card-bg)] text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-serif font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap">
              <Grid3X3 className="w-4 h-4 shrink-0" />
              <span>三 · 8×8 重卦全景阵</span>
            </span>
            <span
              className={`hidden md:inline text-[11px] font-mono tabular-nums ${
                activeAct === 'atlas' ? 'opacity-90' : 'text-[var(--jade)]'
              }`}
            >
              64 卦
            </span>
          </div>
          <div
            className={`text-[10px] sm:text-[11px] font-serif mt-0.5 truncate ${
              activeAct === 'atlas' ? 'opacity-80' : 'text-[var(--text-subtle)]'
            }`}
          >
            先天上下经卦交汇 · 京房八宫世序总图
          </div>
        </button>
      </nav>

      {/* Collapsible Lightweight Jing Fang Najia Mnemonic Reference Sheet (All 3 Acts) */}
      {showMnemonicSheet && (
        <NajiaMnemonicSheet
          onClose={() => setShowMnemonicSheet(false)}
          activeLowerTrigram={selectedHex.lowerTrigram}
          activeUpperTrigram={selectedHex.upperTrigram}
          activeRankLabel={najia.rankLabel}
        />
      )}

      {/* ==================== ACT 1: WIDESCREEN DEDUCTION STAGE ==================== */}
      {activeAct === 'deduce' && (
        <div className="space-y-6">
          {/* Optional Active Divination Plaque & Inline Retrospective Review (此占牌记与复盘批注) */}
          {(castQuestion || castSourceLabel || meihuaReading || activeRecord) && (
            <div className="border-2 border-double border-[var(--accent-border)] bg-[var(--bg-surface-soft)] p-4 sm:p-5 space-y-3">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">此占牌记</span>
                    {activeRecord && (
                      <>
                        <span className="px-1.5 py-0.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-[11px] font-serif text-[var(--text-muted)]">
                          {activeRecord.category || '观象自占'}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 border text-[11px] font-serif font-bold ${
                            REVIEW_OUTCOME_META[activeRecord.reviewOutcome || 'pending'].badgeClass
                          }`}
                        >
                          {REVIEW_OUTCOME_META[activeRecord.reviewOutcome || 'pending'].label}
                        </span>
                        {activeRecord.archived && (
                          <span className="px-1.5 py-0.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-[10px] font-serif text-[var(--text-subtle)]">
                            已归档
                          </span>
                        )}
                      </>
                    )}
                    {castQuestion && (
                      <span className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)]">
                        所问：{castQuestion}
                      </span>
                    )}
                  </div>
                  {castSourceLabel && (
                    <div className="text-xs font-serif text-[var(--text-muted)]">
                      {castSourceLabel}
                    </div>
                  )}
                  {activeRecord && activeRecord.tags && activeRecord.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-serif text-[var(--text-muted)]">
                      {activeRecord.tags.map(t => (
                        <span key={t}>#{t}</span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                  {activeRecord && (
                    <>
                      <button
                        type="button"
                        onClick={() => setShowInlineReview(prev => !prev)}
                        className={`px-2.5 py-1 border text-xs font-serif font-bold inline-flex items-center gap-1 transition-colors ${
                          showInlineReview
                            ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                            : 'border-[var(--accent-border)] bg-[var(--card-bg)] text-[var(--accent)] hover:bg-[var(--accent-light)]'
                        }`}
                      >
                        <PenLine className="w-3 h-3" />
                        <span>{showInlineReview ? '收起复盘批注' : '复盘与贴签'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDivinationRecord(activeRecord.id, {
                            archived: !activeRecord.archived,
                          })
                        }
                        className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--jade)] text-xs font-serif text-[var(--text-muted)] hover:text-[var(--jade)] inline-flex items-center gap-1 transition-colors"
                      >
                        {activeRecord.archived ? (
                          <>
                            <ArchiveRestore className="w-3 h-3" />
                            <span>恢复在案</span>
                          </>
                        ) : (
                          <>
                            <Archive className="w-3 h-3" />
                            <span>归档</span>
                          </>
                        )}
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveAct('divine')}
                    className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs font-serif text-[var(--text-muted)] hover:text-[var(--accent)] inline-flex items-center gap-1 transition-colors"
                  >
                    <History className="w-3 h-3" />
                    <span>占例阁</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCastQuestion(null);
                      setCastSourceLabel(null);
                      setMeihuaReading(null);
                      setActiveRecordId(null);
                      setShowInlineReview(false);
                    }}
                    className="text-xs font-serif text-[var(--text-muted)] hover:text-[var(--accent)] border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 py-1 transition-colors"
                  >
                    收起占题
                  </button>
                </div>
              </div>

              {meihuaReading && (
                <div className="pt-2 border-t border-[var(--card-border-subtle)] text-xs sm:text-sm font-serif text-[var(--text-main)]">
                  <span className="font-bold text-[var(--accent)]">
                    梅花体用断（{meihuaReading.verdictTitle}）：
                  </span>
                  <span>{meihuaReading.verdictDetail}</span>
                </div>
              )}

              {activeRecord && !showInlineReview && activeRecord.reviewNote && (
                <div className="pt-2 border-t border-[var(--card-border-subtle)] text-xs font-serif text-[var(--text-main)] flex items-start justify-between gap-3">
                  <p className="leading-relaxed">
                    <span className="font-bold text-[var(--jade)] mr-1.5">【复盘手记】</span>
                    {activeRecord.reviewNote}
                  </p>
                  {activeRecord.reviewedAt && (
                    <span className="text-[10px] font-mono text-[var(--text-subtle)] shrink-0">
                      {formatDivinationDate(activeRecord.reviewedAt)}
                    </span>
                  )}
                </div>
              )}

              {activeRecord && showInlineReview && (
                <div className="pt-3 border-t border-[var(--card-border)] space-y-3 bg-[var(--card-bg)] p-3.5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <div className="text-[11px] font-serif font-bold text-[var(--text-muted)] mb-1">
                        应验复盘判定
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {(
                          ['pending', 'accurate', 'partial', 'missed'] as DivinationReviewOutcome[]
                        ).map(key => {
                          const meta = REVIEW_OUTCOME_META[key];
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setInlineOutcome(key)}
                              className={`px-2 py-1 border text-[11px] font-serif transition-colors ${
                                inlineOutcome === key
                                  ? meta.activeClass
                                  : 'border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                              }`}
                            >
                              {meta.shortLabel}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-serif font-bold text-[var(--text-muted)] mb-1">
                        事类归属
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {DIVINATION_CATEGORIES.map(cat => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setInlineCategory(cat)}
                            className={`px-2 py-1 border text-[11px] font-serif transition-colors ${
                              inlineCategory === cat
                                ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)] font-bold'
                                : 'border-[var(--card-border-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Tags Row */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-serif">
                    <span className="text-[var(--text-muted)] font-bold">标签：</span>
                    {inlineTags.map(tag => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2 py-0.5 border border-[var(--accent-border)] bg-[var(--accent-light)] text-[var(--accent)]"
                      >
                        <span>#{tag}</span>
                        <button
                          type="button"
                          onClick={() => setInlineTags(prev => prev.filter(t => t !== tag))}
                          aria-label={`移除标签 ${tag}`}
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </span>
                    ))}
                    {PRESET_DIVINATION_TAGS.filter(t => !inlineTags.includes(t))
                      .slice(0, 4)
                      .map(preset => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handleAddInlineTag(preset)}
                          className="px-1.5 py-0.5 border border-dashed border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          + {preset}
                        </button>
                      ))}
                    <div className="inline-flex items-center border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                      <input
                        type="text"
                        value={inlineTagInput}
                        onChange={e => setInlineTagInput(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddInlineTag(inlineTagInput);
                          }
                        }}
                        placeholder="新标签"
                        className="w-20 px-2 py-0.5 bg-transparent text-[11px] font-serif text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddInlineTag(inlineTagInput)}
                        className="px-1.5 py-0.5 border-l border-[var(--card-border)] text-[var(--text-muted)] hover:text-[var(--accent)]"
                        title="添加标签"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Review Note Input */}
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={inlineNote}
                      onChange={e => setInlineNote(e.target.value)}
                      placeholder="对照下方纳甲与变爻生克，手录事后应验复盘与卦理心得..."
                      className="w-full px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)]"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-serif text-[var(--jade)]">
                        {inlineSavedNotice ? '已同步保存至本地占例归档阁' : ''}
                      </span>
                      <button
                        type="button"
                        onClick={handleSaveInlineReview}
                        className="px-3.5 py-1.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>保存复盘批注</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Monumental Song Hexagram Hero Plaque */}
          <section className="song-sheet p-5 sm:p-8 sm:pr-14 relative">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[var(--text-subtle)] opacity-70 select-none pointer-events-none"
            >
              天纪易经六十四卦 · 第{selectedHex.num}卦 · {najia.palaceLabel}
            </div>

            <div className="flex flex-col md:flex-row items-start gap-6">
              {/* Interactive Carved 6-Yao Seal Monument */}
              <HeroCarvedHexMonument
                lines={currentLines}
                movingSet={movingSet}
                lastToggled={lastToggledYao}
                onToggleYao={handleToggleMovingYao}
              />

              {/* Monumental Title, Unboxed Song Metadata, Key & Action Toolbar */}
              <div className="flex-1 min-w-0 space-y-4 w-full">
                <div className="flex items-start justify-between flex-wrap gap-3 border-b border-[var(--card-border)] pb-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-3xl sm:text-4xl font-serif leading-none text-[var(--text-main)]">
                        {selectedHex.symbol}
                      </span>
                      <h2 className="font-serif font-bold text-2xl sm:text-4xl text-[var(--text-main)] tracking-tight leading-none">
                        {selectedHex.name}
                      </h2>
                      <span className="vermilion-stamp font-mono px-2 py-0.5 text-xs">
                        第 {selectedHex.num} 卦
                      </span>
                      <span className="text-xs font-mono text-[var(--text-subtle)] tracking-wider">
                        {selectedHex.pinyin}
                      </span>
                    </div>

                    {/* Clean Song Unboxed Typographic Metadata Strip */}
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-serif text-[var(--text-muted)]">
                      <span className="text-[var(--jade)] font-bold">
                        {najia.palaceLabel}（五行属{najia.palaceElement}）· {najia.rankLabel}
                      </span>
                      <span aria-hidden="true" className="opacity-45">
                        /
                      </span>
                      <span className="text-[var(--text-main)]">
                        上卦 {upperMeta?.glyph} {selectedHex.upperTrigram}（{upperMeta?.element}）
                      </span>
                      <span aria-hidden="true" className="opacity-45">
                        ·
                      </span>
                      <span className="text-[var(--text-main)]">
                        下卦 {lowerMeta?.glyph} {selectedHex.lowerTrigram}（{lowerMeta?.element}）
                      </span>
                      <span aria-hidden="true" className="opacity-45">
                        /
                      </span>
                      <span className="font-mono tabular-nums text-[var(--text-subtle)]">
                        日辰 {najia.todayDayGanzhi}
                      </span>
                    </div>
                  </div>

                  {/* Quick Sequential Hexagram Stepper */}
                  <div className="inline-flex border border-[var(--card-border)] divide-x divide-[var(--card-border)] bg-[var(--bg-surface-soft)] shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStepHex(-1)}
                      className="px-2.5 py-1.5 text-xs font-serif text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--bg-surface-hover)] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                      title="上一卦"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>上一卦</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepHex(1)}
                      className="px-2.5 py-1.5 text-xs font-serif text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--bg-surface-hover)] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                      title="下一卦"
                    >
                      <span>下一卦</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Key Verdict Line */}
                <p className="text-sm sm:text-base font-serif text-[var(--text-main)] leading-relaxed">
                  <span className="text-[var(--accent)] font-bold mr-1.5">【占断要诀】</span>
                  {selectedHex.divinationKey}
                </p>

                {/* Ceremonial Action Bar */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveAct('divine')}
                    className="px-3.5 py-1.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span>诚心起一卦</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveAct('atlas')}
                    className="px-3.5 py-1.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Grid3X3 className="w-3.5 h-3.5" />
                    <span>8×8 阵中选卦</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleArchiveCurrentHex}
                    className="px-3 py-1.5 border border-[var(--jade)] bg-[var(--jade-soft)] hover:bg-[var(--jade-solid)] text-xs font-serif font-bold text-[var(--jade)] hover:text-[var(--accent-on-solid)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    title="将当前卦象与所设动爻归档至本地占例簿以便日后复盘"
                  >
                    {manualArchivedNotice ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>已留档入簿</span>
                      </>
                    ) : (
                      <>
                        <Archive className="w-3.5 h-3.5" />
                        <span>留档入簿</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowExportModal(true)}
                    className="px-3 py-1.5 border border-[var(--accent-border)] bg-[var(--bg-surface-soft)] hover:bg-[var(--accent-solid)] text-xs font-serif font-bold text-[var(--accent)] hover:text-[var(--accent-on-solid)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>宣纸卦签</span>
                  </button>
                  <BookmarkButton
                    tab="hexagrams"
                    itemId={String(selectedHex.num)}
                    title={`${selectedHex.symbol} ${selectedHex.name} · 第${selectedHex.num}卦`}
                    subtitle={selectedHex.niTianjiInsights}
                    categoryLabel="天纪易经"
                  />
                  <button
                    type="button"
                    onClick={handleCopyHex}
                    className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif font-medium text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--jade)]" />
                        <span className="text-[var(--jade)]">已复制</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>复制全文</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Full-Width Interactive Six-Yao Najia & Dual Base-vs-Changed Deduction Altar */}
          <section className="song-sheet p-5 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--card-border)] pb-3.5">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs sm:text-sm font-serif font-bold text-[var(--accent)] tracking-[0.12em]">
                  {changedHex
                    ? '【本卦 ⇄ 动变生克 ⇄ 之卦 · 双盘并排推演坛】'
                    : '【六爻纳甲与互动变爻推演坛】'}
                </span>
                {!changedHex && (
                  <div className="inline-flex border border-[var(--card-border)] divide-x divide-[var(--card-border)] text-xs font-serif">
                    <button
                      type="button"
                      onClick={() => setYaoViewMode('najia')}
                      className={`px-3 py-1 transition-colors whitespace-nowrap ${
                        yaoViewMode === 'najia'
                          ? 'bg-[var(--jade-solid)] text-[var(--accent-on-solid)] font-bold'
                          : 'bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      京房纳甲全盘（{najia.todayDayGanzhi}日）
                    </button>
                    <button
                      type="button"
                      onClick={() => setYaoViewMode('yili')}
                      className={`px-3 py-1 transition-colors whitespace-nowrap ${
                        yaoViewMode === 'yili'
                          ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                          : 'bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      周易位诀图谱（中正 · 相应）
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2.5 flex-wrap text-xs font-serif">
                {changedHex ? (
                  <>
                    <button
                      type="button"
                      onClick={() => selectHexAndTrack(changedHex, [])}
                      className="px-3 py-1 border border-[var(--jade)] bg-[var(--jade-soft)] hover:bg-[var(--jade-solid)] text-[var(--jade)] hover:text-[var(--accent-on-solid)] font-bold transition-colors whitespace-nowrap"
                    >
                      切为主阅之卦「{changedHex.name}」→
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMovingYaos([]);
                        setLastToggledYao(null);
                        setMeihuaReading(null);
                      }}
                      className="px-2.5 py-1 border border-[var(--accent-border)] text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] inline-flex items-center gap-1 font-bold transition-colors whitespace-nowrap"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>清空动爻（{movingYaos.length}）</span>
                    </button>
                  </>
                ) : (
                  <span className="text-[11px] text-[var(--text-subtle)]">
                    点击任意一爻或多爻设动，即刻触发变爻光澜与本卦 ⇄ 之卦双盘生克对照
                  </span>
                )}
              </div>
            </div>

            {/* Classical Zhuxi Moving-Line Guidance Strip */}
            <div className="song-xuan-plaque px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-serif">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">
                  {zhuxiGuidance.ruleTag}
                </span>
                <span className="text-[var(--text-main)]">{zhuxiGuidance.detail}</span>
              </div>
              <span className="text-[11px] text-[var(--text-subtle)] shrink-0">
                朱熹《易学启蒙》变爻占法
              </span>
            </div>

            <div className="relative">
              <YaoSublimationParticles ref={altarParticlesRef} />

              {changedHex && changedNajia ? (
                /* === DUAL SIDE-BY-SIDE NAJIA COMPARISON (本卦 ⇄ 动变生克 ⇄ 之卦) === */
                <div className="space-y-3 song-changed-reveal">
                  {/* Column Subheaders */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 text-xs font-serif border-b border-[var(--card-border-subtle)] pb-2">
                    <div className="lg:col-span-5 flex items-center justify-between px-2">
                      <span className="font-bold text-[var(--text-main)]">
                        本卦 · {selectedHex.symbol} {selectedHex.name}
                      </span>
                      <span className="text-[11px] text-[var(--jade)] font-semibold">
                        {najia.palaceLabel}（{najia.palaceElement}）· {najia.rankLabel}
                      </span>
                    </div>
                    <div className="hidden lg:flex lg:col-span-2 items-center justify-center text-[11px] font-bold text-[var(--accent)]">
                      动变生克桥
                    </div>
                    <div className="lg:col-span-5 flex items-center justify-between px-2">
                      <span className="font-bold text-[var(--accent)]">
                        之卦 · {changedHex.symbol} {changedHex.name}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        化出六亲依本宫「{najia.palaceElement}」论
                      </span>
                    </div>
                  </div>

                  {/* 6 Aligned Dual Rows (上爻 .. 初爻) */}
                  <div className="space-y-1.5">
                    {[5, 4, 3, 2, 1, 0].map(yaoIdx => {
                      const baseInfo = najia.lines[yaoIdx];
                      const chInfo = changedNajia.lines[yaoIdx];
                      const isMoving = movingSet.has(yaoIdx);
                      const isJustToggled = lastToggledYao?.idx === yaoIdx;
                      const transformedSixRel = getSixRelation(najia.palaceElement, chInfo.element);
                      const transformEval = isMoving
                        ? evaluateMovingYaoTransform(baseInfo.element, chInfo.element)
                        : null;

                      return (
                        <div
                          key={yaoIdx}
                          className={`grid grid-cols-1 lg:grid-cols-12 gap-2 items-center px-3 py-2 border transition-colors ${
                            isMoving
                              ? 'border-[var(--accent)] bg-[var(--accent-light)] song-moving-aura'
                              : 'border-[var(--card-border-subtle)] bg-[var(--bg-surface-soft)]'
                          }`}
                        >
                          {/* Left: Base Hexagram Yao (Clickable to toggle moving) */}
                          <button
                            type="button"
                            onClick={() => handleToggleMovingYao(yaoIdx)}
                            className="lg:col-span-5 flex items-center gap-2.5 text-left group focus:outline-none"
                            title={`点击切换${baseInfo.classicalName}动静状态`}
                          >
                            <div className="w-36 sm:w-40 flex items-center gap-1.5 text-xs font-serif shrink-0">
                              <span className="text-[var(--text-subtle)] w-8">
                                {baseInfo.sixBeast}
                              </span>
                              <span className="font-bold text-[var(--text-main)] w-9">
                                {baseInfo.sixRelation}
                              </span>
                              <span className="font-mono tabular-nums text-[var(--text-muted)]">
                                {baseInfo.stemBranch}
                                {baseInfo.element}
                              </span>
                            </div>

                            <div
                              key={
                                isJustToggled
                                  ? `base-bar-${yaoIdx}-${lastToggledYao.tick}`
                                  : `base-bar-${yaoIdx}`
                              }
                              className={`relative flex-1 flex items-center gap-2 min-w-[68px] ${
                                isJustToggled ? 'song-yao-morph' : ''
                              }`}
                            >
                              {isJustToggled && isMoving && (
                                <span aria-hidden="true" className="song-seam-flare" />
                              )}
                              {baseInfo.isYang ? (
                                <span
                                  className={`h-3 w-full block transition-colors ${
                                    isMoving
                                      ? 'bg-[var(--yao-moving)] song-yao-sweep-bar'
                                      : 'bg-[var(--yao-yang)] group-hover:bg-[var(--yao-moving)]'
                                  }`}
                                />
                              ) : (
                                <>
                                  <span
                                    className={`h-3 flex-1 block transition-colors ${
                                      isMoving
                                        ? 'bg-[var(--yao-moving)] song-yao-sweep-bar'
                                        : 'bg-[var(--yao-yin)] group-hover:bg-[var(--yao-moving)]'
                                    }`}
                                  />
                                  <span className="w-4 shrink-0" />
                                  <span
                                    className={`h-3 flex-1 block transition-colors ${
                                      isMoving
                                        ? 'bg-[var(--yao-moving)] song-yao-sweep-bar'
                                        : 'bg-[var(--yao-yin)] group-hover:bg-[var(--yao-moving)]'
                                    }`}
                                  />
                                </>
                              )}
                            </div>

                            <div className="w-9 flex justify-end shrink-0">
                              {baseInfo.roleMark ? (
                                <span
                                  className={`px-1.5 py-0 border text-[10px] font-serif font-bold ${
                                    baseInfo.roleMark === '世'
                                      ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--card-bg)]'
                                      : 'border-[var(--jade)] text-[var(--jade)] bg-[var(--card-bg)]'
                                  }`}
                                >
                                  {baseInfo.roleMark}
                                </span>
                              ) : (
                                <span className="text-[10px] font-serif text-[var(--text-subtle)]">
                                  {baseInfo.classicalName}
                                </span>
                              )}
                            </div>
                          </button>

                          {/* Center: Transformation Bridge with Animated Sublimation Filament */}
                          <div className="lg:col-span-2 flex flex-col items-center justify-center gap-1 text-xs font-serif">
                            {isMoving && transformEval ? (
                              <div
                                key={
                                  isJustToggled
                                    ? `bridge-${yaoIdx}-${lastToggledYao.tick}`
                                    : `bridge-${yaoIdx}`
                                }
                                className={`w-full flex flex-col items-center gap-1 ${
                                  isJustToggled ? 'song-yao-emerge' : ''
                                }`}
                              >
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-[var(--accent)]">
                                    {baseInfo.isYang ? '○→' : '×→'}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 border text-[11px] font-bold bg-[var(--card-bg)] ${
                                      transformEval.tone === 'good'
                                        ? 'border-[var(--jade)] text-[var(--jade)]'
                                        : transformEval.tone === 'warn'
                                        ? 'border-[var(--accent)] text-[var(--accent)]'
                                        : 'border-[var(--gold)] text-[var(--gold)]'
                                    }`}
                                  >
                                    {transformEval.label}
                                  </span>
                                </div>
                                <div
                                  aria-hidden="true"
                                  className="hidden lg:block w-full song-bridge-filament"
                                />
                              </div>
                            ) : (
                              <span className="text-[var(--text-subtle)] opacity-60 text-[11px]">
                                静爻
                              </span>
                            )}
                          </div>

                          {/* Right: Changed Hexagram Yao (authentic base-palace Six Relation) */}
                          <div className="lg:col-span-5 flex items-center gap-2.5 song-changed-reveal">
                            <div
                              key={
                                isJustToggled
                                  ? `ch-bar-${yaoIdx}-${lastToggledYao.tick}`
                                  : `ch-bar-${yaoIdx}`
                              }
                              className={`relative flex-1 flex items-center gap-2 min-w-[68px] ${
                                isJustToggled ? 'song-yao-morph' : ''
                              }`}
                            >
                              {isJustToggled && isMoving && (
                                <span
                                  aria-hidden="true"
                                  className="song-seam-flare"
                                  style={{ animationDelay: '110ms' }}
                                />
                              )}
                              {chInfo.isYang ? (
                                <span
                                  className={`h-3 w-full block ${
                                    isMoving
                                      ? 'bg-[var(--yao-moving)] song-yao-sweep-bar'
                                      : 'bg-[var(--yao-yang)] opacity-55'
                                  }`}
                                />
                              ) : (
                                <>
                                  <span
                                    className={`h-3 flex-1 block ${
                                      isMoving
                                        ? 'bg-[var(--yao-moving)] song-yao-sweep-bar'
                                        : 'bg-[var(--yao-yin)] opacity-55'
                                    }`}
                                  />
                                  <span className="w-4 shrink-0" />
                                  <span
                                    className={`h-3 flex-1 block ${
                                      isMoving
                                        ? 'bg-[var(--yao-moving)] song-yao-sweep-bar'
                                        : 'bg-[var(--yao-yin)] opacity-55'
                                    }`}
                                  />
                                </>
                              )}
                            </div>

                            <div className="w-40 sm:w-44 flex items-center justify-end gap-2 text-xs font-serif shrink-0">
                              <span
                                className={`font-bold ${
                                  isMoving ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                                }`}
                              >
                                {transformedSixRel}
                              </span>
                              <span
                                className={`font-mono tabular-nums ${
                                  isMoving
                                    ? 'text-[var(--text-main)] font-bold'
                                    : 'text-[var(--text-subtle)]'
                                }`}
                              >
                                {chInfo.stemBranch}
                                {chInfo.element}
                              </span>
                              <span className="text-[10px] text-[var(--text-subtle)] w-7 text-right">
                                {chInfo.classicalName}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
              /* === SINGLE WIDESCREEN 6-YAO ALTAR (NAJIA OR ZHOUYI YILI WITH RESONANCE ARCS) === */
              <div className="flex items-stretch gap-2">
                <div className="flex-1 space-y-1.5 min-w-0">
                  {[5, 4, 3, 2, 1, 0].map(yaoIdx => {
                    const info = najia.lines[yaoIdx];
                    const isCentralProper = info.isCentral && info.isProper;

                    return (
                      <React.Fragment key={yaoIdx}>
                        <button
                          type="button"
                          onClick={() => handleToggleMovingYao(yaoIdx)}
                          className="w-full h-[46px] flex items-center gap-3 sm:gap-4 px-3.5 border border-[var(--card-border-subtle)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:bg-[var(--bg-surface-hover)] transition-colors group text-left"
                          title={`点击标记${info.classicalName}为动爻`}
                        >
                          {/* Left Metadata */}
                          {yaoViewMode === 'najia' ? (
                            <div className="w-40 sm:w-52 flex items-center gap-2 sm:gap-3 text-xs sm:text-sm font-serif shrink-0">
                              <span className="text-[var(--text-subtle)] w-9">{info.sixBeast}</span>
                              <span className="font-bold text-[var(--text-main)] w-10">
                                {info.sixRelation}
                              </span>
                              <span className="font-mono tabular-nums text-[var(--text-muted)]">
                                {info.stemBranch}
                                {info.element}
                              </span>
                            </div>
                          ) : (
                            <div className="w-32 sm:w-40 flex items-center gap-2 text-xs sm:text-sm font-serif shrink-0">
                              <span className="font-bold text-[var(--text-main)] w-9">
                                {info.classicalName}
                              </span>
                              <span
                                className={`text-[11px] px-1.5 py-0.5 border ${
                                  isCentralProper
                                    ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-light)] font-bold'
                                    : info.isProper
                                    ? 'border-[var(--jade)] text-[var(--jade)] bg-[var(--jade-soft)]'
                                    : 'border-[var(--card-border)] text-[var(--text-subtle)]'
                                }`}
                              >
                                {isCentralProper ? '中正' : info.isProper ? '当位' : '不当'}
                              </span>
                            </div>
                          )}

                          {/* Center Monumental Carved Yao Bar */}
                          <div className="flex-1 flex items-center gap-2.5 min-w-[80px]">
                            {info.isYang ? (
                              <span className="h-3.5 w-full block bg-[var(--yao-yang)] group-hover:bg-[var(--yao-moving)] transition-colors" />
                            ) : (
                              <>
                                <span className="h-3.5 flex-1 block bg-[var(--yao-yin)] group-hover:bg-[var(--yao-moving)] transition-colors" />
                                <span className="w-6 sm:w-8 shrink-0" />
                                <span className="h-3.5 flex-1 block bg-[var(--yao-yin)] group-hover:bg-[var(--yao-moving)] transition-colors" />
                              </>
                            )}
                          </div>

                          {/* Right Role / Position Note */}
                          {yaoViewMode === 'najia' ? (
                            <div className="w-28 sm:w-36 flex items-center justify-end gap-2 text-xs font-serif shrink-0">
                              {info.roleMark && (
                                <span
                                  className={`px-1.5 py-0.5 border text-[11px] font-bold ${
                                    info.roleMark === '世'
                                      ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--card-bg)]'
                                      : 'border-[var(--jade)] text-[var(--jade)] bg-[var(--card-bg)]'
                                  }`}
                                >
                                  {info.roleMark}爻
                                </span>
                              )}
                              <span className="text-[var(--text-muted)] w-9 text-right">
                                {info.classicalName}
                              </span>
                              <span className="hidden sm:inline text-[10px] text-[var(--accent)] opacity-0 group-hover:opacity-100 transition-opacity">
                                设动
                              </span>
                            </div>
                          ) : (
                            <div className="w-40 sm:w-60 flex items-center justify-end gap-2 text-xs font-serif shrink-0">
                              <span
                                className={
                                  info.isResonant
                                    ? 'text-[var(--jade)] font-bold'
                                    : 'text-[var(--text-subtle)]'
                                }
                              >
                                {info.isResonant ? '有应' : '无应'}
                              </span>
                              <span className="hidden sm:inline text-[var(--text-muted)] truncate">
                                {info.xiciNote.split('·')[1]?.trim()}
                              </span>
                            </div>
                          )}
                        </button>

                        {/* Upper/Lower Trigram Dividing Hairline */}
                        {yaoIdx === 3 && (
                          <div className="flex items-center gap-3 py-0.5 text-[10px] font-serif text-[var(--text-subtle)]">
                            <span className="flex-1 border-t border-dashed border-[var(--card-border)]" />
                            <span>
                              上卦 {selectedHex.upperTrigram} / 下卦 {selectedHex.lowerTrigram}
                            </span>
                            <span className="flex-1 border-t border-dashed border-[var(--card-border)]" />
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>

                {/* Right-side Resonance SVG Arcs in Zhouyi Yili Mode */}
                {yaoViewMode === 'yili' && <ResonanceArcRail lines={currentLines} />}
              </div>
              )}
            </div>
          </section>

          {/* Horizontal Four-Transform Evolution Chain (之卦 · 互卦 · 错卦 · 综卦) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-[0.14em]">
                【易象四维演化链 · 一键切入观象】
              </span>
              <span className="text-[11px] font-serif text-[var(--text-subtle)]">
                {changedHex
                  ? '本卦为当下 · 互卦为过程 · 之卦为归宿 · 错综为反观'
                  : '互藏中机 · 错观旁通 · 综易立场'}
              </span>
            </div>

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 ${
                evolutionChain.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
              } gap-3`}
            >
              {evolutionChain.map(item =>
                item.hex ? (
                  <button
                    key={item.tag}
                    type="button"
                    onClick={() => selectHexAndTrack(item.hex!, [])}
                    className={`p-4 border text-left transition-colors flex items-start gap-3.5 group ${
                      item.highlight
                        ? 'border-[var(--accent)] bg-[var(--accent-light)] hover:bg-[var(--bg-surface-hover)]'
                        : 'border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    <MiniYaoGlyph lines={item.lines} movingSet={item.hlSet} />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-serif font-bold ${
                            item.highlight ? 'text-[var(--accent)]' : 'text-[var(--jade)]'
                          }`}
                        >
                          {item.tag}
                        </span>
                        <span className="text-[10px] font-mono tabular-nums text-[var(--text-subtle)]">
                          #{item.hex.num}
                        </span>
                      </div>
                      <div className="font-serif font-bold text-sm text-[var(--text-main)] group-hover:text-[var(--accent)] truncate">
                        {item.hex.symbol} {item.hex.name}
                      </div>
                      <div className="text-[11px] font-serif text-[var(--text-muted)] line-clamp-1">
                        {item.note}
                      </div>
                    </div>
                  </button>
                ) : null
              )}
            </div>
          </section>

          {/* Song-Edition Fishtail Divider separating Altar & Classical Commentary */}
          <div className="song-fishtail-divider" aria-hidden="true">
            <span className="song-fishtail-glyph" />
            <span className="song-fishtail-glyph song-fishtail-glyph-accent" />
            <span className="song-fishtail-glyph" />
          </div>

          {/* Editorial Dual-Column Song Commentary: Classics + Six-Yao Register vs Ni Haisha Marginalia */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left (7 cols): Wusilan Judgment + Great Image + Full 6-Yao Najia & Yao-Position Register */}
            <article className="lg:col-span-7 song-sheet p-6 sm:p-8 space-y-6">
              {/* Tier 1: Judgment in Song Wusilan (乌丝栏) */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-[var(--accent)] font-serif tracking-[0.16em]">
                    【一 · 卦辞与彖传】
                  </div>
                  <span className="text-[11px] font-serif text-[var(--text-subtle)]">
                    一卦纲领
                  </span>
                </div>
                <div className="song-wusilan px-4 py-3.5 text-base sm:text-lg font-serif text-[var(--text-main)] leading-[2.12]">
                  {selectedHex.judgment}
                </div>
              </section>

              {/* Tier 2: Great Image */}
              <section className="pt-4 border-t border-[var(--card-border-subtle)] space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-[var(--jade)] font-serif tracking-[0.16em]">
                    【二 · 大象传 · 君子以】
                  </div>
                  <span className="text-[11px] font-serif text-[var(--text-subtle)]">
                    观象修身
                  </span>
                </div>
                <p className="text-sm sm:text-[15.5px] font-serif text-[var(--text-main)] leading-[1.95]">
                  {selectedHex.image}
                </p>
              </section>

              {/* Tier 3: Structured Song Woodblock Register of Six-Yao Najia & Classical Position Notes */}
              <section className="pt-5 border-t border-[var(--card-border-subtle)] space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="text-xs font-bold text-[var(--text-main)] font-serif tracking-[0.14em]">
                    【三 · 六爻辞理与纳甲配干支详表】
                  </div>
                  <span className="text-[11px] font-serif text-[var(--text-subtle)]">
                    点选行亦可设动 · 世应与干支一目了然
                  </span>
                </div>

                <div className="overflow-x-auto border border-[var(--card-border)]">
                  <table className="w-full border-collapse text-xs font-serif">
                    <thead>
                      <tr className="bg-[var(--bg-surface-soft)] border-b border-[var(--card-border)] text-[var(--text-muted)]">
                        <th className="py-2 px-2.5 text-left font-bold">爻位</th>
                        <th className="py-2 px-2 text-left font-bold">纳甲干支</th>
                        <th className="py-2 px-2 text-left font-bold">六亲</th>
                        <th className="py-2 px-2 text-left font-bold">六神</th>
                        <th className="py-2 px-2 text-center font-bold">世应</th>
                        <th className="py-2 px-2.5 text-left font-bold">系辞爻位辞理</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--card-border-subtle)]">
                      {[5, 4, 3, 2, 1, 0].map(yaoIdx => {
                        const info = najia.lines[yaoIdx];
                        const isMoving = movingSet.has(yaoIdx);
                        return (
                          <tr
                            key={yaoIdx}
                            onClick={() => handleToggleMovingYao(yaoIdx)}
                            className={`cursor-pointer transition-colors ${
                              isMoving
                                ? 'bg-[var(--accent-light)] text-[var(--text-main)]'
                                : 'bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-main)]'
                            }`}
                          >
                            <td className="py-2 px-2.5 font-bold whitespace-nowrap">
                              <span className={isMoving ? 'text-[var(--accent)]' : ''}>
                                {info.classicalName}
                                {isMoving ? (info.isYang ? ' ○' : ' ×') : ''}
                              </span>
                            </td>
                            <td className="py-2 px-2 font-mono tabular-nums whitespace-nowrap text-[var(--text-muted)]">
                              {info.stemBranch}
                              <span className="font-serif ml-0.5 text-[var(--text-main)]">
                                {info.element}
                              </span>
                            </td>
                            <td className="py-2 px-2 font-bold whitespace-nowrap">
                              {info.sixRelation}
                            </td>
                            <td className="py-2 px-2 text-[var(--text-subtle)] whitespace-nowrap">
                              {info.sixBeast}
                            </td>
                            <td className="py-2 px-2 text-center whitespace-nowrap">
                              {info.roleMark ? (
                                <span
                                  className={`font-bold ${
                                    info.roleMark === '世'
                                      ? 'text-[var(--accent)]'
                                      : 'text-[var(--jade)]'
                                  }`}
                                >
                                  {info.roleMark}
                                </span>
                              ) : (
                                <span className="text-[var(--text-subtle)] opacity-50">—</span>
                              )}
                            </td>
                            <td className="py-2 px-2.5 text-[var(--text-muted)]">
                              {info.xiciNote.split('·')[1]?.trim()}
                              {info.isCentral && info.isProper
                                ? '（中正）'
                                : info.isProper
                                ? '（当位）'
                                : ''}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </article>

            {/* Right (5 cols): Ni Haisha Renjiandao Marginalia + Structural Summary */}
            <aside className="lg:col-span-5 song-sheet p-6 sm:p-7 space-y-6">
              <section className="song-marginalia-note space-y-2.5">
                <div className="text-xs font-bold text-[var(--accent)] flex items-center gap-2 font-serif tracking-[0.14em]">
                  <span className="song-kicker-mark" aria-hidden="true" />
                  <span>倪海厦《天纪 · 人间道》处世心法</span>
                </div>
                <p className="text-sm sm:text-[15px] text-[var(--text-main)] font-serif leading-[1.92]">
                  {selectedHex.niTianjiInsights}
                </p>
              </section>

              {/* Compact Structural Overview */}
              <div className="border-t border-[var(--card-border-subtle)] pt-4 grid grid-cols-3 gap-2 text-center font-serif">
                <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-2.5">
                  <div className="text-[10px] text-[var(--text-subtle)]">世爻所在</div>
                  <div className="text-sm font-bold text-[var(--accent)] mt-0.5">
                    {YAO_POS_LABELS[najia.shiLine]}
                  </div>
                </div>
                <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-2.5">
                  <div className="text-[10px] text-[var(--text-subtle)]">应爻所在</div>
                  <div className="text-sm font-bold text-[var(--jade)] mt-0.5">
                    {YAO_POS_LABELS[najia.yingLine]}
                  </div>
                </div>
                <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-2.5">
                  <div className="text-[10px] text-[var(--text-subtle)]">上下相应</div>
                  <div className="text-sm font-bold text-[var(--text-main)] mt-0.5 tabular-nums">
                    {resonantPairsCount} / 3 对
                  </div>
                </div>
              </div>

              {/* Cross-Module Navigation Links */}
              {onNavigate && (
                <footer className="pt-4 border-t border-[var(--card-border-subtle)] flex flex-col gap-2 text-xs font-serif">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('reader', 'tianji-renjian', {
                        tab: 'reader',
                        itemId: 'tianji-renjian',
                        title: '天纪·人间道',
                        subtitle: `精读《人间道》64卦图解与「${selectedHex.name}」象数义理`,
                        categoryLabel: '典籍经阁',
                      })
                    }
                    className="w-full px-3 py-2 border border-[var(--accent-border)] bg-[var(--bg-surface-soft)] hover:bg-[var(--accent-solid)] text-[var(--accent)] hover:text-[var(--accent-on-solid)] font-bold inline-flex items-center justify-between transition-colors"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>精读《天纪 · 人间道》原篇</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('tianji_calc')}
                      className="px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] text-[var(--text-main)] hover:text-[var(--accent)] inline-flex items-center justify-between transition-colors"
                    >
                      <span>紫微四柱排盘</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('fengshui')}
                      className="px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] text-[var(--text-main)] hover:text-[var(--accent)] inline-flex items-center justify-between transition-colors"
                    >
                      <span>阳宅九宫立极</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </footer>
              )}
            </aside>
          </div>
        </div>
      )}

      {/* ==================== ACT 2: IMMERSIVE DIVINATION RITUAL STUDIO ==================== */}
      {activeAct === 'divine' && (
        <DivinationRitualStudio onApplyOutcome={handleApplyDivination} />
      )}

      {/* ==================== ACT 3: FULL-WIDTH 8×8 HEXAGRAM ATLAS MATRIX ==================== */}
      {activeAct === 'atlas' && (
        <HexagramAtlasMatrix
          selectedHex={selectedHex}
          onSelectHex={hex => selectHexAndTrack(hex, [])}
        />
      )}

      {/* Song-Edition Printable Divination Plaque Modal (宣纸卦签) */}
      <ExportCardModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        title={`第 ${selectedHex.num} 卦 · ${selectedHex.symbol} ${selectedHex.name}${
          changedHex ? ` 之 ${changedHex.name}` : ''
        }`}
        subtitle={`${najia.palaceLabel}（${najia.palaceElement}）· ${najia.rankLabel} · ${najia.todayDayGanzhi}日`}
        source="倪海厦《天纪 · 易经六十四卦推演殿》"
        content={buildFormattedReadingText()}
        tags={[
          selectedHex.upperTrigram,
          selectedHex.lowerTrigram,
          najia.palaceLabel,
          changedHex ? `变卦：${changedHex.name}` : '六爻安静',
        ]}
      />
    </div>
  );
};
