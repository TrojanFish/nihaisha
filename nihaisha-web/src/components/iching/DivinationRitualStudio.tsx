import React, { useEffect, useMemo, useRef, useState } from 'react';
import { hexagramsData, Hexagram } from '../../data/hexagrams';
import {
  CoinTossResult,
  MeihuaReading,
  XIANTIAN_TRIGRAMS_META,
  buildHexagramNajia,
  castMeihuaByNumbers,
  castMeihuaByTime,
  evaluateMovingYaoTransform,
  findHexByLines,
  getSixRelation,
  tossThreeCoins,
} from '../../utils/ichingEngine';
import {
  playCoinTossSound,
  playHexagramCompleteSound,
} from '../../utils/ichingSoundEngine';
import { EARTHLY_BRANCHES, HEAVENLY_STEMS, solarToLunar } from '../../utils/ziweiEngine';
import {
  DIVINATION_CATEGORIES,
  DivinationRecord,
  PRESET_DIVINATION_TAGS,
  saveDivinationRecord,
} from '../../utils/studyProgress';
import {
  DivinationArchivePanel,
  formatDivinationTime,
} from './DivinationArchivePanel';
import {
  YaoSublimationParticles,
  YaoSublimationParticlesHandle,
} from './YaoSublimationParticles';
import {
  ArrowRight,
  Clock,
  Coins,
  Hash,
  Plus,
  RotateCcw,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';

const YAO_POS_LABELS = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

const QUESTION_PRESETS = [
  { label: '问疾求医', text: '此身气机失调，求医调理之趋势与转机如何？' },
  { label: '事业进退', text: '当前事业格局与进退之机，当守静抑或进取？' },
  { label: '家宅安泰', text: '家宅安稳与内外人和之象如何？' },
  { label: '求学明道', text: '研习经方天纪之道，当前进境与重心何在？' },
];

export interface DivinationOutcomePayload {
  baseHex: Hexagram;
  movingYaos: number[];
  question: string;
  sourceLabel: string;
  method: 'coins' | 'meihua_time' | 'meihua_num' | 'manual';
  meihuaReading: MeihuaReading | null;
  recordId?: string;
}

interface DivinationRitualStudioProps {
  onApplyOutcome: (payload: DivinationOutcomePayload) => void;
}

/** Authentic Song-era square-hole bronze coin SVG with 3D tumble & expanding impact ripple */
const KaiyuanBronzeCoinSvg: React.FC<{
  isBack: boolean;
  animKey: number;
  delayMs: number;
  isMovingHighlight: boolean;
  placeholder?: boolean;
}> = ({ isBack, animKey, delayMs, isMovingHighlight, placeholder }) => {
  return (
    <div className="song-coin-stage flex flex-col items-center gap-2 relative">
      <div className="relative flex items-center justify-center">
        {/* Expanding impact shockwave ring upon coin strike */}
        {animKey > 0 && !placeholder && (
          <span
            key={`ripple-${animKey}-${delayMs}`}
            aria-hidden="true"
            className="song-coin-ripple absolute inset-1 border-2 pointer-events-none"
            style={{
              borderColor: isMovingHighlight ? 'var(--accent)' : 'var(--gold)',
              borderRadius: '9999px',
              animationDelay: `${delayMs}ms`,
            }}
          />
        )}

        <div
          key={`coin-${animKey}-${delayMs}`}
          className={animKey > 0 && !placeholder ? 'song-coin-toss' : ''}
          style={animKey > 0 && !placeholder ? { animationDelay: `${delayMs}ms` } : undefined}
        >
          <svg
            viewBox="0 0 100 100"
            className={`w-20 h-20 sm:w-24 sm:h-24 select-none ${
              placeholder ? 'opacity-40' : ''
            }`}
            aria-label={
              placeholder
                ? '待掷铜钱'
                : isBack
                ? '铜钱背面（花 · 阳）'
                : '铜钱字面（开元通宝 · 阴）'
            }
          >
            {/* Cast bronze outer body with antique gold patina */}
            <circle
              cx="50"
              cy="50"
              r="46"
              fill={isBack ? '#BA8042' : '#A46D35'}
              stroke={isMovingHighlight && !placeholder ? 'var(--accent)' : '#6C4720'}
              strokeWidth={isMovingHighlight && !placeholder ? '3.4' : '2.8'}
            />
            {/* Inner recessed bronze rim */}
            <circle
              cx="50"
              cy="50"
              r="39"
              fill={isBack ? '#CE9A5D' : '#B9854B'}
              stroke="#6E4924"
              strokeWidth="1.5"
            />
            {/* Inner specular highlight ring */}
            <circle
              cx="50"
              cy="50"
              r="36"
              fill="none"
              stroke="#F3D6A4"
              strokeOpacity="0.32"
              strokeWidth="1"
            />
            {/* Square center hole (穿孔) — adapts seamlessly to Parchment & Dark-Ink surfaces */}
            <rect
              x="37"
              y="37"
              width="26"
              height="26"
              fill="var(--bg-surface-soft)"
              stroke="#5C3D1E"
              strokeWidth="2.2"
            />
            <rect
              x="34"
              y="34"
              width="32"
              height="32"
              fill="none"
              stroke="#6E4924"
              strokeWidth="1"
              strokeOpacity="0.65"
            />

            {isBack ? (
              /* Back side (背 / 花 · 阳面): Tang crescent moon & four cardinal bronze studs */
              <g fill="#4F2E14" stroke="#4F2E14" strokeLinecap="round">
                <path
                  d="M 42 22 A 11 11 0 0 0 58 22 A 8 8 0 0 1 42 22 Z"
                  fill="#701E16"
                  stroke="none"
                />
                <circle cx="50" cy="80" r="2.7" fill="#701E16" stroke="none" />
                <path d="M 19 46 Q 24 50 19 54" fill="none" strokeWidth="2.2" />
                <path d="M 81 46 Q 76 50 81 54" fill="none" strokeWidth="2.2" />
                <circle cx="24" cy="27" r="1.5" stroke="none" />
                <circle cx="76" cy="27" r="1.5" stroke="none" />
                <circle cx="24" cy="73" r="1.5" stroke="none" />
                <circle cx="76" cy="73" r="1.5" stroke="none" />
              </g>
            ) : (
              /* Front side (字 · 阴面): 开元通宝 */
              <g
                fill="#351E0C"
                fontFamily="serif"
                fontWeight="700"
                fontSize="14.5"
                textAnchor="middle"
              >
                <text x="50" y="25">
                  開
                </text>
                <text x="50" y="86">
                  元
                </text>
                <text x="80" y="55">
                  通
                </text>
                <text x="20" y="55">
                  寶
                </text>
              </g>
            )}
          </svg>
        </div>
      </div>

      <span
        className={`text-[11px] font-serif font-bold tracking-wide ${
          placeholder
            ? 'text-[var(--text-subtle)]'
            : isBack
            ? 'text-[var(--accent)]'
            : 'text-[var(--text-main)]'
        }`}
      >
        {placeholder ? '待掷' : isBack ? '背 · 阳面' : '字 · 阴面'}
      </span>
    </div>
  );
};

/** Compact inline Najia quick-glance strip rendered immediately upon hexagram formation */
const InstantNajiaStrip: React.FC<{
  baseHex: Hexagram;
  changedHex: Hexagram | null;
  movingYaos: number[];
}> = ({ baseHex, changedHex, movingYaos }) => {
  const najia = useMemo(() => buildHexagramNajia(baseHex), [baseHex]);
  const changedNajia = useMemo(
    () => (changedHex ? buildHexagramNajia(changedHex) : null),
    [changedHex]
  );
  const movingSet = useMemo(() => new Set(movingYaos), [movingYaos]);

  return (
    <div className="border border-[var(--card-border)] bg-[var(--card-bg)] p-4 space-y-2.5 song-yao-emerge">
      <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--card-border-subtle)] pb-2 text-xs font-serif">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-[var(--accent)] tracking-[0.1em]">
            【即时纳甲 · 六亲世应速览】
          </span>
          <span className="text-[var(--jade)] font-bold">
            {najia.palaceLabel}（{najia.palaceElement}）· {najia.rankLabel}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
          <span>
            世居<strong className="text-[var(--accent)] ml-0.5">{YAO_POS_LABELS[najia.shiLine]}</strong>
          </span>
          <span aria-hidden="true" className="opacity-45">
            ·
          </span>
          <span>
            应居<strong className="text-[var(--jade)] ml-0.5">{YAO_POS_LABELS[najia.yingLine]}</strong>
          </span>
          <span aria-hidden="true" className="opacity-45">
            ·
          </span>
          <span className="font-mono text-[var(--text-subtle)]">日辰 {najia.todayDayGanzhi}</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs font-serif">
          <thead>
            <tr className="bg-[var(--bg-surface-soft)] border-b border-[var(--card-border)] text-[var(--text-muted)]">
              <th className="py-1.5 px-2 text-left font-bold">爻位</th>
              <th className="py-1.5 px-2 text-left font-bold">六神</th>
              <th className="py-1.5 px-2 text-left font-bold">六亲</th>
              <th className="py-1.5 px-2 text-left font-bold">纳甲干支</th>
              <th className="py-1.5 px-2 text-center font-bold">世应</th>
              <th className="py-1.5 px-2 text-left font-bold">动静化变</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--card-border-subtle)]">
            {[5, 4, 3, 2, 1, 0].map(yaoIdx => {
              const line = najia.lines[yaoIdx];
              const isMoving = movingSet.has(yaoIdx);
              const chLine = isMoving && changedNajia ? changedNajia.lines[yaoIdx] : null;
              const chRel = chLine ? getSixRelation(najia.palaceElement, chLine.element) : null;
              const evalRes = chLine
                ? evaluateMovingYaoTransform(line.element, chLine.element)
                : null;
              return (
                <tr
                  key={yaoIdx}
                  className={
                    isMoving
                      ? 'bg-[var(--accent-light)] text-[var(--text-main)]'
                      : 'bg-[var(--card-bg)] text-[var(--text-main)]'
                  }
                >
                  <td className="py-1.5 px-2 font-bold whitespace-nowrap">
                    <span className={isMoving ? 'text-[var(--accent)]' : ''}>
                      {line.classicalName}
                    </span>
                  </td>
                  <td className="py-1.5 px-2 text-[var(--text-subtle)] whitespace-nowrap">
                    {line.sixBeast}
                  </td>
                  <td className="py-1.5 px-2 font-bold whitespace-nowrap">{line.sixRelation}</td>
                  <td className="py-1.5 px-2 font-mono tabular-nums whitespace-nowrap text-[var(--text-muted)]">
                    {line.stemBranch}
                    <span className="font-serif ml-0.5 text-[var(--text-main)]">{line.element}</span>
                  </td>
                  <td className="py-1.5 px-2 text-center whitespace-nowrap">
                    {line.roleMark ? (
                      <span
                        className={`font-bold ${
                          line.roleMark === '世' ? 'text-[var(--accent)]' : 'text-[var(--jade)]'
                        }`}
                      >
                        {line.roleMark}
                      </span>
                    ) : (
                      <span className="text-[var(--text-subtle)] opacity-45">—</span>
                    )}
                  </td>
                  <td className="py-1.5 px-2 whitespace-nowrap">
                    {isMoving && chLine && chRel && evalRes ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="font-bold text-[var(--accent)]">
                          {line.isYang ? '○ 动化' : '× 动化'}
                        </span>
                        <span className="font-bold text-[var(--text-main)]">
                          {chRel} {chLine.stemBranch}
                          {chLine.element}
                        </span>
                        <span
                          className={`text-[11px] font-bold ${
                            evalRes.tone === 'good'
                              ? 'text-[var(--jade)]'
                              : evalRes.tone === 'warn'
                              ? 'text-[var(--accent)]'
                              : 'text-[var(--gold)]'
                          }`}
                        >
                          ({evalRes.label})
                        </span>
                      </span>
                    ) : (
                      <span className="text-[11px] text-[var(--text-subtle)]">静爻</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const DivinationRitualStudio: React.FC<DivinationRitualStudioProps> = ({
  onApplyOutcome,
}) => {
  const [method, setMethod] = useState<'coins' | 'meihua'>('coins');
  const [question, setQuestion] = useState('');
  const [category, setCategory] = useState<string>('观象自占');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  // Coins state
  const [coinTosses, setCoinTosses] = useState<CoinTossResult[]>([]);
  const [tossAnimKey, setTossAnimKey] = useState(0);
  const [isCascading, setIsCascading] = useState(false);
  const [lastCoinRecordId, setLastCoinRecordId] = useState<string | undefined>(undefined);
  const cascadeTimersRef = useRef<number[]>([]);
  const coinParticlesRef = useRef<YaoSublimationParticlesHandle | null>(null);
  const towerParticlesRef = useRef<YaoSublimationParticlesHandle | null>(null);

  // Meihua state
  const [meihuaNumA, setMeihuaNumA] = useState('5');
  const [meihuaNumB, setMeihuaNumB] = useState('8');
  const [meihuaNumC, setMeihuaNumC] = useState('');
  const [meihuaReading, setMeihuaReading] = useState<MeihuaReading | null>(null);
  const [meihuaMethodKind, setMeihuaMethodKind] = useState<'meihua_time' | 'meihua_num'>(
    'meihua_time'
  );
  const [lastMeihuaRecordId, setLastMeihuaRecordId] = useState<string | undefined>(undefined);

  useEffect(() => {
    return () => {
      cascadeTimersRef.current.forEach(id => window.clearTimeout(id));
    };
  }, []);

  const addCastTag = (raw: string) => {
    const cleaned = raw.trim().replace(/^#+/, '').slice(0, 16);
    if (!cleaned || selectedTags.includes(cleaned) || selectedTags.length >= 6) return;
    setSelectedTags(prev => [...prev, cleaned]);
    setTagInput('');
  };

  const removeCastTag = (tag: string) => {
    setSelectedTags(prev => prev.filter(t => t !== tag));
  };

  const clearCascadeTimers = () => {
    cascadeTimersRef.current.forEach(id => window.clearTimeout(id));
    cascadeTimersRef.current = [];
    setIsCascading(false);
  };

  // Current live Shichen display for Meihua Time cast
  const liveClockLabel = useMemo(() => {
    const now = new Date();
    const h = now.getHours();
    const hourBranchIdx = h === 23 ? 0 : Math.floor((h + 1) / 2) % 12;
    const lunar = solarToLunar(now.getFullYear(), now.getMonth() + 1, now.getDate());
    const yearBranchIdx = (((lunar.lunarYear - 4) % 12) + 12) % 12;
    const yearStemIdx = (((lunar.lunarYear - 4) % 10) + 10) % 10;
    return `${HEAVENLY_STEMS[yearStemIdx]}${EARTHLY_BRANCHES[yearBranchIdx]}年 · ${lunar.label.replace(
      /^农历\s*\d+年/,
      ''
    )} · ${EARTHLY_BRANCHES[hourBranchIdx]}时`;
  }, []);

  // Derive finished Coin hexagram
  const coinFormed = useMemo(() => {
    if (coinTosses.length !== 6) return null;
    const bits = coinTosses.map(t => t.bit);
    const movings = coinTosses.map((t, idx) => (t.isMoving ? idx : -1)).filter(i => i !== -1);
    const baseHex = findHexByLines(bits);
    if (!baseHex) return null;
    const changedBits = bits.map((b, i) => (movings.includes(i) ? (b === 1 ? 0 : 1) : b));
    const changedHex = movings.length > 0 ? findHexByLines(changedBits) || null : null;
    return { baseHex, changedHex, movings };
  }, [coinTosses]);

  const persistCoinResult = (tosses: CoinTossResult[]) => {
    const bits = tosses.map(t => t.bit);
    const movings = tosses.map((t, idx) => (t.isMoving ? idx : -1)).filter(i => i !== -1);
    const baseHex = findHexByLines(bits);
    if (!baseHex) return;
    const changedBits = bits.map((b, i) => (movings.includes(i) ? (b === 1 ? 0 : 1) : b));
    const changedHex = movings.length > 0 ? findHexByLines(changedBits) : undefined;
    const sourceLabel = `金钱课成卦 · ${
      movings.length > 0
        ? `动爻：${movings.map(i => YAO_POS_LABELS[i]).join('、')}`
        : '六爻安静，以本卦卦辞断'
    }`;
    const saved = saveDivinationRecord({
      question: question.trim() || '静心自占 · 金钱课观象',
      method: 'coins',
      sourceLabel,
      baseHexNum: baseHex.num,
      baseHexName: baseHex.name,
      changedHexName: changedHex?.name,
      movingYaos: movings,
      category,
      tags: selectedTags,
    });
    setLastCoinRecordId(saved.record.id);
  };

  const triggerCoinVisualImpact = (res: CoinTossResult, yaoIdx: number) => {
    const impactTimer = window.setTimeout(() => {
      coinParticlesRef.current?.burstCoinImpact({
        isMoving: res.isMoving,
        isYang: res.bit === 1,
      });
      if (res.isMoving) {
        const rowRatioY = (5 - yaoIdx + 0.5) / 6;
        towerParticlesRef.current?.burstYaoSublimation({
          rowRatioY,
          centerRatioX: 0.5,
          mode: res.bit === 1 ? 'yang-to-yin' : 'yin-to-yang',
        });
      }
    }, 340);
    cascadeTimersRef.current.push(impactTimer);
  };

  const handleSingleCoinToss = () => {
    if (isCascading) return;
    const tossed = tossThreeCoins();
    const targetIdx = coinTosses.length >= 6 ? 0 : coinTosses.length;
    setTossAnimKey(k => k + 1);
    playCoinTossSound(tossed.isMoving, tossed.bit === 1);
    triggerCoinVisualImpact(tossed, targetIdx);

    if (coinTosses.length >= 6) {
      setCoinTosses([tossed]);
      return;
    }
    const next = [...coinTosses, tossed];
    setCoinTosses(next);
    if (next.length === 6) {
      persistCoinResult(next);
      const completeTimer = window.setTimeout(() => playHexagramCompleteSound(), 540);
      cascadeTimersRef.current.push(completeTimer);
    }
  };

  const handleCascadeSixToss = () => {
    clearCascadeTimers();
    setCoinTosses([]);
    setIsCascading(true);
    const allSix = Array.from({ length: 6 }, () => tossThreeCoins());
    allSix.forEach((stepRes, stepIdx) => {
      const timerId = window.setTimeout(() => {
        setTossAnimKey(k => k + 1);
        setCoinTosses(allSix.slice(0, stepIdx + 1));
        playCoinTossSound(stepRes.isMoving, stepRes.bit === 1);
        triggerCoinVisualImpact(stepRes, stepIdx);
        if (stepIdx === 5) {
          setIsCascading(false);
          persistCoinResult(allSix);
          const completeTimer = window.setTimeout(() => playHexagramCompleteSound(), 540);
          cascadeTimersRef.current.push(completeTimer);
        }
      }, stepIdx * 280 + 40);
      cascadeTimersRef.current.push(timerId);
    });
  };

  const handleResetCoins = () => {
    clearCascadeTimers();
    setCoinTosses([]);
    setTossAnimKey(0);
    setLastCoinRecordId(undefined);
  };

  const handleEnterCoinReading = () => {
    if (!coinFormed) return;
    const { baseHex, movings } = coinFormed;
    onApplyOutcome({
      baseHex,
      movingYaos: movings,
      question: question.trim() || '静心自占 · 金钱课观象',
      sourceLabel: `古法金钱课 · 本卦「${baseHex.name}」${
        movings.length > 0
          ? `（动爻：${movings.map(i => YAO_POS_LABELS[i]).join('、')}）`
          : '（六爻安静）'
      }`,
      method: 'coins',
      meihuaReading: null,
      recordId: lastCoinRecordId,
    });
  };

  const runMeihuaCast = (reading: MeihuaReading | null, kind: 'meihua_time' | 'meihua_num') => {
    if (!reading) return;
    setMeihuaReading(reading);
    setMeihuaMethodKind(kind);
    playHexagramCompleteSound();
    const saved = saveDivinationRecord({
      question: question.trim() || '梅花易数 · 体用观机',
      method: kind,
      sourceLabel: reading.sourceLabel,
      baseHexNum: reading.baseHex.num,
      baseHexName: reading.baseHex.name,
      changedHexName: reading.changedHex.name,
      movingYaos: [reading.movingYaoIdx],
      verdictSummary: reading.verdictTitle,
      category,
      tags: selectedTags,
    });
    setLastMeihuaRecordId(saved.record.id);
  };

  const handleMeihuaTime = () => {
    runMeihuaCast(castMeihuaByTime(new Date()), 'meihua_time');
  };

  const handleMeihuaNumbers = () => {
    const a = parseInt(meihuaNumA, 10) || 1;
    const b = parseInt(meihuaNumB, 10) || 1;
    const c = parseInt(meihuaNumC, 10) || 0;
    runMeihuaCast(castMeihuaByNumbers(a, b, c), 'meihua_num');
  };

  const handleEnterMeihuaReading = () => {
    if (!meihuaReading) return;
    onApplyOutcome({
      baseHex: meihuaReading.baseHex,
      movingYaos: [meihuaReading.movingYaoIdx],
      question: question.trim() || '梅花易数 · 体用观机',
      sourceLabel: meihuaReading.sourceLabel,
      method: meihuaMethodKind,
      meihuaReading,
      recordId: lastMeihuaRecordId,
    });
  };

  const handleReplayRecord = (rec: DivinationRecord) => {
    const baseHex = hexagramsData.find(h => h.num === rec.baseHexNum);
    if (!baseHex) return;
    onApplyOutcome({
      baseHex,
      movingYaos: rec.movingYaos,
      question: rec.question,
      sourceLabel: `${rec.sourceLabel}（重开占例 · ${formatDivinationTime(rec.createdAt)}）`,
      method: rec.method,
      meihuaReading: null,
      recordId: rec.id,
    });
  };

  const latestToss = coinTosses.length > 0 ? coinTosses[coinTosses.length - 1] : null;
  const tiMeta = meihuaReading
    ? XIANTIAN_TRIGRAMS_META.find(t => t.key === meihuaReading.tiTrigram)
    : null;
  const yongMeta = meihuaReading
    ? XIANTIAN_TRIGRAMS_META.find(t => t.key === meihuaReading.yongTrigram)
    : null;

  return (
    <div className="space-y-6">
      {/* Ritual Studio Main Sheet */}
      <section className="song-sheet p-5 sm:p-8 space-y-6">
        {/* Step 1: Question Plaque & Archive Category / Tags (所问之事与归类标签) */}
        <div className="border-b border-[var(--card-border)] pb-5 space-y-3.5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">一 · 默念占题</span>
              <span className="text-xs font-serif text-[var(--text-muted)]">
                不动不占，不因事不占；先定所问与事类，成卦自动归档。
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {QUESTION_PRESETS.map(p => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setQuestion(p.text);
                    setCategory(p.label);
                  }}
                  className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-[11px] font-serif text-[var(--text-muted)] transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder="写下此刻所问之事（选填，将自动写入占例归档阁与宣纸卦签）..."
            className="w-full px-3.5 py-2.5 bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-sm font-serif text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)]"
          />

          {/* Archive Category & Optional Cast-Time Tags */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[11px] font-serif">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[var(--text-subtle)]">归档事类：</span>
              {DIVINATION_CATEGORIES.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2 py-0.5 border transition-colors whitespace-nowrap ${
                    category === cat
                      ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)] font-bold'
                      : 'border-[var(--card-border-subtle)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--card-border)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[var(--text-subtle)] inline-flex items-center gap-1">
                <Tag className="w-3 h-3" />
                <span>随卦标签：</span>
              </span>
              {selectedTags.map(tag => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[var(--accent-border)] bg-[var(--accent-light)] text-[var(--accent)]"
                >
                  <span>#{tag}</span>
                  <button
                    type="button"
                    onClick={() => removeCastTag(tag)}
                    className="hover:opacity-70"
                    aria-label={`移除标签 ${tag}`}
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </span>
              ))}
              {PRESET_DIVINATION_TAGS.slice(0, 3)
                .filter(t => !selectedTags.includes(t))
                .map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => addCastTag(t)}
                    className="px-1.5 py-0.5 border border-dashed border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                  >
                    + {t}
                  </button>
                ))}
              <div className="inline-flex items-center border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                <input
                  type="text"
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCastTag(tagInput);
                    }
                  }}
                  placeholder="自定标签"
                  className="w-20 px-2 py-0.5 bg-transparent text-[11px] font-serif text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => addCastTag(tagInput)}
                  className="px-1.5 py-0.5 border-l border-[var(--card-border)] text-[var(--text-muted)] hover:text-[var(--accent)]"
                  title="添加标签"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Step 2: Method Switch */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="inline-flex border border-[var(--card-border)] divide-x divide-[var(--card-border)]">
            <button
              type="button"
              onClick={() => setMethod('coins')}
              className={`px-4 py-2 text-xs sm:text-sm font-serif font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                method === 'coins'
                  ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                  : 'bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              <Coins className="w-4 h-4" />
              <span>古法金钱课 · 开元通宝六掷</span>
            </button>
            <button
              type="button"
              onClick={() => setMethod('meihua')}
              className={`px-4 py-2 text-xs sm:text-sm font-serif font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                method === 'meihua'
                  ? 'bg-[var(--jade-solid)] text-[var(--accent-on-solid)]'
                  : 'bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>梅花易数 · 时辰与报数</span>
            </button>
          </div>
          <span className="text-[11px] font-serif text-[var(--text-subtle)]">
            成卦后自动留档于下方「案头占例簿」，一键入殿展开纳甲全盘
          </span>
        </div>

        {method === 'coins' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left (7 cols): Monumental 3D Bronze Coin Casting Desk with Impact Particles */}
            <div
              className={`lg:col-span-7 relative song-xuan-plaque p-5 sm:p-6 flex flex-col justify-between gap-6 transition-shadow ${
                latestToss?.isMoving ? 'song-moving-aura' : ''
              }`}
            >
              <YaoSublimationParticles ref={coinParticlesRef} />

              <div className="flex items-center justify-between border-b border-[var(--card-border-subtle)] pb-3 gap-2">
                <div>
                  <div className="text-xs font-serif font-bold text-[var(--accent)] tracking-[0.14em]">
                    【古法三钱掷卦案】
                  </div>
                  <p className="text-[11px] font-serif text-[var(--text-muted)] mt-0.5">
                    一背二字少阳（—）· 二背一字少阴（--）· 三背老阳（○动）· 三字老阴（×动）
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-[var(--text-muted)] tabular-nums shrink-0">
                  {coinTosses.length} / 6 爻
                </span>
              </div>

              {/* Three Large 3D SVG Square-Hole Bronze Coins with Synced Desk Impact Tremor */}
              <div
                key={`arena-${tossAnimKey}`}
                className={`py-5 flex items-center justify-center gap-5 sm:gap-9 ${
                  tossAnimKey > 0 ? 'song-desk-impact' : ''
                }`}
              >
                {[0, 1, 2].map(coinIdx => (
                  <KaiyuanBronzeCoinSvg
                    key={coinIdx}
                    isBack={latestToss ? latestToss.coins[coinIdx] : coinIdx === 1}
                    animKey={tossAnimKey}
                    delayMs={coinIdx * 75}
                    isMovingHighlight={Boolean(latestToss?.isMoving)}
                    placeholder={!latestToss}
                  />
                ))}
              </div>

              {/* Latest Toss Verdict Strip */}
              <div
                className={`border px-4 py-2.5 text-center font-serif transition-colors ${
                  latestToss?.isMoving
                    ? 'border-[var(--accent)] bg-[var(--accent-light)]'
                    : 'border-[var(--card-border)] bg-[var(--card-bg)]'
                }`}
              >
                {latestToss ? (
                  <div className="flex items-center justify-center flex-wrap gap-2 text-xs sm:text-sm">
                    <span className="text-[var(--text-muted)]">
                      方才掷得第 {coinTosses.length} 爻（{YAO_POS_LABELS[coinTosses.length - 1]}）：
                    </span>
                    <span
                      className={`font-bold ${
                        latestToss.isMoving ? 'text-[var(--accent)]' : 'text-[var(--text-main)]'
                      }`}
                    >
                      {latestToss.label}
                      {latestToss.isMoving ? ' · 老变激荡（动爻）' : ' · 少静安稳'}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-[var(--text-subtle)]">
                    凝神静气，由初爻自下而上连掷六次，或点击一键连掷听铜钱落盘生卦
                  </span>
                )}
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isCascading}
                    onClick={handleSingleCoinToss}
                    className="px-5 py-2.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] disabled:opacity-50 text-[var(--accent-on-solid)] text-xs sm:text-sm font-serif font-bold transition-colors whitespace-nowrap"
                  >
                    {coinTosses.length >= 6
                      ? '重起初爻再掷'
                      : `掷第 ${coinTosses.length + 1} 爻（${YAO_POS_LABELS[coinTosses.length]}）`}
                  </button>
                  <button
                    type="button"
                    disabled={isCascading}
                    onClick={handleCascadeSixToss}
                    className="px-4 py-2.5 border border-[var(--accent)] bg-[var(--card-bg)] hover:bg-[var(--accent-solid)] text-[var(--accent)] hover:text-[var(--accent-on-solid)] disabled:opacity-50 text-xs sm:text-sm font-serif font-bold transition-colors whitespace-nowrap"
                  >
                    {isCascading ? '铜钱连掷中...' : '一键连掷六爻'}
                  </button>
                </div>

                {coinTosses.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetCoins}
                    className="px-3 py-2 border border-[var(--card-border)] bg-[var(--card-bg)] text-xs font-serif text-[var(--text-muted)] hover:text-[var(--accent)] hover:border-[var(--accent)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>清空重掷</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right (5 cols): Live Growing Six-Yao Tower (自下而上生发) */}
            <div className="lg:col-span-5 relative border border-[var(--card-border)] bg-[var(--card-bg)] p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between border-b border-[var(--card-border-subtle)] pb-2.5">
                <span className="text-xs font-serif font-bold text-[var(--text-main)] tracking-[0.12em]">
                  【六爻自下而上生发塔】
                </span>
                <span className="text-[11px] font-serif text-[var(--text-subtle)]">
                  上爻顶 · 初爻底
                </span>
              </div>

              <div className="relative space-y-2 py-1">
                <YaoSublimationParticles ref={towerParticlesRef} />
                {[5, 4, 3, 2, 1, 0].map(yaoIdx => {
                  const res = coinTosses[yaoIdx];
                  const isNextTarget = coinTosses.length === yaoIdx && !isCascading;
                  return (
                    <div
                      key={yaoIdx}
                      className={`px-3 py-2 border flex items-center gap-3 ${
                        res
                          ? res.isMoving
                            ? 'border-[var(--accent)] bg-[var(--accent-light)] song-yao-emerge'
                            : 'border-[var(--card-border)] bg-[var(--bg-surface-soft)] song-yao-emerge'
                          : isNextTarget
                          ? 'border-dashed border-[var(--accent)] bg-[var(--bg-surface-soft)]'
                          : 'border-[var(--card-border-subtle)] bg-[var(--card-bg)]'
                      }`}
                    >
                      <span className="w-9 text-[11px] font-serif font-bold text-[var(--text-muted)] shrink-0">
                        {YAO_POS_LABELS[yaoIdx]}
                      </span>

                      <div className="flex-1 flex items-center gap-2">
                        {res ? (
                          res.bit === 1 ? (
                            <span
                              className={`h-3 w-full block ${
                                res.isMoving
                                  ? 'bg-[var(--yao-moving)] song-yao-sweep-bar'
                                  : 'bg-[var(--yao-yang)]'
                              }`}
                            />
                          ) : (
                            <>
                              <span
                                className={`h-3 flex-1 block ${
                                  res.isMoving
                                    ? 'bg-[var(--yao-moving)] song-yao-sweep-bar'
                                    : 'bg-[var(--yao-yin)]'
                                }`}
                              />
                              <span className="w-5 shrink-0" />
                              <span
                                className={`h-3 flex-1 block ${
                                  res.isMoving
                                    ? 'bg-[var(--yao-moving)] song-yao-sweep-bar'
                                    : 'bg-[var(--yao-yin)]'
                                }`}
                              />
                            </>
                          )
                        ) : (
                          <span className="h-[1px] w-full border-b border-dashed border-[var(--card-border)]" />
                        )}
                      </div>

                      <div className="w-24 text-right text-[11px] font-serif shrink-0">
                        {res ? (
                          <span
                            className={`font-bold ${
                              res.isMoving ? 'text-[var(--accent)]' : 'text-[var(--text-main)]'
                            }`}
                          >
                            {res.label}
                          </span>
                        ) : (
                          <span className="text-[var(--text-subtle)]">
                            {isNextTarget ? '待掷此爻' : '虚位以待'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Formed Hexagram CTA */}
              {coinFormed ? (
                <div className="border-t border-[var(--card-border)] pt-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs font-serif">
                    <div>
                      <span className="text-[var(--text-muted)]">已成卦象：</span>
                      <span className="font-bold text-[var(--text-main)] text-sm">
                        {coinFormed.baseHex.symbol} {coinFormed.baseHex.name}
                      </span>
                      {coinFormed.changedHex && (
                        <span className="text-[var(--accent)] font-bold">
                          {' '}
                          → {coinFormed.changedHex.symbol} {coinFormed.changedHex.name}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleEnterCoinReading}
                    className="w-full py-2.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs sm:text-sm font-serif font-bold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>入殿解卦 · 展开纳甲与动变全盘</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="border-t border-[var(--card-border-subtle)] pt-3 text-[11px] font-serif text-[var(--text-subtle)] text-center">
                  满六爻后即刻展开本卦纳甲六亲世应，并可一键入殿深研
                </div>
              )}
            </div>

            {/* Instant Najia Quick-Glance Table right below the casting desk once 6 lines are formed */}
            {coinFormed && (
              <div className="lg:col-span-12">
                <InstantNajiaStrip
                  baseHex={coinFormed.baseHex}
                  changedHex={coinFormed.changedHex}
                  movingYaos={coinFormed.movings}
                />
              </div>
            )}
          </div>
        ) : (
          /* Meihua Yishu Studio */
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Time Cast Card */}
              <div className="lg:col-span-5 song-xuan-plaque p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-serif font-bold text-[var(--jade)] tracking-[0.12em]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>【此刻天时起卦】</span>
                  </div>
                  <p className="text-xs font-serif text-[var(--text-muted)] leading-relaxed">
                    依邵康节《梅花易数》年月日时加总除八取上下卦、除六取动爻，应心动念即刻起局。
                  </p>
                  <div className="px-3 py-2 border border-[var(--card-border)] bg-[var(--card-bg)] text-xs font-serif font-bold text-[var(--text-main)]">
                    当下干支农历：{liveClockLabel}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleMeihuaTime}
                  className="w-full py-2.5 bg-[var(--jade-solid)] hover:opacity-90 text-[var(--accent-on-solid)] text-xs sm:text-sm font-serif font-bold inline-flex items-center justify-center gap-2 transition-opacity"
                >
                  <Clock className="w-4 h-4" />
                  <span>以当前真实时辰起梅花卦</span>
                </button>
              </div>

              {/* Number Cast Card */}
              <div className="lg:col-span-7 border border-[var(--card-border)] bg-[var(--card-bg)] p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-serif font-bold text-[var(--accent)] tracking-[0.12em]">
                    <Hash className="w-3.5 h-3.5" />
                    <span>【静心报数起卦】</span>
                  </div>
                  <p className="text-xs font-serif text-[var(--text-muted)] leading-relaxed">
                    先天八卦数：1乾 2兑 3离 4震 5巽 6坎 7艮 8坤。任取眼前所见二至三个自然数成卦。
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-serif font-bold text-[var(--text-muted)] mb-1">
                      上卦数（外）
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="999"
                      value={meihuaNumA}
                      onChange={e => setMeihuaNumA(e.target.value)}
                      className="w-full px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-sm font-mono font-bold text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-serif font-bold text-[var(--text-muted)] mb-1">
                      下卦数（内）
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="999"
                      value={meihuaNumB}
                      onChange={e => setMeihuaNumB(e.target.value)}
                      className="w-full px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-sm font-mono font-bold text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-serif font-bold text-[var(--text-muted)] mb-1">
                      动数（留空求和）
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="999"
                      placeholder="自动求和"
                      value={meihuaNumC}
                      onChange={e => setMeihuaNumC(e.target.value)}
                      className="w-full px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-sm font-mono text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleMeihuaNumbers}
                  className="w-full py-2.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs sm:text-sm font-serif font-bold transition-colors"
                >
                  依先天数成卦并推体用生克
                </button>
              </div>
            </div>

            {/* Visual Ti-Yong Five-Element Diagram when Meihua is cast */}
            {meihuaReading && (
              <div className="border-2 border-double border-[var(--accent-border)] bg-[var(--bg-surface-soft)] p-5 space-y-4 song-yao-emerge">
                <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--card-border)] pb-3">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">体用生克图解</span>
                    <span className="text-xs font-serif font-bold text-[var(--text-main)]">
                      {meihuaReading.sourceLabel}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 text-xs font-serif font-bold border bg-[var(--card-bg)] ${
                      meihuaReading.verdictTone === 'auspicious'
                        ? 'border-[var(--jade)] text-[var(--jade)]'
                        : meihuaReading.verdictTone === 'caution'
                        ? 'border-[var(--accent)] text-[var(--accent)]'
                        : 'border-[var(--gold)] text-[var(--gold)]'
                    }`}
                  >
                    {meihuaReading.verdictTitle}
                  </span>
                </div>

                {/* 3-Node Visual Flow */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
                  <div className="border border-[var(--jade)] bg-[var(--card-bg)] p-3.5 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-serif font-bold text-[var(--jade)]">
                        体卦（静 · 代表自身）
                      </div>
                      <div className="text-base font-serif font-bold text-[var(--text-main)] mt-0.5">
                        {tiMeta?.glyph} {meihuaReading.tiTrigram}
                      </div>
                    </div>
                    <span className="w-9 h-9 border border-[var(--jade)] text-[var(--jade)] font-serif font-bold text-sm flex items-center justify-center bg-[var(--jade-soft)]">
                      {meihuaReading.tiElement}
                    </span>
                  </div>

                  <div className="border border-[var(--accent)] bg-[var(--card-bg)] p-3.5 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-serif font-bold text-[var(--accent)]">
                        用卦（动 · 代表所占之事）
                      </div>
                      <div className="text-base font-serif font-bold text-[var(--text-main)] mt-0.5">
                        {yongMeta?.glyph} {meihuaReading.yongTrigram}
                      </div>
                    </div>
                    <span className="w-9 h-9 border border-[var(--accent)] text-[var(--accent)] font-serif font-bold text-sm flex items-center justify-center bg-[var(--accent-light)]">
                      {meihuaReading.yongElement}
                    </span>
                  </div>

                  <div className="border border-[var(--card-border)] bg-[var(--card-bg)] p-3.5 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-serif font-bold text-[var(--text-muted)]">
                        变卦归宿（动第 {meihuaReading.movingYaoIdx + 1} 爻）
                      </div>
                      <div className="text-base font-serif font-bold text-[var(--text-main)] mt-0.5">
                        {meihuaReading.baseHex.name} → {meihuaReading.changedHex.name}
                      </div>
                    </div>
                    <span className="w-9 h-9 border border-[var(--card-border)] text-[var(--text-main)] font-serif font-bold text-sm flex items-center justify-center bg-[var(--bg-surface-soft)]">
                      {meihuaReading.changedYongElement}
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm font-serif text-[var(--text-main)] leading-relaxed">
                  {meihuaReading.verdictDetail}
                </p>

                <InstantNajiaStrip
                  baseHex={meihuaReading.baseHex}
                  changedHex={meihuaReading.changedHex}
                  movingYaos={[meihuaReading.movingYaoIdx]}
                />

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleEnterMeihuaReading}
                    className="px-5 py-2.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs sm:text-sm font-serif font-bold inline-flex items-center gap-2 transition-colors"
                  >
                    <span>入殿解卦 · 展开本互之三联与纳甲全盘</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Local Divination Archive, Tags & Retrospective Review Cabinet */}
      <DivinationArchivePanel onReplayRecord={handleReplayRecord} />
    </div>
  );
};
