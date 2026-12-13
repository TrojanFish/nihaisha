import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useLang } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import {
  SPACE_DEFINITIONS,
  SpaceDefinition,
  TabId,
  getSpaceForTab,
} from '../utils/navigation';
import {
  Search,
  ShieldAlert,
  Menu,
  X,
  Moon,
  Sun,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';

interface NavbarProps {
  activeTab: TabId;
  onNavigate: (tab: TabId, itemId?: string) => void;
  onOpenSearch: () => void;
  onOpenSafetyModal: () => void;
}

type DesktopSpaceId = SpaceDefinition['id'];

const HOVER_OPEN_DELAY_MS = 100;
const HOVER_CLOSE_DELAY_MS = 190;
const CLASSICAL_ORDINALS = ['〇一', '〇二', '〇三', '〇四', '〇五', '〇六', '〇七', '〇八'];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onNavigate,
  onOpenSearch,
  onOpenSafetyModal,
}) => {
  const { lang, toggleLang } = useLang();
  const { theme, cycleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredSpaceId, setHoveredSpaceId] = useState<DesktopSpaceId | null>(null);
  // Keep last hovered space mounted so exit fade-out animates smoothly without snapping
  const [lastSpaceId, setLastSpaceId] = useState<DesktopSpaceId>('study');

  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearHoverTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openSpace = useCallback((spaceId: DesktopSpaceId) => {
    setLastSpaceId(spaceId);
    setHoveredSpaceId(spaceId);
  }, []);

  const handleSpaceEnter = useCallback(
    (spaceId: DesktopSpaceId) => {
      clearHoverTimers();
      // Instant switch if a shelf is already open; brief intent delay from closed state
      if (hoveredSpaceId !== null) {
        openSpace(spaceId);
        return;
      }
      openTimerRef.current = window.setTimeout(() => {
        openSpace(spaceId);
        openTimerRef.current = null;
      }, HOVER_OPEN_DELAY_MS);
    },
    [clearHoverTimers, hoveredSpaceId, openSpace]
  );

  const handleSpaceLeave = useCallback(() => {
    clearHoverTimers();
    closeTimerRef.current = window.setTimeout(() => {
      setHoveredSpaceId(null);
      closeTimerRef.current = null;
    }, HOVER_CLOSE_DELAY_MS);
  }, [clearHoverTimers]);

  const keepDropdownOpen = useCallback(() => {
    clearHoverTimers();
  }, [clearHoverTimers]);

  const closeDropdownNow = useCallback(() => {
    clearHoverTimers();
    setHoveredSpaceId(null);
  }, [clearHoverTimers]);

  useEffect(() => {
    if (!hoveredSpaceId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeDropdownNow();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hoveredSpaceId, closeDropdownNow]);

  useEffect(() => {
    return () => clearHoverTimers();
  }, [clearHoverTimers]);

  const activeSpaceId = getSpaceForTab(activeTab);
  const isShelfOpen = hoveredSpaceId !== null;
  const renderedSpace =
    SPACE_DEFINITIONS.find(s => s.id === (hoveredSpaceId ?? lastSpaceId)) || SPACE_DEFINITIONS[0];
  const defaultSubTab =
    renderedSpace.subTabs.find(sub => sub.id === renderedSpace.defaultTab) ||
    renderedSpace.subTabs[0];

  const getSubGridClass = (count: number) => {
    if (count <= 2) return 'grid-cols-2';
    if (count === 5) return 'grid-cols-2 md:grid-cols-3 xl:grid-cols-5';
    return 'grid-cols-2 md:grid-cols-3 xl:grid-cols-6';
  };

  return (
    <>
      {/* Subtle Ambient Veil Behind Full-Width Hover Shelf */}
      <div
        aria-hidden="true"
        onMouseEnter={handleSpaceLeave}
        onClick={closeDropdownNow}
        className={`song-nav-veil hidden md:block fixed inset-x-0 top-[60px] bottom-0 z-30 ${
          isShelfOpen
            ? 'opacity-100 visible pointer-events-auto'
            : 'opacity-0 invisible pointer-events-none'
        }`}
      />

      <header
        className="sticky top-0 z-40 w-full bg-[#F4EBD9]/95 backdrop-blur-md border-b border-[#D8C6A8]"
        onBlur={e => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            closeDropdownNow();
          }
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[60px] gap-4">
            {/* Zone 1: Song-Edition Brand Seal */}
            <button
              type="button"
              onClick={() => {
                onNavigate('home');
                setMobileMenuOpen(false);
                closeDropdownNow();
              }}
              className="flex items-center gap-2.5 text-left group shrink-0"
            >
              <span className="vermilion-stamp w-8 h-8 text-[13px] tracking-tighter shrink-0">
                漢唐
              </span>
              <div className="flex flex-col">
                <span className="font-serif font-bold text-base sm:text-[17px] tracking-wide text-[#2A2016] group-hover:text-[#A6281D] transition-colors leading-tight">
                  倪海厦经方书房
                </span>
                <span className="text-[10px] tracking-[0.18em] text-[#6B5644] hidden sm:block leading-tight mt-0.5">
                  人纪五经 · 临证案台 · 天纪象数
                </span>
              </div>
            </button>

            {/* Zone 2: Minimalist 3-Space Navigation Triggers */}
            <nav className="hidden md:flex items-center gap-7 lg:gap-9 h-full" aria-label="三大研习空间">
              {SPACE_DEFINITIONS.map(space => {
                const isActive = activeSpaceId === space.id;
                const isOpen = hoveredSpaceId === space.id;

                return (
                  <button
                    key={space.id}
                    type="button"
                    aria-haspopup="true"
                    aria-expanded={isOpen}
                    onMouseEnter={() => handleSpaceEnter(space.id)}
                    onMouseLeave={handleSpaceLeave}
                    onFocus={() => openSpace(space.id)}
                    onClick={() => {
                      onNavigate(space.defaultTab);
                      closeDropdownNow();
                    }}
                    className={`relative h-full inline-flex items-center gap-1.5 text-sm font-serif transition-colors whitespace-nowrap ${
                      isActive || isOpen
                        ? 'text-[#A6281D] font-bold'
                        : 'text-[#4A3B2C] hover:text-[#2A2016] font-medium'
                    }`}
                  >
                    <span className="text-[11px] opacity-75">{space.numeral}</span>
                    <span>{space.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#A6281D]' : 'opacity-55'
                      }`}
                    />
                    {(isActive || isOpen) && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#A6281D]" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Quiet Archival Utilities */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onOpenSearch}
                title="全库搜索 (Ctrl+K / Cmd+K)"
                className="flex items-center gap-1.5 px-2.5 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D] text-xs text-[#6B5644] hover:text-[#2A2016] transition-colors whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5 text-[#A6281D]" />
                <span className="hidden sm:inline">检索</span>
                <kbd className="hidden lg:inline-block px-1 py-0.5 text-[10px] font-mono bg-[#F4EBD9] border border-[#D8C6A8] text-[#6B5644]">
                  ⌘K
                </kbd>
              </button>

              <button
                type="button"
                onClick={toggleLang}
                title="切换简体 / 正体汉字"
                className="px-2 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] text-xs font-serif font-bold text-[#6B5644] hover:text-[#2A2016] hover:border-[#A6281D] transition-colors whitespace-nowrap"
              >
                {lang === 'zh-CN' ? '繁' : '简'}
              </button>

              <button
                type="button"
                onClick={cycleTheme}
                title={theme === 'parchment' ? '切换至暗墨夜间模式' : '切换至宣纸日间模式'}
                aria-label={theme === 'parchment' ? '切换至暗墨夜间模式' : '切换至宣纸日间模式'}
                className="p-1.5 border border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644] hover:text-[#A6281D] hover:border-[#A6281D] transition-colors"
              >
                {theme === 'parchment' ? (
                  <Moon className="w-3.5 h-3.5" />
                ) : (
                  <Sun className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={onOpenSafetyModal}
                title="十八反、十九畏与生附子煎服禁忌"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] text-xs font-medium text-[#A6281D] hover:border-[#A6281D] transition-colors whitespace-nowrap"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">配伍禁忌</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  closeDropdownNow();
                  setMobileMenuOpen(prev => !prev);
                }}
                aria-label="展开导航菜单"
                className="md:hidden p-1.5 border border-[#D8C6A8] bg-[#FBF6EB] text-[#2A2016]"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* True Edge-to-Edge Full-Width Song Woodblock Hover Folio Bar (Desktop) */}
        <div
          role="menu"
          aria-label={`${renderedSpace.label}子模块`}
          aria-hidden={!isShelfOpen}
          onMouseEnter={keepDropdownOpen}
          onMouseLeave={handleSpaceLeave}
          className={`song-nav-shelf-panel song-nav-shelf hidden md:block absolute left-0 right-0 top-full z-50 -mt-[1px] w-full ${
            isShelfOpen
              ? 'opacity-100 translate-y-0 visible pointer-events-auto'
              : 'opacity-0 -translate-y-2 invisible pointer-events-none'
          }`}
        >
          {/* Full-Bleed Inner Canvas (No max-w-7xl cap — spans entire viewport width) */}
          <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-5 lg:py-6">
            <div className="flex flex-col lg:flex-row lg:items-stretch gap-5 lg:gap-7">
              {/* Left Song Edition Colophon Block (版心卷首牌记) */}
              <div className="lg:w-[270px] xl:w-[310px] shrink-0 pb-4 lg:pb-0 border-b lg:border-b-0 lg:border-r border-[#D8C6A8] lg:pr-7 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="vermilion-stamp px-2 py-0.5 text-xs shrink-0">
                        {renderedSpace.numeral}
                      </span>
                      <span className="font-serif font-bold text-lg text-[#2A2016] tracking-wide leading-snug">
                        {renderedSpace.label}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[#8A7662] shrink-0">
                      共 {renderedSpace.subTabs.length} 卷
                    </span>
                  </div>
                  <p className="text-xs text-[#6B5644] leading-relaxed">
                    {renderedSpace.subtitle}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E8DBC5] flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#8A7662] tracking-wider">
                    宋刻版心目录
                  </span>
                  <button
                    type="button"
                    tabIndex={isShelfOpen ? 0 : -1}
                    onClick={() => {
                      onNavigate(renderedSpace.defaultTab);
                      closeDropdownNow();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-serif font-bold text-[#A6281D] hover:underline underline-offset-4"
                  >
                    <span>直入{defaultSubTab.label}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Right Edge-to-Edge Song Hairline Folio Ledger */}
              <div
                key={renderedSpace.id}
                className={`flex-1 min-w-0 grid gap-px bg-[#D8C6A8] border border-[#D8C6A8] ${getSubGridClass(
                  renderedSpace.subTabs.length
                )}`}
              >
                {renderedSpace.subTabs.map((sub, idx) => {
                  const subActive = activeTab === sub.id;
                  const ordinal = CLASSICAL_ORDINALS[idx] || `0${idx + 1}`;
                  return (
                    <button
                      key={`${renderedSpace.id}-${sub.id}`}
                      type="button"
                      role="menuitem"
                      tabIndex={isShelfOpen ? 0 : -1}
                      style={{ animationDelay: `${idx * 28}ms` }}
                      onClick={() => {
                        onNavigate(sub.id);
                        closeDropdownNow();
                      }}
                      className={`song-leaf-in group relative text-left px-4 lg:px-5 py-4 transition-colors flex flex-col justify-between gap-3 min-h-[106px] ${
                        subActive
                          ? 'bg-[#F4EBD9]/75 border-t-2 border-t-[#A6281D]'
                          : 'bg-[#FBF6EB] hover:bg-[#F4EBD9]/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span
                          className={`text-[11px] font-serif tracking-[0.16em] ${
                            subActive ? 'text-[#A6281D] font-bold' : 'text-[#8A7662]'
                          }`}
                        >
                          卷{ordinal}
                        </span>
                        {subActive ? (
                          <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">
                            当前
                          </span>
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-[#8A7662] opacity-55 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#A6281D] group-hover:opacity-100" />
                        )}
                      </div>

                      <div className="space-y-1">
                        <div
                          className={`text-[15px] font-serif leading-snug transition-colors ${
                            subActive
                              ? 'text-[#A6281D] font-bold'
                              : 'text-[#2A2016] font-bold group-hover:text-[#A6281D]'
                          }`}
                        >
                          {sub.label}
                        </div>
                        <div className="text-xs text-[#6B5644] leading-relaxed">
                          {sub.shortDesc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Far-Right Silent Song Vertical Marginalia */}
              <div
                aria-hidden="true"
                className="hidden 2xl:flex items-center justify-center pl-5 border-l border-[#E8DBC5] shrink-0"
              >
                <span className="vertical-marginalia text-[11px] font-serif text-[#8A7662] opacity-75 select-none">
                  {renderedSpace.numeral} · {renderedSpace.label}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#D8C6A8] bg-[#FBF6EB] px-4 py-4 space-y-4 shadow-xl max-h-[80vh] overflow-y-auto">
            {SPACE_DEFINITIONS.map(space => (
              <div key={space.id} className="space-y-1.5">
                <div className="text-xs font-serif font-bold text-[#A6281D] pb-1 border-b border-[#E8DBC5]">
                  {space.numeral} · {space.label}
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {space.subTabs.map(sub => {
                    const active = activeTab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          onNavigate(sub.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`text-left px-3 py-2 border text-xs transition-colors ${
                          active
                            ? 'border-[#A6281D] bg-[#F4EBD9] text-[#A6281D] font-bold'
                            : 'border-[#E8DBC5] text-[#2A2016] hover:border-[#A6281D]/60'
                        }`}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="pt-2 border-t border-[#E8DBC5]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenSafetyModal();
                }}
                className="w-full flex items-center justify-center gap-1.5 py-2 border border-[#D8C6A8] text-xs font-medium text-[#A6281D]"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>十八反 / 十九畏配伍禁忌</span>
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
