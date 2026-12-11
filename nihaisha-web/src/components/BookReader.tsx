import React, { useState, useMemo, useEffect, useRef } from 'react';
import { booksData, Book, Chapter } from '../data/books';
import { fullCorpusMap, CorpusSection } from '../data/corpusLoader';
import { PageHeader } from './PageHeader';
import { MarkdownRenderer } from './MarkdownRenderer';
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
  Minimize2
} from 'lucide-react';

export const BookReader: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'renji' | 'tianji' | 'interview'>('all');
  const [selectedBook, setSelectedBook] = useState<Book>(booksData[0]);
  const [selectedChapter, setSelectedChapter] = useState<Chapter>(booksData[0].chapters[0]);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [lineSpacing, setLineSpacing] = useState<'normal' | 'relaxed' | 'loose'>('relaxed');
  const [copied, setCopied] = useState(false);
  const [readMode, setReadMode] = useState<'curated' | 'full'>('curated');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // Full corpus navigation
  const [selectedSectionIdx, setSelectedSectionIdx] = useState<number>(0);
  const [fullTextSearch, setFullTextSearch] = useState('');

  // Reader Notes State
  const [showNotes, setShowNotes] = useState(false);
  const [noteText, setNoteText] = useState(() => {
    try {
      return localStorage.getItem('nihaixia_reader_note') || '';
    } catch (e) {
      return '';
    }
  });
  const [noteSaved, setNoteSaved] = useState(false);

  const readerCanvasRef = useRef<HTMLDivElement>(null);

  const filteredBooks = booksData.filter(b => 
    selectedCategory === 'all' ? true : b.category === selectedCategory
  );

  const currentFullSections: CorpusSection[] = useMemo(() => {
    return fullCorpusMap[selectedBook.id] || fullCorpusMap['shanghan'] || [];
  }, [selectedBook.id]);

  const filteredFullSections = useMemo(() => {
    if (!fullTextSearch.trim()) return currentFullSections;
    const q = fullTextSearch.toLowerCase();
    return currentFullSections.filter(s => 
      s.title.toLowerCase().includes(q) || s.content.toLowerCase().includes(q)
    );
  }, [currentFullSections, fullTextSearch]);

  // Current chapter index in curated mode
  const currentChapterIdx = useMemo(() => {
    return selectedBook.chapters.findIndex(c => c.id === selectedChapter.id);
  }, [selectedBook, selectedChapter]);

  const handleSelectBook = (book: Book) => {
    setSelectedBook(book);
    setSelectedChapter(book.chapters[0]);
    setSelectedSectionIdx(0);
    setFullTextSearch('');
  };

  const handleCopyText = () => {
    let text = '';
    if (readMode === 'curated') {
      text = `${selectedBook.title} - ${selectedChapter.title}\n\n【原文】\n${selectedChapter.originalText}\n\n${selectedChapter.niCommentary}`;
    } else if (currentFullSections[selectedSectionIdx]) {
      text = `${selectedBook.title} - ${currentFullSections[selectedSectionIdx].title}\n\n${currentFullSections[selectedSectionIdx].content}`;
    }
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const saveNote = () => {
    localStorage.setItem('nihaixia_reader_note', noteText);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2000);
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
      if (selectedSectionIdx < currentFullSections.length - 1) {
        setSelectedSectionIdx(selectedSectionIdx + 1);
        scrollToTop();
      }
    }
  };

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'large': return 'text-base sm:text-lg';
      case 'xlarge': return 'text-lg sm:text-xl';
      default: return 'text-xs sm:text-sm';
    }
  };

  const getLineSpacingClass = () => {
    switch (lineSpacing) {
      case 'loose': return 'leading-loose tracking-wide';
      case 'relaxed': return 'leading-relaxed tracking-normal';
      default: return 'leading-normal';
    }
  };

  const activeSection = filteredFullSections[selectedSectionIdx] || currentFullSections[0];

  const hasPrev = readMode === 'curated' ? currentChapterIdx > 0 : selectedSectionIdx > 0;
  const hasNext = readMode === 'curated' 
    ? currentChapterIdx < selectedBook.chapters.length - 1 
    : selectedSectionIdx < currentFullSections.length - 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative">
      
      {/* Unified Page Header */}
      <PageHeader
        icon={BookMarked}
        badgeText="典籍经阁"
        badgeSubtext="全量数字化典藏 · 临证笔记暂存"
        title="经典原著精读 · 倪师批解对照"
        description="收录《人纪》五经与《天纪》三道原著及传讲实录，支持核心条文双栏对照与全本精校通读（含表格与格式化渲染）。"
        rightAction={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowNotes(!showNotes)}
              className="px-3 py-1.5 rounded-xl border border-[#D8C6A8] bg-[#FBF6EB] text-xs font-bold text-[#6B5644] hover:border-[#A6281D] hover:text-[#A6281D] flex items-center gap-1.5 shadow-2xs transition-all"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#A6281D]" />
              <span>{showNotes ? '收起研读笔记' : '临证研读心得笔记'}</span>
            </button>
            <button
              onClick={handleCopyText}
              className="px-3 py-1.5 rounded-xl border border-[#D8C6A8] bg-[#FBF6EB] text-xs font-bold text-[#6B5644] hover:border-[#A6281D] hover:text-[#A6281D] flex items-center gap-1.5 shadow-2xs transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-[#A6281D]" />}
              <span>{copied ? '已复制' : '复制本篇'}</span>
            </button>
          </div>
        }
      />

      {/* Floating Back to Top Button */}
      <button
        onClick={scrollToTop}
        className="fixed bottom-8 right-8 z-40 p-3 rounded-full bg-[#A6281D] text-white shadow-lg hover:bg-[#8F2016] transition-all transform hover:scale-105"
        title="返回顶部"
      >
        <ArrowUp className="w-5 h-5" />
      </button>

      {/* Reader Notes Drawer */}
      {showNotes && (
        <div className="bg-[#FBF6EB] rounded-3xl border border-[#D8C6A8] p-5 mb-8 shadow-sm space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between">
            <strong className="text-xs font-bold text-[#A6281D] flex items-center gap-1.5 font-serif">
              <Edit3 className="w-4 h-4" /> 临证读书随笔与心得（自动保存于本地浏览器）
            </strong>
            <button
              onClick={saveNote}
              className="px-4 py-1.5 rounded-xl bg-[#A6281D] text-white text-xs font-bold hover:bg-[#8F2016] shadow-2xs transition-all"
            >
              {noteSaved ? '✓ 已保存' : '保存笔记'}
            </button>
          </div>
          <textarea
            value={noteText}
            onChange={e => setNoteText(e.target.value)}
            placeholder="在此记录您研读经方时的病机体悟、临证配伍心得、加减化裁体会..."
            className="w-full h-24 p-3 bg-white rounded-2xl border border-[#D8C6A8] text-xs sm:text-sm text-[#2A2016] focus:outline-none focus:border-[#A6281D]"
          />
        </div>
      )}

      {/* Category Tabs & Sidebar Toggle Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { id: 'all', label: '全部典籍 (12部)' },
            { id: 'renji', label: '《人纪》医学大典' },
            { id: 'tianji', label: '《天纪》易理命道' },
            { id: 'interview', label: '名家访谈与专论' },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-[#A6281D] text-white shadow-xs'
                  : 'bg-[#FBF6EB] text-[#6B5644] border border-[#D8C6A8] hover:border-[#A6281D]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Sidebar Toggle Button */}
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D] hover:text-[#A6281D] text-xs font-bold text-[#6B5644] shadow-2xs transition-all"
          title={isSidebarOpen ? "收起左侧目录以进入宽屏大字沉浸阅读" : "展开左侧目录与书籍列表"}
        >
          {isSidebarOpen ? (
            <>
              <PanelLeftClose className="w-3.5 h-3.5 text-[#A6281D]" />
              <span className="hidden sm:inline">收起目录 (全宽沉浸阅读)</span>
              <span className="sm:hidden">收起</span>
            </>
          ) : (
            <>
              <PanelLeftOpen className="w-3.5 h-3.5 text-[#A6281D]" />
              <span className="text-[#A6281D]">📖 展开目录</span>
            </>
          )}
        </button>
      </div>

      {/* Main Grid: Left Book Shelf + Right Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Book List & Chapter Tree (4 cols or hidden) */}
        {isSidebarOpen && (
          <div className="lg:col-span-4 space-y-4 animate-fadeIn">
            <div className="bg-[#FBF6EB] rounded-3xl border border-[#D8C6A8] p-4 shadow-sm space-y-2">
              <div className="text-xs font-bold text-[#6B5644] uppercase px-2 mb-2 font-serif">
                选择经书典籍
              </div>
              <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
                {filteredBooks.map(book => {
                  const isSelected = selectedBook.id === book.id;
                  return (
                    <button
                      key={book.id}
                      onClick={() => handleSelectBook(book)}
                      className={`w-full text-left p-3 rounded-2xl border text-xs font-serif transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-rose-50/80 border-[#A6281D] text-[#A6281D] font-bold shadow-2xs'
                          : 'bg-white border-[#D8C6A8] text-[#2A2016] hover:bg-[#FAF8F5]'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-bold font-serif">{book.title}</div>
                        <div className="text-[10px] text-[#6B5644] font-sans mt-0.5">{book.subtitle}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#6B5644]" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chapter Selector (Curated or Full) */}
            <div className="bg-[#FBF6EB] rounded-3xl border border-[#D8C6A8] p-4 shadow-sm space-y-2">
              <div className="flex items-center justify-between px-2 mb-2">
                <span className="text-xs font-bold text-[#6B5644] uppercase font-serif">
                  {readMode === 'curated' ? '核心篇章精读' : '全本篇章目录'}
                </span>
                <div className="flex bg-[#EFE4CE] p-0.5 rounded-lg border border-[#D8C6A8] text-[10px]">
                  <button
                    onClick={() => setReadMode('curated')}
                    className={`px-2.5 py-0.5 rounded-md font-bold transition-all ${
                      readMode === 'curated' ? 'bg-[#A6281D] text-white' : 'text-[#6B5644]'
                    }`}
                  >
                    精要对照
                  </button>
                  <button
                    onClick={() => setReadMode('full')}
                    className={`px-2.5 py-0.5 rounded-md font-bold transition-all ${
                      readMode === 'full' ? 'bg-[#A6281D] text-white' : 'text-[#6B5644]'
                    }`}
                  >
                    全本通读
                  </button>
                </div>
              </div>

              {readMode === 'curated' ? (
                <div className="space-y-1 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
                  {selectedBook.chapters.map((ch, idx) => {
                    const isSelected = selectedChapter.id === ch.id;
                    return (
                      <button
                        key={ch.id || idx}
                        onClick={() => {
                          setSelectedChapter(ch);
                          scrollToTop();
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-serif transition-all ${
                          isSelected
                            ? 'bg-[#A6281D] text-white font-bold'
                            : 'text-[#6B5644] hover:bg-white'
                        }`}
                      >
                        {ch.title}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="检索全书条文/章节..."
                    value={fullTextSearch}
                    onChange={e => setFullTextSearch(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white rounded-xl border border-[#D8C6A8] text-xs focus:outline-none focus:border-[#A6281D]"
                  />
                  <div className="space-y-1 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
                    {filteredFullSections.map((sec, idx) => {
                      const isSelected = selectedSectionIdx === idx;
                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            setSelectedSectionIdx(idx);
                            scrollToTop();
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all truncate ${
                            isSelected
                              ? 'bg-[#A6281D] text-white font-bold'
                              : 'text-[#6B5644] hover:bg-white'
                          }`}
                        >
                          {sec.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Right: Reader Canvas (8 cols or 12 cols when collapsed) */}
        <div 
          ref={readerCanvasRef}
          className={`space-y-6 ${isSidebarOpen ? 'lg:col-span-8' : 'lg:col-span-12'}`}
        >
          <div className="bg-[#FBF6EB] rounded-3xl border border-[#D8C6A8] p-6 sm:p-10 shadow-sm space-y-6">
            
            {/* Header / Font Controls */}
            <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[#D8C6A8] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  {!isSidebarOpen && (
                    <button
                      onClick={() => setIsSidebarOpen(true)}
                      className="px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#D8C6A8] text-[#A6281D] text-xs font-bold flex items-center gap-1 hover:border-[#A6281D]"
                    >
                      <PanelLeftOpen className="w-3.5 h-3.5" />
                      <span>展开目录</span>
                    </button>
                  )}
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-50 text-[#A6281D] font-bold border border-rose-200">
                    {selectedBook.title}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-2xl sm:text-3xl text-[#2A2016] mt-2">
                  {readMode === 'curated' ? selectedChapter.title : activeSection?.title || '全本阅读'}
                </h3>
              </div>

              {/* Formatting & Controls Bar */}
              <div className="flex items-center gap-2 bg-[#EFE4CE] p-1 rounded-xl border border-[#D8C6A8]">
                <div className="flex items-center gap-1 px-1">
                  <span className="text-[10px] text-[#6B5644] font-bold">字号</span>
                  {(['normal', 'large', 'xlarge'] as const).map(sz => (
                    <button
                      key={sz}
                      onClick={() => setFontSize(sz)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                        fontSize === sz ? 'bg-[#A6281D] text-white' : 'text-[#6B5644] hover:text-[#2A2016]'
                      }`}
                    >
                      {sz === 'normal' ? '小' : sz === 'large' ? '中' : '大'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Reading Content Canvas */}
            {readMode === 'curated' ? (
              <div className="space-y-6">
                {/* Original Classic Text */}
                <div className="p-5 sm:p-7 rounded-2xl bg-white border border-[#D8C6A8] space-y-2.5 shadow-2xs">
                  <span className="ancient-seal text-xs font-bold block w-fit">
                    【经典原著经文】
                  </span>
                  <div className={`font-serif text-[#2A2016] leading-relaxed ${getFontSizeClass()} ${getLineSpacingClass()}`}>
                    {selectedChapter.originalText}
                  </div>
                </div>

                {/* Ni Haisha Commentary */}
                <div className="p-6 sm:p-8 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-2.5 shadow-2xs">
                  <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5 font-serif uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-amber-700" />
                    【倪海厦先生传讲批解与实战心法】
                  </span>
                  <div className={`font-sans text-amber-950 leading-relaxed ${getFontSizeClass()} ${getLineSpacingClass()}`}>
                    <MarkdownRenderer content={selectedChapter.niCommentary} />
                  </div>
                </div>

                {/* Video Highlights if available */}
                {selectedChapter.videoHighlights && (
                  <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#D8C6A8] text-xs text-[#6B5644] space-y-1">
                    <strong className="text-[#A6281D]">【视频划重点】：</strong>
                    <span>{selectedChapter.videoHighlights}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className={`font-sans text-[#2A2016] leading-relaxed bg-white p-6 sm:p-8 rounded-2xl border border-[#D8C6A8] ${getFontSizeClass()} ${getLineSpacingClass()}`}>
                <MarkdownRenderer content={activeSection?.content || '暂无内容'} />
              </div>
            )}

            {/* Bottom Chapter Navigation Bar (上一篇 / 下一篇) */}
            <div className="pt-6 border-t border-[#D8C6A8] flex items-center justify-between flex-wrap gap-4">
              <button
                onClick={handlePrev}
                disabled={!hasPrev}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold font-serif transition-all shadow-2xs ${
                  hasPrev
                    ? 'bg-white border-[#D8C6A8] hover:border-[#A6281D] hover:text-[#A6281D] text-[#2A2016]'
                    : 'bg-[#FAF8F5] border-[#EAE3D6] text-stone-300 cursor-not-allowed'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>上一篇 / 上一章</span>
              </button>

              <div className="text-xs text-[#6B5644] font-serif">
                {readMode === 'curated' ? (
                  <span>第 {currentChapterIdx + 1} / {selectedBook.chapters.length} 篇</span>
                ) : (
                  <span>第 {selectedSectionIdx + 1} / {filteredFullSections.length} 节</span>
                )}
              </div>

              <button
                onClick={handleNext}
                disabled={!hasNext}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold font-serif transition-all shadow-2xs ${
                  hasNext
                    ? 'bg-[#A6281D] border-[#8F2016] text-white hover:bg-[#8F2016]'
                    : 'bg-[#FAF8F5] border-[#EAE3D6] text-stone-300 cursor-not-allowed'
                }`}
              >
                <span>下一篇 / 下一章</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
