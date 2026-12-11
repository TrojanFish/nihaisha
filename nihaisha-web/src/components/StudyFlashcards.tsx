import React, { useState, useMemo, useEffect } from 'react';
import { flashcardsData, Flashcard } from '../data/flashcards';
import { PageHeader } from './PageHeader';
import { 
  BookOpen, 
  RotateCw, 
  Sparkles, 
  CheckCircle2, 
  HelpCircle, 
  ChevronLeft, 
  ChevronRight,
  Bookmark,
  Award,
  BookCheck,
  Search
} from 'lucide-react';

export const StudyFlashcards: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nihaixia_mastered_cards');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  const filteredCards = useMemo(() => {
    if (activeCategory === 'all') return flashcardsData;
    return flashcardsData.filter(c => c.category === activeCategory);
  }, [activeCategory]);

  const currentCard = filteredCards[currentIndex] || filteredCards[0];
  const isMastered = masteredIds.includes(currentCard?.id);

  const toggleMastered = () => {
    let updated: string[];
    if (isMastered) {
      updated = masteredIds.filter(id => id !== currentCard.id);
    } else {
      updated = [...masteredIds, currentCard.id];
    }
    setMasteredIds(updated);
    try {
      localStorage.setItem('nihaixia_mastered_cards', JSON.stringify(updated));
    } catch (e) {}
  };

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex(i => (i + 1) % filteredCards.length);
  };

  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setIsFlipped(false);
        setCurrentIndex(i => (i + 1) % filteredCards.length);
      } else if (e.key === 'ArrowLeft') {
        setIsFlipped(false);
        setCurrentIndex(i => (i - 1 + filteredCards.length) % filteredCards.length);
      } else if (e.key === ' ' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        setIsFlipped(f => !f);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredCards.length]);

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex(i => (i - 1 + filteredCards.length) % filteredCards.length);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <PageHeader
        icon={BookCheck}
        badgeText="经方研习闪卡"
        badgeSubtext="伤寒论条文 · 神农本草药性 · 翻牌研学"
        title="经方核心条文与本草药性研习背诵闪卡"
        description="专为经方学者打造的数字化研习工具。涵盖《伤寒论》六经提纲、核心药性与倪师临证心法，支持熟练度标记与交互式翻转背诵。"
      />

      {/* Category Pills */}
      <div className="flex items-center justify-between flex-wrap gap-3 mb-8">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { id: 'all', label: '全部闪卡 (' + flashcardsData.length + ')' },
            { id: 'shanghan', label: '伤寒六经提纲' },
            { id: 'bencao', label: '神农本草核心药性' },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id);
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? 'bg-[#A6281D] text-white shadow-xs'
                  : 'bg-white text-[#6B5644] border border-[#E5DCD0] hover:border-[#b9382c]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Progress Tracker */}
        <div className="flex items-center gap-2 text-xs font-bold text-[#6B5644]">
          <Award className="w-4 h-4 text-[#A6281D]" />
          <span>已掌握：{masteredIds.length} / {flashcardsData.length}</span>
        </div>
      </div>

      {/* Flashcard Main Canvas */}
      {currentCard && (
        <div className="max-w-3xl mx-auto space-y-6">
          
          {/* Card Container with Perspective Flip */}
          <div 
            onClick={() => setIsFlipped(!isFlipped)}
            className="min-h-[380px] bg-white rounded-3xl border-2 border-[#D8C6A8] bg-[#FBF6EB] shadow-sm hover:border-[#b9382c] p-8 sm:p-12 shadow-md cursor-pointer transition-all duration-300 relative flex flex-col justify-between select-none"
          >
            {/* Top Indicator */}
            <div className="flex items-center justify-between border-b border-[#E5DCD0] pb-4">
              <span className="text-xs px-3 py-1 rounded-full bg-rose-50 text-[#A6281D] font-bold border border-rose-200">
                {currentCard.categoryLabel} · 卡片 {currentIndex + 1} / {filteredCards.length}
              </span>
              <span className="text-xs text-[#6B5644] flex items-center gap-1 font-mono">
                <RotateCw className="w-3.5 h-3.5" /> 点击翻转查看{isFlipped ? '正面条文' : '倪师解析'}
              </span>
            </div>

            {/* Content Area */}
            {!isFlipped ? (
              <div className="py-6 space-y-4 my-auto">
                <div className="text-xs text-[#6B5644] font-serif">{currentCard.frontSubtitle}</div>
                <h3 className="font-serif font-bold text-2xl sm:text-3xl text-[#2A2016]">
                  {currentCard.frontTitle}
                </h3>
                <div className="p-6 bg-[#FAF7F2] rounded-2xl border border-[#E5DCD0] font-serif text-lg sm:text-xl text-[#2A2016] leading-relaxed shadow-2xs">
                  {currentCard.frontContent}
                </div>
              </div>
            ) : (
              <div className="py-4 space-y-4 my-auto animate-fadeIn">
                <div>
                  <span className="text-xs text-[#6B5644] uppercase font-bold">【核心病机义理】</span>
                  <h4 className="font-serif font-bold text-xl text-[#2A2016] mt-0.5">{currentCard.backTitle}</h4>
                  <p className="text-xs sm:text-sm text-[#6B5644] leading-relaxed mt-2">{currentCard.backAnalysis}</p>
                </div>

                <div className="p-4 bg-amber-50/80 rounded-2xl border border-amber-200 text-xs sm:text-sm text-amber-950 space-y-1">
                  <div className="font-bold flex items-center gap-1 text-amber-900">
                    <Sparkles className="w-3.5 h-3.5" /> 倪海厦先生临证心法
                  </div>
                  <p className="leading-relaxed">{currentCard.niInsights}</p>
                </div>
              </div>
            )}

            {/* Bottom Tags & Flip Action Hint */}
            <div className="pt-4 border-t border-[#E5DCD0] flex items-center justify-between flex-wrap gap-2 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {currentCard.tags.map(t => (
                  <span key={t} className="px-2 py-0.5 rounded-md bg-[#FAF8F5] border border-[#E5DCD0] text-[11px] text-[#6B5644]">
                    #{t}
                  </span>
                ))}
              </div>
              <span className="text-[#A6281D] font-bold">
                {isFlipped ? '📖 再次点击回正面' : '💡 点击翻看心法 ➔'}
              </span>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between max-w-xl mx-auto pt-2">
            <button
              onClick={handlePrev}
              className="px-5 py-2.5 rounded-2xl bg-white border border-[#D5C7B3] hover:border-[#b9382c] text-xs sm:text-sm font-bold text-[#2A2016] flex items-center gap-1.5 shadow-xs transition-all"
            >
              <ChevronLeft className="w-4 h-4" /> 上一张
            </button>

            <button
              onClick={toggleMastered}
              className={`px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all shadow-xs ${
                isMastered
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-white border-2 border-emerald-600 text-emerald-700 hover:bg-emerald-50'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isMastered ? '✓ 已标记为掌握' : '标记为已掌握'}</span>
            </button>

            <button
              onClick={handleNext}
              className="px-5 py-2.5 rounded-2xl bg-[#A6281D] hover:bg-[#8F2016] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-xs transition-all"
            >
              下一张 <ChevronRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
