import React, { useState, useMemo, useEffect } from 'react';
import { hantangData, HanTangItem } from '../data/hantangFormulas';
import { formulasData } from '../data/formulas';
import { loadAllMergedCases, MergedCase } from '../data/cases';
import { PageHeader } from './PageHeader';
import { MobileBackBar } from './MobileBackBar';
import { BookmarkButton } from './BookmarkButton';
import { ExportCardModal } from './ExportCardModal';
import { ReferenceTarget } from './ReferenceDrawer';
import { matchPinyinQuery } from '../utils/pinyin';
import { TabId, RecentStudyItem, recordRecentStudyItem } from '../utils/navigation';
import { pinFormulaToCase } from '../utils/clinicalCaseSession';
import { 
  Pill, 
  Search, 
  Copy,
  Check,
  ChevronRight,
  ArrowRight,
  Printer,
  FileText,
  ClipboardPlus,
} from 'lucide-react';

const HANTANG_CATEGORIES = [
  { id: 'all', label: '全部方剂 (100)' },
  { id: 'cancer', label: '肿瘤抗癌', match: ['癌', '瘤', '阴实', '积块', '肿块', '淋巴'] },
  { id: 'cardio', label: '心脑血管', match: ['心', '胸痹', '中风', '冠心', '血压', '血管'] },
  { id: 'cold', label: '感冒风寒', match: ['感冒', '流感', '风寒', '咳嗽', '喘', '肺炎'] },
  { id: 'gynecology', label: '妇科男科', match: ['妇科', '经期', '痛经', '前列腺', '阳痿', '精', '子宫'] },
  { id: 'spleen', label: '脾胃消渴', match: ['胃', '消渴', '脾', '便秘', '腹泻', '糖尿病'] },
  { id: 'rheuma', label: '风湿骨痛', match: ['风湿', '关节', '痛风', '骨', '腰痛', '麻木'] },
  { id: 'ent', label: '五官神志', match: ['目', '耳', '鼻', '失眠', '惊悸', '神志', '健忘'] }
];

interface HanTangCatalogProps {
  initialItemId?: string;
  onNavigate?: (tab: TabId, itemId?: string, meta?: Omit<RecentStudyItem, 'timestamp'>) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
}

export const HanTangCatalog: React.FC<HanTangCatalogProps> = ({
  initialItemId,
  onNavigate,
  onOpenReference,
}) => {
  const [selectedFormula, setSelectedFormula] = useState<HanTangItem>(() => {
    if (initialItemId) {
      const found = hantangData.find(h => h.code === initialItemId || h.name === initialItemId);
      if (found) return found;
    }
    return hantangData[0];
  });
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [copied, setCopied] = useState(false);
  const [pinnedCode, setPinnedCode] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [allCases, setAllCases] = useState<MergedCase[]>([]);
  const [mobilePane, setMobilePane] = useState<'list' | 'detail'>(() =>
    initialItemId ? 'detail' : 'list'
  );

  useEffect(() => {
    let cancelled = false;
    loadAllMergedCases().then(data => {
      if (!cancelled) setAllCases(data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!initialItemId) return;
    const found = hantangData.find(h => h.code === initialItemId || h.name === initialItemId);
    if (found) {
      setActiveCategory('all');
      setQuery('');
      setSelectedFormula(found);
      setMobilePane('detail');
    }
  }, [initialItemId]);

  const selectItemAndTrack = (item: HanTangItem) => {
    setSelectedFormula(item);
    setMobilePane('detail');
    recordRecentStudyItem({
      tab: 'hantang',
      itemId: item.code,
      title: `${item.code} · ${item.name}`,
      subtitle: item.indications,
      categoryLabel: '汉唐方剂',
    });
  };

  const filtered = useMemo(() => {
    return hantangData.filter(f => {
      if (activeCategory !== 'all') {
        const cat = HANTANG_CATEGORIES.find(c => c.id === activeCategory);
        if (cat && cat.match) {
          const matchCat = cat.match.some(kw => 
            f.name.includes(kw) || f.indications.includes(kw) || f.category.includes(kw)
          );
          if (!matchCat) return false;
        }
      }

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

  const matchedPrototypeFormulas = useMemo(() => {
    const proto = selectedFormula.prototype || '';
    return formulasData
      .filter(f => proto.includes(f.name))
      .slice(0, 3);
  }, [selectedFormula]);

  const relatedCases = useMemo(() => {
    if (allCases.length === 0) {
      return { mode: 'direct' as const, items: [] as MergedCase[] };
    }
    const numMatch = selectedFormula.code.match(/\d+/);
    const numToken = numMatch ? numMatch[0] : '';
    const codeUpper = selectedFormula.code.toUpperCase();
    const protoShort = (selectedFormula.prototype || '').split(/[（(、/]/)[0].trim();

    const directHits: MergedCase[] = [];
    const protoHits: MergedCase[] = [];

    for (const c of allCases) {
      const hay = `${c.formula || ''} ${c.pathology || ''} ${c.diagnosis || ''}`;
      const hayUpper = hay.toUpperCase();
      const isDirect =
        hayUpper.includes(codeUpper) ||
        (numToken && (hay.includes(`汉唐${numToken}号`) || hay.includes(`汉唐${numToken}號`) || hayUpper.includes(`HT${numToken}`))) ||
        hay.includes(selectedFormula.name);
      if (isDirect) {
        directHits.push(c);
        if (directHits.length >= 4) break;
      } else if (protoShort.length >= 3 && hay.includes(protoShort) && protoHits.length < 4) {
        protoHits.push(c);
      }
    }
    return directHits.length > 0
      ? { mode: 'direct' as const, items: directHits.slice(0, 4) }
      : { mode: 'prototype' as const, items: protoHits.slice(0, 4) };
  }, [allCases, selectedFormula]);

  const handleCopyFormula = () => {
    const text = `【汉唐方剂】${selectedFormula.code} - ${selectedFormula.name}\n【经方原型】《${selectedFormula.prototype}》\n【所属分类】${selectedFormula.category}\n【主治证候】${selectedFormula.indications}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      
      <PageHeader
        icon={Pill}
        badgeText="汉唐方剂"
        badgeSubtext="HT-1 至 HT-100 全系列 · 专科体系分类"
        title="汉唐经典方剂全库与经方原型速查"
        description="收录倪海厦先生临证研发之汉唐系列方剂（全100方），支持代号（如 HT-48）、专科分类、方名与拼音首字母速查。"
      />

      {/* Hairlined Categories Bar */}
      <div className={`${mobilePane === 'detail' ? 'hidden lg:flex' : 'flex'} items-center gap-5 mb-6 border-b border-[var(--card-border)] overflow-x-auto no-scrollbar`}>
        {HANTANG_CATEGORIES.map(c => (
          <button
            key={c.id}
            onClick={() => setActiveCategory(c.id)}
            className={`py-2.5 text-xs sm:text-sm font-serif whitespace-nowrap transition-colors border-b-2 -mb-[1px] ${
              activeCategory === c.id
                ? 'border-[var(--accent)] text-[var(--accent)] font-bold'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Mobile Back Bar */}
      {mobilePane === 'detail' && (
        <MobileBackBar
          onBack={() => setMobilePane('list')}
          backLabel={`返回汉唐目录 (${filtered.length})`}
          currentTitle={selectedFormula.name}
          meta={`${selectedFormula.code} · 《${selectedFormula.prototype}》`}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Hairlined Ledger (5 cols) */}
        <aside className={`${mobilePane === 'detail' ? 'hidden lg:block' : 'block'} lg:col-span-5 lg:border-r lg:border-[var(--card-border)] lg:pr-6 space-y-3`}>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[var(--text-subtle)]" />
            <input
              type="text"
              placeholder="搜索编号/首字母 (如: HT-1、HT48、NLW、脑瘤)..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[var(--card-bg)] border border-[var(--card-border)] text-xs sm:text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-serif text-[var(--text-subtle)] tracking-widest">
            <span>汉唐方目</span>
            <span className="font-mono tabular-nums">共 {filtered.length} 方</span>
          </div>

          <div className="border-y border-[var(--card-border)] divide-y divide-[var(--card-border-subtle)] lg:max-h-[600px] lg:overflow-y-auto custom-scrollbar">
            {filtered.length === 0 ? (
              <div className="py-10 text-center text-xs font-serif text-[var(--text-muted)]">
                该分类下未检索到匹配的方剂
              </div>
            ) : (
              filtered.map(f => {
                const isSelected = selectedFormula.code === f.code;
                return (
                  <button
                    key={f.code}
                    type="button"
                    onClick={() => selectItemAndTrack(f)}
                    className={`w-full text-left py-3 pr-2 transition-colors block ${
                      isSelected
                        ? 'border-l-2 border-[var(--accent)] pl-3 bg-[var(--card-bg)]'
                        : 'border-l-2 border-transparent pl-2.5 hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="font-mono tabular-nums text-[11px] font-bold text-[var(--accent)] shrink-0">
                          {f.code}
                        </span>
                        <span className={`font-serif text-base truncate ${isSelected ? 'font-bold text-[var(--accent)]' : 'font-bold text-[var(--text-main)]'}`}>
                          {f.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="text-[11px] text-[var(--text-subtle)] font-serif truncate max-w-[110px]">
                          《{f.prototype}》
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-[var(--text-subtle)] lg:hidden" />
                      </div>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-1">{f.indications}</p>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right: Song-Edition Dossier (7 cols) */}
        <div className={`${mobilePane === 'list' ? 'hidden lg:block' : 'block'} lg:col-span-7 lg:sticky lg:top-[76px]`}>
          <article className="song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-6">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[var(--text-subtle)] opacity-60 select-none pointer-events-none"
            >
              汉唐方剂典藏 · {selectedFormula.code}
            </div>

            <header className="border-b border-[var(--card-border)] pb-4 flex items-start justify-between flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="vermilion-stamp font-mono">{selectedFormula.code}</span>
                  <span className="text-xs text-[var(--text-muted)] font-serif">{selectedFormula.category}</span>
                </div>
                <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] mt-2 tracking-tight leading-snug">
                  {selectedFormula.name}
                </h3>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    pinFormulaToCase(selectedFormula.code, 'hantang');
                    setPinnedCode(selectedFormula.code);
                    setTimeout(() => {
                      setPinnedCode(prev => (prev === selectedFormula.code ? null : prev));
                    }, 1800);
                  }}
                  className="px-2.5 py-1.5 border border-[var(--accent-border)] bg-[var(--accent-light)] hover:bg-[var(--accent-solid)] text-xs font-serif font-bold text-[var(--accent)] hover:text-[var(--accent-on-solid)] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                >
                  {pinnedCode === selectedFormula.code ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>已入案笺</span>
                    </>
                  ) : (
                    <>
                      <ClipboardPlus className="w-3.5 h-3.5" />
                      <span>加入案笺</span>
                    </>
                  )}
                </button>
                {onOpenReference && (
                  <button
                    type="button"
                    onClick={() => onOpenReference({ type: 'hantang', id: selectedFormula.code })}
                    className="px-2.5 py-1.5 border border-[var(--card-border)] hover:border-[var(--accent)] text-xs font-serif font-medium text-[var(--accent)] transition-colors whitespace-nowrap"
                  >
                    朱批浮笺
                  </button>
                )}
                <BookmarkButton
                  tab="hantang"
                  itemId={selectedFormula.code}
                  title={`${selectedFormula.code} · ${selectedFormula.name}`}
                  subtitle={selectedFormula.indications}
                  categoryLabel="汉唐方剂"
                />
                <button
                  type="button"
                  onClick={() => setExportOpen(true)}
                  className="px-2.5 py-1.5 border border-[var(--card-border)] text-xs font-serif font-medium text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>宣纸笺</span>
                </button>
                <button
                  onClick={handleCopyFormula}
                  className="px-2.5 py-1.5 border border-[var(--card-border)] text-xs font-serif font-medium text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--jade)]" />
                      <span className="text-[var(--jade)]">已复制</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>复制</span>
                    </>
                  )}
                </button>
              </div>
            </header>

            {/* Hairlined 2-column Metadata Row */}
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-3 border-b border-[var(--card-border-subtle)] text-xs sm:text-sm">
              <div>
                <dt className="text-[11px] font-serif text-[var(--text-subtle)] mb-1">经方原型</dt>
                <dd className="font-serif font-bold text-[var(--text-main)]">《{selectedFormula.prototype}》</dd>
              </div>
              <div className="sm:border-l sm:border-[var(--card-border-subtle)] sm:pl-4">
                <dt className="text-[11px] font-serif text-[var(--text-subtle)] mb-1">所属专科</dt>
                <dd className="font-serif text-[var(--text-main)]">{selectedFormula.category}</dd>
              </div>
            </dl>

            <section className="space-y-2">
              <div className="text-xs font-bold text-[var(--accent)] font-serif tracking-[0.14em]">
                【方剂主治证候与临床运用】
              </div>
              <p className="text-sm sm:text-[15px] text-[var(--text-main)] font-serif">{selectedFormula.indications}</p>
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-[var(--card-border-subtle)] text-xs sm:text-sm">
              <div className="space-y-1.5">
                <span className="text-xs text-[var(--text-muted)] font-serif font-bold tracking-[0.1em] block">【经方渊源】</span>
                <p className="text-[var(--text-main)] font-serif">
                  化裁自东汉张仲景《伤寒杂病论》或《金匮要略》之经典名方《{selectedFormula.prototype}》。
                </p>
              </div>
              <div className="sm:border-l sm:border-[var(--card-border-subtle)] sm:pl-5 space-y-1.5">
                <span className="text-xs text-[var(--text-muted)] font-serif font-bold tracking-[0.1em] block">【煎服与剂型】</span>
                <p className="text-[var(--text-main)] font-serif">
                  汉唐原装多为生药真空炼蜜为丸或粉剂胶囊，温开水送服，重症患者常配合汤剂急煎连服。
                </p>
              </div>
            </section>

            <section className="song-marginalia-note text-sm sm:text-[15px] text-[var(--text-main)] font-serif">
              <div className="text-xs font-bold text-[var(--accent)] flex items-center gap-2 tracking-[0.14em]">
                <span className="song-kicker-mark" aria-hidden="true" />
                <span>倪师配方心法</span>
              </div>
              <p>
                汉唐系列方剂为倪海厦先生在美国佛州汉唐中医学院临证二十余年针对现代重症体质研制。其君臣佐使比例恪守仲景之道，以温阳化气、攻坚去阴实为最高准则。
              </p>
            </section>

            {/* Live Reverse Lookup in 1,257 Clinical Cases */}
            {relatedCases.items.length > 0 && (
              <section className="pt-4 border-t border-[var(--card-border-subtle)] space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-xs font-serif font-bold text-[var(--text-main)] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>
                      {relatedCases.mode === 'direct'
                        ? `1,257 医案实证反查 · 含「${selectedFormula.code} / ${selectedFormula.name}」`
                        : `1,257 医案原方对照 · 含原型《${selectedFormula.prototype}》`}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-[var(--text-subtle)]">
                    精选 {relatedCases.items.length} 例
                  </span>
                </div>
                <div className="divide-y divide-[var(--card-border-subtle)] border-y border-[var(--card-border-subtle)]">
                  {relatedCases.items.map(c => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() =>
                        onNavigate?.('cases', String(c.id), {
                          tab: 'cases',
                          itemId: String(c.id),
                          title: `医案 #${c.id} · ${c.diagnosis || '临证医案'}`,
                          subtitle: c.formula || c.pathology,
                          categoryLabel: '1257医案',
                        })
                      }
                      className="w-full text-left py-2.5 flex items-center justify-between gap-3 hover:bg-[var(--bg-surface-hover)] px-1.5 transition-colors group"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono text-[var(--text-subtle)]">#{c.id}</span>
                          <span className="font-serif font-bold text-[var(--text-main)] group-hover:text-[var(--accent)] truncate">
                            {c.diagnosis || '临证辨证医案'}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                          {c.formula || c.pathology}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--text-subtle)] group-hover:text-[var(--accent)] shrink-0" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Cross-Module Knowledge Links */}
            {(onNavigate || onOpenReference) && (
              <footer className="pt-4 border-t border-[var(--card-border-subtle)] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-serif">
                {matchedPrototypeFormulas.map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() =>
                      onOpenReference
                        ? onOpenReference({ type: 'formula', id: f.id })
                        : onNavigate &&
                          onNavigate('matcher', f.id, {
                            tab: 'matcher',
                            itemId: f.id,
                            title: f.name,
                            subtitle: f.indications,
                            categoryLabel: '经方辨证',
                          })
                    }
                    className="inline-flex items-center gap-1 text-[var(--accent)] font-bold hover:underline"
                  >
                    <span>浮笺查原方：{f.name}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                ))}

                {onNavigate && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('cases', `q:${selectedFormula.name}`, {
                          tab: 'cases',
                          itemId: `q:${selectedFormula.name}`,
                          title: `医案检索 · ${selectedFormula.name}`,
                          subtitle: `检索 1,257 例医案中包含「${selectedFormula.name}」的记录`,
                          categoryLabel: '临证医案',
                        })
                      }
                      className="inline-flex items-center gap-1 text-[var(--text-main)] hover:text-[var(--accent)] transition-colors"
                    >
                      <span>查阅关联实战医案</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('reader', 'stanford-lecture', {
                          tab: 'reader',
                          itemId: 'stanford-lecture',
                          title: '汉唐中医方剂讲解',
                          subtitle: `对照研读 ${selectedFormula.code} ${selectedFormula.name} 典籍讲解`,
                          categoryLabel: '典籍经阁',
                        })
                      }
                      className="inline-flex items-center gap-1 text-[var(--text-main)] hover:text-[var(--accent)] transition-colors"
                    >
                      <span>精读《汉唐方剂讲解》</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </>
                )}
              </footer>
            )}
          </article>
        </div>

      </div>

      <ExportCardModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        title={`${selectedFormula.code} · ${selectedFormula.name}`}
        subtitle={`经方原型：《${selectedFormula.prototype}》 · ${selectedFormula.category}`}
        source="汉唐中医一百方典藏"
        content={`【所属专科】${selectedFormula.category}\n【经方原型】《${selectedFormula.prototype}》\n\n【主治证候与临床运用】\n${selectedFormula.indications}\n\n【经方渊源与剂型】\n化裁自东汉张仲景《伤寒杂病论》或《金匮要略》之经典名方《${selectedFormula.prototype}》。汉唐原装多为生药真空炼蜜为丸或粉剂胶囊，温开水送服，重症患者常配合汤剂急煎连服。`}
        tags={[selectedFormula.code, selectedFormula.category, `原型：${selectedFormula.prototype}`]}
      />

    </div>
  );
};
