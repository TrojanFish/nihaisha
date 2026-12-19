import React, { useEffect, useMemo, useState } from 'react';
import {
  bencaoHerbsData,
  CLASSIC_HERB_PAIRS,
  BencaoGrade,
  BencaoHerb,
} from '../data/bencaoHerbs';
import { formulasData } from '../data/formulas';
import { PageHeader } from './PageHeader';
import { MobileBackBar } from './MobileBackBar';
import { ReferenceTarget } from './ReferenceDrawer';
import { matchPinyinQuery } from '../utils/pinyin';
import { TabId, RecentStudyItem, recordRecentStudyItem } from '../utils/navigation';
import {
  Sprout,
  Search,
  ArrowUpRight,
  AlertTriangle,
  Columns2,
  BookOpen,
  Flame,
  Scale,
  ClipboardPlus,
  Check,
} from 'lucide-react';
import { HerbPharmacologyTooltip } from './HerbPharmacologyTooltip';
import { pinHerbToCase } from '../utils/clinicalCaseSession';

interface BencaoAtlasProps {
  initialItemId?: string;
  onNavigate?: (tab: TabId, itemId?: string, meta?: Omit<RecentStudyItem, 'timestamp'>) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
}

const NATURE_BUCKETS = [
  { id: 'all', label: '全部药性' },
  { id: 'hot', label: '大热 / 热 / 温' },
  { id: 'neutral', label: '平性' },
  { id: 'cold', label: '大寒 / 寒 / 微寒 / 凉' },
] as const;

function matchesNatureBucket(nature: string, bucket: (typeof NATURE_BUCKETS)[number]['id']): boolean {
  if (bucket === 'all') return true;
  if (bucket === 'hot') return nature === '大热' || nature === '热' || nature === '温' || nature === '微温';
  if (bucket === 'neutral') return nature === '平';
  return nature === '大寒' || nature === '寒' || nature === '微寒' || nature === '凉';
}

function getNatureToneClass(nature: string): string {
  if (nature === '大热' || nature === '热' || nature === '温' || nature === '微温') {
    return 'text-[var(--accent)] border-[var(--accent-border)] bg-[var(--accent-light)]';
  }
  if (nature === '平') {
    return 'text-[var(--gold)] border-[var(--gold)] bg-[var(--gold-soft)]';
  }
  return 'text-[var(--jade)] border-[var(--jade)] bg-[var(--jade-soft)]';
}

function resolveFormulaByName(name: string) {
  const clean = name.replace(/\s*\(.*?\)/g, '').trim();
  return formulasData.find(
    f => f.name === name || f.name.replace(/\s*\(.*?\)/g, '').trim() === clean
  );
}

export const BencaoAtlas: React.FC<BencaoAtlasProps> = ({
  initialItemId,
  onNavigate,
  onOpenReference,
}) => {
  const [viewMode, setViewMode] = useState<'herbs' | 'pairs'>('herbs');
  const [gradeFilter, setGradeFilter] = useState<'all' | BencaoGrade>('all');
  const [natureFilter, setNatureFilter] = useState<(typeof NATURE_BUCKETS)[number]['id']>('all');
  const [query, setQuery] = useState('');
  const [selectedHerb, setSelectedHerb] = useState<BencaoHerb>(() => {
    if (initialItemId) {
      const hit = bencaoHerbsData.find(
        h => h.id === initialItemId || h.name.includes(initialItemId)
      );
      if (hit) return hit;
    }
    return bencaoHerbsData[0];
  });
  const [mobilePane, setMobilePane] = useState<'list' | 'detail'>(() =>
    initialItemId ? 'detail' : 'list'
  );
  const [pinnedKey, setPinnedKey] = useState<string | null>(null);

  const handlePinSingleHerb = (herbName: string, sourceLabel: string, key: string) => {
    pinHerbToCase(herbName, 9, sourceLabel);
    setPinnedKey(key);
    window.setTimeout(() => setPinnedKey(prev => (prev === key ? null : prev)), 2000);
  };

  const handlePinHerbPair = (herbA: string, herbB: string, title: string, pairId: string) => {
    pinHerbToCase(herbA, 9, `药对·${title}`);
    pinHerbToCase(herbB, 9, `药对·${title}`);
    setPinnedKey(pairId);
    window.setTimeout(() => setPinnedKey(prev => (prev === pairId ? null : prev)), 2000);
  };

  useEffect(() => {
    if (!initialItemId) return;
    if (initialItemId === 'pairs') {
      setViewMode('pairs');
      return;
    }
    const hit = bencaoHerbsData.find(
      h => h.id === initialItemId || h.name.includes(initialItemId)
    );
    if (hit) {
      setViewMode('herbs');
      setSelectedHerb(hit);
      setMobilePane('detail');
    }
  }, [initialItemId]);

  const filteredHerbs = useMemo(() => {
    return bencaoHerbsData.filter(h => {
      if (gradeFilter !== 'all' && h.grade !== gradeFilter) return false;
      if (!matchesNatureBucket(h.nature, natureFilter)) return false;
      if (!query.trim()) return true;
      const haystack = `${h.name} ${h.alias || ''} ${h.flavors.join(' ')} ${h.meridians.join(' ')} ${h.shennongOriginal} ${h.niCommentary} ${h.relatedFormulas.join(' ')}`;
      return matchPinyinQuery(haystack, query);
    });
  }, [gradeFilter, natureFilter, query]);

  const gradeCounts = useMemo(
    () => ({
      all: bencaoHerbsData.length,
      上品: bencaoHerbsData.filter(h => h.grade === '上品').length,
      中品: bencaoHerbsData.filter(h => h.grade === '中品').length,
      下品: bencaoHerbsData.filter(h => h.grade === '下品').length,
    }),
    []
  );

  const handleSelectHerb = (herb: BencaoHerb) => {
    setSelectedHerb(herb);
    setMobilePane('detail');
    recordRecentStudyItem({
      tab: 'bencao',
      itemId: herb.id,
      title: `${herb.name} · ${herb.grade}`,
      subtitle: `${herb.nature} · ${herb.flavors.join('')} · 归${herb.meridians.join('')}经`,
      categoryLabel: '神农本草',
    });
  };

  const openFormula = (formulaName: string) => {
    const matched = resolveFormulaByName(formulaName);
    if (matched && onOpenReference) {
      onOpenReference({ type: 'formula', id: matched.id });
    } else if (matched && onNavigate) {
      onNavigate('matcher', matched.id);
    } else if (onNavigate) {
      onNavigate('matcher');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <PageHeader
        icon={Sprout}
        badgeText="神农本草"
        badgeSubtext="人纪第二卷 · 上中下三品药典与药对配伍"
        title="神农本草经 · 药典与药对配伍台"
        description="依《神农本草经》上中下三品、四气五味归经与倪师临床炮制心法编纂，收录经方核心本草与十六对黄金药对，直通伤寒金匮原方。"
        rightAction={
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex border border-[var(--card-border)] bg-[var(--card-bg)] divide-x divide-[var(--card-border)]">
              <button
                type="button"
                onClick={() => setViewMode('herbs')}
                className={`px-3.5 py-2 text-xs font-serif font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  viewMode === 'herbs'
                    ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
                }`}
              >
                <Sprout className="w-3.5 h-3.5" />
                <span>本经药典 ({bencaoHerbsData.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('pairs')}
                className={`px-3.5 py-2 text-xs font-serif font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  viewMode === 'pairs'
                    ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>经方药对 ({CLASSIC_HERB_PAIRS.length})</span>
              </button>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('reader', 'bencao')}
                className="px-3 py-2 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] hover:text-[var(--accent)] inline-flex items-center gap-1 whitespace-nowrap transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>读《本草》全文</span>
              </button>
            )}
          </div>
        }
      />

      {viewMode === 'herbs' ? (
        <div className="space-y-6">
          {/* Filter & Search Bar */}
          <section className="song-sheet p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Grade Segmented Tabs */}
              <div className="inline-flex flex-wrap border border-[var(--card-border)] bg-[var(--bg-surface-soft)] divide-x divide-[var(--card-border)]">
                {(['all', '上品', '中品', '下品'] as const).map(grade => (
                  <button
                    key={grade}
                    type="button"
                    onClick={() => setGradeFilter(grade)}
                    className={`px-3 py-1.5 text-xs font-serif whitespace-nowrap transition-colors ${
                      gradeFilter === grade
                        ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    {grade === 'all' ? '全部三品' : `${grade}·${grade === '上品' ? '养命' : grade === '中品' ? '养性' : '治病'}`}
                    <span className="ml-1 font-mono tabular-nums opacity-80">
                      ({gradeCounts[grade]})
                    </span>
                  </button>
                ))}
              </div>

              {/* Search Input */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-3.5 h-3.5 text-[var(--text-subtle)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="搜药名、拼音、归经或主治（如：生附子 / 石膏 / 泻心）"
                  className="w-full pl-9 pr-3 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-xs font-serif text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            {/* Nature Buckets */}
            <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-[var(--card-border-subtle)] text-xs font-serif">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[var(--text-subtle)] mr-1">四气寒热：</span>
                {NATURE_BUCKETS.map(b => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setNatureFilter(b.id)}
                    className={`px-2.5 py-1 border text-xs transition-colors whitespace-nowrap ${
                      natureFilter === b.id
                        ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)] font-bold'
                        : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-mono tabular-nums text-[var(--text-subtle)]">
                当前筛得 {filteredHerbs.length} 味本草
              </span>
            </div>
          </section>

          {/* 2-Column Editorial Layout: Left Herb List + Right Woodblock Monograph Sheet */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left List */}
            <aside
              className={`lg:col-span-4 border border-[var(--card-border)] bg-[var(--card-bg)] ${
                mobilePane === 'detail' ? 'hidden lg:block' : 'block'
              }`}
            >
              <div className="px-4 py-3 border-b border-[var(--card-border)] bg-[var(--bg-surface-soft)] flex items-center justify-between text-xs font-serif">
                <span className="font-bold text-[var(--text-main)]">本草目录</span>
                <span className="font-mono tabular-nums text-[var(--text-subtle)]">
                  {filteredHerbs.length} 味
                </span>
              </div>
              <div className="max-h-[680px] overflow-y-auto divide-y divide-[var(--card-border-subtle)]">
                {filteredHerbs.length === 0 ? (
                  <div className="p-6 text-center text-xs font-serif text-[var(--text-subtle)]">
                    未找到匹配的本草条目，请放宽筛查条件。
                  </div>
                ) : (
                  filteredHerbs.map(herb => {
                    const active = selectedHerb.id === herb.id;
                    return (
                      <button
                        key={herb.id}
                        type="button"
                        onClick={() => handleSelectHerb(herb)}
                        className={`w-full text-left px-4 py-3 transition-colors border-l-0 ${
                          active
                            ? 'bg-[var(--bg-surface-soft)]'
                            : 'bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-serif text-sm font-bold ${
                              active ? 'text-[var(--accent)]' : 'text-[var(--text-main)]'
                            }`}
                          >
                            {herb.name}
                          </span>
                          <span className="text-[11px] font-serif text-[var(--text-muted)] shrink-0">
                            {herb.grade} · {herb.nature}
                          </span>
                        </div>
                        <div className="text-[11px] font-serif text-[var(--text-subtle)] mt-1 truncate">
                          味{herb.flavors.join('')} · 归{herb.meridians.join('、')}经
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Right Detail Folio */}
            <article
              className={`lg:col-span-8 song-sheet p-5 sm:p-8 space-y-6 ${
                mobilePane === 'list' ? 'hidden lg:block' : 'block'
              }`}
            >
              <MobileBackBar
                onBack={() => setMobilePane('list')}
                backLabel="返回本草目录"
                currentTitle={selectedHerb.name}
                meta={`${selectedHerb.grade} · ${selectedHerb.nature}`}
              />

              {/* Header */}
              <div className="border-b border-[var(--card-border)] pb-4 space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="vermilion-stamp px-2 py-0.5 text-xs">
                      {selectedHerb.grade}
                    </span>
                    <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[var(--text-main)] tracking-wide">
                      {selectedHerb.name}
                    </h2>
                    {selectedHerb.alias && (
                      <span className="text-xs font-serif text-[var(--text-subtle)]">
                        又名：{selectedHerb.alias}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <HerbPharmacologyTooltip herbName={selectedHerb.name} />
                    <button
                      type="button"
                      onClick={() =>
                        handlePinSingleHerb(selectedHerb.name, '神农本草加味', selectedHerb.id)
                      }
                      className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                    >
                      {pinnedKey === selectedHerb.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[var(--jade)]" />
                          <span className="text-[var(--jade)]">已入案笺</span>
                        </>
                      ) : (
                        <>
                          <ClipboardPlus className="w-3.5 h-3.5 text-[var(--accent)]" />
                          <span>加入案笺</span>
                        </>
                      )}
                    </button>
                    <span
                      className={`px-2.5 py-1 border text-xs font-serif font-bold ${getNatureToneClass(
                        selectedHerb.nature
                      )}`}
                    >
                      四气：{selectedHerb.nature}
                    </span>
                  </div>
                </div>

                {/* Unboxed metadata row */}
                <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs font-serif text-[var(--text-muted)]">
                  <span>
                    五味：<strong className="text-[var(--text-main)]">{selectedHerb.flavors.join(' · ')}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    归经：<strong className="text-[var(--text-main)]">{selectedHerb.meridians.join(' / ')}经</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    品级定位：
                    {selectedHerb.grade === '上品'
                      ? '君药养命应天'
                      : selectedHerb.grade === '中品'
                      ? '臣药养性应人'
                      : '佐使治病破坚应地'}
                  </span>
                </div>
              </div>

              {/* Original Shennong Text */}
              <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-4 sm:p-5 space-y-1.5">
                <div className="text-[11px] font-serif font-bold tracking-[0.14em] text-[var(--text-subtle)]">
                  《神农本草经》原文
                </div>
                <p className="font-serif text-sm sm:text-base text-[var(--text-main)] leading-relaxed">
                  {selectedHerb.shennongOriginal}
                </p>
              </div>

              {/* Ni Haisha Commentary */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-[var(--accent)]">
                  <Flame className="w-3.5 h-3.5" />
                  <span>倪师人纪临床心法与药性辨真</span>
                </div>
                <p className="font-serif text-sm sm:text-[15px] text-[var(--text-main)] leading-loose">
                  {selectedHerb.niCommentary}
                </p>
              </div>

              {/* Processing & Dosage 2-Col Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
                <div className="bg-[var(--card-bg)] p-4 space-y-1.5">
                  <div className="text-xs font-serif font-bold text-[var(--jade)] flex items-center gap-1.5">
                    <Scale className="w-3.5 h-3.5" />
                    <span>炮制与煎服法</span>
                  </div>
                  <p className="text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
                    {selectedHerb.processing}
                  </p>
                </div>
                <div className="bg-[var(--card-bg)] p-4 space-y-1.5">
                  <div className="text-xs font-serif font-bold text-[var(--text-main)]">
                    临床常用剂量参考
                  </div>
                  <p className="text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
                    {selectedHerb.dosageNote}
                  </p>
                </div>
              </div>

              {/* Caution */}
              <div className="border border-[var(--accent-border)] bg-[var(--accent-light)] p-3.5 flex items-start gap-2.5 text-xs font-serif">
                <AlertTriangle className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-bold text-[var(--accent)]">配伍禁忌与慎用提醒：</span>
                  <span className="text-[var(--text-main)] leading-relaxed">
                    {selectedHerb.caution}
                  </span>
                </div>
              </div>

              {/* Classic Drug Pairs for this Herb */}
              {selectedHerb.classicPairs.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-[var(--card-border-subtle)]">
                  <h3 className="text-xs font-serif font-bold text-[var(--text-main)]">
                    经方核心药对配伍
                  </h3>
                  <div className="divide-y divide-[var(--card-border-subtle)] border border-[var(--card-border-subtle)] bg-[var(--card-bg)]">
                    {selectedHerb.classicPairs.map((pair, idx) => (
                      <div key={idx} className="p-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 text-xs font-serif">
                        <span className="font-bold text-[var(--accent)] shrink-0">
                          配「{pair.partner}」
                        </span>
                        <span className="text-[var(--text-muted)] leading-relaxed">
                          {pair.effect}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Related Classic Formulas */}
              {selectedHerb.relatedFormulas.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[var(--card-border-subtle)]">
                  <div className="text-xs font-serif font-bold text-[var(--text-muted)]">
                    代表经方（点击即开朱批方解浮笺）
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedHerb.relatedFormulas.map(fName => (
                      <button
                        key={fName}
                        type="button"
                        onClick={() => openFormula(fName)}
                        className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1 transition-colors"
                      >
                        <span>{fName.replace(/\s*\(.*?\)/g, '')}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </article>
          </div>
        </div>
      ) : (
        /* Classic Herb Pairs View (十六对经方药对) */
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CLASSIC_HERB_PAIRS.map((pair, idx) => (
            <div
              key={pair.id}
              className="song-sheet p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2 border-b border-[var(--card-border-subtle)] pb-3">
                  <div>
                    <div className="text-[11px] font-mono tabular-nums text-[var(--text-subtle)]">
                      药对 {String(idx + 1).padStart(2, '0')} · {pair.ratio}
                    </div>
                    <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] mt-0.5">
                      {pair.title}
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 border border-[var(--accent-border)] bg-[var(--accent-light)] text-[11px] font-serif font-bold text-[var(--accent)] shrink-0">
                    {pair.herbA} + {pair.herbB}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-serif text-[var(--text-main)] leading-relaxed">
                  <strong className="text-[var(--jade)]">配伍机理：</strong>
                  {pair.mechanism}
                </p>

                <div className="border border-[var(--card-border-subtle)] bg-[var(--bg-surface-soft)] p-3 text-xs font-serif text-[var(--text-muted)] leading-relaxed">
                  <strong className="text-[var(--accent)]">倪师临证心法：</strong>
                  {pair.niInsight}
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--card-border-subtle)] flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="text-[11px] font-serif text-[var(--text-subtle)] mr-1">代表方：</span>
                  {pair.formulas.map(fName => (
                    <button
                      key={fName}
                      type="button"
                      onClick={() => openFormula(fName)}
                      className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs font-serif font-bold text-[var(--accent)] inline-flex items-center gap-1 transition-colors"
                    >
                      <span>{fName.replace(/\s*\(.*?\)/g, '')}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => handlePinHerbPair(pair.herbA, pair.herbB, pair.title, pair.id)}
                  className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                >
                  {pinnedKey === pair.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--jade)]" />
                      <span className="text-[var(--jade)]">药对已入案笺</span>
                    </>
                  ) : (
                    <>
                      <ClipboardPlus className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>整对加入案笺</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};
