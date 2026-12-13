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
} from 'lucide-react';
import {
  SavedBookmark,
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
} from '../utils/studyProgress';
import { loadBookCorpus } from '../data/corpusLoader';
import {
  TabId,
  RecentStudyItem,
  removeRecentStudyItem,
  clearRecentStudyItems,
} from '../utils/navigation';
import { useBodyScrollLock } from '../utils/useBodyScrollLock';

export type StudyArchiveTab = 'bookmarks' | 'recent' | 'backup';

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
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('__all__');
  const [selectedCategory, setSelectedCategory] = useState<string>('__all__');
  const [editingTagKey, setEditingTagKey] = useState<string | null>(null);
  const [customTagInput, setCustomTagInput] = useState('');
  const [confirmClearRecent, setConfirmClearRecent] = useState(false);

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
    if (isOpen) {
      setActiveTab(initialTab);
      setStats(getStudyBackupStats());
      setStatus(null);
      setConfirmClearRecent(false);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (isOpen) {
      setStats(getStudyBackupStats());
    }
  }, [isOpen, bookmarks.length, recentItems.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const bookmarkKeySet = useMemo(() => new Set(bookmarks.map(b => b.key)), [bookmarks]);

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
    const entries = Array.from(map.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'));
    return { entries, untaggedCount, totalUniqueTags: map.size };
  }, [bookmarks]);

  // All selectable tags for inline editor (presets + user's existing custom tags)
  const suggestedTags = useMemo(() => {
    const set = new Set<string>([...PRESET_ARCHIVE_TAGS]);
    for (const [tag] of tagCounts.entries) {
      set.add(tag);
    }
    return Array.from(set);
  }, [tagCounts.entries]);

  // Category filter options derived from bookmarks
  const bookmarkCategories = useMemo(() => {
    const map = new Map<string, number>();
    for (const bm of bookmarks) {
      if (!bm.categoryLabel) continue;
      map.set(bm.categoryLabel, (map.get(bm.categoryLabel) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [bookmarks]);

  // Reset invalid selectedTag if user removes the last item carrying that tag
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
      text: `已导出本地备份文件（nihaixia-study-backup-${dateTag}.json），包含全部收藏标签与足迹记录。`,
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
      className="drawer-backdrop-in fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="个人研习藏书阁"
        className="drawer-slide-in relative w-full max-w-xl sm:max-w-2xl h-full bg-[#FBF6EB] border-l-2 border-[#2A2016] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Top Masthead */}
        <header className="px-5 sm:px-6 py-4 border-b border-[#D8C6A8] bg-[#F4EBD9] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="vermilion-stamp px-2 py-0.5 text-xs shrink-0">藏书阁</span>
            <div className="min-w-0">
              <h3 className="font-serif font-bold text-base sm:text-lg text-[#2A2016] leading-snug truncate">
                个人研习档案与本地备份
              </h3>
              <p className="text-[11px] text-[#6B5644] truncate">
                收藏标签分类 · 最近足迹检索 · 本地 JSON 备份恢复
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 border border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644] hover:text-[#2A2016] hover:border-[#A6281D] transition-colors shrink-0"
            aria-label="关闭藏书阁侧边栏"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Hairlined 3-Tab Mode Strip */}
        <nav
          aria-label="藏书阁功能切换"
          className="px-5 sm:px-6 bg-[#FBF6EB] border-b border-[#D8C6A8] flex items-center gap-6 shrink-0 overflow-x-auto no-scrollbar"
        >
          <button
            type="button"
            onClick={() => {
              setActiveTab('bookmarks');
              setConfirmClearRecent(false);
            }}
            className={`py-3 text-xs sm:text-sm font-serif inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 -mb-[1px] transition-colors ${
              activeTab === 'bookmarks'
                ? 'border-[#A6281D] text-[#A6281D] font-bold'
                : 'border-transparent text-[#6B5644] hover:text-[#2A2016]'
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
              setActiveTab('recent');
              setConfirmClearRecent(false);
            }}
            className={`py-3 text-xs sm:text-sm font-serif inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 -mb-[1px] transition-colors ${
              activeTab === 'recent'
                ? 'border-[#A6281D] text-[#A6281D] font-bold'
                : 'border-transparent text-[#6B5644] hover:text-[#2A2016]'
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
                ? 'border-[#A6281D] text-[#A6281D] font-bold'
                : 'border-transparent text-[#6B5644] hover:text-[#2A2016]'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>备份与恢复</span>
          </button>
        </nav>

        {/* Fast Search & Tag Classification Controls (Bookmarks & Recent Tabs) */}
        {activeTab !== 'backup' && (
          <div className="px-5 sm:px-6 py-3.5 bg-[#F4EBD9]/60 border-b border-[#D8C6A8] space-y-3 shrink-0">
            {/* Search Input */}
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-[#8A7662] absolute left-3 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={
                  activeTab === 'bookmarks'
                    ? '检索已收藏条目的标题、摘要、栏目或 #标签...'
                    : '检索最近研读过的典籍、经方、医案或穴位...'
                }
                className="w-full pl-9 pr-8 py-2 border border-[#D8C6A8] bg-[#FBF6EB] text-xs sm:text-sm text-[#2A2016] placeholder:text-[#8A7662] focus:outline-none focus:border-[#A6281D]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="清空检索关键词"
                  className="absolute right-2.5 p-0.5 text-[#8A7662] hover:text-[#A6281D]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Tag & Category Filter Ribbons (Bookmarks Tab) */}
            {activeTab === 'bookmarks' && bookmarks.length > 0 && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[#8A7662] inline-flex items-center gap-1 mr-1">
                    <Tag className="w-3 h-3" />
                    <span>标签：</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => setSelectedTag('__all__')}
                    className={`px-2 py-0.5 text-[11px] border transition-colors ${
                      selectedTag === '__all__'
                        ? 'border-[#A6281D] bg-[#A6281D] text-[#FBF6EB] font-bold'
                        : 'border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644] hover:border-[#A6281D] hover:text-[#2A2016]'
                    }`}
                  >
                    全部 ({bookmarks.length})
                  </button>

                  {tagCounts.entries.map(([tag, count]) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        setSelectedTag(prev => (prev === tag ? '__all__' : tag))
                      }
                      className={`px-2 py-0.5 text-[11px] border transition-colors ${
                        selectedTag === tag
                          ? 'border-[#A6281D] bg-[#A6281D] text-[#FBF6EB] font-bold'
                          : 'border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644] hover:border-[#A6281D] hover:text-[#2A2016]'
                      }`}
                    >
                      #{tag} ({count})
                    </button>
                  ))}

                  {tagCounts.untaggedCount > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedTag(prev =>
                          prev === '__untagged__' ? '__all__' : '__untagged__'
                        )
                      }
                      className={`px-2 py-0.5 text-[11px] border transition-colors ${
                        selectedTag === '__untagged__'
                          ? 'border-[#A6281D] bg-[#A6281D] text-[#FBF6EB] font-bold'
                          : 'border-[#D8C6A8] bg-[#FBF6EB] text-[#8A7662] hover:border-[#A6281D] hover:text-[#2A2016]'
                      }`}
                    >
                      未标类 ({tagCounts.untaggedCount})
                    </button>
                  )}
                </div>

                {bookmarkCategories.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#E8DBC5]">
                    <span className="text-[11px] text-[#8A7662] mr-1">栏目：</span>
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('__all__')}
                      className={`px-2 py-0.5 text-[11px] border transition-colors ${
                        selectedCategory === '__all__'
                          ? 'border-[#2A2016] bg-[#EFE4CE] text-[#2A2016] font-bold'
                          : 'border-transparent text-[#6B5644] hover:text-[#2A2016]'
                      }`}
                    >
                      全部
                    </button>
                    {bookmarkCategories.map(([cat, count]) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          setSelectedCategory(prev => (prev === cat ? '__all__' : cat))
                        }
                        className={`px-2 py-0.5 text-[11px] border transition-colors ${
                          selectedCategory === cat
                            ? 'border-[#2A2016] bg-[#EFE4CE] text-[#2A2016] font-bold'
                            : 'border-transparent text-[#6B5644] hover:text-[#2A2016]'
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
              <div className="flex items-center justify-between text-[11px] text-[#6B5644]">
                <span>
                  共保留最近 <strong className="font-mono tabular-nums text-[#2A2016]">{recentItems.length}</strong> 条研读足迹（支持一键转入收藏并打标）
                </span>
                {confirmClearRecent ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        clearRecentStudyItems();
                        setConfirmClearRecent(false);
                      }}
                      className="px-2 py-0.5 bg-[#A6281D] text-[#FBF6EB] font-bold"
                    >
                      确认清空
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearRecent(false)}
                      className="px-2 py-0.5 border border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644]"
                    >
                      取消
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearRecent(true)}
                    className="inline-flex items-center gap-1 text-[#8A7662] hover:text-[#A6281D] transition-colors"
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
              <div className="py-12 px-6 text-center border border-[#D8C6A8] bg-[#F4EBD9]/45 space-y-3">
                <Bookmark className="w-7 h-7 text-[#A6281D]/70 mx-auto" />
                <div className="font-serif font-bold text-base text-[#2A2016]">
                  藏书阁暂无收藏条目
                </div>
                <p className="text-xs text-[#6B5644] leading-relaxed max-w-sm mx-auto">
                  在典籍精读、辨证查方、1257 医案、经络穴位或 64 卦变爻台中点击「收藏」，或直接在「最近浏览」中一键归档，即可在此处打标分类与随时检索。
                </p>
                {recentItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('recent')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D] text-xs font-serif font-bold text-[#A6281D] transition-colors"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>从最近浏览中挑选收藏 ({recentItems.length})</span>
                  </button>
                )}
              </div>
            ) : filteredBookmarks.length === 0 ? (
              <div className="py-10 px-6 text-center border border-[#D8C6A8] bg-[#F4EBD9]/45 space-y-2.5">
                <p className="text-sm font-serif text-[#6B5644]">
                  未找到符合当前检索条件或标签分类的收藏条目。
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedTag('__all__');
                    setSelectedCategory('__all__');
                  }}
                  className="px-3 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D] text-xs text-[#A6281D] font-bold"
                >
                  重置筛选条件
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#E8DBC5] border border-[#D8C6A8] bg-[#FBF6EB]">
                {filteredBookmarks.map(bm => {
                  const tags = bm.tags || [];
                  const isEditingThis = editingTagKey === bm.key;
                  return (
                    <div
                      key={bm.key}
                      className="p-4 sm:p-5 hover:bg-[#F4EBD9]/50 transition-colors space-y-2.5"
                    >
                      {/* Row 1: Category, Time & Quick Actions */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="archival-tag shrink-0">{bm.categoryLabel}</span>
                          <span className="text-[11px] font-mono tabular-nums text-[#8A7662]">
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
                                ? 'border-[#A6281D] bg-[#A6281D] text-[#FBF6EB] font-bold'
                                : 'border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644] hover:border-[#A6281D] hover:text-[#A6281D]'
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
                            className="p-1 border border-transparent text-[#8A7662] hover:text-[#A6281D] hover:border-[#D8C6A8] transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Row 2: Clickable Title & Subtitle */}
                      <button
                        type="button"
                        onClick={() =>
                          handleJump(bm.tab, bm.itemId, bm.title, bm.subtitle, bm.categoryLabel)
                        }
                        className="group w-full text-left flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="font-serif font-bold text-[15px] text-[#2A2016] group-hover:text-[#A6281D] transition-colors leading-snug">
                            {bm.title}
                          </div>
                          {bm.subtitle && (
                            <p className="text-xs text-[#6B5644] leading-relaxed line-clamp-2">
                              {bm.subtitle}
                            </p>
                          )}
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[#8A7662] shrink-0 mt-0.5 group-hover:text-[#A6281D] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      </button>

                      {/* Row 3: Assigned Tags */}
                      {tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {tags.map(tag => (
                            <span
                              key={tag}
                              className="inline-flex items-center border border-[#D8C6A8] bg-[#F4EBD9]/75 text-[11px] text-[#2A2016]"
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedTag(tag)}
                                title={`按 #${tag} 筛选`}
                                className="px-1.5 py-0.5 hover:text-[#A6281D] transition-colors"
                              >
                                #{tag}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeTagFromBookmark(bm.key, tag)}
                                title={`移除标签 #${tag}`}
                                aria-label={`移除标签 ${tag}`}
                                className="px-1 py-0.5 border-l border-[#D8C6A8] text-[#8A7662] hover:text-[#A6281D] hover:bg-[#EFE4CE] transition-colors"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Inline Tag Editor Panel */}
                      {isEditingThis && (
                        <div className="mt-2 p-3 border border-[#D8C6A8] bg-[#F4EBD9]/60 space-y-2.5">
                          <div className="text-[11px] text-[#6B5644] flex items-center justify-between">
                            <span>点击预设标签快速归类，或输入自定义标签：</span>
                            <span className="font-mono tabular-nums text-[#8A7662]">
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
                                      ? 'border-[#A6281D] bg-[#A6281D] text-[#FBF6EB] font-bold'
                                      : 'border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644] hover:border-[#A6281D] hover:text-[#2A2016]'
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
                              className="flex-1 px-2.5 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] text-xs text-[#2A2016] placeholder:text-[#8A7662] focus:outline-none focus:border-[#A6281D]"
                            />
                            <button
                              type="submit"
                              disabled={!customTagInput.trim()}
                              className="px-3 py-1.5 bg-[#A6281D] hover:bg-[#8F2016] disabled:opacity-40 text-[#FBF6EB] text-xs font-bold inline-flex items-center gap-1 transition-colors shrink-0"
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
          ) : activeTab === 'recent' ? (
            recentItems.length === 0 ? (
              <div className="py-12 px-6 text-center border border-[#D8C6A8] bg-[#F4EBD9]/45 space-y-2">
                <History className="w-7 h-7 text-[#8A7662] mx-auto" />
                <div className="font-serif font-bold text-base text-[#2A2016]">
                  暂无最近浏览足迹
                </div>
                <p className="text-xs text-[#6B5644]">
                  翻阅典籍、经方、医案或穴位后，系统会自动将研读足迹归档至此。
                </p>
              </div>
            ) : filteredRecentItems.length === 0 ? (
              <div className="py-10 px-6 text-center border border-[#D8C6A8] bg-[#F4EBD9]/45 space-y-2">
                <p className="text-sm font-serif text-[#6B5644]">
                  未在最近浏览足迹中检索到 “{searchQuery}”。
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-3 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] text-xs text-[#A6281D] font-bold"
                >
                  清空搜索
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#E8DBC5] border border-[#D8C6A8] bg-[#FBF6EB]">
                {filteredRecentItems.map((item, idx) => {
                  const candidateId = item.itemId || item.title;
                  const key = buildBookmarkKey(item.tab, candidateId);
                  const alreadyBookmarked = bookmarkKeySet.has(key);
                  return (
                    <div
                      key={`${item.tab}-${item.itemId || idx}`}
                      className="p-4 hover:bg-[#F4EBD9]/50 transition-colors space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="archival-tag shrink-0">{item.categoryLabel}</span>
                          <span className="text-[11px] font-mono tabular-nums text-[#8A7662]">
                            {formatRelativeTime(item.timestamp)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleArchiveRecentAndTag(item)}
                            className={`px-2 py-1 border text-[11px] inline-flex items-center gap-1 transition-colors ${
                              alreadyBookmarked
                                ? 'border-[#2C6A4F]/50 bg-[#F4EBD9]/70 text-[#2C6A4F] font-bold hover:border-[#A6281D] hover:text-[#A6281D]'
                                : 'border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644] hover:border-[#A6281D] hover:text-[#A6281D]'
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
                            className="p-1 text-[#8A7662] hover:text-[#A6281D] transition-colors"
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
                          <div className="font-serif font-bold text-[15px] text-[#2A2016] group-hover:text-[#A6281D] transition-colors leading-snug">
                            {item.title}
                          </div>
                          {item.subtitle && (
                            <p className="text-xs text-[#6B5644] leading-relaxed line-clamp-2">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[#8A7662] shrink-0 mt-0.5 group-hover:text-[#A6281D] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            /* Backup & Restore Tab */
            <div className="space-y-6">
              <div className="song-marginalia-note text-xs sm:text-sm text-[#6B5644] leading-relaxed">
                所有收藏书签与自定义标签、最近研读足迹、典籍阅读进度、分卷朱批与自建复习卡、隐方医案考校、闪卡掌握记录与健康自测历史均保存在当前浏览器本地。更换设备或清理缓存前，建议导出 JSON 备份文件妥善留存。
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-[#D8C6A8] border border-[#D8C6A8] text-center">
                <div className="p-3.5 bg-[#FBF6EB]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[#A6281D]">
                    {stats.bookmarksCount}
                  </div>
                  <div className="text-[11px] text-[#6B5644] mt-0.5">收藏条目</div>
                </div>
                <div className="p-3.5 bg-[#FBF6EB]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[#A6281D]">
                    {tagCounts.totalUniqueTags}
                  </div>
                  <div className="text-[11px] text-[#6B5644] mt-0.5">自定义标签</div>
                </div>
                <div className="p-3.5 bg-[#FBF6EB]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[#2A2016]">
                    {recentItems.length}
                  </div>
                  <div className="text-[11px] text-[#6B5644] mt-0.5">研读足迹</div>
                </div>
                <div className="p-3.5 bg-[#FBF6EB]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[#2A2016]">
                    {stats.booksTrackedCount}
                  </div>
                  <div className="text-[11px] text-[#6B5644] mt-0.5">典籍进度</div>
                </div>
                <div className="p-3.5 bg-[#FBF6EB]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[#2C6A4F]">
                    {stats.chapterNotesCount}
                  </div>
                  <div className="text-[11px] text-[#6B5644] mt-0.5">分卷朱批</div>
                </div>
                <div className="p-3.5 bg-[#FBF6EB]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[#2C6A4F]">
                    {stats.customFlashcardsCount}
                  </div>
                  <div className="text-[11px] text-[#6B5644] mt-0.5">自建复习卡</div>
                </div>
                <div className="p-3.5 bg-[#FBF6EB]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[#2A2016]">
                    {stats.caseDrilledCount}
                  </div>
                  <div className="text-[11px] text-[#6B5644] mt-0.5">医案考校</div>
                </div>
                <div className="p-3.5 bg-[#FBF6EB]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[#2A2016]">
                    {stats.masteredCardsCount}
                  </div>
                  <div className="text-[11px] text-[#6B5644] mt-0.5">闪卡掌握</div>
                </div>
                <div className="p-3.5 bg-[#FBF6EB]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[#2A2016]">
                    {stats.healthRecordsCount} / {stats.readerNoteLength}字
                  </div>
                  <div className="text-[11px] text-[#6B5644] mt-0.5">自测 / 随笔</div>
                </div>
              </div>

              {status && (
                <div
                  className={`border-l-2 pl-3.5 py-1.5 text-xs flex items-start gap-2 ${
                    status.type === 'success'
                      ? 'border-[#2C6A4F] text-[#2C6A4F]'
                      : 'border-[#A6281D] text-[#A6281D]'
                  }`}
                >
                  {status.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span className="text-[#2A2016] leading-relaxed">{status.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleExport}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#A6281D] hover:bg-[#8F2016] text-[#FBF6EB] text-xs sm:text-sm font-serif font-bold transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>导出 JSON 备份</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 border border-[#D8C6A8] bg-[#F4EBD9]/70 hover:border-[#A6281D] hover:text-[#A6281D] text-[#2A2016] text-xs sm:text-sm font-serif font-bold transition-colors"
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

              {/* Cross-Device Instant Sync Code (无需账号的跨设备传输) */}
              <div className="border border-[#D8C6A8] bg-[#F4EBD9]/45 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-xs font-serif font-bold text-[#2A2016]">
                    <span className="song-kicker-mark" aria-hidden="true" />
                    <span>跨设备研习口令（零账号秒传）</span>
                  </div>
                  <span className="text-[11px] font-serif text-[#8A7662]">
                    含收藏、标签、朱批、SM-2排程与功课图
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopySyncCode}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 border border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D] hover:text-[#A6281D] text-xs font-serif font-bold text-[#2A2016] transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>一键复制研习口令</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSyncPaste(v => !v)}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 border text-xs font-serif font-bold transition-colors ${
                      showSyncPaste
                        ? 'border-[#A6281D] bg-[#A6281D] text-[#FBF6EB]'
                        : 'border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D] hover:text-[#A6281D] text-[#2A2016]'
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
                      className="w-full p-2.5 bg-[#FBF6EB] border border-[#D8C6A8] focus:border-[#A6281D] focus:outline-none text-xs font-mono text-[#2A2016] placeholder-[#8A7662]"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowSyncPaste(false);
                          setSyncCodeInput('');
                        }}
                        className="px-3 py-1.5 border border-[#D8C6A8] text-xs font-serif text-[#6B5644] hover:text-[#2A2016]"
                      >
                        取消
                      </button>
                      <button
                        type="button"
                        onClick={handleImportSyncCode}
                        className="px-3.5 py-1.5 bg-[#A6281D] hover:bg-[#8F2016] text-[#FBF6EB] text-xs font-serif font-bold transition-colors"
                      >
                        校验并恢复档案
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Offline Corpus Precache for PWA */}
              <div className="border border-[#D8C6A8] bg-[#FBF6EB] p-4 flex items-center justify-between gap-3 flex-wrap">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-serif font-bold text-[#2A2016]">
                    <span className="song-kicker-mark-jade" aria-hidden="true" />
                    <span>离线典籍预缓存（PWA 断网研读）</span>
                  </div>
                  <p className="text-[11px] font-serif text-[#6B5644]">
                    提前将十部全本原著语料拉入本地缓存，高铁、航班等断网场景亦可随时通读与检索。
                  </p>
                </div>
                <button
                  type="button"
                  disabled={offlineCaching.running}
                  onClick={handlePrecacheAllCorpus}
                  className="px-3.5 py-2 border border-[#2C6A4F]/60 bg-[#F4EBD9]/50 hover:bg-[#2C6A4F] hover:text-[#FBF6EB] text-[#2C6A4F] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60 shrink-0"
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
        <footer className="px-5 sm:px-6 py-3.5 border-t border-[#D8C6A8] bg-[#F4EBD9]/75 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            {bookmarks.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onNavigate('flashcards');
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-serif font-bold text-[#A6281D] hover:underline underline-offset-4"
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
                className="px-3 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D] text-xs text-[#6B5644] hover:text-[#A6281D] inline-flex items-center gap-1.5 transition-colors"
              >
                <Database className="w-3.5 h-3.5" />
                <span>导出 / 恢复</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#2A2016] text-xs text-[#2A2016] font-bold transition-colors"
            >
              收起藏书阁
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
};
