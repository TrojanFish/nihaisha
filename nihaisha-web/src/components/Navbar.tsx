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
  Bookmark,
  ShieldAlert,
  Menu,
  X,
  Moon,
  Sun,
  ChevronDown,
  ChevronRight,
  Scale,
} from 'lucide-react';

interface NavbarProps {
  activeTab: TabId;
  onNavigate: (tab: TabId, itemId?: string) => void;
  onOpenSearch: () => void;
  onOpenArchive?: () => void;
  archiveCount?: number;
  onOpenSafetyModal: () => void;
}

type DesktopSpaceId = SpaceDefinition['id'];

const HOVER_OPEN_DELAY_MS = 85;
const HOVER_CLOSE_DELAY_MS = 220;
const CLASSICAL_ORDINALS = ['〇一', '〇二', '〇三', '〇四', '〇五', '〇六', '〇七', '〇八'];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onNavigate,
  onOpenSearch,
  onOpenArchive,
  archiveCount = 0,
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
    if (count === 3) return 'grid-cols-3';
    // 5 items: symmetric 3+2 (6-col span) on md/lg so zero orphan blank cell appears; 5-in-1 row on xl+
    if (count === 5) return 'grid-cols-6 xl:grid-cols-5';
    // 7 items: symmetric 4+3 (12-col span: first 4 x col-span-3, last 3 x col-span-4) for zero orphan cells
    if (count === 7) return 'grid-cols-12';
    // 8 items: symmetric 4x2 on lg+ (2x4 on md) with zero orphan cells
    if (count === 8) return 'grid-cols-2 lg:grid-cols-4';
    // 6 items: spacious 3x2 on md-xl, full 6-in-1 single row on 2xl+
    return 'grid-cols-3 2xl:grid-cols-6';
  };

  const getSubCellSpanClass = (count: number, idx: number) => {
    if (count === 5) {
      return idx < 3 ? 'col-span-2 xl:col-span-1' : 'col-span-3 xl:col-span-1';
    }
    if (count === 7) {
      return idx < 4 ? 'col-span-3' : 'col-span-4';
    }
    return '';
  };

  return (
    <>
      {/* Immersive Atmospheric Veil Behind Full-Width Hover Shelf */}
      <div
        aria-hidden="true"
        onMouseEnter={handleSpaceLeave}
        onClick={closeDropdownNow}
        className={`song-nav-veil hidden md:block fixed inset-x-0 top-[60px] bottom-0 z-30 ${
          isShelfOpen ? 'is-open' : ''
        }`}
      />

      <header
        className="sticky top-0 z-40 w-full bg-[var(--bg-surface-soft)] backdrop-blur-md border-b border-[var(--card-border)]"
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
                <span className="font-serif font-bold text-base sm:text-[17px] tracking-wide text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors leading-tight">
                  倪海厦经方书房
                </span>
                <span className="text-[10px] tracking-[0.18em] text-[var(--text-muted)] hidden sm:block leading-tight mt-0.5">
                  人纪五经 · 临证案台 · 天纪象数
                </span>
              </div>
            </button>

            {/* Zone 2: Minimalist 3-Space Navigation Triggers + Direct Differential Studio Entry */}
            <nav className="hidden md:flex items-center gap-6 lg:gap-8 h-full" aria-label="三大研习空间">
              {SPACE_DEFINITIONS.map(space => {
                const isActive = activeSpaceId === space.id && activeTab !== 'differentials';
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
                        ? 'text-[var(--accent)] font-bold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)] font-medium'
                    }`}
                  >
                    <span className="text-[11px] opacity-75">{space.numeral}</span>
                    <span>{space.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ease-out ${
                        isOpen ? 'rotate-180 text-[var(--accent)]' : 'opacity-55'
                      }`}
                    />
                    <span
                      className={`absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--accent-solid)] transition-transform duration-[250ms] ease-out origin-center ${
                        isActive || isOpen ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </button>
                );
              })}

              <span aria-hidden="true" className="h-4 w-px bg-[var(--card-border)]" />

              <button
                type="button"
                onMouseEnter={closeDropdownNow}
                onFocus={closeDropdownNow}
                onClick={() => {
                  onNavigate('differentials');
                  closeDropdownNow();
                }}
                title="12 大经方类方并列对照与限时对决 (快捷键 G + L)"
                className={`relative h-full inline-flex items-center gap-1.5 text-sm font-serif transition-colors whitespace-nowrap ${
                  activeTab === 'differentials'
                    ? 'text-[var(--accent)] font-bold'
                    : 'text-[var(--text-main)] hover:text-[var(--accent)] font-medium'
                }`}
              >
                <Scale className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>类方鉴别</span>
                <span
                  className={`absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--accent-solid)] transition-transform duration-[250ms] ease-out origin-center ${
                    activeTab === 'differentials' ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            </nav>

            {/* Zone 3: Quiet Archival Utilities */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onOpenSearch}
                title="全库搜索 (Ctrl+K / Cmd+K)"
                className="flex items-center gap-1.5 px-2.5 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span className="hidden sm:inline">检索</span>
                <kbd className="hidden lg:inline-block px-1 py-0.5 text-[10px] font-mono bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-[var(--text-muted)]">
                  ⌘K
                </kbd>
              </button>

              {onOpenArchive && (
                <button
                  type="button"
                  onClick={() => {
                    closeDropdownNow();
                    onOpenArchive();
                  }}
                  title="打开个人藏书阁（收藏标签分类、最近浏览与本地备份）"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors whitespace-nowrap"
                >
                  <Bookmark className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span className="hidden sm:inline">藏书阁</span>
                  {archiveCount > 0 && (
                    <span className="px-1 py-0.5 text-[10px] font-mono tabular-nums bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-[var(--accent)] font-bold leading-none">
                      {archiveCount}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={toggleLang}
                title="切换简体 / 正体汉字"
                className="px-2 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-xs font-serif font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--accent)] transition-colors whitespace-nowrap"
              >
                {lang === 'zh-CN' ? '繁' : '简'}
              </button>

              {/* Dual Theme Toggle: 仿古宣纸 / 松烟暗墨 */}
              <button
                type="button"
                onClick={cycleTheme}
                title={
                  theme === 'parchment'
                    ? '当前：仿古宣纸 · 点击切换「松烟暗墨」'
                    : '当前：松烟暗墨 · 点击切换「仿古宣纸」'
                }
                aria-label={
                  theme === 'parchment' ? '切换为松烟暗墨模式' : '切换为仿古宣纸模式'
                }
                className="flex items-center gap-1.5 px-2 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-xs font-serif text-[var(--text-muted)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors whitespace-nowrap"
              >
                {theme === 'parchment' ? (
                  <Moon className="w-3.5 h-3.5 text-[var(--accent)]" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-[var(--accent)]" />
                )}
                <span className="hidden xl:inline">
                  {theme === 'parchment' ? '仿古宣纸' : '松烟暗墨'}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenSafetyModal}
                title="十八反、十九畏与生附子煎服禁忌"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-xs font-medium text-[var(--accent)] hover:border-[var(--accent)] transition-colors whitespace-nowrap"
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
                className="md:hidden p-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-main)]"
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
            isShelfOpen ? 'is-open' : ''
          }`}
        >
          {/* Full-Bleed Fluid Song Woodblock Folio Canvas (Edge-to-Edge through 1920px, poised on ultrawide) */}
          <div className="w-full max-w-[1920px] mx-auto px-6 sm:px-8 lg:px-10 xl:px-14 2xl:px-20 py-5 lg:py-6 xl:py-7">
            {/* Unified Continuous Song Woodblock Bookplate (一纸连版 · 牌记 | 卷目方格 | 鱼尾题签) */}
            <div className="flex flex-col lg:flex-row lg:items-stretch border border-[var(--card-border)] bg-[var(--card-bg)]">
              {/* Left Song Edition Colophon Cell (版心卷首牌记) */}
              <div
                key={`colophon-${renderedSpace.id}`}
                className={`lg:w-[252px] xl:w-[288px] 2xl:w-[320px] shrink-0 bg-[var(--bg-surface-soft)] px-5 py-4 xl:px-6 xl:py-5 border-b lg:border-b-0 lg:border-r border-[var(--card-border)] flex flex-col justify-between gap-4 ${
                  isShelfOpen ? 'song-colophon-in' : ''
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="vermilion-stamp px-2 py-0.5 text-xs shrink-0">
                        {renderedSpace.numeral}
                      </span>
                      <span className="font-serif font-bold text-lg text-[var(--text-main)] tracking-wide leading-snug truncate">
                        {renderedSpace.label}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[var(--text-subtle)] shrink-0">
                      共 {renderedSpace.subTabs.length} 卷
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {renderedSpace.subtitle}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--card-border-subtle)] flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[var(--text-subtle)] tracking-[0.14em]">
                    宋刻版心目录
                  </span>
                  <button
                    type="button"
                    tabIndex={isShelfOpen ? 0 : -1}
                    onClick={() => {
                      onNavigate(renderedSpace.defaultTab);
                      closeDropdownNow();
                    }}
                    className="group/lead inline-flex items-center gap-1 text-xs font-serif font-bold text-[var(--accent)] hover:underline underline-offset-4"
                  >
                    <span>直入{defaultSubTab.label}</span>
                    <ChevronRight className="w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover/lead:translate-x-0.5" />
                  </button>
                </div>
              </div>

              {/* Center Edge-to-Edge Song Hairline Folio Grid (Zero-Orphan Symmetric Matrix) */}
              <div
                key={renderedSpace.id}
                className={`flex-1 min-w-0 grid gap-px bg-[var(--card-border)] ${getSubGridClass(
                  renderedSpace.subTabs.length
                )}`}
              >
                {renderedSpace.subTabs.map((sub, idx) => {
                  const subActive = activeTab === sub.id;
                  const ordinal = CLASSICAL_ORDINALS[idx] || `0${idx + 1}`;
                  const spanClass = getSubCellSpanClass(renderedSpace.subTabs.length, idx);
                  return (
                    <button
                      key={`${renderedSpace.id}-${sub.id}`}
                      type="button"
                      role="menuitem"
                      tabIndex={isShelfOpen ? 0 : -1}
                      style={isShelfOpen ? { animationDelay: `${idx * 32}ms` } : undefined}
                      onClick={() => {
                        onNavigate(sub.id);
                        closeDropdownNow();
                      }}
                      className={`group relative text-left px-5 py-4 xl:px-6 xl:py-5 transition-colors duration-200 flex flex-col justify-between gap-3.5 min-h-[116px] xl:min-h-[126px] ${spanClass} ${
                        isShelfOpen ? 'song-leaf-in' : ''
                      } ${
                        subActive
                          ? 'bg-[var(--bg-surface-soft)]'
                          : 'bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)]'
                      }`}
                    >
                      {/* Top Vermilion Ink Sweep Rule */}
                      <span
                        aria-hidden="true"
                        className={`absolute top-0 left-0 right-0 h-[2px] bg-[var(--accent-solid)] origin-left transition-transform duration-[250ms] ease-out ${
                          subActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                        }`}
                      />

                      <div className="flex items-center justify-between gap-2 w-full">
                        <span
                          className={`text-[11px] font-serif tracking-[0.18em] transition-colors duration-200 ${
                            subActive
                              ? 'text-[var(--accent)] font-bold'
                              : 'text-[var(--text-subtle)] group-hover:text-[var(--accent)]'
                          }`}
                        >
                          卷{ordinal}
                        </span>
                        {subActive ? (
                          <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">
                            当前
                          </span>
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-[var(--text-subtle)] opacity-55 transition-all duration-200 ease-out group-hover:translate-x-1 group-hover:text-[var(--accent)] group-hover:opacity-100" />
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <div
                          className={`text-[15px] xl:text-base font-serif leading-snug tracking-tight transition-colors duration-200 ${
                            subActive
                              ? 'text-[var(--accent)] font-bold'
                              : 'text-[var(--text-main)] font-bold group-hover:text-[var(--accent)]'
                          }`}
                        >
                          {sub.label}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] leading-relaxed">
                          {sub.shortDesc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Rightmost Song Woodblock Fish-Tail Vertical Marginalia Column (版心鱼尾竖签) */}
              <div
                aria-hidden="true"
                className="hidden xl:flex flex-col items-center justify-between w-11 shrink-0 bg-[var(--bg-surface-soft)] border-l border-[var(--card-border)] py-4 select-none"
              >
                <span className="w-3 h-[1px] bg-[var(--card-border)]" />
                <span className="vertical-marginalia text-[11px] font-serif text-[var(--text-subtle)] opacity-80">
                  {renderedSpace.numeral}·{renderedSpace.label}
                </span>
                <span className="w-3 h-[1px] bg-[var(--card-border)]" />
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--card-border)] bg-[var(--card-bg)] px-4 py-4 space-y-4 shadow-xl max-h-[80vh] overflow-y-auto">
            {SPACE_DEFINITIONS.map(space => (
              <div key={space.id} className="space-y-1.5">
                <div className="text-xs font-serif font-bold text-[var(--accent)] pb-1 border-b border-[var(--card-border-subtle)]">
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
                            ? 'border-[var(--accent)] bg-[var(--bg-surface-soft)] text-[var(--accent)] font-bold'
                            : 'border-[var(--card-border-subtle)] text-[var(--text-main)] hover:border-[var(--accent-border)]'
                        }`}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="pt-2 border-t border-[var(--card-border-subtle)] space-y-2">
              {onOpenArchive && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenArchive();
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif font-bold text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                >
                  <Bookmark className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>
                    打开个人藏书阁（收藏 / 足迹 / 备份{archiveCount > 0 ? ` · ${archiveCount}` : ''}）
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenSafetyModal();
                }}
                className="w-full flex items-center justify-center gap-1.5 py-2 border border-[var(--card-border)] text-xs font-medium text-[var(--accent)]"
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
