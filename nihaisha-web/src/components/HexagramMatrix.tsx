import React, { useState, useMemo, useEffect } from 'react';
import { hexagramsData, Hexagram } from '../data/hexagrams';
import {
  EIGHT_PALACES_CONFIG,
  getHexLines,
  findHexByLines,
  buildHexagramNajia,
  tossThreeCoins,
  castMeihuaByTime,
  castMeihuaByNumbers,
  CoinTossResult,
  MeihuaReading,
} from '../utils/ichingEngine';
import { PageHeader } from './PageHeader';
import { MobileBackBar } from './MobileBackBar';
import { BookmarkButton } from './BookmarkButton';
import { ClassicRecitationBar } from './ClassicRecitationBar';
import { TabId, RecentStudyItem, recordRecentStudyItem } from '../utils/navigation';
import {
  Compass,
  Search,
  Sparkles,
  Copy,
  Check,
  BookOpen,
  ArrowRight,
  RotateCcw,
  Coins,
  Clock,
  Layers,
} from 'lucide-react';

const YAO_POS_LABELS = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

const MiniYaoGlyph: React.FC<{ lines: number[]; movingSet?: Set<number> }> = ({
  lines,
  movingSet,
}) => (
  <div className="w-8 flex flex-col gap-[2px] shrink-0" aria-hidden="true">
    {[5, 4, 3, 2, 1, 0].map(idx => {
      const isMoving = movingSet?.has(idx);
      return lines[idx] === 1 ? (
        <span
          key={idx}
          className={`h-[2.5px] w-full block ${
            isMoving ? 'bg-[#A6281D]' : 'bg-[var(--text-main)]'
          }`}
        />
      ) : (
        <span key={idx} className="h-[2.5px] w-full flex items-center gap-[3px]">
          <span
            className={`h-full flex-1 block ${
              isMoving ? 'bg-[#A6281D]' : 'bg-[var(--text-muted)]'
            }`}
          />
          <span
            className={`h-full flex-1 block ${
              isMoving ? 'bg-[#A6281D]' : 'bg-[var(--text-muted)]'
            }`}
          />
        </span>
      );
    })}
  </div>
);

const SongCoinGlyph: React.FC<{ isBack: boolean }> = ({ isBack }) => (
  <span
    className={`w-7 h-7 rounded-full border-2 inline-flex items-center justify-center text-[10px] font-serif font-bold select-none ${
      isBack
        ? 'border-[#A6281D] bg-[#F4EBD9] text-[#A6281D]'
        : 'border-[#6B5644] bg-[#EFE4CE] text-[#2A2016]'
    }`}
    title={isBack ? '背（花 · 阳面）' : '字（开元 · 阴面）'}
  >
    {isBack ? '背' : '字'}
  </span>
);

const findHexById = (itemId?: string): Hexagram | undefined => {
  if (!itemId) return undefined;
  return hexagramsData.find(h => String(h.num) === itemId || h.name === itemId);
};

interface HexagramMatrixProps {
  initialItemId?: string;
  onNavigate?: (tab: TabId, itemId?: string, meta?: Omit<RecentStudyItem, 'timestamp'>) => void;
}

export const HexagramMatrix: React.FC<HexagramMatrixProps> = ({ initialItemId, onNavigate }) => {
  const [selectedHex, setSelectedHex] = useState<Hexagram>(
    () => findHexById(initialItemId) || hexagramsData[0]
  );
  // Multi-moving-line support (0..5 indices) without overwriting base hexagram
  const [movingYaos, setMovingYaos] = useState<number[]>([]);
  const [yaoViewMode, setYaoViewMode] = useState<'najia' | 'yili'>('najia');
  const [query, setQuery] = useState('');
  const [activePalace, setActivePalace] = useState('all');
  const [copied, setCopied] = useState(false);
  const [mobilePane, setMobilePane] = useState<'list' | 'detail'>(() =>
    initialItemId ? 'detail' : 'list'
  );

  // Divination Studio State (金钱课 / 梅花易数)
  const [showDivination, setShowDivination] = useState(false);
  const [divMethod, setDivMethod] = useState<'coins' | 'meihua'>('coins');
  const [coinTosses, setCoinTosses] = useState<CoinTossResult[]>([]);
  const [meihuaNumA, setMeihuaNumA] = useState('5');
  const [meihuaNumB, setMeihuaNumB] = useState('8');
  const [meihuaNumC, setMeihuaNumC] = useState('');
  const [meihuaReading, setMeihuaReading] = useState<MeihuaReading | null>(null);
  const [castBanner, setCastBanner] = useState<string | null>(null);

  useEffect(() => {
    const found = findHexById(initialItemId);
    if (found) {
      setSelectedHex(found);
      setMovingYaos([]);
      setMeihuaReading(null);
      setCastBanner(null);
      setActivePalace('all');
      setQuery('');
      setMobilePane('detail');
    }
  }, [initialItemId]);

  const selectHexAndTrack = (hex: Hexagram, nextMoving: number[] = []) => {
    setSelectedHex(hex);
    setMovingYaos(nextMoving);
    setMobilePane('detail');
    recordRecentStudyItem({
      tab: 'hexagrams',
      itemId: String(hex.num),
      title: `${hex.symbol} ${hex.name} · 第${hex.num}卦`,
      subtitle: hex.niTianjiInsights,
      categoryLabel: '天纪易经',
    });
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
  const nuclearHex = useMemo(() => findHexByLines(nuclearLines) || selectedHex, [nuclearLines, selectedHex]);

  const changedLines = useMemo(() => {
    if (movingYaos.length === 0) return currentLines;
    return currentLines.map((bit, idx) => (movingSet.has(idx) ? (bit === 1 ? 0 : 1) : bit));
  }, [currentLines, movingYaos.length, movingSet]);

  const changedHex = useMemo(
    () => (movingYaos.length > 0 ? findHexByLines(changedLines) || selectedHex : null),
    [movingYaos.length, changedLines, selectedHex]
  );

  const relatedTransforms = useMemo(() => {
    const oppositeLines = currentLines.map(b => (b === 1 ? 0 : 1));
    const overturnedLines = [...currentLines].reverse();
    return [
      {
        tag: '互卦',
        note: '中爻藏机（事态演变过程）',
        hex: nuclearHex,
        lines: nuclearLines,
      },
      {
        tag: '错卦',
        note: '阴阳旁通（立场截然相反）',
        hex: findHexByLines(oppositeLines),
        lines: oppositeLines,
      },
      {
        tag: '综卦',
        note: '反覆易位（换位客观看待）',
        hex: findHexByLines(overturnedLines),
        lines: overturnedLines,
      },
    ];
  }, [currentLines, nuclearHex, nuclearLines]);

  const handleToggleMovingYao = (yaoIdx: number) => {
    setMeihuaReading(null);
    setCastBanner(null);
    setMovingYaos(prev =>
      prev.includes(yaoIdx) ? prev.filter(i => i !== yaoIdx) : [...prev, yaoIdx].sort((a, b) => a - b)
    );
  };

  // === Coin Divination Handlers ===
  const finalizeCoinCast = (tosses: CoinTossResult[]) => {
    const bits = tosses.map(t => t.bit);
    const movings = tosses
      .map((t, idx) => (t.isMoving ? idx : -1))
      .filter(idx => idx !== -1);
    const hex = findHexByLines(bits);
    if (hex) {
      setMeihuaReading(null);
      setCastBanner(
        `金钱课成卦 · 本卦「${hex.name}」${
          movings.length > 0
            ? `，动爻：${movings.map(i => YAO_POS_LABELS[i]).join('、')}`
            : '（六爻安静，以本卦卦辞断）'
        }`
      );
      selectHexAndTrack(hex, movings);
    }
  };

  const handleSingleCoinToss = () => {
    if (coinTosses.length >= 6) {
      const fresh = [tossThreeCoins()];
      setCoinTosses(fresh);
      return;
    }
    const next = [...coinTosses, tossThreeCoins()];
    setCoinTosses(next);
    if (next.length === 6) {
      finalizeCoinCast(next);
    }
  };

  const handleFullSixCoinToss = () => {
    const allSix = Array.from({ length: 6 }, () => tossThreeCoins());
    setCoinTosses(allSix);
    finalizeCoinCast(allSix);
  };

  // === Meihua Handlers ===
  const applyMeihuaReading = (reading: MeihuaReading | null) => {
    if (!reading) return;
    setMeihuaReading(reading);
    setCastBanner(reading.sourceLabel);
    selectHexAndTrack(reading.baseHex, [reading.movingYaoIdx]);
  };

  const handleMeihuaTime = () => {
    applyMeihuaReading(castMeihuaByTime(new Date()));
  };

  const handleMeihuaNumbers = () => {
    const a = parseInt(meihuaNumA, 10) || 1;
    const b = parseInt(meihuaNumB, 10) || 1;
    const c = parseInt(meihuaNumC, 10) || 0;
    applyMeihuaReading(castMeihuaByNumbers(a, b, c));
  };

  const filteredHex = useMemo(() => {
    return hexagramsData.filter(h => {
      if (activePalace !== 'all') {
        const pal = EIGHT_PALACES_CONFIG.find(p => p.id === activePalace);
        if (pal && pal.range && !pal.range.includes(h.num)) {
          return false;
        }
      }
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        h.name.toLowerCase().includes(q) ||
        h.pinyin.toLowerCase().includes(q) ||
        h.divinationKey.toLowerCase().includes(q) ||
        h.judgment.toLowerCase().includes(q)
      );
    });
  }, [activePalace, query]);

  const handleCopyHex = () => {
    const triadNote = changedHex
      ? `\n【变卦推演】本卦「${selectedHex.name}」→ 互卦「${nuclearHex.name}」→ 之卦「${changedHex.name}」（动爻：${movingYaos.map(i => YAO_POS_LABELS[i]).join('、')}）`
      : '';
    const text = `【第${selectedHex.num}卦】${selectedHex.name} (${selectedHex.symbol}) · ${najia.palaceLabel} ${najia.rankLabel}${triadNote}\n【卦辞】${selectedHex.judgment}\n【大象】${selectedHex.image}\n【人间道】${selectedHex.niTianjiInsights}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <PageHeader
        icon={Compass}
        badgeText="天时象数 · 64 卦变爻台"
        badgeSubtext="京房纳甲装卦 · 金钱课与梅花易数 · 本互之三联"
        title="易经六十四卦纳甲变爻与起卦推演台"
        description="完整集成京房八宫纳甲世应六亲六神、古法三枚铜钱金钱课、梅花易数时辰/报数起卦，以及多动爻「本卦→互卦→之卦」并排推演。"
        rightAction={
          <button
            type="button"
            onClick={() => setShowDivination(prev => !prev)}
            className={`px-3 py-1.5 border text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              showDivination
                ? 'bg-[#A6281D] text-[#FBF6EB] border-[#A6281D]'
                : 'bg-[#FBF6EB] text-[#A6281D] border-[#A6281D]/55 hover:bg-[#A6281D] hover:text-[#FBF6EB]'
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            <span>{showDivination ? '收起起卦仪轨' : '起卦仪轨 · 金钱/梅花'}</span>
          </button>
        }
      />

      {/* Collapsible Divination Studio (金钱课 / 梅花易数) */}
      {showDivination && (
        <section className="song-sheet p-5 sm:p-6 mb-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[#E8DBC5] pb-3">
            <div className="flex items-center gap-2">
              <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">诚心起卦</span>
              <div className="inline-flex border border-[#D8C6A8] divide-x divide-[#D8C6A8]">
                <button
                  type="button"
                  onClick={() => setDivMethod('coins')}
                  className={`px-3 py-1 text-xs font-serif font-bold transition-colors ${
                    divMethod === 'coins'
                      ? 'bg-[#A6281D] text-[#FBF6EB]'
                      : 'bg-[#FBF6EB] text-[#6B5644] hover:text-[#2A2016]'
                  }`}
                >
                  古法金钱课（六掷铜钱）
                </button>
                <button
                  type="button"
                  onClick={() => setDivMethod('meihua')}
                  className={`px-3 py-1 text-xs font-serif font-bold transition-colors ${
                    divMethod === 'meihua'
                      ? 'bg-[#A6281D] text-[#FBF6EB]'
                      : 'bg-[#FBF6EB] text-[#6B5644] hover:text-[#2A2016]'
                  }`}
                >
                  梅花易数（时辰 / 报数）
                </button>
              </div>
            </div>
            <span className="text-[11px] font-serif text-[#8A7662]">
              不动不占，不因事不占 · 摇成即刻同步下方纳甲变爻台
            </span>
          </div>

          {divMethod === 'coins' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-5 space-y-3">
                <p className="text-xs font-serif text-[#6B5644] leading-relaxed">
                  依《卜筮正宗》古法，自初爻至上爻连掷六次三枚铜钱：一背二字为少阳、二背一字为少阴、三背为老阳（○动）、三字为老阴（×动）。
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSingleCoinToss}
                    className="px-4 py-2 bg-[#A6281D] hover:bg-[#8F2016] text-[#FBF6EB] text-xs font-serif font-bold transition-colors"
                  >
                    {coinTosses.length >= 6
                      ? '重新起第一爻'
                      : `掷第 ${coinTosses.length + 1} 爻（${YAO_POS_LABELS[coinTosses.length]}）`}
                  </button>
                  <button
                    type="button"
                    onClick={handleFullSixCoinToss}
                    className="px-3.5 py-2 border border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D] text-xs font-serif font-bold text-[#2A2016] hover:text-[#A6281D] transition-colors"
                  >
                    一键连掷六爻成卦
                  </button>
                  {coinTosses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCoinTosses([])}
                      className="p-2 border border-[#D8C6A8] text-[#6B5644] hover:text-[#A6281D] hover:border-[#A6281D]"
                      title="清空铜钱记录"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* 6-Toss Display (Top = 上爻 .. Bottom = 初爻) */}
              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[5, 4, 3, 2, 1, 0].map(idx => {
                  const res = coinTosses[idx];
                  return (
                    <div
                      key={idx}
                      className={`p-2.5 border text-xs font-serif space-y-1.5 ${
                        res?.isMoving
                          ? 'border-[#A6281D]/60 bg-[#F4EBD9]'
                          : 'border-[#E8DBC5] bg-[#FBF6EB]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#6B5644]">{YAO_POS_LABELS[idx]}</span>
                        <span
                          className={`font-bold ${
                            res?.isMoving ? 'text-[#A6281D]' : 'text-[#2A2016]'
                          }`}
                        >
                          {res ? res.label : '待掷'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {res ? (
                          res.coins.map((c, ci) => <SongCoinGlyph key={ci} isBack={c} />)
                        ) : (
                          <span className="text-[11px] text-[#8A7662] py-1">···</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-5 space-y-2.5">
                <p className="text-xs font-serif text-[#6B5644] leading-relaxed">
                  依邵康节《梅花易数》先天八卦数（1乾2兑3离4震5巽6坎7艮8坤），支持按当下真实农历时辰一键起卦，或静心默念所问之事任报二至三个数成卦。
                </p>
                <button
                  type="button"
                  onClick={handleMeihuaTime}
                  className="px-4 py-2 bg-[#2C6A4F] hover:opacity-90 text-[#FBF6EB] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-opacity"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>以当前真实时辰起梅花卦</span>
                </button>
              </div>

              <div className="lg:col-span-7 flex flex-wrap items-end gap-3 border-t lg:border-t-0 lg:border-l border-[#E8DBC5] pt-3 lg:pt-0 lg:pl-5">
                <div>
                  <label className="block text-[11px] font-serif font-bold text-[#6B5644] mb-1">
                    上卦数
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="999"
                    value={meihuaNumA}
                    onChange={e => setMeihuaNumA(e.target.value)}
                    className="w-20 px-2.5 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] text-xs font-mono font-bold text-[#2A2016] focus:outline-none focus:border-[#A6281D]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-serif font-bold text-[#6B5644] mb-1">
                    下卦数
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="999"
                    value={meihuaNumB}
                    onChange={e => setMeihuaNumB(e.target.value)}
                    className="w-20 px-2.5 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] text-xs font-mono font-bold text-[#2A2016] focus:outline-none focus:border-[#A6281D]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-serif font-bold text-[#6B5644] mb-1">
                    动数（可选）
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="999"
                    placeholder="留空求和"
                    value={meihuaNumC}
                    onChange={e => setMeihuaNumC(e.target.value)}
                    className="w-24 px-2.5 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] text-xs font-mono text-[#2A2016] focus:outline-none focus:border-[#A6281D]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleMeihuaNumbers}
                  className="px-4 py-1.5 bg-[#A6281D] hover:bg-[#8F2016] text-[#FBF6EB] text-xs font-serif font-bold transition-colors"
                >
                  按数成卦
                </button>
              </div>
            </div>
          )}

          {/* Meihua Ti-Yong Verdict Strip */}
          {meihuaReading && (
            <div className="border border-[#D8C6A8] bg-[#F4EBD9]/75 p-3.5 space-y-1 text-xs font-serif">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-bold text-[#A6281D]">
                  梅花体用生克断：{meihuaReading.verdictTitle}
                </span>
                <span className="text-[11px] text-[#6B5644]">{meihuaReading.sourceLabel}</span>
              </div>
              <p className="text-[#2A2016] leading-relaxed">{meihuaReading.verdictDetail}</p>
            </div>
          )}
        </section>
      )}

      {/* Hairlined Eight Palaces Filter */}
      <div
        className={`${
          mobilePane === 'detail' ? 'hidden lg:flex' : 'flex'
        } items-center gap-5 mb-6 border-b border-[#D8C6A8] overflow-x-auto no-scrollbar`}
      >
        {EIGHT_PALACES_CONFIG.map(p => (
          <button
            key={p.id}
            onClick={() => setActivePalace(p.id)}
            className={`py-2.5 text-xs sm:text-sm font-serif whitespace-nowrap transition-colors border-b-2 -mb-[1px] ${
              activePalace === p.id
                ? 'border-[#A6281D] text-[#A6281D] font-bold'
                : 'border-transparent text-[#6B5644] hover:text-[#2A2016]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Mobile Back Bar */}
      {mobilePane === 'detail' && (
        <MobileBackBar
          onBack={() => setMobilePane('list')}
          backLabel={`返回六十四卦 (${filteredHex.length})`}
          currentTitle={`${selectedHex.symbol} ${selectedHex.name}`}
          meta={`第 ${selectedHex.num} 卦`}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Woodblock 64-Hexagram Hairlined Matrix (5 cols) */}
        <aside
          className={`${
            mobilePane === 'detail' ? 'hidden lg:block' : 'block'
          } lg:col-span-5 lg:border-r lg:border-[#D8C6A8] lg:pr-6 space-y-3`}
        >
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8A7662]" />
            <input
              type="text"
              placeholder="搜索卦名、卦象或处世指引 (如: 乾为天、泰、既济)..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#FBF6EB] border border-[#D8C6A8] text-xs sm:text-sm text-[#2A2016] focus:outline-none focus:border-[#A6281D]"
            />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 border-t border-l border-[#D8C6A8] lg:max-h-[600px] lg:overflow-y-auto custom-scrollbar">
            {filteredHex.map(h => {
              const isSelected = selectedHex.num === h.num;
              return (
                <button
                  key={h.num}
                  type="button"
                  onClick={() => {
                    setMeihuaReading(null);
                    setCastBanner(null);
                    selectHexAndTrack(h, []);
                  }}
                  className={`p-3 border-r border-b border-[#D8C6A8] text-center transition-colors ${
                    isSelected
                      ? 'bg-[#A6281D]/[0.07] text-[#A6281D]'
                      : 'bg-[#FBF6EB]/55 hover:bg-[#FBF6EB] text-[#2A2016]'
                  }`}
                >
                  <div className="text-2xl leading-none mb-1">{h.symbol}</div>
                  <div
                    className={`font-serif text-xs sm:text-sm truncate ${
                      isSelected ? 'font-bold text-[#A6281D]' : 'font-bold text-[#2A2016]'
                    }`}
                  >
                    {h.name}
                  </div>
                  <div className="text-[10px] text-[#8A7662] mt-0.5 font-mono tabular-nums">
                    第 {h.num} 卦
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Column: Song-Edition Hexagram Monograph + Najia & Multi-Yao Workbench (7 cols) */}
        <div
          className={`${
            mobilePane === 'list' ? 'hidden lg:block' : 'block'
          } lg:col-span-7 lg:sticky lg:top-[76px]`}
        >
          <article className="song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-6">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[#8A7662] opacity-60 select-none pointer-events-none"
            >
              天纪易经六十四卦 · 第{selectedHex.num}卦
            </div>

            {castBanner && (
              <div className="px-3.5 py-2 border border-[#A6281D]/40 bg-[#F4EBD9]/75 text-xs font-serif text-[#A6281D] font-bold flex items-center justify-between gap-2">
                <span>{castBanner}</span>
                <button
                  type="button"
                  onClick={() => {
                    setCastBanner(null);
                    setMeihuaReading(null);
                  }}
                  className="text-[11px] text-[#6B5644] hover:text-[#A6281D] font-normal shrink-0"
                >
                  隐藏
                </button>
              </div>
            )}

            <header className="border-b border-[#D8C6A8] pb-4 flex items-start justify-between flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="text-3xl font-serif leading-none text-[#2A2016]">
                    {selectedHex.symbol}
                  </span>
                  <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#2A2016] tracking-tight leading-snug">
                    {selectedHex.name}
                  </h3>
                  <span className="vermilion-stamp font-mono">第 {selectedHex.num} 卦</span>
                </div>
                <div className="text-xs text-[#6B5644] mt-1.5 font-serif flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>
                    上卦：{selectedHex.upperTrigram} · 下卦：{selectedHex.lowerTrigram}
                  </span>
                  <span className="text-[#2C6A4F] font-semibold">
                    · {najia.palaceLabel}（{najia.palaceElement}）· {najia.rankLabel}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <BookmarkButton
                  tab="hexagrams"
                  itemId={String(selectedHex.num)}
                  title={`${selectedHex.symbol} ${selectedHex.name} · 第${selectedHex.num}卦`}
                  subtitle={selectedHex.niTianjiInsights}
                  categoryLabel="天纪易经"
                />
                <button
                  onClick={handleCopyHex}
                  className="px-2.5 py-1.5 border border-[#D8C6A8] text-xs font-serif font-medium text-[#6B5644] hover:border-[#A6281D] hover:text-[#A6281D] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#2C6A4F]" />
                      <span className="text-[#2C6A4F]">已复制</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>复制</span>
                    </>
                  )}
                </button>
              </div>
            </header>

            {/* Interactive 6-Yao Najia & Multi-Moving-Line Workbench */}
            <section className="border-y border-[#D8C6A8] py-4 space-y-4 mr-0 xl:mr-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-serif font-bold text-[#A6281D] tracking-[0.12em]">
                    【六爻纳甲与互动变爻台】
                  </span>
                  <div className="inline-flex border border-[#D8C6A8] divide-x divide-[#D8C6A8] text-[11px] font-serif">
                    <button
                      type="button"
                      onClick={() => setYaoViewMode('najia')}
                      className={`px-2 py-0.5 transition-colors ${
                        yaoViewMode === 'najia'
                          ? 'bg-[#2C6A4F] text-[#FBF6EB] font-bold'
                          : 'bg-[#FBF6EB] text-[#6B5644] hover:text-[#2A2016]'
                      }`}
                    >
                      纳甲全盘（{najia.todayDayGanzhi}日）
                    </button>
                    <button
                      type="button"
                      onClick={() => setYaoViewMode('yili')}
                      className={`px-2 py-0.5 transition-colors ${
                        yaoViewMode === 'yili'
                          ? 'bg-[#A6281D] text-[#FBF6EB] font-bold'
                          : 'bg-[#FBF6EB] text-[#6B5644] hover:text-[#2A2016]'
                      }`}
                    >
                      周易位诀（中正/相应）
                    </button>
                  </div>
                </div>

                {movingYaos.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMovingYaos([]);
                      setMeihuaReading(null);
                    }}
                    className="text-xs font-serif text-[#A6281D] hover:underline font-medium"
                  >
                    清空动爻（{movingYaos.length}）
                  </button>
                )}
              </div>

              {/* 6-Yao Interactive Rows (Top = 上爻 .. Bottom = 初爻) */}
              <div className="space-y-1">
                {[5, 4, 3, 2, 1, 0].map(yaoIdx => {
                  const info = najia.lines[yaoIdx];
                  const isMoving = movingSet.has(yaoIdx);
                  const isCentralProper = info.isCentral && info.isProper;

                  return (
                    <button
                      key={yaoIdx}
                      type="button"
                      onClick={() => handleToggleMovingYao(yaoIdx)}
                      className={`w-full flex items-center gap-2 sm:gap-3 px-2.5 py-1.5 border transition-colors group text-left ${
                        isMoving
                          ? 'border-[#A6281D] bg-[#A6281D]/[0.06]'
                          : 'border-transparent hover:border-[#D8C6A8] hover:bg-[#F4EBD9]/40'
                      }`}
                      title={`点击标记/取消${info.classicalName}为动爻`}
                    >
                      {/* Left column: Six Beasts + Six Relations (Najia) OR Classical Yao Name (Yili) */}
                      {yaoViewMode === 'najia' ? (
                        <div className="w-32 sm:w-40 flex items-center gap-1.5 text-[11px] font-serif shrink-0">
                          <span className="text-[#8A7662] w-7">{info.sixBeast}</span>
                          <span className="font-bold text-[#2A2016] w-8">{info.sixRelation}</span>
                          <span className="font-mono text-[#6B5644]">
                            {info.stemBranch}
                            {info.element}
                          </span>
                        </div>
                      ) : (
                        <div className="w-24 sm:w-28 flex items-center gap-1.5 text-[11px] font-serif shrink-0">
                          <span className="font-bold text-[#2A2016] w-8">{info.classicalName}</span>
                          <span
                            className={`text-[10px] px-1 border ${
                              isCentralProper
                                ? 'border-[#A6281D]/60 text-[#A6281D] font-bold'
                                : info.isProper
                                ? 'border-[#2C6A4F]/45 text-[#2C6A4F]'
                                : 'border-[#D8C6A8] text-[#8A7662]'
                            }`}
                          >
                            {isCentralProper ? '中正' : info.isProper ? '当位' : '不当'}
                          </span>
                        </div>
                      )}

                      {/* Center: Yao Line Glyph */}
                      <div className="flex-1 flex items-center gap-2 min-w-[70px]">
                        {info.isYang ? (
                          <span
                            className={`h-2.5 w-full transition-colors ${
                              isMoving
                                ? 'bg-[#A6281D]'
                                : 'bg-[var(--text-main)] group-hover:bg-[#A6281D]'
                            }`}
                          />
                        ) : (
                          <>
                            <span
                              className={`h-2.5 flex-1 transition-colors ${
                                isMoving
                                  ? 'bg-[#A6281D]'
                                  : 'bg-[var(--text-muted)] group-hover:bg-[#A6281D]'
                              }`}
                            />
                            <span className="w-4 sm:w-5 shrink-0" />
                            <span
                              className={`h-2.5 flex-1 transition-colors ${
                                isMoving
                                  ? 'bg-[#A6281D]'
                                  : 'bg-[var(--text-muted)] group-hover:bg-[#A6281D]'
                              }`}
                            />
                          </>
                        )}
                      </div>

                      {/* Right column: Moving marker + Shi/Ying (Najia) OR Resonance + Xici (Yili) */}
                      {yaoViewMode === 'najia' ? (
                        <div className="w-20 sm:w-24 flex items-center justify-end gap-1.5 text-[11px] font-serif shrink-0">
                          {isMoving && (
                            <span className="font-bold text-[#A6281D]">
                              {info.isYang ? '○动' : '×动'}
                            </span>
                          )}
                          {info.roleMark ? (
                            <span
                              className={`px-1.5 py-0 border text-[10px] font-bold ${
                                info.roleMark === '世'
                                  ? 'border-[#A6281D] text-[#A6281D] bg-[#F4EBD9]'
                                  : 'border-[#2C6A4F] text-[#2C6A4F] bg-[#F4EBD9]'
                              }`}
                            >
                              {info.roleMark}
                            </span>
                          ) : (
                            <span className="text-[10px] text-[#8A7662]">{info.classicalName}</span>
                          )}
                        </div>
                      ) : (
                        <div className="w-36 sm:w-48 flex items-center justify-end gap-1.5 text-[10px] font-serif shrink-0">
                          {isMoving && (
                            <span className="font-bold text-[#A6281D]">
                              {info.isYang ? '○动' : '×动'}
                            </span>
                          )}
                          <span className={info.isResonant ? 'text-[#2C6A4F] font-semibold' : 'text-[#8A7662]'}>
                            {info.isResonant ? '有应' : '无应'}
                          </span>
                          <span className="hidden sm:inline text-[#6B5644] truncate">
                            {info.xiciNote.split('·')[1]?.trim()}
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="text-[11px] font-serif text-[#8A7662]">
                提示：点击任意一爻或多爻即可设为动爻（○老阳变阴 / ×老阴变阳），下方自动展开「本卦→互卦→之卦」三联推演。
              </div>

              {/* Side-by-Side Triad Comparison when Moving Lines are Active (本卦 → 互卦 → 之卦) */}
              {changedHex && (
                <div className="border border-[#A6281D]/45 bg-[#F4EBD9]/65 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2 text-xs font-serif">
                    <span className="font-bold text-[#A6281D] flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      <span>
                        本卦 → 互卦 → 之卦 · 三联并排推演（动爻：
                        {movingYaos.map(i => YAO_POS_LABELS[i]).join('、')}）
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => selectHexAndTrack(changedHex, [])}
                      className="text-[11px] font-bold text-[#2C6A4F] hover:underline"
                    >
                      切换主阅之卦「{changedHex.name}」→
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        step: '一 · 本卦（当下）',
                        hex: selectedHex,
                        lines: currentLines,
                        hlSet: movingSet,
                        isCurrent: true,
                      },
                      {
                        step: '二 · 互卦（过程）',
                        hex: nuclearHex,
                        lines: nuclearLines,
                        hlSet: undefined,
                        isCurrent: false,
                      },
                      {
                        step: '三 · 之卦（归宿）',
                        hex: changedHex,
                        lines: changedLines,
                        hlSet: movingSet,
                        isCurrent: false,
                      },
                    ].map(col => (
                      <button
                        key={col.step}
                        type="button"
                        onClick={() => {
                          if (!col.isCurrent) selectHexAndTrack(col.hex, []);
                        }}
                        className={`p-3 border text-left transition-colors flex items-start gap-2.5 ${
                          col.isCurrent
                            ? 'border-[#A6281D] bg-[#FBF6EB]'
                            : 'border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D]'
                        }`}
                      >
                        <MiniYaoGlyph lines={col.lines} movingSet={col.hlSet} />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="text-[10px] font-serif font-bold text-[#A6281D]">
                            {col.step}
                          </div>
                          <div className="text-xs font-serif font-bold text-[#2A2016] truncate">
                            {col.hex.symbol} {col.hex.name}
                          </div>
                          <p className="text-[10px] text-[#6B5644] line-clamp-2 leading-relaxed">
                            {col.hex.divinationKey}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Four-Hexagram Classical Transform Strip (互卦 / 错卦 / 综卦) */}
              <div className="pt-3 border-t border-[#E8DBC5] space-y-2">
                <div className="text-[11px] font-serif font-bold text-[#6B5644] tracking-wider">
                  易象结构推演（点击直达互卦 · 错卦 · 综卦）
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {relatedTransforms.map(item =>
                    item.hex ? (
                      <button
                        key={item.tag}
                        type="button"
                        onClick={() => {
                          setMeihuaReading(null);
                          setCastBanner(null);
                          selectHexAndTrack(item.hex!, []);
                        }}
                        className="p-2.5 border border-[#D8C6A8] bg-[#F4EBD9]/55 hover:border-[#A6281D] text-left transition-colors flex items-center gap-3 group"
                      >
                        <MiniYaoGlyph lines={item.lines} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-serif font-bold text-[#A6281D]">
                              {item.tag}
                            </span>
                            <span className="text-[10px] font-mono text-[#8A7662]">
                              #{item.hex.num}
                            </span>
                          </div>
                          <div className="text-xs font-serif font-bold text-[#2A2016] group-hover:text-[#A6281D] truncate mt-0.5">
                            {item.hex.name}
                          </div>
                          <div className="text-[10px] text-[#6B5644] truncate">{item.note}</div>
                        </div>
                      </button>
                    ) : null
                  )}
                </div>
              </div>
            </section>

            <div className="pr-0 xl:pr-5">
              <ClassicRecitationBar
                variant="reader"
                track={{
                  id: `hex-${selectedHex.num}`,
                  title: `${selectedHex.symbol} ${selectedHex.name}`,
                  source: `《易经 · 第 ${selectedHex.num} 卦》`,
                  speakerLabel: '易经卦象宣读',
                  text: `第${selectedHex.num}卦，${selectedHex.name}。卦辞：${selectedHex.judgment}。大象传：${selectedHex.image}。人间道心法：${selectedHex.niTianjiInsights}`,
                  keyPoints: [selectedHex.divinationKey],
                }}
              />
            </div>

            <section className="space-y-4 text-xs sm:text-sm pr-0 xl:pr-5">
              <div>
                <div className="text-xs font-bold text-[#6B5644] font-serif tracking-wider mb-1">
                  【卦辞 · 彖传】
                </div>
                <p className="text-[#2A2016] leading-relaxed font-serif">{selectedHex.judgment}</p>
              </div>
              <div className="pt-4 border-t border-[#E8DBC5]">
                <div className="text-xs font-bold text-[#6B5644] font-serif tracking-wider mb-1">
                  【大象传 · 君子以】
                </div>
                <p className="text-[#2A2016] leading-relaxed">{selectedHex.image}</p>
              </div>
            </section>

            <section className="song-marginalia-note space-y-1.5 mr-0 xl:mr-5">
              <div className="text-xs font-bold text-[#A6281D] flex items-center gap-1.5 font-serif tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>倪海厦《人间道》处世进退心法</span>
              </div>
              <p className="text-xs sm:text-sm text-[#2A2016] leading-relaxed font-serif">
                {selectedHex.niTianjiInsights}
              </p>
            </section>

            {onNavigate && (
              <footer className="pt-4 border-t border-[#E8DBC5] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-serif">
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
                  className="inline-flex items-center gap-1 text-[#A6281D] font-bold hover:underline"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>精读《天纪·人间道》</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('tianji_calc')}
                  className="inline-flex items-center gap-1 text-[#2A2016] hover:text-[#A6281D] transition-colors"
                >
                  <span>紫微四柱命卦排盘</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('fengshui')}
                  className="inline-flex items-center gap-1 text-[#2A2016] hover:text-[#A6281D] transition-colors"
                >
                  <span>阳宅九宫方位立极</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </footer>
            )}
          </article>
        </div>
      </div>
    </div>
  );
};
