import React, { useState, useMemo, useEffect, useRef } from 'react';
import { booksData, Book, Chapter } from '../data/books';
import { hasFullCorpus, loadBookCorpus, CorpusSection } from '../data/corpusLoader';
import { PageHeader } from './PageHeader';
import { BookmarkButton } from './BookmarkButton';
import { MarkdownRenderer } from './MarkdownRenderer';
import { AnnotatedText } from './AnnotatedText';
import { ReferenceTarget } from './ReferenceDrawer';
import { ClassicRecitationBar } from './ClassicRecitationBar';
import { TabId, RecentStudyItem, RENJI_SYLLABUS, recordRecentStudyItem } from '../utils/navigation';
import {
  ChapterMarginaliaNote,
  buildChapterNoteKey,
  getAllChapterNotes,
  saveChapterNote,
  deleteChapterNote,
  addCustomFlashcard,
  getBookProgress,
  saveBookProgress,
} from '../utils/studyProgress';
import { 
  BookOpen, 
  ChevronRight, 
  Search, 
  Type, 
  Sparkles, 
  BookMarked, 
  Copy, 
  Check, 
  FileText, 
  Bookmark, 
  Layers, 
  ChevronLeft, 
  BookCheck,
  ArrowUp,
  Edit3,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowLeft,
  ArrowRight,
  Maximize2,
  Minimize2,
  Trash2
} from 'lucide-react';

const findBookMatch = (itemId?: string): { book: Book; chapter: Chapter } | undefined => {
  if (!itemId) return undefined;
  const directBook = booksData.find(b => b.id === itemId || b.title === itemId);
  if (directBook) {
    return { book: directBook, chapter: directBook.chapters[0] };
  }
  for (const b of booksData) {
    const ch = b.chapters.find(c => c.id === itemId);
    if (ch) return { book: b, chapter: ch };
  }
  return undefined;
};

interface BookReaderProps {
  initialItemId?: string;
  onNavigate?: (tab: TabId, itemId?: string, meta?: Omit<RecentStudyItem, 'timestamp'>) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
}

export const BookReader: React.FC<BookReaderProps> = ({ initialItemId, onOpenReference }) => {
  const initialMatch = findBookMatch(initialItemId);
  const initialBook = initialMatch?.book || booksData[0];
  const initialSavedProgress = !initialMatch?.chapter || initialBook.id === initialItemId
    ? getBookProgress(initialBook.id)
    : null;
  const restoredInitialChapter =
    initialSavedProgress?.chapterId
      ? initialBook.chapters.find(c => c.id === initialSavedProgress.chapterId)
      : undefined;

  const [selectedCategory, setSelectedCategory] = useState<'all' | 'renji' | 'tianji' | 'interview'>('all');
  const [selectedBook, setSelectedBook] = useState<Book>(initialBook);
  const [selectedChapter, setSelectedChapter] = useState<Chapter>(
    restoredInitialChapter || initialMatch?.chapter || initialBook.chapters[0]
  );
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('large');
  const [lineSpacing, setLineSpacing] = useState<'normal' | 'relaxed' | 'loose'>('relaxed');
  const [copied, setCopied] = useState(false);
  const [readMode, setReadMode] = useState<'curated' | 'full'>(
    initialSavedProgress?.readMode === 'full' && hasFullCorpus(initialBook.id) ? 'full' : 'curated'
  );
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024 && initialItemId) {
      return false;
    }
    return true;
  });
  
  // Full corpus navigation (lazy-loaded per book)
  const [currentFullSections, setCurrentFullSections] = useState<CorpusSection[]>([]);
  const [corpusLoading, setCorpusLoading] = useState(false);
  const [selectedSectionIdx, setSelectedSectionIdx] = useState<number>(
    initialSavedProgress?.readMode === 'full' ? initialSavedProgress.sectionIdx || 0 : 0
  );
  const [fullTextSearch, setFullTextSearch] = useState('');

  useEffect(() => {
    const match = findBookMatch(initialItemId);
    if (match) {
      setSelectedCategory('all');
      setSelectedBook(match.book);
      const saved = match.book.id === initialItemId ? getBookProgress(match.book.id) : null;
      const savedCh = saved?.chapterId
        ? match.book.chapters.find(c => c.id === saved.chapterId)
        : undefined;
      setSelectedChapter(savedCh || match.chapter);
      if (saved?.readMode === 'full' && hasFullCorpus(match.book.id)) {
        setReadMode('full');
        setSelectedSectionIdx(saved.sectionIdx || 0);
      } else {
        setReadMode('curated');
        setSelectedSectionIdx(0);
      }
      setFullTextSearch('');
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      }
    }
  }, [initialItemId]);

  // Per-Chapter Marginalia Notes State (分卷朱批本)
  const [showNotes, setShowNotes] = useState(false);
  const [notesTab, setNotesTab] = useState<'current' | 'all'>('current');
  const [chapterNotes, setChapterNotes] = useState<Record<string, ChapterMarginaliaNote>>(() =>
    getAllChapterNotes()
  );
  const [noteText, setNoteText] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);
  const [cardConvertedMsg, setCardConvertedMsg] = useState<string | null>(null);

  const readerCanvasRef = useRef<HTMLDivElement>(null);

  const filteredBooks = booksData.filter(b => 
    selectedCategory === 'all' ? true : b.category === selectedCategory
  );

  const bookHasFullCorpus = hasFullCorpus(selectedBook.id);

  useEffect(() => {
    if (readMode !== 'full') return;
    if (!bookHasFullCorpus) {
      setCurrentFullSections([]);
      setCorpusLoading(false);
      return;
    }

    let cancelled = false;
    setCorpusLoading(true);
    loadBookCorpus(selectedBook.id)
      .then(sections => {
        if (!cancelled) {
          setCurrentFullSections(sections);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setCorpusLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedBook.id, readMode, bookHasFullCorpus]);

  const filteredFullSections = useMemo(() => {
    if (!fullTextSearch.trim()) return currentFullSections;
    const q = fullTextSearch.toLowerCase();
    return currentFullSections.filter(s => 
      s.title.toLowerCase().includes(q) || s.content.toLowerCase().includes(q)
    );
  }, [currentFullSections, fullTextSearch]);

  useEffect(() => {
    if (fullTextSearch.trim()) {
      setSelectedSectionIdx(0);
    }
  }, [fullTextSearch]);

  useEffect(() => {
    if (filteredFullSections.length > 0 && selectedSectionIdx >= filteredFullSections.length) {
      setSelectedSectionIdx(0);
    }
  }, [filteredFullSections.length, selectedSectionIdx]);

  // Current chapter index in curated mode
  const currentChapterIdx = useMemo(() => {
    return selectedBook.chapters.findIndex(c => c.id === selectedChapter.id);
  }, [selectedBook, selectedChapter]);

  const activeSection = filteredFullSections[selectedSectionIdx] || null;

  // Persist reading progress per book and update recent study strip
  useEffect(() => {
    const currentTitle =
      readMode === 'full' && activeSection ? activeSection.title : selectedChapter.title;
    saveBookProgress({
      bookId: selectedBook.id,
      bookTitle: selectedBook.title,
      readMode,
      chapterId: selectedChapter.id,
      sectionIdx: selectedSectionIdx,
      chapterTitle: currentTitle,
    });
    recordRecentStudyItem({
      tab: 'reader',
      itemId: selectedBook.id,
      title: selectedBook.title,
      subtitle: `${readMode === 'full' ? '全本通读' : '精要对照'} · ${currentTitle}`,
      categoryLabel: '典籍经阁',
    });
  }, [selectedBook.id, selectedBook.title, selectedChapter.id, selectedChapter.title, readMode, selectedSectionIdx, activeSection?.title]);

  const handleSelectBook = (book: Book) => {
    setSelectedBook(book);
    const saved = getBookProgress(book.id);
    const savedChapter = saved?.chapterId
      ? book.chapters.find(c => c.id === saved.chapterId)
      : undefined;
    setSelectedChapter(savedChapter || book.chapters[0]);
    if (saved?.readMode === 'full' && hasFullCorpus(book.id)) {
      setReadMode('full');
      setSelectedSectionIdx(saved.sectionIdx || 0);
    } else {
      setReadMode('curated');
      setSelectedSectionIdx(0);
    }
    setFullTextSearch('');
  };

  const handleCopyText = () => {
    let text = '';
    if (readMode === 'curated') {
      text = `${selectedBook.title} - ${selectedChapter.title}\n\n【原文】\n${selectedChapter.originalText}\n\n${selectedChapter.niCommentary}`;
    } else if (activeSection) {
      text = `${selectedBook.title} - ${activeSection.title}\n\n${activeSection.content}`;
    }
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const activeNoteKey = buildChapterNoteKey(
    selectedBook.id,
    readMode,
    selectedChapter.id,
    selectedSectionIdx
  );
  const activeChapterTitle =
    readMode === 'full' && activeSection ? activeSection.title : selectedChapter.title;

  useEffect(() => {
    setNoteText(chapterNotes[activeNoteKey]?.content || '');
    setNoteSaved(false);
    setCardConvertedMsg(null);
  }, [activeNoteKey, chapterNotes]);

  const sortedChapterNotes = useMemo(
    () =>
      Object.values(chapterNotes)
        .filter(n => n.content.trim().length > 0)
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [chapterNotes]
  );

  const saveNote = () => {
    const next = saveChapterNote({
      key: activeNoteKey,
      bookId: selectedBook.id,
      bookTitle: selectedBook.title,
      readMode,
      chapterId: readMode === 'curated' ? selectedChapter.id : undefined,
      sectionIdx: readMode === 'full' ? selectedSectionIdx : undefined,
      chapterTitle: activeChapterTitle,
      content: noteText,
    });
    setChapterNotes(next);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2000);
  };

  const handleConvertNoteToFlashcard = () => {
    const trimmed = noteText.trim();
    if (!trimmed) return;
    const nextNotes = saveChapterNote({
      key: activeNoteKey,
      bookId: selectedBook.id,
      bookTitle: selectedBook.title,
      readMode,
      chapterId: readMode === 'curated' ? selectedChapter.id : undefined,
      sectionIdx: readMode === 'full' ? selectedSectionIdx : undefined,
      chapterTitle: activeChapterTitle,
      content: noteText,
    });
    setChapterNotes(nextNotes);
    const excerpt =
      readMode === 'curated' && selectedChapter.originalText
        ? selectedChapter.originalText.slice(0, 90) +
          (selectedChapter.originalText.length > 90 ? '…' : '')
        : `出自《${selectedBook.title}》「${activeChapterTitle}」，请默述您的病机与配伍体会。`;
    const { updatedExisting } = addCustomFlashcard({
      frontTitle: activeChapterTitle,
      frontSubtitle: `${selectedBook.title} · 分卷朱批`,
      frontContent: excerpt,
      backTitle: `我的朱批 · ${activeChapterTitle}`,
      backAnalysis: trimmed,
      niInsights:
        readMode === 'curated' && selectedChapter.niCommentary
          ? selectedChapter.niCommentary.replace(/[#>*`]/g, '').slice(0, 140) + '…'
          : '温故而知新，可随时回「典籍经阁」对照原著复读。',
      tags: [selectedBook.title, '我的朱批'],
      sourceKey: activeNoteKey,
    });
    setCardConvertedMsg(updatedExisting ? '已同步更新复习卡' : '已加入记忆复习卡');
    setTimeout(() => setCardConvertedMsg(null), 2600);
  };

  const handleJumpToNote = (note: ChapterMarginaliaNote) => {
    const targetBook = booksData.find(b => b.id === note.bookId);
    if (targetBook) {
      setSelectedCategory('all');
      setSelectedBook(targetBook);
      if (note.readMode === 'full' && hasFullCorpus(targetBook.id)) {
        setReadMode('full');
        setFullTextSearch('');
        setSelectedSectionIdx(note.sectionIdx ?? 0);
      } else {
        setReadMode('curated');
        const ch =
          (note.chapterId && targetBook.chapters.find(c => c.id === note.chapterId)) ||
          targetBook.chapters[0];
        setSelectedChapter(ch);
      }
      setNotesTab('current');
      scrollToTop();
    }
  };

  const handleDeleteSavedNote = (key: string) => {
    const next = deleteChapterNote(key);
    setChapterNotes(next);
    if (key === activeNoteKey) {
      setNoteText('');
    }
  };

  const scrollToTop = () => {
    if (readerCanvasRef.current) {
      readerCanvasRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Previous Chapter / Section Navigation
  const handlePrev = () => {
    if (readMode === 'curated') {
      if (currentChapterIdx > 0) {
        setSelectedChapter(selectedBook.chapters[currentChapterIdx - 1]);
        scrollToTop();
      }
    } else {
      if (selectedSectionIdx > 0) {
        setSelectedSectionIdx(selectedSectionIdx - 1);
        scrollToTop();
      }
    }
  };

  // Next Chapter / Section Navigation
  const handleNext = () => {
    if (readMode === 'curated') {
      if (currentChapterIdx < selectedBook.chapters.length - 1) {
        setSelectedChapter(selectedBook.chapters[currentChapterIdx + 1]);
        scrollToTop();
      }
    } else {
      if (selectedSectionIdx < filteredFullSections.length - 1) {
        setSelectedSectionIdx(selectedSectionIdx + 1);
        scrollToTop();
      }
    }
  };

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'large': return 'text-base sm:text-[17px]';
      case 'xlarge': return 'text-lg sm:text-xl';
      default: return 'text-[15px] sm:text-base';
    }
  };

  const getLineSpacingClass = () => {
    switch (lineSpacing) {
      case 'loose': return 'leading-loose tracking-wide';
      case 'relaxed': return 'leading-relaxed tracking-normal';
      default: return 'leading-normal';
    }
  };

  const hasPrev = readMode === 'curated'
    ? currentChapterIdx > 0
    : filteredFullSections.length > 0 && selectedSectionIdx > 0;
  const hasNext = readMode === 'curated' 
    ? currentChapterIdx < selectedBook.chapters.length - 1 
    : selectedSectionIdx < filteredFullSections.length - 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 relative">
      
      {/* Unified Page Header */}
      <PageHeader
        icon={BookMarked}
        badgeText="典籍经阁"
        badgeSubtext="全量数字化典藏 · 临证笔记暂存"
        title="经典原著精读 · 倪师批解对照"
        description="收录《人纪》五经与《天纪》三道原著及传讲实录，支持核心条文对照与全本精校通读。"
        rightAction={
          <div className="flex items-center gap-2 flex-wrap">
            <BookmarkButton
              tab="reader"
              itemId={readMode === 'curated' ? selectedChapter.id : selectedBook.id}
              title={
                readMode === 'curated'
                  ? `${selectedBook.title} · ${selectedChapter.title}`
                  : `${selectedBook.title}${activeSection ? ` · ${activeSection.title}` : ''}`
              }
              subtitle={selectedBook.subtitle}
              categoryLabel="典籍经阁"
              compact
            />
            <button
              onClick={() => setShowNotes(!showNotes)}
              className={`px-2.5 py-1.5 border text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                showNotes
                  ? 'border-[#A6281D] bg-[#A6281D] text-[#FBF6EB]'
                  : 'border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644] hover:border-[#A6281D] hover:text-[#A6281D]'
              }`}
            >
              <Edit3 className={`w-3.5 h-3.5 ${showNotes ? 'text-[#FBF6EB]' : 'text-[#A6281D]'}`} />
              <span>
                {showNotes ? '收起朱批本' : `分卷朱批${sortedChapterNotes.length > 0 ? ` (${sortedChapterNotes.length})` : ''}`}
              </span>
            </button>
            <button
              onClick={handleCopyText}
              className="px-2.5 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] text-xs font-bold text-[#6B5644] hover:border-[#A6281D] hover:text-[#A6281D] flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#2C6A4F]" /> : <Copy className="w-3.5 h-3.5 text-[#A6281D]" />}
              <span>{copied ? '已复制' : '复制本篇'}</span>
            </button>
          </div>
        }
      />

      {/* Floating Back to Top Button */}
      <button
        onClick={scrollToTop}
        className="fixed bottom-6 right-6 z-40 w-9 h-9 bg-[#2A2016] text-[#FBF6EB] border border-[#D8C6A8] hover:bg-[#A6281D] flex items-center justify-center transition-colors"
        title="返回顶部"
      >
        <ArrowUp className="w-4 h-4" />
      </button>

      {/* Per-Chapter Marginalia Drawer (分卷朱批本) */}
      {showNotes && (
        <div className="song-sheet p-5 sm:p-6 mb-6 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#E8DBC5] pb-2.5">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setNotesTab('current')}
                className={`text-xs font-serif pb-1 border-b-2 -mb-[11px] transition-colors flex items-center gap-1.5 ${
                  notesTab === 'current'
                    ? 'border-[#A6281D] text-[#A6281D] font-bold'
                    : 'border-transparent text-[#6B5644] hover:text-[#2A2016]'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>本篇朱批</span>
              </button>
              <button
                type="button"
                onClick={() => setNotesTab('all')}
                className={`text-xs font-serif pb-1 border-b-2 -mb-[11px] transition-colors flex items-center gap-1.5 ${
                  notesTab === 'all'
                    ? 'border-[#A6281D] text-[#A6281D] font-bold'
                    : 'border-transparent text-[#6B5644] hover:text-[#2A2016]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>全书朱批总览 ({sortedChapterNotes.length})</span>
              </button>
            </div>

            {notesTab === 'current' && (
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleConvertNoteToFlashcard}
                  disabled={!noteText.trim()}
                  className="px-3 py-1 border border-[#2C6A4F]/60 text-[#2C6A4F] hover:bg-[#2C6A4F] hover:text-[#FBF6EB] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-serif font-medium inline-flex items-center gap-1 transition-colors"
                >
                  <BookCheck className="w-3.5 h-3.5" />
                  <span>{cardConvertedMsg || '转为记忆复习卡'}</span>
                </button>
                <button
                  type="button"
                  onClick={saveNote}
                  className="px-3.5 py-1 bg-[#A6281D] text-[#FBF6EB] text-xs font-serif font-medium hover:bg-[#8F2016] transition-colors"
                >
                  {noteSaved ? '✓ 已存入本篇' : '保存本篇朱批'}
                </button>
              </div>
            )}
          </div>

          {notesTab === 'current' ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-serif text-[#8A7662] flex-wrap gap-2">
                <span>
                  当前归档卷目：<strong className="text-[#2A2016]">{selectedBook.title}</strong> · {activeChapterTitle}
                </span>
                <span>按卷自动独立留存 · 支持导出备份</span>
              </div>
              <textarea
                value={noteText}
                onChange={e => setNoteText(e.target.value)}
                placeholder={`在此为《${selectedBook.title}》「${activeChapterTitle}」写下病机体悟、经方加减心得或临证验证...`}
                className="w-full h-28 p-3 bg-[#F6EFE2]/60 border border-[#D8C6A8] text-xs sm:text-sm text-[#2A2016] font-serif focus:outline-none focus:border-[#A6281D]"
              />
            </div>
          ) : sortedChapterNotes.length === 0 ? (
            <div className="py-6 text-center text-xs font-serif text-[#8A7662]">
              尚无分卷朱批记录。在任意典籍篇章写下心得并保存，即可按卷汇总于此。
            </div>
          ) : (
            <div className="divide-y divide-[#E8DBC5] max-h-64 overflow-y-auto custom-scrollbar">
              {sortedChapterNotes.map(item => (
                <div
                  key={item.key}
                  className="py-2.5 flex items-start justify-between gap-3 group"
                >
                  <button
                    type="button"
                    onClick={() => handleJumpToNote(item)}
                    className="text-left flex-1 min-w-0 space-y-1"
                  >
                    <div className="flex items-center gap-2 flex-wrap text-xs font-serif">
                      <span className="font-bold text-[#A6281D] group-hover:underline">
                        {item.bookTitle}
                      </span>
                      <span className="text-[#8A7662]">·</span>
                      <span className="font-medium text-[#2A2016] truncate">
                        {item.chapterTitle}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B5644] line-clamp-2 leading-relaxed font-serif">
                      {item.content}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSavedNote(item.key)}
                    title="删除此篇朱批"
                    className="p-1 text-[#8A7662] hover:text-[#A6281D] shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Renji 5-Book Authentic Learning Order Bar */}
      <div className="mb-4 pb-3 border-b border-[#D8C6A8] flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-1.5 flex-wrap text-xs">
          <span className="font-serif font-bold text-[#6B5644] mr-1">人纪研习序：</span>
          {RENJI_SYLLABUS.map((step, idx) => {
            const book = booksData.find(b => b.id === step.bookId);
            const active = selectedBook.id === step.bookId;
            return (
              <React.Fragment key={step.bookId}>
                <button
                  type="button"
                  onClick={() => book && handleSelectBook(book)}
                  className={`px-2 py-0.5 font-serif transition-colors ${
                    active
                      ? 'text-[#A6281D] font-bold border-b border-[#A6281D]'
                      : 'text-[#6B5644] hover:text-[#2A2016]'
                  }`}
                >
                  {step.order}·{step.shortTitle}
                </button>
                {idx < RENJI_SYLLABUS.length - 1 && (
                  <span aria-hidden="true" className="text-[#C4B091]">→</span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {onOpenReference && (
          <span className="text-[11px] text-[#6B5644]">
            提示：点击正文中带虚线的<span className="text-[#A6281D] font-medium mx-0.5">经方</span>或<span className="text-[#2C6A4F] font-medium mx-0.5">穴位</span>，可随文打开「朱批浮笺」
          </span>
        )}
      </div>

      {/* Hairlined Category Tabs & Sidebar Toggle Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6 border-b border-[#D8C6A8]">
        <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: '全部典籍 (12)' },
            { id: 'renji', label: '《人纪》医学大典' },
            { id: 'tianji', label: '《天纪》易理命道' },
            { id: 'interview', label: '名家访谈与专论' },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id as any)}
              className={`py-2.5 text-xs sm:text-sm font-serif whitespace-nowrap transition-colors border-b-2 -mb-[1px] ${
                selectedCategory === cat.id
                  ? 'border-[#A6281D] text-[#A6281D] font-bold'
                  : 'border-transparent text-[#6B5644] hover:text-[#2A2016]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Sidebar Toggle Button */}
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="flex items-center gap-1.5 py-2 text-xs font-serif font-bold text-[#6B5644] hover:text-[#A6281D] transition-colors whitespace-nowrap shrink-0"
          title={isSidebarOpen ? '收起左侧目录以进入宽屏沉浸阅读' : '展开左侧目录与书籍列表'}
        >
          {isSidebarOpen ? (
            <>
              <PanelLeftClose className="w-3.5 h-3.5 text-[#A6281D]" />
              <span>收起书目</span>
            </>
          ) : (
            <>
              <PanelLeftOpen className="w-3.5 h-3.5 text-[#A6281D]" />
              <span className="text-[#A6281D]">展开书目目录</span>
            </>
          )}
        </button>
      </div>

      {/* Main Grid: Hairlined Left Book Rail + Right Song-Edition Reading Spread */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Hairlined Book & Chapter Index Rail (4 cols or hidden) */}
        {isSidebarOpen && (
          <aside className="lg:col-span-4 lg:sticky lg:top-[76px] lg:border-r lg:border-[#D8C6A8] lg:pr-6 space-y-6 animate-fadeIn">
            {/* Book Index */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-serif text-[#6B5644] tracking-widest">
                <span>经书目录</span>
                <span className="font-mono tabular-nums">{filteredBooks.length} 卷</span>
              </div>
              <div className="border-y border-[#D8C6A8] divide-y divide-[#E8DBC5] max-h-60 overflow-y-auto custom-scrollbar">
                {filteredBooks.map(book => {
                  const isSelected = selectedBook.id === book.id;
                  return (
                    <button
                      key={book.id}
                      onClick={() => handleSelectBook(book)}
                      className={`w-full text-left py-2.5 pr-2 transition-colors flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'border-l-2 border-[#A6281D] pl-3 bg-[#FBF6EB] text-[#A6281D]'
                          : 'border-l-2 border-transparent pl-2.5 text-[#2A2016] hover:bg-[#FBF6EB]/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className={`text-sm font-serif truncate ${isSelected ? 'font-bold' : 'font-medium'}`}>
                          {book.title}
                        </div>
                        <div className="text-[11px] text-[#6B5644] truncate mt-0.5">{book.subtitle}</div>
                      </div>
                      <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[#A6281D]' : 'text-[#A89680]'}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chapter Selector (Curated or Full) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#E8DBC5] pb-2">
                <span className="text-[11px] font-serif text-[#6B5644] tracking-widest">
                  {readMode === 'curated' ? '精要篇目' : '全本卷目'}
                </span>
                <div className="flex items-center gap-3 text-xs font-serif">
                  <button
                    onClick={() => setReadMode('curated')}
                    className={`pb-0.5 transition-colors border-b ${
                      readMode === 'curated'
                        ? 'border-[#A6281D] text-[#A6281D] font-bold'
                        : 'border-transparent text-[#6B5644] hover:text-[#2A2016]'
                    }`}
                  >
                    精要对照
                  </button>
                  <button
                    onClick={() => setReadMode('full')}
                    className={`pb-0.5 transition-colors border-b ${
                      readMode === 'full'
                        ? 'border-[#A6281D] text-[#A6281D] font-bold'
                        : 'border-transparent text-[#6B5644] hover:text-[#2A2016]'
                    }`}
                  >
                    全本通读
                  </button>
                </div>
              </div>

              {readMode === 'curated' ? (
                <div className="border-b border-[#D8C6A8] divide-y divide-[#E8DBC5] max-h-80 overflow-y-auto custom-scrollbar">
                  {selectedBook.chapters.map((ch, idx) => {
                    const isSelected = selectedChapter.id === ch.id;
                    const chNoteKey = buildChapterNoteKey(selectedBook.id, 'curated', ch.id);
                    const hasNote = Boolean(chapterNotes[chNoteKey]?.content?.trim());
                    return (
                      <button
                        key={ch.id || idx}
                        onClick={() => {
                          setSelectedChapter(ch);
                          if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                            setIsSidebarOpen(false);
                          }
                          scrollToTop();
                        }}
                        className={`w-full text-left py-2 pr-2 text-xs font-serif transition-colors flex items-baseline justify-between gap-2 ${
                          isSelected
                            ? 'border-l-2 border-[#A6281D] pl-3 bg-[#FBF6EB] text-[#A6281D] font-bold'
                            : 'border-l-2 border-transparent pl-2.5 text-[#4A3B2C] hover:bg-[#FBF6EB]/70 hover:text-[#2A2016]'
                        }`}
                      >
                        <span className="flex items-baseline gap-2 min-w-0">
                          <span className="font-mono text-[10px] text-[#8A7662] tabular-nums shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="truncate">{ch.title}</span>
                        </span>
                        {hasNote && (
                          <span
                            title="本篇已有朱批"
                            className="text-[10px] text-[#A6281D] shrink-0"
                          >
                            批
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[#8A7662]" />
                    <input
                      type="text"
                      placeholder="检索全书条文/章节..."
                      value={fullTextSearch}
                      onChange={e => setFullTextSearch(e.target.value)}
                      disabled={!bookHasFullCorpus || corpusLoading}
                      className="w-full pl-8 pr-3 py-1.5 bg-[#FBF6EB] border border-[#D8C6A8] text-xs focus:outline-none focus:border-[#A6281D] disabled:opacity-50"
                    />
                  </div>
                  <div className="border-y border-[#D8C6A8] divide-y divide-[#E8DBC5] max-h-72 overflow-y-auto custom-scrollbar">
                    {!bookHasFullCorpus ? (
                      <div className="p-3 text-xs text-[#6B5644]">
                        本书目前仅收录「精要对照」章节，暂无全本语料。
                      </div>
                    ) : corpusLoading ? (
                      <div className="p-3 text-xs text-[#6B5644] text-center">
                        正在按需加载全本语料...
                      </div>
                    ) : filteredFullSections.length === 0 ? (
                      <div className="p-3 text-xs text-[#6B5644] text-center">
                        未检索到匹配的章节内容
                      </div>
                    ) : (
                      filteredFullSections.map((sec, idx) => {
                        const isSelected = selectedSectionIdx === idx;
                        return (
                          <button
                            key={sec.id || idx}
                            onClick={() => {
                              setSelectedSectionIdx(idx);
                              if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                                setIsSidebarOpen(false);
                              }
                              scrollToTop();
                            }}
                            className={`w-full text-left py-2 pr-2 text-xs transition-colors truncate ${
                              isSelected
                                ? 'border-l-2 border-[#A6281D] pl-3 bg-[#FBF6EB] text-[#A6281D] font-bold'
                                : 'border-l-2 border-transparent pl-2.5 text-[#4A3B2C] hover:bg-[#FBF6EB]/70'
                            }`}
                          >
                            {sec.title}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Right: Song-Edition Reading Spread (8 cols or 12 cols when collapsed) */}
        <div 
          ref={readerCanvasRef}
          className={`${isSidebarOpen ? 'lg:col-span-8' : 'lg:col-span-12'}`}
        >
          <article className="song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-8">
            {/* Subtle Song-edition right-margin vertical book title */}
            <div
              aria-hidden="true"
              className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[#8A7662] opacity-60 select-none pointer-events-none"
            >
              {selectedBook.title} · {readMode === 'curated' ? '精要批注本' : '全本通读'}
            </div>

            {/* Spread Masthead */}
            <header className="border-b border-[#D8C6A8] pb-5 flex items-end justify-between flex-wrap gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2.5 flex-wrap">
                  {!isSidebarOpen && (
                    <button
                      onClick={() => setIsSidebarOpen(true)}
                      className="px-2 py-0.5 border border-[#D8C6A8] text-[#A6281D] text-xs font-serif font-bold flex items-center gap-1 hover:border-[#A6281D]"
                    >
                      <PanelLeftOpen className="w-3.5 h-3.5" />
                      <span>展开目录</span>
                    </button>
                  )}
                  <span className="vermilion-stamp">{selectedBook.title}</span>
                  <span className="text-xs font-mono text-[#8A7662] tabular-nums">
                    {readMode === 'curated'
                      ? `第 ${currentChapterIdx + 1} / ${selectedBook.chapters.length} 篇`
                      : filteredFullSections.length > 0
                        ? `第 ${selectedSectionIdx + 1} / ${filteredFullSections.length} 节`
                        : ''}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#2A2016] tracking-tight leading-snug">
                  {readMode === 'curated' ? selectedChapter.title : activeSection?.title || '全本阅读'}
                </h3>
              </div>

              {/* Minimal Ink Font Controls */}
              <div className="flex items-center gap-1 border border-[#D8C6A8] px-2 py-1 text-[11px]">
                <span className="text-[#8A7662] font-serif mr-1">字号</span>
                {(['normal', 'large', 'xlarge'] as const).map(sz => (
                  <button
                    key={sz}
                    onClick={() => setFontSize(sz)}
                    className={`px-2 py-0.5 font-serif transition-colors ${
                      fontSize === sz
                        ? 'bg-[#A6281D] text-[#FBF6EB] font-bold'
                        : 'text-[#6B5644] hover:text-[#2A2016]'
                    }`}
                  >
                    {sz === 'normal' ? '小' : sz === 'large' ? '中' : '大'}
                  </button>
                ))}
              </div>
            </header>

            {/* Classical Recitation Simulation Control (名家诵读与宣读音效) */}
            {(readMode === 'curated' || (bookHasFullCorpus && !corpusLoading && activeSection)) && (
              <div>
                <ClassicRecitationBar
                  variant="reader"
                  track={
                    readMode === 'curated'
                      ? {
                          id: `${selectedBook.id}-${selectedChapter.id}`,
                          title: selectedChapter.title,
                          source: `《${selectedBook.title}》`,
                          speakerLabel: '经文原声宣读',
                          text: `${selectedChapter.originalText}\n${selectedChapter.niCommentary}`,
                          keyPoints: selectedChapter.videoHighlights
                            ? [selectedChapter.videoHighlights]
                            : [],
                        }
                      : {
                          id: `${selectedBook.id}-full-${selectedSectionIdx}`,
                          title: activeSection?.title || '全本宣读',
                          source: `《${selectedBook.title}》全本`,
                          speakerLabel: '全本古籍宣读',
                          text: (activeSection?.content || '').slice(0, 1800),
                          keyPoints: [],
                        }
                  }
                />
              </div>
            )}

            {/* Reading Content Spread */}
            {readMode === 'curated' ? (
              <div className="space-y-8">
                {/* Original Classic Text directly on spacious rice paper */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-serif font-bold text-[#A6281D] tracking-[0.18em]">
                      【经典原著经文】
                    </span>
                    {onOpenReference && (
                      <span className="text-[11px] text-[#8A7662]">
                        点击虚线方名/穴位随文查克数与真案
                      </span>
                    )}
                  </div>
                  <div className={`font-serif text-[#2A2016] whitespace-pre-line leading-[2.05] ${getFontSizeClass()}`}>
                    <AnnotatedText
                      text={selectedChapter.originalText}
                      onOpenReference={onOpenReference}
                    />
                  </div>
                </section>

                {/* Ni Haisha Marginalia Commentary (vermilion left-rule, no yellow card) */}
                <section className="song-marginalia-note space-y-2.5">
                  <div className="text-xs font-serif font-bold text-[#A6281D] tracking-[0.14em] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>倪海厦先生传讲批解与实战心法</span>
                  </div>
                  <div className={`font-serif text-[#2A2016] whitespace-pre-line ${getFontSizeClass()} ${getLineSpacingClass()}`}>
                    <AnnotatedText
                      text={selectedChapter.niCommentary}
                      onOpenReference={onOpenReference}
                    />
                  </div>
                </section>

                {/* Video Highlights as editorial footnote */}
                {selectedChapter.videoHighlights && (
                  <section className="pt-5 border-t border-[#E8DBC5] text-xs sm:text-sm text-[#6B5644] leading-relaxed">
                    <strong className="text-[#A6281D] font-serif mr-1">【传讲要点】</strong>
                    <AnnotatedText
                      text={selectedChapter.videoHighlights}
                      onOpenReference={onOpenReference}
                    />
                  </section>
                )}
              </div>
            ) : !bookHasFullCorpus ? (
              <div className="py-12 text-center space-y-3">
                <p className="text-sm text-[#6B5644] font-serif">
                  《{selectedBook.title}》目前暂未收录全本原始语料，已为您精编核心篇章对照版本。
                </p>
                <button
                  onClick={() => setReadMode('curated')}
                  className="px-4 py-2 bg-[#A6281D] text-[#FBF6EB] text-xs font-serif font-bold hover:bg-[#8F2016] transition-colors"
                >
                  切换至「精要对照」阅读
                </button>
              </div>
            ) : corpusLoading ? (
              <div className="py-12 text-center text-sm font-serif text-[#6B5644]">
                正在按需加载《{selectedBook.title}》全本语料...
              </div>
            ) : !activeSection ? (
              <div className="py-12 text-center text-sm font-serif text-[#6B5644]">
                未检索到与“{fullTextSearch}”匹配的条文，请尝试其他关键词。
              </div>
            ) : (
              <div className="text-[#2A2016]">
                <MarkdownRenderer
                  content={activeSection.content}
                  fontSizeClass={getFontSizeClass()}
                  lineSpacingClass={getLineSpacingClass()}
                />
              </div>
            )}

            {/* Bottom Page-Turning Strip */}
            <footer className="pt-6 border-t border-[#D8C6A8] flex items-center justify-between flex-wrap gap-4">
              <button
                onClick={handlePrev}
                disabled={!hasPrev}
                className={`flex items-center gap-2 px-4 py-2 border text-xs sm:text-sm font-serif font-bold transition-colors ${
                  hasPrev
                    ? 'border-[#D8C6A8] text-[#2A2016] hover:border-[#A6281D] hover:text-[#A6281D]'
                    : 'border-[#E8DBC5] text-[#C4B091] cursor-not-allowed'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>上一篇</span>
              </button>

              <div className="text-xs text-[#6B5644] font-serif tabular-nums">
                {readMode === 'curated' ? (
                  <span>第 {currentChapterIdx + 1} / {selectedBook.chapters.length} 篇</span>
                ) : filteredFullSections.length > 0 ? (
                  <span>第 {selectedSectionIdx + 1} / {filteredFullSections.length} 节</span>
                ) : (
                  <span>0 / 0 节</span>
                )}
              </div>

              <button
                onClick={handleNext}
                disabled={!hasNext}
                className={`flex items-center gap-2 px-4 py-2 border text-xs sm:text-sm font-serif font-bold transition-colors ${
                  hasNext
                    ? 'bg-[#A6281D] border-[#8F2016] text-[#FBF6EB] hover:bg-[#8F2016]'
                    : 'border-[#E8DBC5] text-[#C4B091] cursor-not-allowed'
                }`}
              >
                <span>下一篇</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </footer>
          </article>
        </div>

      </div>

    </div>
  );
};
