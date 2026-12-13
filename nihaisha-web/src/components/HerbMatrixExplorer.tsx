import React, { useState, useMemo } from 'react';
import { Formula, formulasData } from '../data/formulas';
import { MergedCase } from '../data/cases';
import {
  buildReverseHerbIndex,
  findHanTangByHerb,
  findCasesByHerb,
  buildFormulaComparisonMatrix,
} from '../utils/herbIndex';
import { TabId, RecentStudyItem } from '../utils/navigation';
import { ReferenceTarget } from './ReferenceDrawer';
import { HerbPharmacologyTooltip } from './HerbPharmacologyTooltip';
import { getHerbPharmacology } from '../data/herbPharmacology';
import { Search, ArrowUpRight, Check, Columns2, X, Leaf, FlaskConical } from 'lucide-react';

interface HerbMatrixExplorerProps {
  allCases: MergedCase[];
  onSelectFormula: (formula: Formula) => void;
  onNavigate?: (tab: TabId, itemId?: string, meta?: Omit<RecentStudyItem, 'timestamp'>) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
}

export const HerbMatrixExplorer: React.FC<HerbMatrixExplorerProps> = ({
  allCases,
  onSelectFormula,
  onNavigate,
  onOpenReference,
}) => {
  const herbIndex = useMemo(() => buildReverseHerbIndex(), []);
  const [herbSearch, setHerbSearch] = useState('');
  const [selectedHerb, setSelectedHerb] = useState<string>(() => herbIndex[0]?.baseName || '桂枝');
  const [pinnedIds, setPinnedIds] = useState<string[]>(() =>
    formulasData.slice(0, 3).map(f => f.id)
  );

  const filteredHerbs = useMemo(() => {
    const q = herbSearch.trim().toLowerCase();
    if (!q) return herbIndex;
    return herbIndex.filter(entry => entry.baseName.toLowerCase().includes(q));
  }, [herbIndex, herbSearch]);

  const activeEntry = useMemo(
    () => herbIndex.find(e => e.baseName === selectedHerb) || herbIndex[0],
    [herbIndex, selectedHerb]
  );

  const activePharmacology = useMemo(
    () => (activeEntry ? getHerbPharmacology(activeEntry.baseName) : null),
    [activeEntry]
  );

  const relatedHanTang = useMemo(
    () => (activeEntry ? findHanTangByHerb(activeEntry.baseName) : []),
    [activeEntry]
  );

  const relatedCases = useMemo(
    () => (activeEntry ? findCasesByHerb(activeEntry.baseName, allCases, 8) : []),
    [activeEntry, allCases]
  );

  const pinnedFormulas = useMemo(
    () =>
      pinnedIds
        .map(id => formulasData.find(f => f.id === id))
        .filter((f): f is Formula => Boolean(f)),
    [pinnedIds]
  );

  const compareMatrix = useMemo(
    () => buildFormulaComparisonMatrix(pinnedFormulas),
    [pinnedFormulas]
  );

  const togglePinFormula = (id: string) => {
    setPinnedIds(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const pinTopFromCurrentHerb = () => {
    if (!activeEntry) return;
    const top3 = activeEntry.usages.slice(0, 3).map(u => u.formula.id);
    if (top3.length > 0) setPinnedIds(top3);
  };

  return (
    <div className="space-y-8">
      {/* Top Split: Herb Selector + Reverse Lookup Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Single-Herb Index Rail */}
        <aside className="lg:col-span-4 lg:border-r lg:border-[#D8C6A8] lg:pr-6 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-serif">
              <span className="font-bold text-[#2A2016] inline-flex items-center gap-1.5">
                <span className="song-kicker-mark" aria-hidden="true" />
                <span>本草单药反查索引</span>
              </span>
              <span className="font-mono tabular-nums text-[11px] text-[#8A7662]">
                共 {herbIndex.length} 味
              </span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#8A7662]" />
              <input
                type="text"
                value={herbSearch}
                onChange={e => setHerbSearch(e.target.value)}
                placeholder="检索药味（如：附子、桂枝、半夏、石膏）..."
                className="w-full pl-8 pr-3 py-2 bg-[#FBF6EB] border border-[#D8C6A8] focus:border-[#A6281D] focus:outline-none text-xs font-serif text-[#2A2016] placeholder-[#8A7662]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1.5 max-h-[460px] overflow-y-auto pr-1 custom-scrollbar">
            {filteredHerbs.map(entry => {
              const active = activeEntry?.baseName === entry.baseName;
              return (
                <button
                  key={entry.baseName}
                  type="button"
                  onClick={() => setSelectedHerb(entry.baseName)}
                  className={`px-2.5 py-2 border text-left transition-colors flex items-center justify-between gap-1.5 ${
                    active
                      ? 'border-[#A6281D] bg-[#A6281D] text-[#FBF6EB]'
                      : 'border-[#D8C6A8] bg-[#FBF6EB] text-[#2A2016] hover:border-[#A6281D] hover:text-[#A6281D]'
                  }`}
                >
                  <span className="font-serif text-xs sm:text-sm font-bold truncate">
                    {entry.baseName}
                  </span>
                  <span
                    className={`font-mono tabular-nums text-[10px] shrink-0 ${
                      active ? 'text-[#FBF6EB]/85' : 'text-[#8A7662]'
                    }`}
                  >
                    {entry.formulaCount}方
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right: Reverse Lookup Sheet (方 · 汉唐 · 案) */}
        {activeEntry && (
          <div className="lg:col-span-8 space-y-6">
            <article className="song-sheet p-5 sm:p-7 space-y-6">
              <header className="border-b border-[#D8C6A8] pb-4 flex items-end justify-between flex-wrap gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="vermilion-stamp">以药反查</span>
                    <span className="text-xs font-mono text-[#8A7662] tabular-nums">
                      收载经方 {activeEntry.formulaCount} 首 · 关联汉唐 {relatedHanTang.length} 首 · 关联医案 {relatedCases.length} 例
                    </span>
                  </div>
                  <div className="flex items-center flex-wrap gap-2.5">
                    <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#2A2016] flex items-center gap-2">
                      <Leaf className="w-5 h-5 text-[#2C6A4F]" />
                      <span>{activeEntry.baseName}</span>
                    </h3>
                    <HerbPharmacologyTooltip herbName={activeEntry.baseName} />
                  </div>
                </div>

                {activeEntry.usages.length >= 2 && (
                  <button
                    type="button"
                    onClick={pinTopFromCurrentHerb}
                    className="px-3 py-1.5 border border-[#A6281D] bg-[#F4EBD9]/70 hover:bg-[#A6281D] hover:text-[#FBF6EB] text-[#A6281D] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Columns2 className="w-3.5 h-3.5" />
                    <span>载入前 {Math.min(3, activeEntry.usages.length)} 方至下方对比矩阵</span>
                  </button>
                )}
              </header>

              {/* Compact Modern Pharmacology Glance Bar (Hover/Click above for full references) */}
              {activePharmacology && (
                <div className="p-3.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif space-y-1.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[var(--jade)]">
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>现代药理活性成分速览</span>
                      <span className="font-normal text-[var(--text-subtle)]">
                        · {activePharmacology.chemicalClass}
                      </span>
                    </span>
                    <span className="text-[11px] font-sans italic text-[var(--text-subtle)]">
                      {activePharmacology.latinName}
                    </span>
                  </div>
                  <div className="text-[var(--text-main)] leading-relaxed">
                    {activePharmacology.activeCompounds.map((c, idx) => (
                      <span key={c.name}>
                        <span className="font-bold text-[var(--accent)]">{c.name}</span>
                        {c.english && (
                          <span className="text-[10px] font-mono text-[var(--text-subtle)] ml-0.5">
                            ({c.english})
                          </span>
                        )}
                        {idx < activePharmacology.activeCompounds.length - 1 && (
                          <span className="mx-1.5 text-[var(--text-subtle)]">·</span>
                        )}
                      </span>
                    ))}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    机制提要：{activePharmacology.mechanisms[0]}
                    <span className="text-[var(--text-subtle)] ml-1.5">
                      （悬停或点击上方「现代药理 · 文献注」展开完整靶点与研究文献）
                    </span>
                  </div>
                </div>
              )}

              {/* 1. Jingfang Formulas Containing This Herb */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-serif">
                  <span className="font-bold text-[#2A2016] inline-flex items-center gap-1.5">
                    <span className="song-kicker-mark" aria-hidden="true" />
                    <span>含「{activeEntry.baseName}」伤寒金匮经方谱</span>
                  </span>
                  <span className="text-[11px] text-[#8A7662]">勾选最多 3 首可在下方横向比对加减</span>
                </div>

                <div className="border border-[#D8C6A8] divide-y divide-[#E8DBC5]">
                  {activeEntry.usages.map(u => {
                    const isPinned = pinnedIds.includes(u.formula.id);
                    return (
                      <div
                        key={u.formula.id}
                        className="p-3 sm:px-4 bg-[#FBF6EB] hover:bg-[#F4EBD9]/55 transition-colors flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectFormula(u.formula)}
                              className="font-serif font-bold text-sm sm:text-base text-[#2A2016] hover:text-[#A6281D] transition-colors inline-flex items-center gap-1"
                            >
                              <span>{u.formula.name}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 text-[#A6281D]" />
                            </button>
                            <span className="px-1.5 py-0.5 border border-[#D8C6A8] bg-[#F4EBD9]/70 text-[10px] font-serif text-[#6B5644]">
                              {u.formula.meridian}
                            </span>
                            <span className="px-1.5 py-0.5 border border-[#A6281D]/40 text-[11px] font-mono text-[#A6281D] font-bold">
                              {u.herbLabel} · {u.dosage}
                            </span>
                          </div>
                          <p className="text-xs font-serif text-[#6B5644] leading-relaxed">
                            <span className="text-[#2C6A4F] font-semibold">{u.formula.category}：</span>
                            {u.formula.indications}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {onOpenReference && (
                            <button
                              type="button"
                              onClick={() => onOpenReference({ type: 'formula', id: u.formula.name })}
                              className="px-2 py-1 border border-[#D8C6A8] bg-[#F4EBD9]/50 hover:border-[#A6281D] text-[11px] font-serif text-[#6B5644] hover:text-[#A6281D] transition-colors"
                            >
                              浮笺
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => togglePinFormula(u.formula.id)}
                            className={`px-2 py-1 border text-[11px] font-serif inline-flex items-center gap-1 transition-colors ${
                              isPinned
                                ? 'border-[#2C6A4F] bg-[#2C6A4F] text-[#FBF6EB] font-bold'
                                : 'border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644] hover:border-[#2C6A4F] hover:text-[#2C6A4F]'
                            }`}
                          >
                            {isPinned && <Check className="w-3 h-3" />}
                            <span>{isPinned ? '已入对比' : '加入对比'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. Related HanTang Formulas & Clinical Cases */}
              {(relatedHanTang.length > 0 || relatedCases.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-[#E8DBC5]">
                  <div className="space-y-2.5">
                    <div className="text-xs font-serif font-bold text-[#2A2016] flex items-center gap-1.5">
                      <span className="song-kicker-mark" aria-hidden="true" />
                      <span>关联汉唐系列 ({relatedHanTang.length})</span>
                    </div>
                    {relatedHanTang.length === 0 ? (
                      <p className="text-xs font-serif text-[#8A7662]">汉唐百方条目中未直接提及此药名。</p>
                    ) : (
                      <div className="divide-y divide-[#E8DBC5] border border-[#D8C6A8]">
                        {relatedHanTang.slice(0, 5).map(ht => (
                          <button
                            key={ht.code}
                            type="button"
                            onClick={() => onNavigate?.('hantang', ht.code)}
                            className="w-full text-left p-2.5 bg-[#FBF6EB] hover:bg-[#F4EBD9]/65 transition-colors flex items-start justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-serif font-bold text-[#2A2016]">
                                <span className="font-mono text-[#A6281D] mr-1.5">{ht.code}</span>
                                {ht.name}
                              </div>
                              <div className="text-[11px] text-[#6B5644] line-clamp-1 mt-0.5">
                                {ht.prototype}
                              </div>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#8A7662] shrink-0 mt-0.5" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <div className="text-xs font-serif font-bold text-[#2A2016] flex items-center gap-1.5">
                      <span className="song-kicker-mark-jade" aria-hidden="true" />
                      <span>关联临证医案 ({relatedCases.length})</span>
                    </div>
                    {relatedCases.length === 0 ? (
                      <p className="text-xs font-serif text-[#8A7662]">正在索引医案库或暂无直接提及该药的医案。</p>
                    ) : (
                      <div className="divide-y divide-[#E8DBC5] border border-[#D8C6A8]">
                        {relatedCases.slice(0, 5).map(c => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => onNavigate?.('cases', String(c.id))}
                            className="w-full text-left p-2.5 bg-[#FBF6EB] hover:bg-[#F4EBD9]/65 transition-colors flex items-start justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-serif font-bold text-[#2A2016] truncate">
                                <span className="font-mono text-[#2C6A4F] mr-1.5">#{c.id}</span>
                                {c.diagnosis || '临证医案'}
                              </div>
                              <div className="text-[11px] text-[#6B5644] line-clamp-1 mt-0.5">
                                {c.formula || c.pathology}
                              </div>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#8A7662] shrink-0 mt-0.5" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </article>
          </div>
        )}
      </div>

      {/* Bottom: 2-3 Formula Side-by-Side Matrix Comparison Table */}
      <section className="song-sheet p-5 sm:p-7 space-y-5">
        <div className="border-b border-[#D8C6A8] pb-4 flex items-center justify-between flex-wrap gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="vermilion-stamp">多方对比台</span>
              <span className="text-xs font-mono text-[#8A7662] tabular-nums">
                已选 {pinnedFormulas.length}/3 首 · 共性药 {compareMatrix.sharedCount} 味 · 加减差异药 {compareMatrix.uniqueCount} 味
              </span>
            </div>
            <h3 className="font-serif font-bold text-lg sm:text-xl text-[#2A2016]">
              三方同屏药味加减与病机对照矩阵
            </h3>
          </div>

          {/* Quick Formula Selector to add up to 3 formulas */}
          <div className="flex items-center flex-wrap gap-2">
            {pinnedFormulas.map(f => (
              <span
                key={f.id}
                className="px-2.5 py-1 border border-[#A6281D]/50 bg-[#F4EBD9] text-xs font-serif font-bold text-[#2A2016] inline-flex items-center gap-1.5"
              >
                <span>{f.name}</span>
                <button
                  type="button"
                  onClick={() => togglePinFormula(f.id)}
                  aria-label={`移出 ${f.name}`}
                  className="text-[#8A7662] hover:text-[#A6281D]"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            {pinnedFormulas.length < 3 && (
              <select
                value=""
                onChange={e => {
                  if (e.target.value) togglePinFormula(e.target.value);
                }}
                className="px-2.5 py-1 bg-[#FBF6EB] border border-[#D8C6A8] text-xs font-serif text-[#6B5644] focus:border-[#A6281D] focus:outline-none"
              >
                <option value="">＋ 增选一首经方...</option>
                {formulasData
                  .filter(f => !pinnedIds.includes(f.id))
                  .map(f => (
                    <option key={f.id} value={f.id}>
                      {f.name}（{f.meridian}）
                    </option>
                  ))}
              </select>
            )}
          </div>
        </div>

        {pinnedFormulas.length < 2 ? (
          <div className="py-8 text-center text-xs font-serif text-[#6B5644]">
            请在上方「含药经方谱」中勾选或从右上角下拉框选择至少 2 首经方，即可展开药味加减矩阵。
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-[#D8C6A8] text-xs sm:text-sm font-serif">
              <thead>
                <tr className="bg-[#F4EBD9]">
                  <th className="border border-[#D8C6A8] px-3 py-2.5 text-left w-32 text-[#6B5644]">
                    比对维度 / 药味
                  </th>
                  {pinnedFormulas.map(f => (
                    <th key={f.id} className="border border-[#D8C6A8] px-3 py-2.5 text-left">
                      <button
                        type="button"
                        onClick={() => onSelectFormula(f)}
                        className="font-bold text-[#A6281D] hover:underline underline-offset-4 inline-flex items-center gap-1"
                      >
                        <span>{f.name}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                      <div className="text-[11px] font-normal text-[#6B5644] mt-0.5">
                        {f.meridian} · 脉：{f.pulse}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-[#D8C6A8] px-3 py-2.5 bg-[#F4EBD9]/45 font-bold text-[#6B5644]">
                    主证纲领
                  </td>
                  {pinnedFormulas.map(f => (
                    <td key={f.id} className="border border-[#D8C6A8] px-3 py-2.5 text-xs text-[#4A3B2C] align-top leading-relaxed">
                      {f.indications}
                    </td>
                  ))}
                </tr>

                {compareMatrix.rows.map(row => (
                  <tr
                    key={row.baseHerb}
                    className={row.isSharedByAll ? 'bg-[#2C6A4F]/[0.05]' : 'bg-[#FBF6EB]'}
                  >
                    <td className="border border-[#D8C6A8] px-3 py-2 font-bold text-[#2A2016] whitespace-nowrap">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={
                              row.isSharedByAll ? 'song-kicker-mark-jade' : 'song-kicker-mark'
                            }
                            aria-hidden="true"
                          />
                          <span>{row.baseHerb}</span>
                        </div>
                        <HerbPharmacologyTooltip herbName={row.baseHerb} compact />
                      </div>
                      <div className="text-[10px] font-normal text-[#8A7662] mt-0.5">
                        {row.isSharedByAll ? '诸方共药' : '加减差异'}
                      </div>
                    </td>
                    {row.cells.map((cell, idx) => (
                      <td
                        key={`${row.baseHerb}-${idx}`}
                        className="border border-[#D8C6A8] px-3 py-2 align-top"
                      >
                        {cell ? (
                          <div className="space-y-0.5">
                            <div className="font-mono text-xs font-bold text-[#A6281D]">
                              {cell.herbLabel}
                            </div>
                            <div className="text-[11px] font-mono text-[#6B5644] leading-snug">
                              {cell.dosage}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[#C4B091] font-mono text-xs">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}

                <tr>
                  <td className="border border-[#D8C6A8] px-3 py-2.5 bg-[#F4EBD9]/45 font-bold text-[#A6281D]">
                    倪师心法
                  </td>
                  {pinnedFormulas.map(f => (
                    <td key={f.id} className="border border-[#D8C6A8] px-3 py-2.5 text-xs text-[#2A2016] align-top leading-relaxed">
                      {f.niInsights}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
