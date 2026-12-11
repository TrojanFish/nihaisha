import React, { useState, useMemo } from 'react';
import { hexagramsData, Hexagram } from '../data/hexagrams';
import { PageHeader } from './PageHeader';
import { 
  Compass, 
  Search, 
  Sparkles, 
  Layers, 
  BookOpen,
  ChevronRight,
  Copy,
  Check,
  ChevronDown
} from 'lucide-react';

const EIGHT_PALACES = [
  { id: 'all', label: '全部64卦' },
  { id: 'qian', label: '乾宫八卦 (金)', range: [1, 44, 33, 12, 20, 23, 35, 14] },
  { id: 'kan', label: '坎宫八卦 (水)', range: [29, 60, 3, 63, 49, 55, 36, 7] },
  { id: 'gen', label: '艮宫八卦 (土)', range: [52, 22, 18, 26, 41, 38, 4, 15] },
  { id: 'zhen', label: '震宫八卦 (木)', range: [51, 16, 62, 32, 54, 40, 58, 17] },
  { id: 'xun', label: '巽宫八卦 (木)', range: [57, 9, 37, 42, 25, 21, 27, 18] },
  { id: 'li', label: '离宫八卦 (火)', range: [30, 56, 50, 64, 4, 59, 6, 13] },
  { id: 'kun', label: '坤宫八卦 (土)', range: [2, 24, 19, 11, 34, 43, 5, 8] },
  { id: 'dui', label: '兑宫八卦 (金)', range: [58, 47, 45, 31, 28, 43, 10, 49] },
];

export const HexagramMatrix: React.FC = () => {
  const [selectedHex, setSelectedHex] = useState<Hexagram>(hexagramsData[0]);
  const [query, setQuery] = useState('');
  const [activePalace, setActivePalace] = useState('all');
  const [copied, setCopied] = useState(false);

  const filteredHex = useMemo(() => {
    return hexagramsData.filter(h => {
      if (activePalace !== 'all') {
        const pal = EIGHT_PALACES.find(p => p.id === activePalace);
        if (pal && pal.range && !pal.range.includes(h.num)) {
          return false;
        }
      }
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        h.name.toLowerCase().includes(q) ||
        h.pinyin.toLowerCase().includes(q) ||
        h.divinationKey.toLowerCase().includes(q) ||
        h.judgment.toLowerCase().includes(q)
      );
    });
  }, [activePalace, query]);

  const handleCopyHex = () => {
    const text = `【第${selectedHex.num}卦】${selectedHex.name} (${selectedHex.symbol})\n【卦辞】${selectedHex.judgment}\n【大象】${selectedHex.image}\n【人间道】${selectedHex.niTianjiInsights}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      
      <PageHeader
        icon={Compass}
        badgeText="天纪象数"
        badgeSubtext="易经64卦立体图谱 · 八宫卦系"
        title="易经六十四卦立体图谱与人间道精解"
        description="系统呈现六十四卦卦辞、大象传、八宫卦系象数推演与倪师《人间道》处世进退心法。"
      />

      {/* Eight Palaces Filter */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto no-scrollbar pb-1">
        {EIGHT_PALACES.map(p => (
          <button
            key={p.id}
            onClick={() => setActivePalace(p.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activePalace === p.id
                ? 'bg-[#b9382c] text-white shadow-xs'
                : 'bg-white text-[#5A4F46] border border-[#E5DCD0] hover:border-[#b9382c]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Hexagram Grid Selector (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#7A6E65]" />
            <input
              type="text"
              placeholder="搜索卦名、卦象或处世指引 (如: 乾为天、泰、既济)..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white rounded-2xl border border-[#D5C7B3] text-xs sm:text-sm focus:outline-none focus:border-[#b9382c] shadow-2xs"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[580px] overflow-y-auto pr-1">
            {filteredHex.map(h => {
              const isSelected = selectedHex.num === h.num;
              return (
                <div
                  key={h.num}
                  onClick={() => setSelectedHex(h)}
                  className={`p-3 rounded-2xl border cursor-pointer text-center transition-all ${
                    isSelected
                      ? 'bg-white border-[#b9382c] shadow-md ring-2 ring-[#b9382c]/20'
                      : 'bg-white/80 border-[#E5DCD0] hover:bg-white hover:border-[#b9382c]/40'
                  }`}
                >
                  <div className="text-2xl mb-1">{h.symbol}</div>
                  <div className="font-serif font-bold text-sm text-[#2A2421]">{h.name}</div>
                  <div className="text-[10px] text-[#7A6E65] mt-0.5 font-mono">第 {h.num} 卦</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Hexagram Detail (7 cols) */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-8 shadow-sm space-y-6">
            
            <div className="border-b border-[#E5DCD0] pb-4 flex items-center justify-between flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-serif">{selectedHex.symbol}</span>
                  <h3 className="font-serif font-bold text-2xl sm:text-3xl text-[#2A2421]">{selectedHex.name}</h3>
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 font-bold text-xs">
                    第 {selectedHex.num} 卦
                  </span>
                </div>
                <div className="text-xs text-[#7A6E65] mt-1 font-serif">
                  象数定位：{selectedHex.divinationKey}
                </div>
              </div>

              <button
                onClick={handleCopyHex}
                className="px-3 py-1.5 rounded-xl border border-[#E5DCD0] bg-[#FAF8F5] text-xs font-bold text-[#5A4F46] hover:border-[#b9382c] hover:text-[#b9382c] flex items-center gap-1.5 transition-all shadow-2xs"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">已复制卦象</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>复制卦象卡</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E5DCD0] space-y-1">
              <div className="text-xs font-bold text-[#7A6E65] uppercase">【卦辞 · 彖传】</div>
              <p className="text-xs sm:text-sm text-[#2A2421] leading-relaxed font-serif">{selectedHex.judgment}</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E5DCD0] space-y-1">
              <div className="text-xs font-bold text-[#7A6E65] uppercase">【大象传 · 君子以】</div>
              <p className="text-xs sm:text-sm text-[#2A2421] leading-relaxed font-sans">{selectedHex.image}</p>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-1.5">
              <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-700" />
                倪海厦《人间道》处世进退心法
              </div>
              <p className="text-xs sm:text-sm text-amber-950 leading-relaxed font-sans">
                {selectedHex.niTianjiInsights}
              </p>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
