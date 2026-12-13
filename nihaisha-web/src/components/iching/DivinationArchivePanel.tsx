import React, { useEffect, useMemo, useState } from 'react';
import {
  DIVINATION_CATEGORIES,
  DivinationRecord,
  DivinationReviewOutcome,
  PRESET_DIVINATION_TAGS,
  deleteDivinationRecord,
  getDivinationRecords,
  subscribeDivinationRecords,
  updateDivinationRecord,
} from '../../utils/studyProgress';
import {
  Archive,
  ArchiveRestore,
  ArrowRight,
  Check,
  History,
  PenLine,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react';

export const REVIEW_OUTCOME_META: Record<
  DivinationReviewOutcome,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    activeClass: string;
  }
> = {
  pending: {
    label: '待应验',
    shortLabel: '待验',
    badgeClass: 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-subtle)]',
    activeClass: 'bg-[var(--text-muted)] text-[var(--card-bg)] border-[var(--text-muted)]',
  },
  accurate: {
    label: '应验如神',
    shortLabel: '应验',
    badgeClass: 'border-[var(--jade)] bg-[var(--jade-soft)] text-[var(--jade)]',
    activeClass: 'bg-[var(--jade-solid)] text-[var(--accent-on-solid)] border-[var(--jade)]',
  },
  partial: {
    label: '部分应验',
    shortLabel: '半验',
    badgeClass: 'border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--gold)]',
    activeClass: 'bg-[var(--gold-soft)] text-[var(--gold)] border-[var(--gold)] font-bold',
  },
  missed: {
    label: '未中待参',
    shortLabel: '未中',
    badgeClass: 'border-[var(--accent-border)] bg-[var(--accent-light)] text-[var(--accent)]',
    activeClass: 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--accent)]',
  },
};

export const METHOD_LABEL_MAP: Record<DivinationRecord['method'], string> = {
  coins: '金钱课',
  meihua_time: '梅花·时辰',
  meihua_num: '梅花·报数',
  manual: '主台留档',
};

export function formatDivinationTime(ts: number): string {
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd} ${hh}:${mi}`;
}

export function formatDivinationDate(ts: number): string {
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

interface DivinationArchivePanelProps {
  onReplayRecord: (rec: DivinationRecord) => void;
}

type ArchiveViewTab = 'active' | 'archived' | 'all';

interface EditDraft {
  question: string;
  category: string;
  tags: string[];
  reviewOutcome: DivinationReviewOutcome;
  reviewNote: string;
  newTagInput: string;
}

export const DivinationArchivePanel: React.FC<DivinationArchivePanelProps> = ({
  onReplayRecord,
}) => {
  const [records, setRecords] = useState<DivinationRecord[]>(() => getDivinationRecords());
  const [viewTab, setViewTab] = useState<ArchiveViewTab>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  const [selectedOutcome, setSelectedOutcome] = useState<DivinationReviewOutcome | 'all'>('all');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<EditDraft | null>(null);
  const [savedToastId, setSavedToastId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    return subscribeDivinationRecords(setRecords);
  }, []);

  const stats = useMemo(() => {
    const activeCount = records.filter(r => !r.archived).length;
    const archivedCount = records.length - activeCount;
    const reviewed = records.filter(r => r.reviewOutcome && r.reviewOutcome !== 'pending');
    const accurateCount = records.filter(r => r.reviewOutcome === 'accurate').length;
    const partialCount = records.filter(r => r.reviewOutcome === 'partial').length;
    const accuracyRate =
      reviewed.length > 0
        ? Math.round(((accurateCount + partialCount * 0.5) / reviewed.length) * 100)
        : null;
    return {
      total: records.length,
      activeCount,
      archivedCount,
      reviewedCount: reviewed.length,
      accurateCount,
      accuracyRate,
    };
  }, [records]);

  const allCategories = useMemo(() => {
    const set = new Set<string>(DIVINATION_CATEGORIES);
    for (const r of records) {
      if (r.category) set.add(r.category);
    }
    return Array.from(set);
  }, [records]);

  const tagCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of records) {
      for (const t of r.tags || []) {
        map.set(t, (map.get(t) || 0) + 1);
      }
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter(rec => {
      if (viewTab === 'active' && rec.archived) return false;
      if (viewTab === 'archived' && !rec.archived) return false;
      if (selectedCategory !== '全部' && (rec.category || '观象自占') !== selectedCategory) {
        return false;
      }
      if (selectedOutcome !== 'all' && (rec.reviewOutcome || 'pending') !== selectedOutcome) {
        return false;
      }
      if (selectedTag && !(rec.tags || []).includes(selectedTag)) {
        return false;
      }
      if (q) {
        const haystack = [
          rec.question,
          rec.baseHexName,
          rec.changedHexName || '',
          rec.category || '',
          rec.sourceLabel || '',
          rec.verdictSummary || '',
          rec.reviewNote || '',
          ...(rec.tags || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [records, viewTab, selectedCategory, selectedOutcome, selectedTag, searchQuery]);

  const hasActiveFilter =
    searchQuery.trim().length > 0 ||
    selectedCategory !== '全部' ||
    selectedOutcome !== 'all' ||
    selectedTag !== null;

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('全部');
    setSelectedOutcome('all');
    setSelectedTag(null);
  };

  const openReviewEditor = (rec: DivinationRecord) => {
    if (editingId === rec.id) {
      setEditingId(null);
      setDraft(null);
      return;
    }
    setEditingId(rec.id);
    setConfirmDeleteId(null);
    setDraft({
      question: rec.question,
      category: rec.category || '观象自占',
      tags: [...(rec.tags || [])],
      reviewOutcome: rec.reviewOutcome || 'pending',
      reviewNote: rec.reviewNote || '',
      newTagInput: '',
    });
  };

  const addDraftTag = (rawTag: string) => {
    if (!draft) return;
    const cleaned = rawTag.trim().replace(/^#+/, '').slice(0, 16);
    if (!cleaned || draft.tags.includes(cleaned) || draft.tags.length >= 8) return;
    setDraft({ ...draft, tags: [...draft.tags, cleaned], newTagInput: '' });
  };

  const removeDraftTag = (tag: string) => {
    if (!draft) return;
    setDraft({ ...draft, tags: draft.tags.filter(t => t !== tag) });
  };

  const handleSaveReview = (recId: string) => {
    if (!draft) return;
    updateDivinationRecord(recId, {
      question: draft.question,
      category: draft.category,
      tags: draft.tags,
      reviewOutcome: draft.reviewOutcome,
      reviewNote: draft.reviewNote,
      reviewedAt: Date.now(),
    });
    setEditingId(null);
    setDraft(null);
    setSavedToastId(recId);
    window.setTimeout(() => {
      setSavedToastId(prev => (prev === recId ? null : prev));
    }, 2000);
  };

  const handleToggleArchive = (rec: DivinationRecord) => {
    updateDivinationRecord(rec.id, { archived: !rec.archived });
    if (editingId === rec.id) {
      setEditingId(null);
      setDraft(null);
    }
  };

  const handleDeleteRecord = (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    deleteDivinationRecord(id);
    setConfirmDeleteId(null);
    if (editingId === id) {
      setEditingId(null);
      setDraft(null);
    }
  };

  return (
    <section className="song-sheet p-5 sm:p-6 space-y-5">
      {/* Header & Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[var(--card-border)] pb-3.5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <History className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)]">
              案头占例归档与复盘回溯阁
            </h3>
            <span className="text-xs font-mono text-[var(--text-subtle)] tabular-nums">
              共 {stats.total} 例
            </span>
          </div>
          <p className="text-[11px] font-serif text-[var(--text-subtle)]">
            纯本地存储 · 支持按事类与标签归档、事后核验应验度、手录复盘心得并一键重开推演
          </p>
        </div>

        {/* Review Stats Strip */}
        <div className="flex items-center gap-3 text-xs font-serif flex-wrap">
          <div className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)]">
            已复盘 <span className="font-mono font-bold text-[var(--text-main)]">{stats.reviewedCount}</span>
          </div>
          <div className="px-2.5 py-1 border border-[var(--jade)] bg-[var(--jade-soft)] text-[var(--jade)]">
            应验 <span className="font-mono font-bold">{stats.accurateCount}</span>
            {stats.accuracyRate !== null && (
              <span className="ml-1.5 font-mono opacity-85">({stats.accuracyRate}%)</span>
            )}
          </div>
        </div>
      </div>

      {/* View Mode Tabs + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex border border-[var(--card-border)] divide-x divide-[var(--card-border)] self-start">
          {(
            [
              { id: 'active', label: `在案占例 (${stats.activeCount})` },
              { id: 'archived', label: `已归档 (${stats.archivedCount})` },
              { id: 'all', label: `全部 (${stats.total})` },
            ] as const
          ).map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-serif font-bold transition-colors whitespace-nowrap ${
                viewTab === tab.id
                  ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                  : 'bg-[var(--card-bg)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-main)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-[var(--text-subtle)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="检索占题、卦名、标签或复盘批注..."
            className="w-full pl-8 pr-8 py-1.5 bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-xs font-serif text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-subtle)] hover:text-[var(--accent)]"
              aria-label="清空检索"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category & Review Outcome Filters */}
      <div className="space-y-2.5 border-y border-[var(--card-border-subtle)] py-3">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-serif">
          <span className="text-[var(--text-subtle)] mr-1">事类：</span>
          {['全部', ...allCategories].map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 border transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)] font-bold'
                  : 'border-[var(--card-border-subtle)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--card-border)] hover:text-[var(--text-main)]'
              }`}
            >
              {cat}
            </button>
          ))}

          <span className="hidden sm:inline text-[var(--card-border)] mx-1">|</span>

          <span className="text-[var(--text-subtle)] mr-1">应验：</span>
          {(
            [
              { id: 'all', label: '全部' },
              { id: 'pending', label: '待应验' },
              { id: 'accurate', label: '应验如神' },
              { id: 'partial', label: '部分应验' },
              { id: 'missed', label: '未中待参' },
            ] as const
          ).map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedOutcome(opt.id)}
              className={`px-2.5 py-1 border transition-colors whitespace-nowrap ${
                selectedOutcome === opt.id
                  ? 'border-[var(--jade)] bg-[var(--jade-soft)] text-[var(--jade)] font-bold'
                  : 'border-[var(--card-border-subtle)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--card-border)] hover:text-[var(--text-main)]'
              }`}
            >
              {opt.label}
            </button>
          ))}

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto px-2 py-1 text-[11px] text-[var(--accent)] hover:underline inline-flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              <span>重置筛选</span>
            </button>
          )}
        </div>

        {/* Dynamic Tag Strip */}
        {tagCounts.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-serif">
            <span className="text-[var(--text-subtle)] inline-flex items-center gap-1 mr-1">
              <Tag className="w-3 h-3" />
              <span>标签：</span>
            </span>
            {tagCounts.map(([tag, count]) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(active ? null : tag)}
                  className={`px-2 py-0.5 border transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                      : 'border-[var(--card-border-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                  }`}
                >
                  #{tag} <span className="font-mono opacity-75">{count}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Records List */}
      {records.length === 0 ? (
        <div className="py-10 text-center text-xs font-serif text-[var(--text-subtle)] border border-dashed border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
          案头尚无占例记录。在上方起得一卦（或在推演主台点击「留档入簿」）后，将自动留存至此，随时可贴签归档与事后复盘。
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="py-8 text-center space-y-2 border border-dashed border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
          <p className="text-xs font-serif text-[var(--text-muted)]">
            {viewTab === 'archived' && stats.archivedCount === 0
              ? '尚无已归档的占例。可在「在案占例」中点击归档封存已结案的卦例。'
              : '当前筛选条件下未找到匹配占例。'}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-3 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] text-xs font-serif text-[var(--accent)] hover:border-[var(--accent)]"
            >
              清空筛选查看全部
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredRecords.map(rec => {
            const outcomeKey = rec.reviewOutcome || 'pending';
            const outcomeMeta = REVIEW_OUTCOME_META[outcomeKey];
            const isEditing = editingId === rec.id && draft !== null;
            const isJustSaved = savedToastId === rec.id;

            return (
              <article
                key={rec.id}
                className={`border bg-[var(--bg-surface-soft)] p-4 flex flex-col justify-between gap-3 transition-colors ${
                  isEditing
                    ? 'border-[var(--accent)] md:col-span-2 bg-[var(--card-bg)]'
                    : 'border-[var(--card-border)] hover:border-[var(--accent-border)]'
                }`}
              >
                {/* Top Metadata Line */}
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-serif">
                      <span
                        className={`font-bold ${
                          rec.method === 'coins'
                            ? 'text-[var(--accent)]'
                            : rec.method === 'manual'
                            ? 'text-[var(--gold)]'
                            : 'text-[var(--jade)]'
                        }`}
                      >
                        {METHOD_LABEL_MAP[rec.method]}
                      </span>
                      <span aria-hidden="true" className="text-[var(--text-subtle)]">
                        ·
                      </span>
                      <span className="px-1.5 py-0.5 border border-[var(--card-border-subtle)] bg-[var(--card-bg)] text-[var(--text-muted)]">
                        {rec.category || '观象自占'}
                      </span>
                      <span className="font-mono text-[var(--text-subtle)] tabular-nums">
                        {formatDivinationTime(rec.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {rec.archived && (
                        <span className="px-1.5 py-0.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-[10px] font-serif text-[var(--text-subtle)]">
                          已归档
                        </span>
                      )}
                      <span
                        className={`px-1.5 py-0.5 border text-[10px] font-serif font-bold ${outcomeMeta.badgeClass}`}
                      >
                        {outcomeMeta.label}
                      </span>
                    </div>
                  </div>

                  {/* Question & Hexagram Trajectory */}
                  <div>
                    <h4 className="text-sm font-serif font-bold text-[var(--text-main)] leading-snug">
                      {rec.question}
                    </h4>
                    <div className="mt-1.5 flex items-center flex-wrap gap-x-2 gap-y-1 text-xs font-serif">
                      <span className="font-bold text-[var(--text-main)]">{rec.baseHexName}</span>
                      {rec.changedHexName && (
                        <span className="text-[var(--accent)] font-bold">
                          → {rec.changedHexName}
                        </span>
                      )}
                      <span className="text-[11px] text-[var(--text-subtle)]">
                        {rec.movingYaos.length > 0
                          ? `动${rec.movingYaos.map(i => i + 1).join('·')}爻`
                          : '六爻安静'}
                      </span>
                      {rec.verdictSummary && (
                        <span className="text-[11px] text-[var(--jade)] font-semibold">
                          · {rec.verdictSummary}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Tags */}
                  {rec.tags && rec.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {rec.tags.map(tag => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                          className="text-[11px] font-serif text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                          title={`按标签 #${tag} 筛选`}
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Retrospective Review Note Preview */}
                  {!isEditing && rec.reviewNote && (
                    <div className="border-l-2 border-[var(--jade)] bg-[var(--card-bg)] px-3 py-2 text-xs font-serif text-[var(--text-main)] space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-[var(--text-subtle)]">
                        <span className="font-bold text-[var(--jade)]">【复盘回溯手记】</span>
                        {rec.reviewedAt && (
                          <span className="font-mono tabular-nums">
                            {formatDivinationDate(rec.reviewedAt)}
                          </span>
                        )}
                      </div>
                      <p className="leading-relaxed whitespace-pre-wrap">{rec.reviewNote}</p>
                    </div>
                  )}
                </div>

                {/* Inline Retrospective Review & Tag Editor */}
                {isEditing && draft && (
                  <div className="border-t border-[var(--card-border)] pt-3.5 space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-serif font-bold text-[var(--text-muted)] mb-1">
                          占题修订
                        </label>
                        <input
                          type="text"
                          value={draft.question}
                          onChange={e => setDraft({ ...draft, question: e.target.value })}
                          className="w-full px-2.5 py-1.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-serif font-bold text-[var(--text-muted)] mb-1">
                          事类归档
                        </label>
                        <div className="flex flex-wrap gap-1">
                          {DIVINATION_CATEGORIES.map(cat => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setDraft({ ...draft, category: cat })}
                              className={`px-2 py-1 border text-[11px] font-serif transition-colors ${
                                draft.category === cat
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

                    {/* Review Outcome Segmented Selector */}
                    <div>
                      <label className="block text-[11px] font-serif font-bold text-[var(--text-muted)] mb-1.5">
                        应验复盘判定
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                        {(
                          ['pending', 'accurate', 'partial', 'missed'] as DivinationReviewOutcome[]
                        ).map(key => {
                          const meta = REVIEW_OUTCOME_META[key];
                          const active = draft.reviewOutcome === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setDraft({ ...draft, reviewOutcome: key })}
                              className={`px-2.5 py-1.5 border text-xs font-serif transition-colors ${
                                active
                                  ? meta.activeClass
                                  : 'border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]'
                              }`}
                            >
                              {meta.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Tag Management */}
                    <div className="space-y-2">
                      <label className="block text-[11px] font-serif font-bold text-[var(--text-muted)]">
                        标签分类（最多 8 个）
                      </label>
                      {draft.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {draft.tags.map(tag => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-1 px-2 py-0.5 border border-[var(--accent-border)] bg-[var(--accent-light)] text-[11px] font-serif text-[var(--accent)]"
                            >
                              <span>#{tag}</span>
                              <button
                                type="button"
                                onClick={() => removeDraftTag(tag)}
                                className="hover:opacity-70"
                                aria-label={`移除标签 ${tag}`}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {PRESET_DIVINATION_TAGS.filter(t => !draft.tags.includes(t)).map(preset => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => addDraftTag(preset)}
                            className="px-2 py-0.5 border border-dashed border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[11px] font-serif text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                          >
                            + {preset}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5 max-w-xs">
                        <input
                          type="text"
                          value={draft.newTagInput}
                          onChange={e => setDraft({ ...draft, newTagInput: e.target.value })}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addDraftTag(draft.newTagInput);
                            }
                          }}
                          placeholder="输入自定义标签后回车..."
                          className="flex-1 px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)]"
                        />
                        <button
                          type="button"
                          onClick={() => addDraftTag(draft.newTagInput)}
                          className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif text-[var(--text-muted)] inline-flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          <span>加签</span>
                        </button>
                      </div>
                    </div>

                    {/* Retrospective Review Note */}
                    <div>
                      <label className="block text-[11px] font-serif font-bold text-[var(--text-muted)] mb-1">
                        事后复盘回溯手记（记录实际发展、应期印证与纳甲动变心得）
                      </label>
                      <textarea
                        rows={3}
                        value={draft.reviewNote}
                        onChange={e => setDraft({ ...draft, reviewNote: e.target.value })}
                        placeholder="例：三日后卯日转晴，正应动爻回头生之象；世爻得日辰扶助，终见转机..."
                        className="w-full px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif text-[var(--text-main)] placeholder:text-[var(--text-subtle)] leading-relaxed focus:outline-none focus:border-[var(--accent)]"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setDraft(null);
                        }}
                        className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif text-[var(--text-muted)] hover:text-[var(--text-main)]"
                      >
                        取消
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveReview(rec.id)}
                        className="px-4 py-1.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>保存复盘归档</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Card Action Footer */}
                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[var(--card-border-subtle)] text-xs font-serif flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => openReviewEditor(rec)}
                      className={`px-2 py-1 border inline-flex items-center gap-1 transition-colors ${
                        isEditing
                          ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)] font-bold'
                          : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                      }`}
                    >
                      <PenLine className="w-3 h-3" />
                      <span>{isEditing ? '收起复盘' : rec.reviewNote ? '编辑复盘' : '复盘回溯'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleArchive(rec)}
                      className="px-2 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--jade)] hover:text-[var(--jade)] inline-flex items-center gap-1 transition-colors"
                      title={rec.archived ? '移回在案占例' : '归档封存此例'}
                    >
                      {rec.archived ? (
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

                    <button
                      type="button"
                      onClick={() => handleDeleteRecord(rec.id)}
                      onMouseLeave={() => {
                        if (confirmDeleteId === rec.id) setConfirmDeleteId(null);
                      }}
                      className={`px-2 py-1 border inline-flex items-center gap-1 transition-colors ${
                        confirmDeleteId === rec.id
                          ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                          : 'border-[var(--card-border-subtle)] bg-[var(--card-bg)] text-[var(--text-subtle)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                      }`}
                      title="删除此条占例"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>{confirmDeleteId === rec.id ? '确认删除' : '删除'}</span>
                    </button>

                    {isJustSaved && (
                      <span className="text-[11px] text-[var(--jade)] font-bold inline-flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        已存复盘
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onReplayRecord(rec)}
                    className="text-[var(--accent)] font-bold hover:underline inline-flex items-center gap-1 shrink-0"
                  >
                    <span>重开推演</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
