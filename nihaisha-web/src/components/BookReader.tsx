import React, { useState, useMemo, useEffect, useRef } from 'react';
import { booksData, Book, Chapter } from '../data/books';
import { hasFullCorpus, loadBookCorpus, CorpusSection } from '../data/corpusLoader';
import { PageHeader } from './PageHeader';
import { BookmarkButton } from './BookmarkButton';
import { MarkdownRenderer } from './MarkdownRenderer';
import { AnnotatedText } from './AnnotatedText';
import { ReferenceTarget } from './ReferenceDrawer';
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

const findBookMatch = (
  itemId?: string
): { book: Book; chapter: Chapter; corpusSectionIdx?: number } | undefined => {
  if (!itemId) return undefined;
  if (itemId.startsWith('corpus::')) {
    const parts = itemId.split('::');
    const bookId = parts[1];
    const secIdx = Number(parts[2] ?? '0');
    const targetBook = booksData.find(b => b.id === bookId);
    if (targetBook) {
      return {
        book: targetBook,
        chapter: targetBook.chapters[0],
        corpusSectionIdx: Number.isFinite(secIdx) && secIdx >= 0 ? secIdx : 0,
      };
    }
  }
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
  const initialSavedProgress =
    initialMatch?.corpusSectionIdx === undefined &&
    (!initialMatch?.chapter || initialBook.id === initialItemId)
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
  const [wusilanMode, setWusilanMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('nihaixia_wusilan_mode');
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });
  const [copied, setCopied] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  const toggleWusilanMode = () => {
    setWusilanMode(prev => {
      const next = !prev;
      try {
        localStorage.setItem('nihaixia_wusilan_mode', next ? '1' : '0');
      } catch {}
      return next;
    });
  };
  const [readMode, setReadMode] = useState<'curated' | 'full'>(
    (initialMatch?.corpusSectionIdx !== undefined || initialSavedProgress?.readMode === 'full') &&
      hasFullCorpus(initialBook.id)
      ? 'full'
      : 'curated'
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
    initialMatch?.corpusSectionIdx !== undefined
      ? initialMatch.corpusSectionIdx
      : initialSavedProgress?.readMode === 'full'
      ? initialSavedProgress.sectionIdx || 0
      : 0
  );
  const [fullTextSearch, setFullTextSearch] = useState('');

  useEffect(() => {
    const updateProgress = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
      setReadProgress(pct);
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [selectedBook.id, selectedChapter.id, selectedSectionIdx, readMode]);

  useEffect(() => {
    const match = findBookMatch(initialItemId);
    if (match) {
      setSelectedCategory('all');
      setSelectedBook(match.book);
      if (match.corpusSectionIdx !== undefined && hasFullCorpus(match.book.id)) {
        setReadMode('full');
        setSelectedSectionIdx(match.corpusSectionIdx);
      } else {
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
  const [selectionBar, setSelectionBar] = useState<{
    text: string;
    top: number;
    left: number;
  } | null>(null);
  const [selectionToast, setSelectionToast] = useState<string | null>(null);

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

  // Text-Selection Floating Toolbar (划词摘录至朱批 / 一键制闪卡)
  const handleReaderSelection = () => {
    if (typeof window === 'undefined' || !readerCanvasRef.current) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      setSelectionBar(null);
      return;
    }
    const text = sel.toString().trim().replace(/\s+/g, ' ');
    if (text.length < 4 || text.length > 420) {
      setSelectionBar(null);
      return;
    }
    const anchorNode = sel.anchorNode;
    if (!anchorNode || !readerCanvasRef.current.contains(anchorNode)) {
      setSelectionBar(null);
      return;
    }
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    const containerRect = readerCanvasRef.current.getBoundingClientRect();
    setSelectionBar({
      text,
      top: Math.max(8, rect.top - containerRect.top - 44),
      left: Math.min(
        Math.max(12, rect.left - containerRect.left + rect.width / 2 - 120),
        Math.max(12, containerRect.width - 252)
      ),
    });
  };

  const handleQuoteToNote = () => {
    if (!selectionBar) return;
    const excerpt = `「${selectionBar.text}」\n`;
    const merged = noteText.trim() ? `${noteText.trim()}\n\n${excerpt}` : excerpt;
    setNoteText(merged);
    const next = saveChapterNote({
      key: activeNoteKey,
      bookId: selectedBook.id,
      bookTitle: selectedBook.title,
      readMode,
      chapterId: readMode === 'curated' ? selectedChapter.id : undefined,
      sectionIdx: readMode === 'full' ? selectedSectionIdx : undefined,
      chapterTitle: activeChapterTitle,
      content: merged,
    });
    setChapterNotes(next);
    setShowNotes(true);
    setNotesTab('current');
    setSelectionBar(null);
    window.getSelection()?.removeAllRanges();
    setSelectionToast('已摘录所选经文至本卷朱批');
    setTimeout(() => setSelectionToast(null), 2400);
  };

  const handleQuoteToFlashcard = () => {
    if (!selectionBar) return;
    const text = selectionBar.text;
    addCustomFlashcard({
      frontTitle: `${selectedBook.title} · 摘录温习`,
      frontSubtitle: `${activeChapterTitle}`,
      frontContent: `「${text.slice(0, 120)}${text.length > 120 ? '…' : ''}」\n\n请默述此段经文之病机要点、证候鉴别与临证用法。`,
      backTitle: `出自《${selectedBook.title}》· ${activeChapterTitle}`,
      backAnalysis: text,
      niInsights:
        readMode === 'curated' && selectedChapter.niCommentary
          ? selectedChapter.niCommentary.replace(/[#>*`]/g, '').slice(0, 160) + '…'
          : '已编入「温习笺 → 今日待复习」SM-2 遗忘曲线队列。',
      tags: [selectedBook.title, '划词制卡'],
    });
    setSelectionBar(null);
    window.getSelection()?.removeAllRanges();
    setSelectionToast('已将所选原文一键制为 SM-2 记忆闪卡');
    setTimeout(() => setSelectionToast(null), 2600);
  };

  // Reader keyboard shortcuts: ←/→ turn chapter, N notes, W wusilan, F toggle sidebar
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || target.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'ArrowRight') {
        if (readMode === 'curated' && currentChapterIdx < selectedBook.chapters.length - 1) {
          setSelectedChapter(selectedBook.chapters[currentChapterIdx + 1]);
          readerCanvasRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (readMode === 'full' && selectedSectionIdx < filteredFullSections.length - 1) {
          setSelectedSectionIdx(s => s + 1);
          readerCanvasRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else if (e.key === 'ArrowLeft') {
        if (readMode === 'curated' && currentChapterIdx > 0) {
          setSelectedChapter(selectedBook.chapters[currentChapterIdx - 1]);
          readerCanvasRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (readMode === 'full' && selectedSectionIdx > 0) {
          setSelectedSectionIdx(s => s - 1);
          readerCanvasRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else if (e.key.toLowerCase() === 'n') {
        setShowNotes(v => !v);
      } else if (e.key.toLowerCase() === 'w' && readMode === 'curated') {
        toggleWusilanMode();
      } else if (e.key.toLowerCase() === 'f') {
        setIsSidebarOpen(v => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [readMode, currentChapterIdx, selectedBook.chapters, selectedSectionIdx, filteredFullSections.length]);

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
      case 'loose': return 'leading-[2.2] tracking-[0.045em]';
      case 'relaxed': return 'leading-[2.0] tracking-[0.035em]';
      default: return 'leading-[1.84] tracking-[0.025em]';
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
      {/* Fixed 2px Cinnabar Reading Progress Hairline (宋版朱线阅读进度尺) */}
      <div
        aria-hidden="true"
        className="fixed top-[60px] left-0 right-0 h-[2px] bg-[var(--bg-surface-soft)] z-30 pointer-events-none print:hidden"
      >
        <div
          className="h-full bg-[var(--accent-solid)] transition-[width] duration-75 ease-out"
          style={{ width: `${readProgress.toFixed(1)}%` }}
        />
      </div>
      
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
                  ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                  : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
              }`}
            >
              <Edit3 className={`w-3.5 h-3.5 ${showNotes ? 'text-[var(--accent-on-solid)]' : 'text-[var(--accent)]'}`} />
              <span>
                {showNotes ? '收起朱批本' : `分卷朱批${sortedChapterNotes.length > 0 ? ` (${sortedChapterNotes.length})` : ''}`}
              </span>
            </button>
            <button
              onClick={handleCopyText}
              className="px-2.5 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-xs font-bold text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[var(--jade)]" /> : <Copy className="w-3.5 h-3.5 text-[var(--accent)]" />}
              <span>{copied ? '已复制' : '复制本篇'}</span>
            </button>
          </div>
        }
      />

      {/* Floating Back to Top Button */}
      <button
        onClick={scrollToTop}
        className="fixed bottom-6 right-6 z-40 w-9 h-9 bg-[var(--card-bg)] text-[var(--text-main)] border border-[var(--card-border)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] hover:border-[var(--accent)] flex items-center justify-center transition-colors shadow-sm"
        title="返回顶部"
      >
        <ArrowUp className="w-4 h-4" />
      </button>

      {/* Per-Chapter Marginalia Drawer (分卷朱批本) */}
      {showNotes && (
        <div className="song-sheet p-5 sm:p-6 mb-6 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--card-border-subtle)] pb-2.5">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setNotesTab('current')}
                className={`text-xs font-serif pb-1 border-b-2 -mb-[11px] transition-colors flex items-center gap-1.5 ${
                  notesTab === 'current'
                    ? 'border-[var(--accent)] text-[var(--accent)] font-bold'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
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
                    ? 'border-[var(--accent)] text-[var(--accent)] font-bold'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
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
                  className="px-3 py-1 border border-[var(--jade-border)] text-[var(--jade)] hover:bg-[var(--jade-solid)] hover:text-[var(--accent-on-solid)] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-serif font-medium inline-flex items-center gap-1 transition-colors"
                >
                  <BookCheck className="w-3.5 h-3.5" />
                  <span>{cardConvertedMsg || '转为记忆复习卡'}</span>
                </button>
                <button
                  type="button"
                  onClick={saveNote}
                  className="px-3.5 py-1 bg-[var(--accent-solid)] text-[var(--accent-on-solid)] text-xs font-serif font-medium hover:bg-[var(--accent-hover)] transition-colors"
                >
                  {noteSaved ? '✓ 已存入本篇' : '保存本篇朱批'}
                </button>
              </div>
            )}
          </div>

          {notesTab === 'current' ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-serif text-[var(--text-subtle)] flex-wrap gap-2">
                <span>
                  当前归档卷目：<strong className="text-[var(--text-main)]">{selectedBook.title}</strong> · {activeChapterTitle}
                </span>
                <span>按卷自动独立留存 · 支持导出备份</span>
              </div>
              <textarea
                value={noteText}
                onChange={e => setNoteText(e.target.value)}
                placeholder={`在此为《${selectedBook.title}》「${activeChapterTitle}」写下病机体悟、经方加减心得或临证验证...`}
                className="w-full h-28 p-3 bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-xs sm:text-sm text-[var(--text-main)] font-serif focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          ) : sortedChapterNotes.length === 0 ? (
            <div className="py-6 text-center text-xs font-serif text-[var(--text-subtle)]">
              尚无分卷朱批记录。在任意典籍篇章写下心得并保存，即可按卷汇总于此。
            </div>
          ) : (
            <div className="divide-y divide-[var(--card-border-subtle)] max-h-64 overflow-y-auto custom-scrollbar">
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
                      <span className="font-bold text-[var(--accent)] group-hover:underline">
                        {item.bookTitle}
                      </span>
                      <span className="text-[var(--text-subtle)]">·</span>
                      <span className="font-medium text-[var(--text-main)] truncate">
                        {item.chapterTitle}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] line-clamp-2 leading-relaxed font-serif">
                      {item.content}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSavedNote(item.key)}
                    title="删除此篇朱批"
                    className="p-1 text-[var(--text-subtle)] hover:text-[var(--accent)] shrink-0"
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
      <div className="mb-4 pb-3 border-b border-[var(--card-border)] flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-1.5 flex-wrap text-xs">
          <span className="font-serif font-bold text-[var(--text-muted)] mr-1">人纪研习序：</span>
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
                      ? 'text-[var(--accent)] font-bold border-b border-[var(--accent)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {step.order}·{step.shortTitle}
                </button>
                {idx < RENJI_SYLLABUS.length - 1 && (
                  <span aria-hidden="true" className="text-[var(--text-subtle)]">→</span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {onOpenReference && (
          <span className="text-[11px] text-[var(--text-muted)]">
            提示：点击正文中带虚线的<span className="text-[var(--accent)] font-medium mx-0.5">经方</span>或<span className="text-[var(--jade)] font-medium mx-0.5">穴位</span>，可随文打开「朱批浮笺」
          </span>
        )}
      </div>

      {/* Hairlined Category Tabs & Sidebar Toggle Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6 border-b border-[var(--card-border)]">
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
                  ? 'border-[var(--accent)] text-[var(--accent)] font-bold'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Sidebar Toggle Button */}
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="flex items-center gap-1.5 py-2 text-xs font-serif font-bold text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
          title={isSidebarOpen ? '收起左侧目录以进入宽屏沉浸阅读' : '展开左侧目录与书籍列表'}
        >
          {isSidebarOpen ? (
            <>
              <PanelLeftClose className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>收起书目</span>
            </>
          ) : (
            <>
              <PanelLeftOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span className="text-[var(--accent)]">展开书目目录</span>
            </>
          )}
        </button>
      </div>

      {/* Main Grid: Hairlined Left Book Rail + Right Song-Edition Reading Spread */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Hairlined Book & Chapter Index Rail (4 cols or hidden) */}
        {isSidebarOpen && (
          <aside className="lg:col-span-4 lg:sticky lg:top-[76px] lg:border-r lg:border-[var(--card-border)] lg:pr-6 space-y-6 animate-fadeIn">
            {/* Book Index */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-serif text-[var(--text-muted)] tracking-widest">
                <span>经书目录</span>
                <span className="font-mono tabular-nums">{filteredBooks.length} 卷</span>
              </div>
              <div className="border-y border-[var(--card-border)] divide-y divide-[var(--card-border-subtle)] max-h-60 overflow-y-auto custom-scrollbar">
                {filteredBooks.map(book => {
                  const isSelected = selectedBook.id === book.id;
                  return (
                    <button
                      key={book.id}
                      onClick={() => handleSelectBook(book)}
                      className={`w-full text-left py-2.5 pr-2 transition-colors flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'border-l-2 border-[var(--accent)] pl-3 bg-[var(--card-bg)] text-[var(--accent)]'
                          : 'border-l-2 border-transparent pl-2.5 text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className={`text-sm font-serif truncate ${isSelected ? 'font-bold' : 'font-medium'}`}>
                          {book.title}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">{book.subtitle}</div>
                      </div>
                      <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[var(--accent)]' : 'text-[var(--text-subtle)]'}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chapter Selector (Curated or Full) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[var(--card-border-subtle)] pb-2">
                <span className="text-[11px] font-serif text-[var(--text-muted)] tracking-widest">
                  {readMode === 'curated' ? '精要篇目' : '全本卷目'}
                </span>
                <div className="flex items-center gap-3 text-xs font-serif">
                  <button
                    onClick={() => setReadMode('curated')}
                    className={`pb-0.5 transition-colors border-b ${
                      readMode === 'curated'
                        ? 'border-[var(--accent)] text-[var(--accent)] font-bold'
                        : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    精要对照
                  </button>
                  <button
                    onClick={() => setReadMode('full')}
                    className={`pb-0.5 transition-colors border-b ${
                      readMode === 'full'
                        ? 'border-[var(--accent)] text-[var(--accent)] font-bold'
                        : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    全本通读
                  </button>
                </div>
              </div>

              {readMode === 'curated' ? (
                <div className="border-b border-[var(--card-border)] divide-y divide-[var(--card-border-subtle)] max-h-80 overflow-y-auto custom-scrollbar">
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
                            ? 'border-l-2 border-[var(--accent)] pl-3 bg-[var(--card-bg)] text-[var(--accent)] font-bold'
                            : 'border-l-2 border-transparent pl-2.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-main)]'
                        }`}
                      >
                        <span className="flex items-baseline gap-2 min-w-0">
                          <span className="font-mono text-[10px] text-[var(--text-subtle)] tabular-nums shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="truncate">{ch.title}</span>
                        </span>
                        {hasNote && (
                          <span
                            title="本篇已有朱批"
                            className="text-[10px] text-[var(--accent)] shrink-0"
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
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[var(--text-subtle)]" />
                    <input
                      type="text"
                      placeholder="检索全书条文/章节..."
                      value={fullTextSearch}
                      onChange={e => setFullTextSearch(e.target.value)}
                      disabled={!bookHasFullCorpus || corpusLoading}
                      className="w-full pl-8 pr-3 py-1.5 bg-[var(--card-bg)] border border-[var(--card-border)] text-xs focus:outline-none focus:border-[var(--accent)] disabled:opacity-50"
                    />
                  </div>
                  <div className="border-y border-[var(--card-border)] divide-y divide-[var(--card-border-subtle)] max-h-72 overflow-y-auto custom-scrollbar">
                    {!bookHasFullCorpus ? (
                      <div className="p-3 text-xs text-[var(--text-muted)]">
                        本书目前仅收录「精要对照」章节，暂无全本语料。
                      </div>
                    ) : corpusLoading ? (
                      <div className="p-3 text-xs text-[var(--text-muted)] text-center">
                        正在按需加载全本语料...
                      </div>
                    ) : filteredFullSections.length === 0 ? (
                      <div className="p-3 text-xs text-[var(--text-muted)] text-center">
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
                                ? 'border-l-2 border-[var(--accent)] pl-3 bg-[var(--card-bg)] text-[var(--accent)] font-bold'
                                : 'border-l-2 border-transparent pl-2.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)]'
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
          onMouseUp={handleReaderSelection}
          onTouchEnd={handleReaderSelection}
          className={`relative ${isSidebarOpen ? 'lg:col-span-8' : 'lg:col-span-12'}`}
        >
          {/* Text-Selection Floating Action Bar (划词浮笺) */}
          {selectionBar && (
            <div
              style={{ top: `${selectionBar.top}px`, left: `${selectionBar.left}px` }}
              className="absolute z-30 flex items-center border border-[var(--accent)] bg-[var(--card-bg)] text-[var(--text-main)] shadow-lg text-xs font-serif"
            >
              <button
                type="button"
                onMouseDown={e => {
                  e.preventDefault();
                  handleQuoteToNote();
                }}
                className="px-2.5 py-1.5 hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] transition-colors inline-flex items-center gap-1 border-r border-[var(--card-border)]"
              >
                <Edit3 className="w-3 h-3" />
                <span>摘录至朱批</span>
              </button>
              <button
                type="button"
                onMouseDown={e => {
                  e.preventDefault();
                  handleQuoteToFlashcard();
                }}
                className="px-2.5 py-1.5 hover:bg-[var(--jade-solid)] hover:text-[var(--accent-on-solid)] transition-colors inline-flex items-center gap-1"
              >
                <BookCheck className="w-3 h-3" />
                <span>制为闪卡</span>
              </button>
            </div>
          )}

          {selectionToast && (
            <div className="mb-3 px-3.5 py-2 border-l-2 border-[var(--jade)] bg-[var(--bg-surface-soft)] text-xs font-serif text-[var(--text-main)] flex items-center justify-between">
              <span>{selectionToast}</span>
              <span className="text-[11px] text-[var(--text-muted)]">快捷键：←/→ 翻篇 · N 朱批 · W 乌丝栏 · F 沉浸宽屏</span>
            </div>
          )}

          <article className="song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-8">
            {/* Subtle Song-edition right-margin vertical book title */}
            <div
              aria-hidden="true"
              className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[var(--text-subtle)] opacity-60 select-none pointer-events-none"
            >
              {selectedBook.title} · {readMode === 'curated' ? '精要批注本' : '全本通读'}
            </div>

            {/* Spread Masthead */}
            <header className="border-b border-[var(--card-border)] pb-5 flex items-end justify-between flex-wrap gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2.5 flex-wrap">
                  {!isSidebarOpen && (
                    <button
                      onClick={() => setIsSidebarOpen(true)}
                      className="px-2 py-0.5 border border-[var(--card-border)] text-[var(--accent)] text-xs font-serif font-bold flex items-center gap-1 hover:border-[var(--accent)]"
                    >
                      <PanelLeftOpen className="w-3.5 h-3.5" />
                      <span>展开目录</span>
                    </button>
                  )}
                  <span className="vermilion-stamp">{selectedBook.title}</span>
                  <span className="text-xs font-mono text-[var(--text-subtle)] tabular-nums">
                    {readMode === 'curated'
                      ? `第 ${currentChapterIdx + 1} / ${selectedBook.chapters.length} 篇`
                      : filteredFullSections.length > 0
                        ? `第 ${selectedSectionIdx + 1} / ${filteredFullSections.length} 节`
                        : ''}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] tracking-tight leading-snug">
                  {readMode === 'curated' ? selectedChapter.title : activeSection?.title || '全本阅读'}
                </h3>
              </div>

              {/* Minimal Ink Font & Song Wusilan Controls */}
              <div className="flex items-center flex-wrap gap-2">
                {readMode === 'curated' && (
                  <button
                    type="button"
                    onClick={toggleWusilanMode}
                    title="切换宋刻乌丝栏经文行格"
                    className={`px-2.5 py-1 border text-[11px] font-serif transition-colors inline-flex items-center gap-1.5 ${
                      wusilanMode
                        ? 'border-[var(--accent)] bg-[var(--bg-surface-soft)] text-[var(--accent)] font-bold'
                        : 'border-[var(--card-border)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <span className="song-kicker-mark" aria-hidden="true" />
                    <span>乌丝栏</span>
                  </button>
                )}

                <div className="flex items-center gap-1 border border-[var(--card-border)] px-2 py-1 text-[11px]">
                  <span className="text-[var(--text-subtle)] font-serif mr-1">字号</span>
                  {(['normal', 'large', 'xlarge'] as const).map(sz => (
                    <button
                      key={sz}
                      onClick={() => setFontSize(sz)}
                      className={`px-2 py-0.5 font-serif transition-colors ${
                        fontSize === sz
                          ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      {sz === 'normal' ? '小' : sz === 'large' ? '中' : '大'}
                    </button>
                  ))}
                </div>
              </div>
            </header>

            {/* Reading Content Spread */}
            {readMode === 'curated' ? (
              <div className="space-y-8">
                {/* Original Classic Text directly on spacious rice paper / Song Wusilan */}
                <section className="space-y-3.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-serif font-bold text-[var(--accent)] tracking-[0.18em] inline-flex items-center gap-2">
                      <span className="song-fishtail-glyph song-fishtail-glyph-accent" aria-hidden="true" />
                      <span>经典原著经文</span>
                    </span>
                    {onOpenReference && (
                      <span className="text-[11px] text-[var(--text-subtle)] tracking-[0.04em]">
                        点击虚线方名/穴位随文查克数与真案
                      </span>
                    )}
                  </div>
                  <div
                    className={`font-serif text-[var(--text-main)] whitespace-pre-line leading-[2.15] tracking-[0.04em] ${getFontSizeClass()} ${
                      wusilanMode ? 'song-wusilan' : ''
                    }`}
                  >
                    <AnnotatedText
                      text={selectedChapter.originalText}
                      onOpenReference={onOpenReference}
                    />
                  </div>
                </section>

                {/* Ni Haisha Marginalia Commentary (vermilion left-rule, Song woodblock kicker) */}
                <section className="song-marginalia-note space-y-2.5">
                  <div className="text-xs font-serif font-bold text-[var(--accent)] tracking-[0.14em] flex items-center gap-2">
                    <span className="song-kicker-mark" aria-hidden="true" />
                    <span>倪海厦先生传讲批解与实战心法</span>
                  </div>
                  <div className={`font-serif text-[var(--text-main)] whitespace-pre-line ${getFontSizeClass()} ${getLineSpacingClass()}`}>
                    <AnnotatedText
                      text={selectedChapter.niCommentary}
                      onOpenReference={onOpenReference}
                    />
                  </div>
                </section>

                {/* Video Highlights as editorial footnote */}
                {selectedChapter.videoHighlights && (
                  <section className="pt-5 border-t border-[var(--card-border-subtle)] text-sm text-[var(--text-muted)] leading-[1.88] tracking-[0.028em]">
                    <strong className="text-[var(--accent)] font-serif tracking-[0.08em] mr-1.5">【传讲要点】</strong>
                    <AnnotatedText
                      text={selectedChapter.videoHighlights}
                      onOpenReference={onOpenReference}
                    />
                  </section>
                )}
              </div>
            ) : !bookHasFullCorpus ? (
              <div className="py-12 text-center space-y-3">
                <p className="text-sm text-[var(--text-muted)] font-serif">
                  《{selectedBook.title}》目前暂未收录全本原始语料，已为您精编核心篇章对照版本。
                </p>
                <button
                  onClick={() => setReadMode('curated')}
                  className="px-4 py-2 bg-[var(--accent-solid)] text-[var(--accent-on-solid)] text-xs font-serif font-bold hover:bg-[var(--accent-hover)] transition-colors"
                >
                  切换至「精要对照」阅读
                </button>
              </div>
            ) : corpusLoading ? (
              <div className="py-12 text-center text-sm font-serif text-[var(--text-muted)]">
                正在按需加载《{selectedBook.title}》全本语料...
              </div>
            ) : !activeSection ? (
              <div className="py-12 text-center text-sm font-serif text-[var(--text-muted)]">
                未检索到与“{fullTextSearch}”匹配的条文，请尝试其他关键词。
              </div>
            ) : (
              <div className="text-[var(--text-main)]">
                <MarkdownRenderer
                  content={activeSection.content}
                  fontSizeClass={getFontSizeClass()}
                  lineSpacingClass={getLineSpacingClass()}
                />
              </div>
            )}

            {/* Bottom Page-Turning Strip */}
            <footer className="pt-6 border-t border-[var(--card-border)] flex items-center justify-between flex-wrap gap-4">
              <button
                onClick={handlePrev}
                disabled={!hasPrev}
                className={`flex items-center gap-2 px-4 py-2 border text-xs sm:text-sm font-serif font-bold transition-colors ${
                  hasPrev
                    ? 'border-[var(--card-border)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                    : 'border-[var(--card-border-subtle)] text-[var(--text-subtle)] cursor-not-allowed'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>上一篇</span>
              </button>

              <div className="text-xs text-[var(--text-muted)] font-serif tabular-nums">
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
                    ? 'bg-[var(--accent-solid)] border-[var(--accent-hover)] text-[var(--accent-on-solid)] hover:bg-[var(--accent-hover)]'
                    : 'border-[var(--card-border-subtle)] text-[var(--text-subtle)] cursor-not-allowed'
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
