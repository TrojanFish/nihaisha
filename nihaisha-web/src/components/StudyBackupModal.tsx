import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  X,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  Database,
  Bookmark,
  BookmarkCheck,
  History,
  Search,
  Tag,
  Plus,
  Trash2,
  ArrowUpRight,
  BookOpen,
  Copy,
  ClipboardPaste,
  HardDriveDownload,
  Compass,
} from 'lucide-react';
import {
  SavedBookmark,
  DivinationRecord,
  ZiweiProfileRecord,
  FengshuiPlanRecord,
  PRESET_ARCHIVE_TAGS,
  buildStudyBackup,
  importStudyBackup,
  encodeSyncCode,
  importSyncCode,
  getStudyBackupStats,
  toggleBookmark,
  addTagToBookmark,
  removeTagFromBookmark,
  buildBookmarkKey,
  getDivinationRecords,
  deleteDivinationRecord,
  subscribeDivinationRecords,
  getZiweiProfiles,
  deleteZiweiProfile,
  subscribeZiweiProfiles,
  getFengshuiPlans,
  deleteFengshuiPlan,
  subscribeFengshuiPlans,
} from '../utils/studyProgress';
import { EARTHLY_BRANCHES } from '../utils/ziweiEngine';
import { subscribeSimulatorStats } from '../utils/caseSimulatorEngine';
import { subscribeDifferentialStats } from '../utils/differentialEngine';
import { loadBookCorpus } from '../data/corpusLoader';
import {
  TabId,
  RecentStudyItem,
  removeRecentStudyItem,
  clearRecentStudyItems,
} from '../utils/navigation';
import { useBodyScrollLock } from '../utils/useBodyScrollLock';

export type StudyArchiveTab = 'bookmarks' | 'tianji' | 'recent' | 'backup';

type TianjiSubFilter = 'all' | 'iching' | 'ziwei' | 'fengshui';

interface StudyBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: StudyArchiveTab;
  bookmarks: SavedBookmark[];
  recentItems: RecentStudyItem[];
  onNavigate: (tab: TabId, itemId?: string, meta?: Omit<RecentStudyItem, 'timestamp'>) => void;
}

function formatRelativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  if (diffMs < 60_000) return '刚刚';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins} 分钟前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} 天前`;
  const d = new Date(timestamp);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${mm}-${dd}`;
}

const REVIEW_BADGE_MAP: Record<string, { label: string; cls: string }> = {
  accurate: { label: '已应验', cls: 'border-[var(--jade)] bg-[var(--jade-soft)] text-[var(--jade)]' },
  partial: { label: '部分应验', cls: 'border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--gold)]' },
  missed: { label: '未应验', cls: 'border-[var(--accent-border)] bg-[var(--accent-light)] text-[var(--accent)]' },
  pending: { label: '待复盘', cls: 'border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-subtle)]' },
};

export const StudyBackupModal: React.FC<StudyBackupModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'bookmarks',
  bookmarks,
  recentItems,
  onNavigate,
}) => {
  useBodyScrollLock(isOpen);
  const [activeTab, setActiveTab] = useState<StudyArchiveTab>(initialTab);
  const [tianjiFilter, setTianjiFilter] = useState<TianjiSubFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('__all__');
  const [selectedCategory, setSelectedCategory] = useState<string>('__all__');
  const [editingTagKey, setEditingTagKey] = useState<string | null>(null);
  const [customTagInput, setCustomTagInput] = useState('');
  const [confirmClearRecent, setConfirmClearRecent] = useState(false);

  // Live Tianji archives (I-Ching + Ziwei + Fengshui)
  const [divinationRecords, setDivinationRecords] = useState<DivinationRecord[]>(() =>
    getDivinationRecords()
  );
  const [ziweiProfiles, setZiweiProfiles] = useState<ZiweiProfileRecord[]>(() =>
    getZiweiProfiles()
  );
  const [fengshuiPlans, setFengshuiPlans] = useState<FengshuiPlanRecord[]>(() =>
    getFengshuiPlans()
  );

  const [stats, setStats] = useState(() => getStudyBackupStats());
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [syncCodeInput, setSyncCodeInput] = useState('');
  const [showSyncPaste, setShowSyncPaste] = useState(false);
  const [offlineCaching, setOfflineCaching] = useState<{
    running: boolean;
    done: number;
    total: number;
  }>({ running: false, done: 0, total: 10 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const u1 = subscribeDivinationRecords(setDivinationRecords);
    const u2 = subscribeZiweiProfiles(setZiweiProfiles);
    const u3 = subscribeFengshuiPlans(setFengshuiPlans);
    const refreshStats = () => setStats(getStudyBackupStats());
    const u4 = subscribeSimulatorStats(refreshStats);
    const u5 = subscribeDifferentialStats(refreshStats);
    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setDivinationRecords(getDivinationRecords());
      setZiweiProfiles(getZiweiProfiles());
      setFengshuiPlans(getFengshuiPlans());
      setStats(getStudyBackupStats());
      setStatus(null);
      setConfirmClearRecent(false);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (isOpen) {
      setStats(getStudyBackupStats());
    }
  }, [
    isOpen,
    bookmarks.length,
    recentItems.length,
    divinationRecords.length,
    ziweiProfiles.length,
    fengshuiPlans.length,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const bookmarkKeySet = useMemo(() => new Set(bookmarks.map(b => b.key)), [bookmarks]);

  const totalTianjiCount =
    divinationRecords.length + ziweiProfiles.length + fengshuiPlans.length;

  // Tag counts across all bookmarked entries
  const tagCounts = useMemo(() => {
    const map = new Map<string, number>();
    let untaggedCount = 0;
    for (const bm of bookmarks) {
      const tags = bm.tags || [];
      if (tags.length === 0) {
        untaggedCount += 1;
      } else {
        for (const t of tags) {
          map.set(t, (map.get(t) || 0) + 1);
        }
      }
    }
    const entries = Array.from(map.entries()).sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN')
    );
    return { entries, untaggedCount, totalUniqueTags: map.size };
  }, [bookmarks]);

  const suggestedTags = useMemo(() => {
    const set = new Set<string>([...PRESET_ARCHIVE_TAGS]);
    for (const [tag] of tagCounts.entries) {
      set.add(tag);
    }
    return Array.from(set);
  }, [tagCounts.entries]);

  const bookmarkCategories = useMemo(() => {
    const map = new Map<string, number>();
    for (const bm of bookmarks) {
      if (!bm.categoryLabel) continue;
      map.set(bm.categoryLabel, (map.get(bm.categoryLabel) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [bookmarks]);

  useEffect(() => {
    if (
      selectedTag !== '__all__' &&
      selectedTag !== '__untagged__' &&
      !tagCounts.entries.some(([tag]) => tag === selectedTag)
    ) {
      setSelectedTag('__all__');
    }
  }, [selectedTag, tagCounts.entries]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredBookmarks = useMemo(() => {
    return bookmarks.filter(bm => {
      const tags = bm.tags || [];
      if (selectedTag === '__untagged__' && tags.length > 0) return false;
      if (selectedTag !== '__all__' && selectedTag !== '__untagged__' && !tags.includes(selectedTag)) {
        return false;
      }
      if (selectedCategory !== '__all__' && bm.categoryLabel !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = `${bm.title} ${bm.subtitle} ${bm.categoryLabel} ${tags.join(' ')}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [bookmarks, selectedTag, selectedCategory, normalizedQuery]);

  const filteredRecentItems = useMemo(() => {
    if (!normalizedQuery) return recentItems;
    return recentItems.filter(item => {
      const haystack = `${item.title} ${item.subtitle} ${item.categoryLabel}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [recentItems, normalizedQuery]);

  // Unified filtered Tianji items sorted newest first
  const filteredTianjiItems = useMemo(() => {
    type UnifiedEntry =
      | { kind: 'iching'; ts: number; data: DivinationRecord }
      | { kind: 'ziwei'; ts: number; data: ZiweiProfileRecord }
      | { kind: 'fengshui'; ts: number; data: FengshuiPlanRecord };

    const out: UnifiedEntry[] = [];
    if (tianjiFilter === 'all' || tianjiFilter === 'iching') {
      for (const r of divinationRecords) {
        const hay = `${r.question} ${r.baseHexName} ${r.changedHexName || ''} ${r.category || ''} ${(r.tags || []).join(' ')} ${r.reviewNote || ''}`.toLowerCase();
        if (!normalizedQuery || hay.includes(normalizedQuery)) {
          out.push({ kind: 'iching', ts: r.createdAt, data: r });
        }
      }
    }
    if (tianjiFilter === 'all' || tianjiFilter === 'ziwei') {
      for (const p of ziweiProfiles) {
        const hay = `${p.name} ${p.bureauName} ${p.fourPillarsSummary} ${p.mingPalaceSummary || ''} ${p.note || ''}`.toLowerCase();
        if (!normalizedQuery || hay.includes(normalizedQuery)) {
          out.push({ kind: 'ziwei', ts: p.updatedAt, data: p });
        }
      }
    }
    if (tianjiFilter === 'all' || tianjiFilter === 'fengshui') {
      for (const f of fengshuiPlans) {
        const hay = `${f.name} ${f.houseTypeLabel} ${f.roomLayout.masterBed} ${f.roomLayout.kitchen} ${f.note || ''}`.toLowerCase();
        if (!normalizedQuery || hay.includes(normalizedQuery)) {
          out.push({ kind: 'fengshui', ts: f.updatedAt, data: f });
        }
      }
    }
    return out.sort((a, b) => b.ts - a.ts);
  }, [divinationRecords, ziweiProfiles, fengshuiPlans, tianjiFilter, normalizedQuery]);

  if (!isOpen) return null;

  const handleJump = (
    tab: TabId,
    itemId: string | undefined,
    title: string,
    subtitle: string,
    categoryLabel: string
  ) => {
    onNavigate(tab, itemId, { tab, itemId, title, subtitle, categoryLabel });
    onClose();
  };

  const handleAddCustomTag = (bookmarkKey: string) => {
    const trimmed = customTagInput.trim().replace(/^#+/, '');
    if (!trimmed) return;
    addTagToBookmark(bookmarkKey, trimmed);
    setCustomTagInput('');
  };

  const handleToggleTagOnBookmark = (bm: SavedBookmark, tag: string) => {
    const hasTag = (bm.tags || []).includes(tag);
    if (hasTag) {
      removeTagFromBookmark(bm.key, tag);
    } else {
      addTagToBookmark(bm.key, tag);
    }
  };

  const handleArchiveRecentAndTag = (item: RecentStudyItem) => {
    const itemId = item.itemId || item.title;
    const key = buildBookmarkKey(item.tab, itemId);
    if (!bookmarkKeySet.has(key)) {
      toggleBookmark({
        tab: item.tab,
        itemId,
        title: item.title,
        subtitle: item.subtitle,
        categoryLabel: item.categoryLabel,
      });
    }
    setActiveTab('bookmarks');
    setSelectedTag('__all__');
    setSelectedCategory('__all__');
    setSearchQuery('');
    setEditingTagKey(key);
    setCustomTagInput('');
  };

  const handleExport = () => {
    const payload = buildStudyBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateTag = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `nihaixia-study-backup-${dateTag}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatus({
      type: 'success',
      text: `已导出本地备份文件（nihaixia-study-backup-${dateTag}.json），包含全部收藏标签、易经占例、紫微命例与阳宅方案。`,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const res = importStudyBackup(content);
      setStats(getStudyBackupStats());
      setStatus({ type: res.ok ? 'success' : 'error', text: res.message });
    };
    reader.onerror = () => {
      setStatus({ type: 'error', text: '读取文件失败，请重试。' });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCopySyncCode = async () => {
    try {
      const code = encodeSyncCode();
      await navigator.clipboard.writeText(code);
      setStatus({
        type: 'success',
        text: `已复制跨设备研习口令（共 ${code.length} 字符），可直接发送至手机或另一台电脑粘贴恢复。`,
      });
    } catch {
      setStatus({
        type: 'error',
        text: '当前浏览器禁止直接写入剪贴板，请使用「导出 JSON 备份」方式传输。',
      });
    }
  };

  const handleImportSyncCode = () => {
    const res = importSyncCode(syncCodeInput);
    setStats(getStudyBackupStats());
    setStatus({ type: res.ok ? 'success' : 'error', text: res.message });
    if (res.ok) {
      setSyncCodeInput('');
      setShowSyncPaste(false);
    }
  };

  const handlePrecacheAllCorpus = async () => {
    const bookIds = [
      'shanghan',
      'jingui',
      'neijing',
      'bencao',
      'zhenjiu',
      'tianji-tianji',
      'tianji-renjian',
      'tianji-dimai',
      'zhongjing-xinfa',
      'stanford-lecture',
    ];
    setOfflineCaching({ running: true, done: 0, total: bookIds.length });
    let loaded = 0;
    try {
      for (const id of bookIds) {
        await loadBookCorpus(id);
        loaded += 1;
        setOfflineCaching({ running: true, done: loaded, total: bookIds.length });
      }
      setStatus({
        type: 'success',
        text: `已将全部 ${bookIds.length} 部全本典籍语料加载并缓存在本地，断网环境下亦可流畅研读与检索。`,
      });
    } catch {
      setStatus({
        type: 'error',
        text: `离线缓存中断（已完成 ${loaded}/${bookIds.length} 部），请检查网络后重试。`,
      });
    } finally {
      setOfflineCaching(prev => ({ ...prev, running: false }));
    }
  };

  return (
    <div
      className="drawer-backdrop-in fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="个人研习藏书阁"
        className="drawer-slide-in relative w-full max-w-xl sm:max-w-2xl h-full bg-[var(--card-bg)] border-l-2 border-[var(--text-main)] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Top Masthead */}
        <header className="px-5 sm:px-6 py-4 border-b border-[var(--card-border)] bg-[var(--bg-surface-soft)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="vermilion-stamp px-2 py-0.5 text-xs shrink-0">藏书阁</span>
            <div className="min-w-0">
              <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug truncate">
                个人研习总档案与本地备份
              </h3>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                收藏书签 · 易经/紫微/阳宅三科档案 · 最近足迹 · 本地 JSON 备份
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--accent)] transition-colors shrink-0"
            aria-label="关闭藏书阁侧边栏"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Hairlined 4-Tab Mode Strip */}
        <nav
          aria-label="藏书阁功能切换"
          className="px-5 sm:px-6 bg-[var(--card-bg)] border-b border-[var(--card-border)] flex items-center gap-5 shrink-0 overflow-x-auto no-scrollbar"
        >
          <button
            type="button"
            onClick={() => {
              setActiveTab('bookmarks');
              setConfirmClearRecent(false);
            }}
            className={`py-3 text-xs sm:text-sm font-serif inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 -mb-[1px] transition-colors ${
              activeTab === 'bookmarks'
                ? 'border-[var(--accent)] text-[var(--accent)] font-bold'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>收藏书签</span>
            <span className="font-mono tabular-nums text-[11px] opacity-80">
              ({bookmarks.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('tianji');
              setConfirmClearRecent(false);
            }}
            className={`py-3 text-xs sm:text-sm font-serif inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 -mb-[1px] transition-colors ${
              activeTab === 'tianji'
                ? 'border-[var(--accent)] text-[var(--accent)] font-bold'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>天纪占命宅</span>
            <span className="font-mono tabular-nums text-[11px] opacity-80">
              ({totalTianjiCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('recent');
              setConfirmClearRecent(false);
            }}
            className={`py-3 text-xs sm:text-sm font-serif inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 -mb-[1px] transition-colors ${
              activeTab === 'recent'
                ? 'border-[var(--accent)] text-[var(--accent)] font-bold'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>最近浏览</span>
            <span className="font-mono tabular-nums text-[11px] opacity-80">
              ({recentItems.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('backup');
              setConfirmClearRecent(false);
              setStats(getStudyBackupStats());
            }}
            className={`py-3 text-xs sm:text-sm font-serif inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 -mb-[1px] transition-colors ${
              activeTab === 'backup'
                ? 'border-[var(--accent)] text-[var(--accent)] font-bold'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>备份与恢复</span>
          </button>
        </nav>

        {/* Fast Search & Filter Controls (Bookmarks, Tianji & Recent Tabs) */}
        {activeTab !== 'backup' && (
          <div className="px-5 sm:px-6 py-3.5 bg-[var(--bg-surface-soft)] border-b border-[var(--card-border)] space-y-3 shrink-0">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-[var(--text-subtle)] absolute left-3 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={
                  activeTab === 'bookmarks'
                    ? '检索已收藏条目的标题、摘要、栏目或 #标签...'
                    : activeTab === 'tianji'
                    ? '检索易经占例、紫微命例或阳宅方案名称、卦象、备注...'
                    : '检索最近研读过的典籍、经方、医案或穴位...'
                }
                className="w-full pl-9 pr-8 py-2 border border-[var(--card-border)] bg-[var(--card-bg)] text-xs sm:text-sm text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="清空检索关键词"
                  className="absolute right-2.5 p-0.5 text-[var(--text-subtle)] hover:text-[var(--accent)]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sub-filter Ribbon for Tianji Tab */}
            {activeTab === 'tianji' && (
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `全部 (${totalTianjiCount})` },
                    { id: 'iching', label: `易经占例 (${divinationRecords.length})` },
                    { id: 'ziwei', label: `紫微命例 (${ziweiProfiles.length})` },
                    { id: 'fengshui', label: `阳宅方案 (${fengshuiPlans.length})` },
                  ] as const
                ).map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTianjiFilter(item.id)}
                    className={`px-2.5 py-0.5 text-[11px] font-serif border transition-colors ${
                      tianjiFilter === item.id
                        ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                        : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}

            {/* Tag & Category Filter Ribbons (Bookmarks Tab) */}
            {activeTab === 'bookmarks' && bookmarks.length > 0 && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[var(--text-subtle)] inline-flex items-center gap-1 mr-1">
                    <Tag className="w-3 h-3" />
                    <span>标签：</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => setSelectedTag('__all__')}
                    className={`px-2 py-0.5 text-[11px] border transition-colors ${
                      selectedTag === '__all__'
                        ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                        : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    全部 ({bookmarks.length})
                  </button>

                  {tagCounts.entries.map(([tag, count]) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(prev => (prev === tag ? '__all__' : tag))}
                      className={`px-2 py-0.5 text-[11px] border transition-colors ${
                        selectedTag === tag
                          ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                          : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      #{tag} ({count})
                    </button>
                  ))}

                  {tagCounts.untaggedCount > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedTag(prev => (prev === '__untagged__' ? '__all__' : '__untagged__'))
                      }
                      className={`px-2 py-0.5 text-[11px] border transition-colors ${
                        selectedTag === '__untagged__'
                          ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                          : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-subtle)] hover:border-[var(--accent)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      未标类 ({tagCounts.untaggedCount})
                    </button>
                  )}
                </div>

                {bookmarkCategories.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[var(--card-border-subtle)]">
                    <span className="text-[11px] text-[var(--text-subtle)] mr-1">栏目：</span>
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('__all__')}
                      className={`px-2 py-0.5 text-[11px] border transition-colors ${
                        selectedCategory === '__all__'
                          ? 'border-[var(--text-main)] bg-[var(--bg-surface-hover)] text-[var(--text-main)] font-bold'
                          : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      全部
                    </button>
                    {bookmarkCategories.map(([cat, count]) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(prev => (prev === cat ? '__all__' : cat))}
                        className={`px-2 py-0.5 text-[11px] border transition-colors ${
                          selectedCategory === cat
                            ? 'border-[var(--text-main)] bg-[var(--bg-surface-hover)] text-[var(--text-main)] font-bold'
                            : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
                        }`}
                      >
                        {cat} ({count})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Recent Tab Utility Bar */}
            {activeTab === 'recent' && recentItems.length > 0 && (
              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span>
                  共保留最近 <strong className="font-mono tabular-nums text-[var(--text-main)]">{recentItems.length}</strong> 条研读足迹（支持一键转入收藏并打标）
                </span>
                {confirmClearRecent ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        clearRecentStudyItems();
                        setConfirmClearRecent(false);
                      }}
                      className="px-2 py-0.5 bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold"
                    >
                      确认清空
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearRecent(false)}
                      className="px-2 py-0.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)]"
                    >
                      取消
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearRecent(true)}
                    className="inline-flex items-center gap-1 text-[var(--text-subtle)] hover:text-[var(--accent)] transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>清空足迹</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">
          {activeTab === 'bookmarks' ? (
            bookmarks.length === 0 ? (
              <div className="py-12 px-6 text-center border border-[var(--card-border)] bg-[var(--bg-surface-soft)] space-y-3">
                <Bookmark className="w-7 h-7 text-[var(--accent)] mx-auto opacity-75" />
                <div className="font-serif font-bold text-base text-[var(--text-main)]">
                  藏书阁暂无收藏条目
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed max-w-sm mx-auto">
                  在典籍精读、辨证查方、1257 医案、经络穴位或 64 卦变爻台中点击「收藏」，或直接在「最近浏览」中一键归档，即可在此处打标分类与随时检索。
                </p>
                {recentItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('recent')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs font-serif font-bold text-[var(--accent)] transition-colors"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>从最近浏览中挑选收藏 ({recentItems.length})</span>
                  </button>
                )}
              </div>
            ) : filteredBookmarks.length === 0 ? (
              <div className="py-10 px-6 text-center border border-[var(--card-border)] bg-[var(--bg-surface-soft)] space-y-2.5">
                <p className="text-sm font-serif text-[var(--text-muted)]">
                  未找到符合当前检索条件或标签分类的收藏条目。
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedTag('__all__');
                    setSelectedCategory('__all__');
                  }}
                  className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs text-[var(--accent)] font-bold"
                >
                  重置筛选条件
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[var(--card-border-subtle)] border border-[var(--card-border)] bg-[var(--card-bg)]">
                {filteredBookmarks.map(bm => {
                  const tags = bm.tags || [];
                  const isEditingThis = editingTagKey === bm.key;
                  return (
                    <div
                      key={bm.key}
                      className="p-4 sm:p-5 hover:bg-[var(--bg-surface-hover)] transition-colors space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="archival-tag shrink-0">{bm.categoryLabel}</span>
                          <span className="text-[11px] font-mono tabular-nums text-[var(--text-subtle)]">
                            {formatRelativeTime(bm.savedAt)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTagKey(prev => (prev === bm.key ? null : bm.key));
                              setCustomTagInput('');
                            }}
                            className={`px-2 py-1 border text-[11px] inline-flex items-center gap-1 transition-colors ${
                              isEditingThis
                                ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                                : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                            }`}
                          >
                            <Tag className="w-3 h-3" />
                            <span>{isEditingThis ? '完成打标' : '标类'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              toggleBookmark({
                                tab: bm.tab,
                                itemId: bm.itemId,
                                title: bm.title,
                                subtitle: bm.subtitle,
                                categoryLabel: bm.categoryLabel,
                              })
                            }
                            title="移除收藏"
                            aria-label={`移除收藏 ${bm.title}`}
                            className="p-1 border border-transparent text-[var(--text-subtle)] hover:text-[var(--accent)] hover:border-[var(--card-border)] transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleJump(bm.tab, bm.itemId, bm.title, bm.subtitle, bm.categoryLabel)
                        }
                        className="group w-full text-left flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="font-serif font-bold text-[15px] text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                            {bm.title}
                          </div>
                          {bm.subtitle && (
                            <p className="text-xs text-[var(--text-muted)] leading-relaxed line-clamp-2">
                              {bm.subtitle}
                            </p>
                          )}
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[var(--text-subtle)] shrink-0 mt-0.5 group-hover:text-[var(--accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      </button>

                      {tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {tags.map(tag => (
                            <span
                              key={tag}
                              className="inline-flex items-center border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[11px] text-[var(--text-main)]"
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedTag(tag)}
                                title={`按 #${tag} 筛选`}
                                className="px-1.5 py-0.5 hover:text-[var(--accent)] transition-colors"
                              >
                                #{tag}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeTagFromBookmark(bm.key, tag)}
                                title={`移除标签 #${tag}`}
                                aria-label={`移除标签 ${tag}`}
                                className="px-1 py-0.5 border-l border-[var(--card-border)] text-[var(--text-subtle)] hover:text-[var(--accent)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      {isEditingThis && (
                        <div className="mt-2 p-3 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] space-y-2.5">
                          <div className="text-[11px] text-[var(--text-muted)] flex items-center justify-between">
                            <span>点击预设标签快速归类，或输入自定义标签：</span>
                            <span className="font-mono tabular-nums text-[var(--text-subtle)]">
                              {tags.length}/8
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {suggestedTags.map(tag => {
                              const active = tags.includes(tag);
                              return (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() => handleToggleTagOnBookmark(bm, tag)}
                                  className={`px-2 py-0.5 text-[11px] border transition-colors ${
                                    active
                                      ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                                      : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]'
                                  }`}
                                >
                                  {active ? '✓ ' : '+ '}#{tag}
                                </button>
                              );
                            })}
                          </div>
                          <form
                            onSubmit={e => {
                              e.preventDefault();
                              handleAddCustomTag(bm.key);
                            }}
                            className="flex items-center gap-2"
                          >
                            <input
                              type="text"
                              value={customTagInput}
                              onChange={e => setCustomTagInput(e.target.value)}
                              maxLength={16}
                              placeholder="输入新标签（如：太阳病、太阴寒湿）..."
                              className="flex-1 px-2.5 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-xs text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)]"
                            />
                            <button
                              type="submit"
                              disabled={!customTagInput.trim()}
                              className="px-3 py-1.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] disabled:opacity-40 text-[var(--accent-on-solid)] text-xs font-bold inline-flex items-center gap-1 transition-colors shrink-0"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>添加</span>
                            </button>
                          </form>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )
          ) : activeTab === 'tianji' ? (
            totalTianjiCount === 0 ? (
              <div className="py-12 px-6 text-center border border-[var(--card-border)] bg-[var(--bg-surface-soft)] space-y-3.5">
                <Compass className="w-7 h-7 text-[var(--accent)] mx-auto opacity-75" />
                <div className="font-serif font-bold text-base text-[var(--text-main)]">
                  天纪占测、命例与阳宅档案暂空
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed max-w-sm mx-auto">
                  在 64 卦起卦推演台保存的占测记录、紫微斗数排盘留存的命例，以及阳宅九宫罗盘存档的户型方案，都将统一汇总至此，方便随时一键直达复盘。
                </p>
                <div className="flex items-center justify-center flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('hexagrams');
                      onClose();
                    }}
                    className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs font-serif font-bold text-[var(--accent)] transition-colors"
                  >
                    前往 64 卦起卦台 ↗
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('tianji_calc');
                      onClose();
                    }}
                    className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] hover:text-[var(--accent)] transition-colors"
                  >
                    前往紫微排盘 ↗
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('fengshui');
                      onClose();
                    }}
                    className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs font-serif font-bold text-[var(--jade)] transition-colors"
                  >
                    前往阳宅罗盘 ↗
                  </button>
                </div>
              </div>
            ) : filteredTianjiItems.length === 0 ? (
              <div className="py-10 px-6 text-center border border-[var(--card-border)] bg-[var(--bg-surface-soft)] space-y-2.5">
                <p className="text-sm font-serif text-[var(--text-muted)]">
                  未在天纪档案中检索到匹配条目。
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setTianjiFilter('all');
                  }}
                  className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs text-[var(--accent)] font-bold"
                >
                  重置筛选
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[var(--card-border-subtle)] border border-[var(--card-border)] bg-[var(--card-bg)]">
                {filteredTianjiItems.map(entry => {
                  if (entry.kind === 'iching') {
                    const r = entry.data;
                    const badge = REVIEW_BADGE_MAP[r.reviewOutcome || 'pending'] || REVIEW_BADGE_MAP.pending;
                    return (
                      <div
                        key={`ic-${r.id}`}
                        className="p-4 sm:p-5 hover:bg-[var(--bg-surface-hover)] transition-colors space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="archival-tag">易经占例</span>
                            {r.category && (
                              <span className="px-1.5 py-0.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[10px] font-serif text-[var(--text-muted)]">
                                {r.category}
                              </span>
                            )}
                            <span className={`px-1.5 py-0.5 border text-[10px] font-serif font-bold ${badge.cls}`}>
                              {badge.label}
                            </span>
                            <span className="text-[11px] font-mono tabular-nums text-[var(--text-subtle)]">
                              {formatRelativeTime(r.createdAt)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteDivinationRecord(r.id)}
                            aria-label={`删除占例 ${r.question}`}
                            className="p-1 text-[var(--text-subtle)] hover:text-[var(--accent)] transition-colors shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleJump(
                              'hexagrams',
                              `record:${r.id}`,
                              `${r.baseHexName}${r.changedHexName ? ` 之 ${r.changedHexName}` : ''}`,
                              r.question,
                              '易经占例'
                            )
                          }
                          className="group w-full text-left flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="font-serif font-bold text-[15px] text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                              {r.question}
                            </div>
                            <div className="text-xs font-serif text-[var(--accent)]">
                              {r.baseHexName}
                              {r.changedHexName ? ` → ${r.changedHexName}` : '（六爻安静）'}
                              {r.movingYaos.length > 0 && ` · ${r.movingYaos.length}动爻`}
                            </div>
                            {r.reviewNote && (
                              <p className="text-xs text-[var(--text-muted)] line-clamp-1">
                                复盘：{r.reviewNote}
                              </p>
                            )}
                          </div>
                          <ArrowUpRight className="w-4 h-4 text-[var(--text-subtle)] shrink-0 mt-0.5 group-hover:text-[var(--accent)] transition-colors" />
                        </button>
                      </div>
                    );
                  }

                  if (entry.kind === 'ziwei') {
                    const p = entry.data;
                    return (
                      <div
                        key={`zw-${p.id}`}
                        className="p-4 sm:p-5 hover:bg-[var(--bg-surface-hover)] transition-colors space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="archival-tag">紫微命例</span>
                            <span className="px-1.5 py-0.5 border border-[var(--accent-border)] bg-[var(--accent-light)] text-[10px] font-serif font-bold text-[var(--accent)]">
                              {p.gender === 'male' ? '乾造' : '坤造'} · {p.bureauName}
                            </span>
                            <span className="text-[11px] font-mono tabular-nums text-[var(--text-subtle)]">
                              {formatRelativeTime(p.updatedAt)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteZiweiProfile(p.id)}
                            aria-label={`删除命例 ${p.name}`}
                            className="p-1 text-[var(--text-subtle)] hover:text-[var(--accent)] transition-colors shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleJump(
                              'tianji_calc',
                              `profile:${p.id}`,
                              `紫微命例 · ${p.name}`,
                              `${p.fourPillarsSummary} · ${p.bureauName}`,
                              '紫微命例'
                            )
                          }
                          className="group w-full text-left flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="font-serif font-bold text-[15px] text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                              {p.name}
                            </div>
                            <div className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                              {p.birthYear}-{String(p.birthMonth).padStart(2, '0')}-{String(p.birthDay).padStart(2, '0')} {EARTHLY_BRANCHES[p.birthHour]}时 ｜ {p.fourPillarsSummary}
                            </div>
                            {p.note && (
                              <p className="text-xs text-[var(--text-subtle)] line-clamp-1">
                                简注：{p.note}
                              </p>
                            )}
                          </div>
                          <ArrowUpRight className="w-4 h-4 text-[var(--text-subtle)] shrink-0 mt-0.5 group-hover:text-[var(--accent)] transition-colors" />
                        </button>
                      </div>
                    );
                  }

                  const f = entry.data;
                  return (
                    <div
                      key={`fs-${f.id}`}
                      className="p-4 sm:p-5 hover:bg-[var(--bg-surface-hover)] transition-colors space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="archival-tag">阳宅方案</span>
                          <span
                            className={`px-1.5 py-0.5 border text-[10px] font-serif font-bold ${
                              f.isHouseMatchMing
                                ? 'border-[var(--jade)] bg-[var(--jade-soft)] text-[var(--jade)]'
                                : 'border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--gold)]'
                            }`}
                          >
                            {f.isHouseMatchMing ? '宅命相配' : '宅命分属'}
                          </span>
                          <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                            吉{f.goodCount} · 慎{f.warnCount} · 凶{f.dangerCount}
                          </span>
                          <span className="text-[11px] font-mono tabular-nums text-[var(--text-subtle)]">
                            {formatRelativeTime(f.updatedAt)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteFengshuiPlan(f.id)}
                          aria-label={`删除宅局 ${f.name}`}
                          className="p-1 text-[var(--text-subtle)] hover:text-[var(--accent)] transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleJump(
                            'fengshui',
                            `plan:${f.id}`,
                            `阳宅方案 · ${f.name}`,
                            `${f.houseTypeLabel} · 吉${f.goodCount} 慎${f.warnCount} 凶${f.dangerCount}`,
                            '阳宅方案'
                          )
                        }
                        className="group w-full text-left flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="font-serif font-bold text-[15px] text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                            {f.name}
                          </div>
                          <div className="text-xs font-serif text-[var(--text-muted)]">
                            {f.houseTypeLabel} ｜ 卧:{f.roomLayout.masterBed.split(' ')[0]} · 灶:{f.roomLayout.kitchen.split(' ')[0]} · 厕:{f.roomLayout.toilet.split(' ')[0]} · 书:{f.roomLayout.study.split(' ')[0]}
                          </div>
                          {f.note && (
                            <p className="text-xs text-[var(--text-subtle)] line-clamp-1">
                              备注：{f.note}
                            </p>
                          )}
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[var(--text-subtle)] shrink-0 mt-0.5 group-hover:text-[var(--accent)] transition-colors" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )
          ) : activeTab === 'recent' ? (
            recentItems.length === 0 ? (
              <div className="py-12 px-6 text-center border border-[var(--card-border)] bg-[var(--bg-surface-soft)] space-y-2">
                <History className="w-7 h-7 text-[var(--text-subtle)] mx-auto" />
                <div className="font-serif font-bold text-base text-[var(--text-main)]">
                  暂无最近浏览足迹
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  翻阅典籍、经方、医案或穴位后，系统会自动将研读足迹归档至此。
                </p>
              </div>
            ) : filteredRecentItems.length === 0 ? (
              <div className="py-10 px-6 text-center border border-[var(--card-border)] bg-[var(--bg-surface-soft)] space-y-2">
                <p className="text-sm font-serif text-[var(--text-muted)]">
                  未在最近浏览足迹中检索到 “{searchQuery}”。
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-xs text-[var(--accent)] font-bold"
                >
                  清空搜索
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[var(--card-border-subtle)] border border-[var(--card-border)] bg-[var(--card-bg)]">
                {filteredRecentItems.map((item, idx) => {
                  const candidateId = item.itemId || item.title;
                  const key = buildBookmarkKey(item.tab, candidateId);
                  const alreadyBookmarked = bookmarkKeySet.has(key);
                  return (
                    <div
                      key={`${item.tab}-${item.itemId || idx}`}
                      className="p-4 hover:bg-[var(--bg-surface-hover)] transition-colors space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="archival-tag shrink-0">{item.categoryLabel}</span>
                          <span className="text-[11px] font-mono tabular-nums text-[var(--text-subtle)]">
                            {formatRelativeTime(item.timestamp)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleArchiveRecentAndTag(item)}
                            className={`px-2 py-1 border text-[11px] inline-flex items-center gap-1 transition-colors ${
                              alreadyBookmarked
                                ? 'border-[var(--jade)] bg-[var(--jade-soft)] text-[var(--jade)] font-bold hover:border-[var(--accent)] hover:text-[var(--accent)]'
                                : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                            }`}
                          >
                            {alreadyBookmarked ? (
                              <>
                                <BookmarkCheck className="w-3 h-3" />
                                <span>已藏 · 标类</span>
                              </>
                            ) : (
                              <>
                                <Bookmark className="w-3 h-3" />
                                <span>收藏并标类</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeRecentStudyItem(item.tab, item.itemId)}
                            title="移除此条足迹"
                            aria-label={`移除足迹 ${item.title}`}
                            className="p-1 text-[var(--text-subtle)] hover:text-[var(--accent)] transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleJump(
                            item.tab,
                            item.itemId,
                            item.title,
                            item.subtitle,
                            item.categoryLabel
                          )
                        }
                        className="group w-full text-left flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="font-serif font-bold text-[15px] text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                            {item.title}
                          </div>
                          {item.subtitle && (
                            <p className="text-xs text-[var(--text-muted)] leading-relaxed line-clamp-2">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[var(--text-subtle)] shrink-0 mt-0.5 group-hover:text-[var(--accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            /* Backup & Restore Tab */
            <div className="space-y-6">
              <div className="song-marginalia-note text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                所有收藏书签与自定义标签、易经占测档案、紫微命例、阳宅方案、典籍阅读进度、分卷朱批与自建复习卡、盲测真案与类方对决战绩、归档案笺、闪卡掌握记录与健康自测历史均保存在当前浏览器本地。更换设备或清理缓存前，建议导出 JSON 备份或复制研习口令妥善留存。
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-[var(--card-border)] border border-[var(--card-border)] text-center">
                <div className="p-3.5 bg-[var(--card-bg)]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[var(--accent)]">
                    {stats.bookmarksCount}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">收藏条目</div>
                </div>
                <div className="p-3.5 bg-[var(--card-bg)]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[var(--accent)]">
                    {stats.divinationRecordsCount}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">易经占例</div>
                </div>
                <div className="p-3.5 bg-[var(--card-bg)]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[var(--gold)]">
                    {stats.ziweiProfilesCount}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">紫微命例</div>
                </div>
                <div className="p-3.5 bg-[var(--card-bg)]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[var(--jade)]">
                    {stats.fengshuiPlansCount}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">阳宅方案</div>
                </div>
                <div className="p-3.5 bg-[var(--card-bg)]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[var(--text-main)]">
                    {tagCounts.totalUniqueTags}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">自定义标签</div>
                </div>
                <div className="p-3.5 bg-[var(--card-bg)]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[var(--text-main)]">
                    {stats.booksTrackedCount}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">典籍进度</div>
                </div>
                <div className="p-3.5 bg-[var(--card-bg)]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[var(--jade)]">
                    {stats.chapterNotesCount} / {stats.customFlashcardsCount}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">朱批 / 自建卡</div>
                </div>
                <div className="p-3.5 bg-[var(--card-bg)]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[var(--text-main)]">
                    {stats.caseDrilledCount} / {stats.masteredCardsCount}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">医案 / 闪卡</div>
                </div>
                <div className="p-3.5 bg-[var(--card-bg)]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[var(--text-main)]">
                    {stats.healthRecordsCount} / {stats.readerNoteLength}字
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">自测 / 随笔</div>
                </div>
                <div className="p-3.5 bg-[var(--card-bg)]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[var(--jade)]">
                    {stats.simulatorMasteredCount} / {stats.simulatorBestStreak}连
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">盲测通关 / 连对</div>
                </div>
                <div className="p-3.5 bg-[var(--card-bg)]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[var(--accent)]">
                    {stats.differentialMasteredCount} / {stats.differentialBestScore}分
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">类方通关 / 最高分</div>
                </div>
                <div className="p-3.5 bg-[var(--card-bg)]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[var(--gold)]">
                    {stats.savedClinicalRecordsCount} / {stats.savedPrescriptionsCount}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">归档案笺 / 合方</div>
                </div>
              </div>

              {status && (
                <div
                  className={`border-l-2 pl-3.5 py-1.5 text-xs flex items-start gap-2 ${
                    status.type === 'success'
                      ? 'border-[var(--jade)] text-[var(--jade)]'
                      : 'border-[var(--accent)] text-[var(--accent)]'
                  }`}
                >
                  {status.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span className="text-[var(--text-main)] leading-relaxed">{status.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleExport}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs sm:text-sm font-serif font-bold transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>导出 JSON 备份</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-[var(--text-main)] text-xs sm:text-sm font-serif font-bold transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>从文件恢复数据</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              {/* Cross-Device Instant Sync Code */}
              <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-xs font-serif font-bold text-[var(--text-main)]">
                    <span className="song-kicker-mark" aria-hidden="true" />
                    <span>跨设备研习口令（零账号秒传）</span>
                  </div>
                  <span className="text-[11px] font-serif text-[var(--text-subtle)]">
                    含收藏、三科档案、盲测与类方战绩、案笺及排程
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopySyncCode}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>一键复制研习口令</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSyncPaste(v => !v)}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 border text-xs font-serif font-bold transition-colors ${
                      showSyncPaste
                        ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                        : 'border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-[var(--text-main)]'
                    }`}
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" />
                    <span>粘贴口令导入</span>
                  </button>
                </div>

                {showSyncPaste && (
                  <div className="space-y-2 pt-1">
                    <textarea
                      rows={3}
                      value={syncCodeInput}
                      onChange={e => setSyncCodeInput(e.target.value)}
                      placeholder="在此粘贴 NI-SYNC-V1:: 开头的研习口令或完整 JSON 文本..."
                      className="w-full p-2.5 bg-[var(--card-bg)] border border-[var(--card-border)] focus:border-[var(--accent)] focus:outline-none text-xs font-mono text-[var(--text-main)] placeholder:text-[var(--text-subtle)]"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowSyncPaste(false);
                          setSyncCodeInput('');
                        }}
                        className="px-3 py-1.5 border border-[var(--card-border)] text-xs font-serif text-[var(--text-muted)] hover:text-[var(--text-main)]"
                      >
                        取消
                      </button>
                      <button
                        type="button"
                        onClick={handleImportSyncCode}
                        className="px-3.5 py-1.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold transition-colors"
                      >
                        校验并恢复档案
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Offline Corpus Precache for PWA */}
              <div className="border border-[var(--card-border)] bg-[var(--card-bg)] p-4 flex items-center justify-between gap-3 flex-wrap">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-serif font-bold text-[var(--text-main)]">
                    <span className="song-kicker-mark-jade" aria-hidden="true" />
                    <span>离线典籍预缓存（PWA 断网研读）</span>
                  </div>
                  <p className="text-[11px] font-serif text-[var(--text-muted)]">
                    提前将十部全本原著语料拉入本地缓存，高铁、航班等断网场景亦可随时通读与检索。
                  </p>
                </div>
                <button
                  type="button"
                  disabled={offlineCaching.running}
                  onClick={handlePrecacheAllCorpus}
                  className="px-3.5 py-2 border border-[var(--jade)] bg-[var(--jade-soft)] hover:bg-[var(--jade-solid)] hover:text-[var(--accent-on-solid)] text-[var(--jade)] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60 shrink-0"
                >
                  <HardDriveDownload className="w-3.5 h-3.5" />
                  <span>
                    {offlineCaching.running
                      ? `缓存中 (${offlineCaching.done}/${offlineCaching.total})`
                      : offlineCaching.done === offlineCaching.total && offlineCaching.done > 0
                      ? '十部全本已就绪'
                      : '一键缓存十部全本'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Contextual Footer */}
        <footer className="px-5 sm:px-6 py-3.5 border-t border-[var(--card-border)] bg-[var(--bg-surface-soft)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            {bookmarks.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onNavigate('flashcards');
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-serif font-bold text-[var(--accent)] hover:underline underline-offset-4"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>用收藏做闪卡复习</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeTab !== 'backup' && (
              <button
                type="button"
                onClick={() => setActiveTab('backup')}
                className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs text-[var(--text-muted)] hover:text-[var(--accent)] inline-flex items-center gap-1.5 transition-colors"
              >
                <Database className="w-3.5 h-3.5" />
                <span>导出 / 恢复</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--text-main)] text-xs text-[var(--text-main)] font-bold transition-colors"
            >
              收起藏书阁
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
};
