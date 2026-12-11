import { useLang } from '../context/LanguageContext';
import React, { useState } from 'react';
import { 
  BookOpen, 
  FlaskConical, 
  Compass, 
  FileText, 
  Activity, 
  Search, 
  UploadCloud, 
  Menu, 
  X,
  Sparkles,
  Pill,
  BookMarked,
  Sun,
  Scroll,
  Calculator,
  Bot,
  Scale,
  Clock,
  BookCheck,
  ShieldAlert
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenSearch: () => void;
  onOpenDeployGuide: () => void;
  onOpenSafetyModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenSearch,
  onOpenDeployGuide,
  onOpenSafetyModal
}) => {
  const { lang, toggleLang } = useLang();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'matcher', label: '经方辨证', icon: FlaskConical },
    { id: 'cases', label: '1257医案', icon: FileText },
    { id: 'flashcards', label: '研习闪卡', icon: BookCheck },
    { id: 'converter', label: '剂量换算', icon: Scale },
    { id: 'meridian_clock', label: '子午流注', icon: Clock },
    { id: 'solar_terms', label: '节气养生', icon: Sun },
    { id: 'reader', label: '典籍经阁', icon: BookMarked },
    { id: 'hantang', label: '汉唐方剂', icon: Pill },
    { id: 'acupuncture', label: '针灸图鉴', icon: Activity },
    { id: 'tianji_calc', label: '紫微排盘', icon: Calculator },
    { id: 'hexagrams', label: '天纪易经', icon: Compass },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#F4EBD9]/95 backdrop-blur-md border-b border-[#D8C6A8] shadow-xs">
      
      {/* Top Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo Brand */}
          <div 
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#A6281D] flex items-center justify-center text-white font-serif font-bold text-lg shadow-md group-hover:scale-105 transition-transform border border-[#8F2016]">
              倪
            </div>
            <div>
              <div className="font-serif font-bold text-lg sm:text-xl text-[#2A2016] tracking-wide flex items-center gap-2">
                <span>倪海厦经方智库</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#A6281D]/10 text-[#A6281D] border border-[#A6281D]/20 font-sans font-bold">
                  人纪 · 天纪 · 传世经方
                </span>
              </div>
              <div className="text-[11px] text-[#6B5644] font-serif hidden sm:block">
                万世医宗 · 仲景心法 · 汉唐经典数字化大典
              </div>
            </div>
          </div>

          {/* Right Tools: Safety Modal + Global Search + Deploy Button */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Simplified / Traditional Chinese Toggle Badge */}
            <button
              onClick={toggleLang}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#A6281D]/40 bg-[#FBF6EB] hover:bg-[#A6281D] hover:text-white text-xs text-[#A6281D] font-bold font-serif transition-all shadow-2xs group"
              title={lang === 'zh-CN' ? '切換為繁體中文（正體字）' : '切换为简体中文'}
            >
              <span className="text-[10px] px-1 py-0.2 rounded bg-rose-50 text-[#A6281D] group-hover:text-[#A6281D] border border-rose-200 font-sans font-bold">
                {lang === 'zh-CN' ? '简' : '繁'}
              </span>
              <span>{lang === 'zh-CN' ? '繁體' : '简体'}</span>
            </button>

            {/* AI Study Assistant Quick Badge */}
            <button
              onClick={() => setActiveTab('ai_assistant')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold font-serif transition-all shadow-2xs ${
                activeTab === 'ai_assistant'
                  ? 'bg-[#A6281D] text-white border-[#8F2016]'
                  : 'border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D] text-[#A6281D]'
              }`}
              title="打开经方智能问答助研室"
            >
              <Bot className="w-3.5 h-3.5 text-[#A6281D]" />
              <span className="hidden xl:inline">AI助研</span>
            </button>

            {/* Herb Safety Modal Button */}
            <button
              onClick={onOpenSafetyModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E8C8B8] bg-[#F9EFE6] hover:bg-[#F3DFD3] text-xs text-[#A6281D] font-bold transition-all shadow-2xs"
              title="查看十八反十九畏与配伍禁忌"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-[#A6281D]" />
              <span className="hidden md:inline">配伍禁忌</span>
            </button>

            {/* Global Search Button */}
            <button
              onClick={onOpenSearch}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D] text-xs text-[#6B5644] transition-all shadow-2xs"
            >
              <Search className="w-3.5 h-3.5 text-[#A6281D]" />
              <span className="hidden md:inline">全库检索 (Ctrl+K)</span>
            </button>

            {/* One-click Deploy Guide */}
            <button
              onClick={onOpenDeployGuide}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#FBF6EB] border border-[#A6281D]/30 hover:bg-[#A6281D] hover:text-white text-xs font-medium text-[#A6281D] transition-all shadow-2xs"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">部署上线</span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-[#6B5644] hover:text-[#2A2016] hover:bg-[#EFE4CE] lg:hidden"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

          </div>

        </div>

        {/* Desktop Secondary Horizontal Navigation */}
        <div className="hidden lg:flex items-center justify-center gap-1.5 py-2 overflow-x-auto no-scrollbar border-t border-[#D8C6A8]/60">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#A6281D] text-white font-bold shadow-xs'
                    : 'text-[#6B5644] hover:text-[#2A2016] hover:bg-[#EFE4CE]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#D8C6A8] bg-[#FBF6EB] px-4 pt-2 pb-6 space-y-1 shadow-lg animate-fadeIn">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#A6281D] text-white font-bold shadow-xs'
                    : 'text-[#6B5644] hover:bg-[#EFE4CE]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}

    </header>
  );
};
