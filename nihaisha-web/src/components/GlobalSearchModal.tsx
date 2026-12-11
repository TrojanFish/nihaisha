import React, { useState, useEffect, useMemo } from 'react';
import { formulasData } from '../data/formulas';
import { hantangData } from '../data/hantangFormulas';
import { acupunctureData } from '../data/acupuncture';
import { hexagramsData } from '../data/hexagrams';
import { loadAllMergedCases, MergedCase } from '../data/cases';
import { booksData } from '../data/books';
import { SOLAR_TERM_NAMES_BY_JAN } from '../utils/ziweiEngine';
import { getAllChapterNotes } from '../utils/studyProgress';
import { matchPinyinQuery } from '../utils/pinyin';
import { RecentStudyItem, TabId } from '../utils/navigation';
import {
  Search,
  X,
  FlaskConical,
  Pill,
  Activity,
  Compass,
  FileText,
  ChevronRight,
  BookOpen,
  Sun,
  PenTool,
  Layers,
} from 'lucide-react';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: TabId, itemId?: string, meta?: Omit<RecentStudyItem, 'timestamp'>) => void;
}

interface SearchHit {
  uid: string;
  section:
    | 'tools'
    | 'notes'
    | 'solar'
    | 'formulas'
    | 'hantang'
    | 'acupoints'
    | 'hexagrams'
    | 'cases'
    | 'books';
  tab: TabId;
  itemId?: string;
  badge?: string;
  title: string;
  subtitle: string;
  meta: Omit<RecentStudyItem, 'timestamp'>;
}

const WORKSPACE_SHORTCUTS: Array<{
  id: string;
  tab: TabId;
  title: string;
  subtitle: string;
  keywords: string;
}> = [
  {
    id: 'ws-tianji',
    tab: 'tianji_calc',
    title: '紫微斗数与四柱干支排盘',
    subtitle: '真太阳历转农历 · 十二宫星曜 · 生年四化 · 三方四正连线',
    keywords: '紫微 斗数 八字 四柱 排盘 命宫 四化 天纪',
  },
  {
    id: 'ws-fengshui',
    tab: 'fengshui',
    title: '阳宅风水罗盘与八宅推演台',
    subtitle: '八宅全向 · 本命卦宅命合参 · 天纪长幼名位 · 卧灶厕书房格局自查',
    keywords: '阳宅 风水 罗盘 八宅 九宫 本命卦 火烧天门 卧室 厨房',
  },
  {
    id: 'ws-meridian',
    tab: 'meridian_clock',
    title: '子午流注 · 纳甲法与灵龟八法开穴',
    subtitle: '实时干支演算 · 徐氏六十六穴 · 奇经八脉交会开穴 · 十二经纳支',
    keywords: '子午流注 纳甲 灵龟八法 开穴 时辰 五输穴 子母补泻',
  },
  {
    id: 'ws-converter',
    tab: 'converter',
    title: '汉制剂量换算与自由合方配伍台',
    subtitle: '1两=3g直换 · 十五经方 · 自由合方自动累加 · 十八反十九畏实时扫描 · 宣纸笺',
    keywords: '剂量 换算 汉制 合方 配伍 十八反 十九畏 煎药 加水 处方',
  },
  {
    id: 'ws-solar',
    tab: 'solar_terms',
    title: '二十四节气天时养生罗盘',
    subtitle: '七十二候 · 十二辟卦 · 当令节气经方与穴位指南',
    keywords: '节气 二十四节气 辟卦 七十二候 养生 天时',
  },
  {
    id: 'ws-health',
    tab: 'health',
    title: '倪师十问歌与六大健康金标准自测',
    subtitle: '六维阳气雷达图 · 历史趋势追踪 · 体质对应经方',
    keywords: '健康 自测 十问 睡眠 手脚冰凉 体质 雷达',
  },
  {
    id: 'ws-flashcards',
    tab: 'flashcards',
    title: '经方与分卷朱批记忆复习卡',
    subtitle: '核心闪卡 · 书签转卡 · 我的朱批自建卡组',
    keywords: '闪卡 复习 记忆 背诵 卡片 朱批',
  },
];

const SECTION_META: Record<
  SearchHit['section'],
  { label: string; icon: React.ComponentType<{ className?: string }>; iconColor: string }
> = {
  tools: { label: '功能案台直达', icon: Layers, iconColor: 'text-[#A6281D]' },
  notes: { label: '我的分卷朱批笔记', icon: PenTool, iconColor: 'text-[#A6281D]' },
  solar: { label: '二十四节气', icon: Sun, iconColor: 'text-[#B45309]' },
  formulas: { label: '伤寒金匮经方', icon: FlaskConical, iconColor: 'text-[#A6281D]' },
  hantang: { label: '汉唐方剂（HT 系列）', icon: Pill, iconColor: 'text-[#A6281D]' },
  acupoints: { label: '针灸核心穴位', icon: Activity, iconColor: 'text-[#2C6A4F]' },
  hexagrams: { label: '天纪六十四卦', icon: Compass, iconColor: 'text-[#B45309]' },
  cases: { label: '1,257 医案库条目', icon: FileText, iconColor: 'text-[#A6281D]' },
  books: { label: '典籍与专论讲义', icon: BookOpen, iconColor: 'text-[#6B5644]' },
};

const SECTION_ORDER: SearchHit['section'][] = [
  'tools',
  'notes',
  'solar',
  'formulas',
  'hantang',
  'acupoints',
  'hexagrams',
  'cases',
  'books',
];

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [mergedCases, setMergedCases] = useState<MergedCase[]>([]);
  const [casesLoading, setCasesLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || mergedCases.length > 0) return;
    let cancelled = false;
    setCasesLoading(true);
    loadAllMergedCases()
      .then(data => {
        if (!cancelled) setMergedCases(data);
      })
      .finally(() => {
        if (!cancelled) setCasesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, mergedCases.length]);

  const q = query.trim();

  const flatResults = useMemo<SearchHit[]>(() => {
    if (!q) return [];
    const hits: SearchHit[] = [];

    // 1. Workspace shortcuts
    WORKSPACE_SHORTCUTS.filter(
      w =>
        matchPinyinQuery(w.title, q) ||
        matchPinyinQuery(w.subtitle, q) ||
        matchPinyinQuery(w.keywords, q)
    )
      .slice(0, 2)
      .forEach(w => {
        hits.push({
          uid: w.id,
          section: 'tools',
          tab: w.tab,
          badge: '案台',
          title: w.title,
          subtitle: w.subtitle,
          meta: {
            tab: w.tab,
            title: w.title,
            subtitle: w.subtitle,
            categoryLabel: '功能案台',
          },
        });
      });

    // 2. Personal Chapter Marginalia Notes (我的分卷朱批)
    const allNotes = Object.values(getAllChapterNotes());
    allNotes
      .filter(
        n =>
          n.content.trim().length > 0 &&
          (matchPinyinQuery(n.content, q) ||
            matchPinyinQuery(n.chapterTitle, q) ||
            matchPinyinQuery(n.bookTitle, q))
      )
      .slice(0, 3)
      .forEach(n => {
        hits.push({
          uid: `note-${n.key}`,
          section: 'notes',
          tab: 'reader',
          itemId: n.chapterId || n.bookId,
          badge: n.bookTitle,
          title: `朱批 · ${n.chapterTitle}`,
          subtitle: n.content,
          meta: {
            tab: 'reader',
            itemId: n.chapterId || n.bookId,
            title: `${n.bookTitle} · ${n.chapterTitle}`,
            subtitle: n.content,
            categoryLabel: '分卷朱批',
          },
        });
      });

    // 3. 24 Solar Terms
    SOLAR_TERM_NAMES_BY_JAN.filter(term => matchPinyinQuery(term, q))
      .slice(0, 3)
      .forEach(term => {
        hits.push({
          uid: `solar-${term}`,
          section: 'solar',
          tab: 'solar_terms',
          itemId: term,
          badge: '节气',
          title: `${term} · 二十四节气天时养生`,
          subtitle: '查看七十二候、十二辟卦、当令经方与调理穴位',
          meta: {
            tab: 'solar_terms',
            itemId: term,
            title: `${term} · 节气养生`,
            subtitle: '二十四节气天时经方指南',
            categoryLabel: '二十四节气',
          },
        });
      });

    // 4. Formulas
    formulasData
      .filter(
        f =>
          matchPinyinQuery(f.name, q) ||
          matchPinyinQuery(f.indications, q) ||
          f.symptoms.some(s => matchPinyinQuery(s, q))
      )
      .slice(0, 3)
      .forEach(f => {
        hits.push({
          uid: `formula-${f.id}`,
          section: 'formulas',
          tab: 'matcher',
          itemId: f.id,
          badge: f.meridian,
          title: f.name,
          subtitle: f.indications,
          meta: {
            tab: 'matcher',
            itemId: f.id,
            title: f.name,
            subtitle: f.indications,
            categoryLabel: '经方辨证',
          },
        });
      });

    // 5. HanTang 100
    hantangData
      .filter(
        h =>
          matchPinyinQuery(h.code, q) ||
          matchPinyinQuery(h.name, q) ||
          matchPinyinQuery(h.indications, q)
      )
      .slice(0, 3)
      .forEach(h => {
        hits.push({
          uid: `ht-${h.code}`,
          section: 'hantang',
          tab: 'hantang',
          itemId: h.code,
          badge: h.code,
          title: h.name,
          subtitle: h.indications,
          meta: {
            tab: 'hantang',
            itemId: h.code,
            title: `${h.code} · ${h.name}`,
            subtitle: h.indications,
            categoryLabel: '汉唐方剂',
          },
        });
      });

    // 6. Acupoints
    acupunctureData
      .filter(a => matchPinyinQuery(a.name, q) || matchPinyinQuery(a.indications, q))
      .slice(0, 3)
      .forEach(a => {
        hits.push({
          uid: `acu-${a.name}`,
          section: 'acupoints',
          tab: 'acupuncture',
          itemId: a.name,
          badge: a.meridian,
          title: a.name,
          subtitle: a.indications,
          meta: {
            tab: 'acupuncture',
            itemId: a.name,
            title: `${a.name} · ${a.meridian}`,
            subtitle: a.indications,
            categoryLabel: '针灸图鉴',
          },
        });
      });

    // 7. 64 Hexagrams
    hexagramsData
      .filter(
        hx =>
          matchPinyinQuery(hx.name, q) ||
          matchPinyinQuery(hx.image, q) ||
          matchPinyinQuery(hx.niTianjiInsights, q) ||
          matchPinyinQuery(hx.divinationKey, q)
      )
      .slice(0, 3)
      .forEach(hx => {
        hits.push({
          uid: `hex-${hx.num}`,
          section: 'hexagrams',
          tab: 'hexagrams',
          itemId: String(hx.num),
          badge: `第${hx.num}卦`,
          title: `${hx.symbol} ${hx.name}`,
          subtitle: hx.niTianjiInsights,
          meta: {
            tab: 'hexagrams',
            itemId: String(hx.num),
            title: `${hx.symbol} ${hx.name}`,
            subtitle: hx.niTianjiInsights,
            categoryLabel: '天纪易经',
          },
        });
      });

    // 8. 1,257 Cases
    mergedCases
      .filter(
        c =>
          matchPinyinQuery(c.diagnosis, q) ||
          matchPinyinQuery(c.formula, q) ||
          matchPinyinQuery(c.pathology, q) ||
          matchPinyinQuery(c.patient, q) ||
          String(c.id) === q
      )
      .slice(0, 3)
      .forEach(c => {
        hits.push({
          uid: `case-${c.id}`,
          section: 'cases',
          tab: 'cases',
          itemId: String(c.id),
          badge: `#${c.id}`,
          title: c.diagnosis || '临床辨证施治',
          subtitle: c.formula || c.pathology,
          meta: {
            tab: 'cases',
            itemId: String(c.id),
            title: `医案 #${c.id} · ${c.diagnosis || '临床辨证施治'}`,
            subtitle: c.formula || c.pathology,
            categoryLabel: '1257医案',
          },
        });
      });

    // 9. Books
    booksData
      .filter(
        b =>
          matchPinyinQuery(b.title, q) ||
          matchPinyinQuery(b.desc, q) ||
          matchPinyinQuery(b.subtitle, q)
      )
      .slice(0, 2)
      .forEach(b => {
        hits.push({
          uid: `book-${b.id}`,
          section: 'books',
          tab: 'reader',
          itemId: b.id,
          title: b.title,
          subtitle: b.subtitle,
          meta: {
            tab: 'reader',
            itemId: b.id,
            title: b.title,
            subtitle: b.subtitle,
            categoryLabel: '典籍经阁',
          },
        });
      });

    return hits;
  }, [q, mergedCases]);

  useEffect(() => {
    setActiveIndex(0);
  }, [q, flatResults.length]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (flatResults.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(prev => (prev + 1) % flatResults.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(prev => (prev - 1 + flatResults.length) % flatResults.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, flatResults.length]);

  if (!isOpen) return null;

  const triggerHit = (hit: SearchHit) => {
    onNavigate(hit.tab, hit.itemId, hit.meta);
  };

  const handleEnterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = flatResults[activeIndex] || flatResults[0];
    if (target) triggerHit(target);
  };

  const groupedSections = SECTION_ORDER.map(sec => ({
    section: sec,
    items: flatResults
      .map((hit, flatIdx) => ({ hit, flatIdx }))
      .filter(entry => entry.hit.section === sec),
  })).filter(g => g.items.length > 0);

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl song-sheet shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Search Input Bar */}
        <form
          onSubmit={handleEnterSubmit}
          className="px-5 py-4 border-b border-[#D8C6A8] flex items-center gap-3 bg-[#F4EBD9]"
        >
          <Search className="w-4 h-4 text-[#A6281D] shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="全库索引（经方/汉唐/穴位/医案/64卦/节气/朱批/紫微/阳宅/灵龟八法）..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm sm:text-base font-serif text-[#2A2016] placeholder-[#8A7662] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-[#EFE4CE] text-[#6B5644] hover:text-[#2A2016] transition-colors"
            aria-label="关闭搜索弹窗"
          >
            <X className="w-4 h-4" />
          </button>
        </form>

        {/* Results List */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {!query ? (
            <div className="py-8 text-center text-xs text-[#6B5644] space-y-3.5">
              <span className="vermilion-stamp px-2 py-0.5 text-[11px]">全库九维索引</span>
              <p className="font-serif">
                支持拼音与首字母速搜：经方、汉唐丸散、穴位、医案、64 卦、二十四节气、个人朱批与功能案台
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                {[
                  '桂枝汤 (GZT)',
                  'HT-48 脑瘤丸',
                  '足三里 (ZSL)',
                  '灵龟八法',
                  '阳宅风水',
                  '冬至',
                  '乾为天',
                  '十八反',
                ].map(k => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setQuery(k.split(' ')[0])}
                    className="px-2.5 py-1 bg-[#F4EBD9]/70 border border-[#D8C6A8] text-[11px] text-[#4A3B2C] hover:border-[#A6281D] hover:text-[#A6281D] transition-colors"
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
          ) : flatResults.length === 0 ? (
            <div className="py-12 text-center text-xs font-serif text-[#6B5644]">
              {casesLoading
                ? '正在加载 1,257 例医案索引并检索...'
                : `未检索到与「${query}」相关的条目、朱批或功能案台`}
            </div>
          ) : (
            groupedSections.map(group => {
              const secMeta = SECTION_META[group.section];
              const SecIcon = secMeta.icon;
              return (
                <div key={group.section} className="space-y-1.5">
                  <div className="text-xs font-serif font-bold text-[#6B5644] pb-1.5 border-b border-[#D8C6A8] flex items-center gap-1.5">
                    <SecIcon className={`w-3.5 h-3.5 ${secMeta.iconColor}`} />
                    <span>{secMeta.label}</span>
                  </div>
                  <div className="divide-y divide-[#E8DBC5]">
                    {group.items.map(({ hit, flatIdx }) => {
                      const isActive = flatIdx === activeIndex;
                      return (
                        <button
                          key={hit.uid}
                          type="button"
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onClick={() => triggerHit(hit)}
                          className={`w-full text-left py-2.5 px-2.5 flex items-center justify-between gap-3 transition-colors border-l-2 ${
                            isActive
                              ? 'bg-[#F4EBD9] border-l-[#A6281D]'
                              : 'border-l-transparent hover:bg-[#F4EBD9]/60'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              {hit.badge && (
                                <span className="vermilion-stamp px-1 py-0.5 text-[10px] font-mono">
                                  {hit.badge}
                                </span>
                              )}
                              <span className="font-serif font-bold text-sm text-[#2A2016]">
                                {hit.title}
                              </span>
                            </div>
                            <div className="text-xs text-[#6B5644] line-clamp-1 mt-0.5">
                              {hit.subtitle}
                            </div>
                          </div>
                          <ChevronRight
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-[#A6281D]' : 'text-[#8A7662]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-[#F4EBD9] border-t border-[#D8C6A8] text-[11px] font-serif text-[#6B5644] flex items-center justify-between flex-wrap gap-2">
          <span>↑ / ↓ 上下切换条目 · 回车直达 · ESC 关闭</span>
          {flatResults.length > 0 && (
            <span className="font-mono tabular-nums text-[#8A7662]">
              共命中 {flatResults.length} 条
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
