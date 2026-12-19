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
        <aside className="lg:col-span-4 lg:border-r lg:border-[var(--card-border)] lg:pr-6 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-serif">
              <span className="font-bold text-[var(--text-main)] inline-flex items-center gap-1.5">
                <span className="song-kicker-mark" aria-hidden="true" />
                <span>本草单药反查索引</span>
              </span>
              <span className="font-mono tabular-nums text-[11px] text-[var(--text-subtle)]">
                共 {herbIndex.length} 味
              </span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--text-subtle)]" />
              <input
                type="text"
                value={herbSearch}
                onChange={e => setHerbSearch(e.target.value)}
                placeholder="检索药味（如：附子、桂枝、半夏、石膏）..."
                className="w-full pl-8 pr-3 py-2 bg-[var(--card-bg)] border border-[var(--card-border)] focus:border-[var(--accent)] focus:outline-none text-xs font-serif text-[var(--text-main)] placeholder-[var(--text-subtle)]"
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
                      ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                      : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                  }`}
                >
                  <span className="font-serif text-xs sm:text-sm font-bold truncate">
                    {entry.baseName}
                  </span>
                  <span
                    className={`font-mono tabular-nums text-[10px] shrink-0 ${
                      active ? 'text-[var(--accent-on-solid)] opacity-85' : 'text-[var(--text-subtle)]'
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
              <header className="border-b border-[var(--card-border)] pb-4 flex items-end justify-between flex-wrap gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="vermilion-stamp">以药反查</span>
                    <span className="text-xs font-mono text-[var(--text-subtle)] tabular-nums">
                      收载经方 {activeEntry.formulaCount} 首 · 关联汉唐 {relatedHanTang.length} 首 · 关联医案 {relatedCases.length} 例
                    </span>
                  </div>
                  <div className="flex items-center flex-wrap gap-2.5">
                    <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] flex items-center gap-2">
                      <Leaf className="w-5 h-5 text-[var(--jade)]" />
                      <span>{activeEntry.baseName}</span>
                    </h3>
                    <HerbPharmacologyTooltip herbName={activeEntry.baseName} />
                  </div>
                </div>

                {activeEntry.usages.length >= 2 && (
                  <button
                    type="button"
                    onClick={pinTopFromCurrentHerb}
                    className="px-3 py-1.5 border border-[var(--accent)] bg-[var(--bg-surface-soft)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-[var(--accent)] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors"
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
                  <span className="font-bold text-[var(--text-main)] inline-flex items-center gap-1.5">
                    <span className="song-kicker-mark" aria-hidden="true" />
                    <span>含「{activeEntry.baseName}」伤寒金匮经方谱</span>
                  </span>
                  <span className="text-[11px] text-[var(--text-subtle)]">勾选最多 3 首可在下方横向比对加减</span>
                </div>

                <div className="border border-[var(--card-border)] divide-y divide-[var(--card-border-subtle)]">
                  {activeEntry.usages.map(u => {
                    const isPinned = pinnedIds.includes(u.formula.id);
                    return (
                      <div
                        key={u.formula.id}
                        className="p-3 sm:px-4 bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] transition-colors flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectFormula(u.formula)}
                              className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)] hover:text-[var(--accent)] transition-colors inline-flex items-center gap-1"
                            >
                              <span>{u.formula.name}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--accent)]" />
                            </button>
                            <span className="px-1.5 py-0.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[10px] font-serif text-[var(--text-muted)]">
                              {u.formula.meridian}
                            </span>
                            <span className="px-1.5 py-0.5 border border-[var(--accent-border)] text-[11px] font-mono text-[var(--accent)] font-bold">
                              {u.herbLabel} · {u.dosage}
                            </span>
                          </div>
                          <p className="text-xs font-serif text-[var(--text-muted)] leading-relaxed">
                            <span className="text-[var(--jade)] font-semibold">{u.formula.category}：</span>
                            {u.formula.indications}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {onOpenReference && (
                            <button
                              type="button"
                              onClick={() => onOpenReference({ type: 'formula', id: u.formula.name })}
                              className="px-2 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] text-[11px] font-serif text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                            >
                              浮笺
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => togglePinFormula(u.formula.id)}
                            className={`px-2 py-1 border text-[11px] font-serif inline-flex items-center gap-1 transition-colors ${
                              isPinned
                                ? 'border-[var(--jade)] bg-[var(--jade-solid)] text-[var(--accent-on-solid)] font-bold'
                                : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--jade)] hover:text-[var(--jade)]'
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-[var(--card-border-subtle)]">
                  <div className="space-y-2.5">
                    <div className="text-xs font-serif font-bold text-[var(--text-main)] flex items-center gap-1.5">
                      <span className="song-kicker-mark" aria-hidden="true" />
                      <span>关联汉唐系列 ({relatedHanTang.length})</span>
                    </div>
                    {relatedHanTang.length === 0 ? (
                      <p className="text-xs font-serif text-[var(--text-subtle)]">汉唐百方条目中未直接提及此药名。</p>
                    ) : (
                      <div className="divide-y divide-[var(--card-border-subtle)] border border-[var(--card-border)]">
                        {relatedHanTang.slice(0, 5).map(ht => (
                          <button
                            key={ht.code}
                            type="button"
                            onClick={() => onNavigate?.('hantang', ht.code)}
                            className="w-full text-left p-2.5 bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] transition-colors flex items-start justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-serif font-bold text-[var(--text-main)]">
                                <span className="font-mono text-[var(--accent)] mr-1.5">{ht.code}</span>
                                {ht.name}
                              </div>
                              <div className="text-[11px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                                {ht.prototype}
                              </div>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-subtle)] shrink-0 mt-0.5" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <div className="text-xs font-serif font-bold text-[var(--text-main)] flex items-center gap-1.5">
                      <span className="song-kicker-mark-jade" aria-hidden="true" />
                      <span>关联临证医案 ({relatedCases.length})</span>
                    </div>
                    {relatedCases.length === 0 ? (
                      <p className="text-xs font-serif text-[var(--text-subtle)]">正在索引医案库或暂无直接提及该药的医案。</p>
                    ) : (
                      <div className="divide-y divide-[var(--card-border-subtle)] border border-[var(--card-border)]">
                        {relatedCases.slice(0, 5).map(c => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => onNavigate?.('cases', String(c.id))}
                            className="w-full text-left p-2.5 bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] transition-colors flex items-start justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-serif font-bold text-[var(--text-main)] truncate">
                                <span className="font-mono text-[var(--jade)] mr-1.5">#{c.id}</span>
                                {c.diagnosis || '临证医案'}
                              </div>
                              <div className="text-[11px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                                {c.formula || c.pathology}
                              </div>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-subtle)] shrink-0 mt-0.5" />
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
        <div className="border-b border-[var(--card-border)] pb-4 flex items-center justify-between flex-wrap gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="vermilion-stamp">多方对比台</span>
              <span className="text-xs font-mono text-[var(--text-subtle)] tabular-nums">
                已选 {pinnedFormulas.length}/3 首 · 共性药 {compareMatrix.sharedCount} 味 · 加减差异药 {compareMatrix.uniqueCount} 味
              </span>
            </div>
            <h3 className="font-serif font-bold text-lg sm:text-xl text-[var(--text-main)]">
              三方同屏药味加减与病机对照矩阵
            </h3>
          </div>

          {/* Quick Formula Selector to add up to 3 formulas */}
          <div className="flex items-center flex-wrap gap-2">
            {pinnedFormulas.map(f => (
              <span
                key={f.id}
                className="px-2.5 py-1 border border-[var(--accent-border)] bg-[var(--bg-surface-soft)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1.5"
              >
                <span>{f.name}</span>
                <button
                  type="button"
                  onClick={() => togglePinFormula(f.id)}
                  aria-label={`移出 ${f.name}`}
                  className="text-[var(--text-subtle)] hover:text-[var(--accent)]"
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
                className="px-2.5 py-1 bg-[var(--card-bg)] border border-[var(--card-border)] text-xs font-serif text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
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
          <div className="py-8 text-center text-xs font-serif text-[var(--text-muted)]">
            请在上方「含药经方谱」中勾选或从右上角下拉框选择至少 2 首经方，即可展开药味加减矩阵。
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-[var(--card-border)] text-xs sm:text-sm font-serif">
              <thead>
                <tr className="bg-[var(--bg-surface-soft)]">
                  <th className="border border-[var(--card-border)] px-3 py-2.5 text-left w-32 text-[var(--text-muted)]">
                    比对维度 / 药味
                  </th>
                  {pinnedFormulas.map(f => (
                    <th key={f.id} className="border border-[var(--card-border)] px-3 py-2.5 text-left">
                      <button
                        type="button"
                        onClick={() => onSelectFormula(f)}
                        className="font-bold text-[var(--accent)] hover:underline underline-offset-4 inline-flex items-center gap-1"
                      >
                        <span>{f.name}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                      <div className="text-[11px] font-normal text-[var(--text-muted)] mt-0.5">
                        {f.meridian} · 脉：{f.pulse}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-[var(--card-border)] px-3 py-2.5 bg-[var(--bg-surface-soft)] font-bold text-[var(--text-muted)]">
                    主证纲领
                  </td>
                  {pinnedFormulas.map(f => (
                    <td key={f.id} className="border border-[var(--card-border)] px-3 py-2.5 text-xs text-[var(--text-muted)] align-top leading-relaxed">
                      {f.indications}
                    </td>
                  ))}
                </tr>

                {compareMatrix.rows.map(row => (
                  <tr
                    key={row.baseHerb}
                    className={row.isSharedByAll ? 'bg-[var(--jade-solid)]/[0.05]' : 'bg-[var(--card-bg)]'}
                  >
                    <td className="border border-[var(--card-border)] px-3 py-2 font-bold text-[var(--text-main)] whitespace-nowrap">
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
                      <div className="text-[10px] font-normal text-[var(--text-subtle)] mt-0.5">
                        {row.isSharedByAll ? '诸方共药' : '加减差异'}
                      </div>
                    </td>
                    {row.cells.map((cell, idx) => (
                      <td
                        key={`${row.baseHerb}-${idx}`}
                        className="border border-[var(--card-border)] px-3 py-2 align-top"
                      >
                        {cell ? (
                          <div className="space-y-0.5">
                            <div className="font-mono text-xs font-bold text-[var(--accent)]">
                              {cell.herbLabel}
                            </div>
                            <div className="text-[11px] font-mono text-[var(--text-muted)] leading-snug">
                              {cell.dosage}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[var(--text-subtle)] font-mono text-xs">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}

                <tr>
                  <td className="border border-[var(--card-border)] px-3 py-2.5 bg-[var(--bg-surface-soft)] font-bold text-[var(--accent)]">
                    倪师心法
                  </td>
                  {pinnedFormulas.map(f => (
                    <td key={f.id} className="border border-[var(--card-border)] px-3 py-2.5 text-xs text-[var(--text-main)] align-top leading-relaxed">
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
