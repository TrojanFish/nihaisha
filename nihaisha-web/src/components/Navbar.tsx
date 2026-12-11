import React, { useState } from 'react';
import { useLang } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import {
  SPACE_DEFINITIONS,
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
} from 'lucide-react';

interface NavbarProps {
  activeTab: TabId;
  onNavigate: (tab: TabId, itemId?: string) => void;
  onOpenSearch: () => void;
  onOpenSafetyModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onNavigate,
  onOpenSearch,
  onOpenSafetyModal,
}) => {
  const { lang, toggleLang } = useLang();
  const { theme, cycleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeSpaceId = getSpaceForTab(activeTab);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F4EBD9]/95 backdrop-blur-md border-b border-[#D8C6A8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[60px] gap-4">
          {/* Zone 1: Song-Edition Brand Seal */}
          <button
            type="button"
            onClick={() => {
              onNavigate('home');
              setMobileMenuOpen(false);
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

          {/* Zone 2: Minimalist 3-Space Navigation */}
          <nav className="hidden md:flex items-center gap-8 h-full" aria-label="三大研习空间">
            {SPACE_DEFINITIONS.map(space => {
              const isActive = activeSpaceId === space.id;
              return (
                <button
                  key={space.id}
                  type="button"
                  onClick={() => onNavigate(space.defaultTab)}
                  className={`relative h-full inline-flex items-center gap-1.5 text-sm font-serif transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#A6281D] font-bold'
                      : 'text-[#4A3B2C] hover:text-[#2A2016] font-medium'
                  }`}
                >
                  <span className="text-[11px] opacity-70">{space.numeral}</span>
                  <span>{space.label}</span>
                  {isActive && (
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
              onClick={() => setMobileMenuOpen(prev => !prev)}
              aria-label="展开导航菜单"
              className="md:hidden p-1.5 border border-[#D8C6A8] bg-[#FBF6EB] text-[#2A2016]"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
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
  );
};
