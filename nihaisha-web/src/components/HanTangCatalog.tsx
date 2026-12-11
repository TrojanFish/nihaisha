import React, { useState, useMemo } from 'react';
import { hantangData, HanTangItem } from '../data/hantangFormulas';
import { PageHeader } from './PageHeader';
import { matchPinyinQuery } from '../utils/pinyin';
import { 
  Pill, 
  Search, 
  Sparkles,
  Copy,
  Check,
  Filter,
  Layers,
  ChevronRight,
  Info
} from 'lucide-react';

const HANTANG_CATEGORIES = [
  { id: 'all', label: '全部方剂 (100方)' },
  { id: 'cancer', label: '肿瘤抗癌专方', match: ['癌', '瘤', '阴实', '积块', '肿块', '淋巴'] },
  { id: 'cardio', label: '心脑血管专方', match: ['心', '胸痹', '中风', '冠心', '血压', '血管'] },
  { id: 'cold', label: '感冒风寒类', match: ['感冒', '流感', '风寒', '咳嗽', '喘', '肺炎'] },
  { id: 'gynecology', label: '妇科男科调理', match: ['妇科', '经期', '痛经', '前列腺', '阳痿', '精', '子宫'] },
  { id: 'spleen', label: '脾胃与消渴', match: ['胃', '消渴', '脾', '便秘', '腹泻', '糖尿病'] },
  { id: 'rheuma', label: '风湿骨节痛', match: ['风湿', '关节', '痛风', '骨', '腰痛', '麻木'] },
  { id: 'ent', label: '五官与神志', match: ['目', '耳', '鼻', '失眠', '惊悸', '神志', '健忘'] }
];

export const HanTangCatalog: React.FC = () => {
  const [selectedFormula, setSelectedFormula] = useState<HanTangItem>(hantangData[0]);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    return hantangData.filter(f => {
      // Category filter
      if (activeCategory !== 'all') {
        const cat = HANTANG_CATEGORIES.find(c => c.id === activeCategory);
        if (cat && cat.match) {
          const matchCat = cat.match.some(kw => 
            f.name.includes(kw) || f.indications.includes(kw) || f.category.includes(kw)
          );
          if (!matchCat) return false;
        }
      }

      // Search query
      if (!query.trim()) return true;
      const q = query.trim();
      return (
        matchPinyinQuery(f.code, q) ||
        matchPinyinQuery(f.name, q) ||
        matchPinyinQuery(f.indications, q) ||
        matchPinyinQuery(f.prototype, q) ||
        matchPinyinQuery(f.category, q)
      );
    });
  }, [activeCategory, query]);

  const handleCopyFormula = () => {
    const text = `【汉唐方剂】${selectedFormula.code} - ${selectedFormula.name}\n【经方原型】《${selectedFormula.prototype}》\n【所属分类】${selectedFormula.category}\n【主治证候】${selectedFormula.indications}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      
      <PageHeader
        icon={Pill}
        badgeText="汉唐方剂"
        badgeSubtext="HT-1 至 HT-100 全系列 · 专科体系分类"
        title="汉唐经典方剂全库与经方原型速查"
        description="收录倪海厦先生毕生临证研发之汉唐系列方剂（全100方），支持方剂代号（如 HT-48 / HT48）、专科分类、方名、拼音与首字母速查。"
      />

      {/* Categories Chips Bar */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto no-scrollbar pb-1">
        {HANTANG_CATEGORIES.map(c => (
          <button
            key={c.id}
            onClick={() => setActiveCategory(c.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeCategory === c.id
                ? 'bg-[#b9382c] text-white shadow-xs'
                : 'bg-white text-[#5A4F46] border border-[#E5DCD0] hover:border-[#b9382c]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: List (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#7A6E65]" />
            <input
              type="text"
              placeholder="搜索编号/首字母 (如: HT-1、HT48、NLW、脑瘤)..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white rounded-2xl border border-[#D5C7B3] text-xs sm:text-sm focus:outline-none focus:border-[#b9382c] shadow-2xs"
            />
          </div>

          <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-[#E5DCD0] text-xs text-[#7A6E65]">
                该分类下未检索到匹配的方剂
              </div>
            ) : (
              filtered.map(f => {
                const isSelected = selectedFormula.code === f.code;
                return (
                  <div
                    key={f.code}
                    onClick={() => setSelectedFormula(f)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-white border-[#b9382c] shadow-md ring-2 ring-[#b9382c]/20'
                        : 'bg-white/80 border-[#E5DCD0] hover:bg-white hover:border-[#b9382c]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-bold text-base text-[#2A2421]">{f.name}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 font-bold font-sans">
                          {f.code}
                        </span>
                      </div>
                      <span className="text-xs text-[#7A6E65]">《{f.prototype}》</span>
                    </div>
                    <p className="text-xs text-[#5A4F46] mt-1.5 line-clamp-1">{f.indications}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Detail (7 cols) */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-8 shadow-sm space-y-6">
            
            <div className="border-b border-[#E5DCD0] pb-4 flex items-center justify-between flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="font-serif font-bold text-2xl sm:text-3xl text-[#2A2421]">{selectedFormula.name}</h3>
                  <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-900 font-bold text-xs">
                    {selectedFormula.code}
                  </span>
                </div>
                <div className="text-xs text-[#7A6E65] mt-1 font-serif">
                  经方原型：《{selectedFormula.prototype}》 · 所属分类：{selectedFormula.category}
                </div>
              </div>

              <button
                onClick={handleCopyFormula}
                className="px-3 py-1.5 rounded-xl border border-[#E5DCD0] bg-[#FAF8F5] text-xs font-bold text-[#5A4F46] hover:border-[#b9382c] hover:text-[#b9382c] flex items-center gap-1.5 transition-all shadow-2xs"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">已复制说明</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>复制方剂卡</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E5DCD0] space-y-1.5">
              <div className="text-xs font-bold text-[#7A6E65] uppercase">方剂主治证候与临床运用</div>
              <p className="text-xs sm:text-sm text-[#2A2421] leading-relaxed font-sans">{selectedFormula.indications}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E5DCD0] space-y-1">
                <span className="text-xs text-[#7A6E65] font-bold block">【经方渊源】</span>
                <p className="text-xs text-[#2A2421]">化裁自东汉张仲景《伤寒杂病论》或《金匮要略》之经典名方《{selectedFormula.prototype}》。</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E5DCD0] space-y-1">
                <span className="text-xs text-[#7A6E65] font-bold block">【煎服与剂型】</span>
                <p className="text-xs text-[#2A2421]">汉唐原装多为生药真空炼蜜为丸或粉剂胶囊，温开水送服，重症患者常配合汤剂急煎连服。</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong>倪师配方心法：</strong>汉唐系列方剂为倪海厦先生在美国佛州汉唐中医学院临证二十余年针对现代重症体质研制。其君臣佐使比例恪守仲景之道，以温阳化气、攻坚去阴实为最高准则。
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
