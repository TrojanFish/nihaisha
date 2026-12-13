import React, { useState, useMemo, useEffect } from 'react';
import { clinicalCasesData, loadAllMergedCases, ClinicalCase, MergedCase } from '../data/cases';
import { formulasData } from '../data/formulas';
import { hantangData } from '../data/hantangFormulas';
import { acupunctureData } from '../data/acupuncture';
import { PageHeader } from './PageHeader';
import { MobileBackBar } from './MobileBackBar';
import { BookmarkButton } from './BookmarkButton';
import { ReferenceTarget } from './ReferenceDrawer';
import { matchPinyinQuery } from '../utils/pinyin';
import { TabId, RecentStudyItem, recordRecentStudyItem } from '../utils/navigation';
import {
  CaseDrillStatus,
  getCaseDrillMap,
  setCaseDrillStatus,
  addCustomFlashcard,
  recordStudyActivity,
} from '../utils/studyProgress';
import { ExportCardModal } from './ExportCardModal';
import { 
  FileText, 
  Search, 
  Sparkles, 
  CheckCircle,
  ChevronRight,
  BookOpen,
  Layers,
  ChevronLeft,
  Calendar,
  Activity,
  Syringe,
  Printer,
  Eye,
  EyeOff,
  Shuffle,
  CheckCircle2,
  Flag,
  RotateCcw
} from 'lucide-react';

interface ClinicalCasesProps {
  initialItemId?: string;
  onNavigate?: (tab: TabId, itemId?: string, meta?: Omit<RecentStudyItem, 'timestamp'>) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
}

export const ClinicalCases: React.FC<ClinicalCasesProps> = ({
  initialItemId,
  onNavigate,
  onOpenReference,
}) => {
  const [viewMode, setViewMode] = useState<'full' | 'deep'>('full');
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<'list' | 'detail'>(() =>
    initialItemId && !initialItemId.startsWith('q:') ? 'detail' : 'list'
  );
  
  // States for Deep Analysis Mode
  const [selectedDeepCase, setSelectedDeepCase] = useState<ClinicalCase>(clinicalCasesData[0]);
  const [deepCategory, setDeepCategory] = useState<string>('all');
  const [deepQuery, setDeepQuery] = useState('');

  // States for 1257 Full Cases Mode
  const [allMergedCases, setAllMergedCases] = useState<MergedCase[]>([]);
  const [casesLoading, setCasesLoading] = useState(true);
  const [fullCategory, setFullCategory] = useState<string>('all');
  const [fullQuery, setFullQuery] = useState(() =>
    initialItemId && initialItemId.startsWith('q:') ? initialItemId.slice(2) : ''
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMergedCase, setSelectedMergedCase] = useState<MergedCase | null>(null);
  const pageSize = 15;

  // Blind-Prescription Clinical Drill (隐方考校)
  const [drillMode, setDrillMode] = useState(false);
  const [drillFilter, setDrillFilter] = useState<'all' | 'unseen' | 'review' | 'mastered'>('all');
  const [drillStatusMap, setDrillStatusMap] = useState<Record<string, CaseDrillStatus>>(() =>
    getCaseDrillMap()
  );
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [selfDrafts, setSelfDrafts] = useState<Record<string, string>>({});
  const [flashcardFeedbackKey, setFlashcardFeedbackKey] = useState<string | null>(null);

  const getMergedDrillKey = (id: number) => `full::${id}`;
  const getDeepDrillKey = (id: string) => `deep::${id}`;

  const updateCaseDrillStatus = (caseKey: string, status: CaseDrillStatus) => {
    const current = drillStatusMap[caseKey];
    const next = setCaseDrillStatus(caseKey, current === status ? null : status);
    setDrillStatusMap(next);
    if (current !== status) {
      recordStudyActivity(1);
    }
  };

  const handleConvertMergedCaseToCard = (c: MergedCase) => {
    const key = getMergedDrillKey(c.id);
    addCustomFlashcard({
      frontTitle: `医案 #${c.id} · ${c.diagnosis || '临证辨证考校'}`,
      frontSubtitle: `临床医案隐方转卡 · ${c.category || '汉唐真案'}`,
      frontContent: [
        c.patient ? `【患者】${c.patient}` : '',
        `【四诊病机】${c.pathology || '请根据主证拟定六经辨证与主方'}`,
      ]
        .filter(Boolean)
        .join('\n'),
      backTitle: c.formula ? c.formula.slice(0, 60) : c.diagnosis || '经方施治',
      backAnalysis: [
        c.formula ? `【处方】${c.formula}` : '',
        c.acupuncture && c.acupuncture !== '未提及' ? `【针灸】${c.acupuncture}` : '',
        c.outcome ? `【疗效】${c.outcome}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
      niInsights: c.insights || c.lifestyleAdvice || '审证求因，观其脉证，知犯何逆，随证治之。',
      tags: ['医案考校', c.category || '汉唐真案'].filter(Boolean),
      sourceKey: `case-${key}`,
    });
    recordStudyActivity(1);
    setFlashcardFeedbackKey(key);
    window.setTimeout(() => setFlashcardFeedbackKey(prev => (prev === key ? null : prev)), 3200);
  };

  const handleConvertDeepCaseToCard = (c: ClinicalCase) => {
    const key = getDeepDrillKey(c.id);
    addCustomFlashcard({
      frontTitle: `精案 · ${c.title}`,
      frontSubtitle: `深度精析转卡 · ${c.category}`,
      frontContent: `【患者】${c.patient}\n【主诉】${c.symptoms}\n【四诊】${c.fourExams}`,
      backTitle: c.prescription.map(p => `${p.herb}${p.dose}`).join('、').slice(0, 68),
      backAnalysis: `【病机】${c.niPathogenesis}\n【煎服】${c.usage}\n【转归】${c.results}`,
      niInsights: c.keyInsights,
      tags: ['精案辨证', c.category],
      sourceKey: `case-${key}`,
    });
    recordStudyActivity(1);
    setFlashcardFeedbackKey(key);
    window.setTimeout(() => setFlashcardFeedbackKey(prev => (prev === key ? null : prev)), 3200);
  };

  const drillStats = useMemo(() => {
    const vals = Object.values(drillStatusMap);
    return {
      mastered: vals.filter(v => v === 'mastered').length,
      review: vals.filter(v => v === 'review').length,
    };
  }, [drillStatusMap]);

  useEffect(() => {
    let cancelled = false;
    setCasesLoading(true);
    loadAllMergedCases()
      .then(data => {
        if (cancelled) return;
        setAllMergedCases(data);
        setSelectedMergedCase(prev => prev || data[0] || null);
      })
      .finally(() => {
        if (!cancelled) setCasesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!initialItemId) return;
    if (initialItemId.startsWith('q:')) {
      const q = initialItemId.slice(2);
      setViewMode('full');
      setFullCategory('all');
      setFullQuery(q);
      setCurrentPage(1);
      setMobilePane('list');
      return;
    }
    if (allMergedCases.length > 0) {
      const foundIdx = allMergedCases.findIndex(c => String(c.id) === initialItemId);
      if (foundIdx !== -1) {
        setViewMode('full');
        setFullCategory('all');
        setFullQuery('');
        setSelectedMergedCase(allMergedCases[foundIdx]);
        setCurrentPage(Math.floor(foundIdx / pageSize) + 1);
        setMobilePane('detail');
        return;
      }
    }
    const deepMatch = clinicalCasesData.find(
      c => c.id === initialItemId || c.title === initialItemId
    );
    if (deepMatch) {
      setViewMode('deep');
      setDeepCategory('all');
      setDeepQuery('');
      setSelectedDeepCase(deepMatch);
      setMobilePane('detail');
    }
  }, [initialItemId, allMergedCases]);

  const selectMergedCaseAndTrack = (c: MergedCase) => {
    setSelectedMergedCase(c);
    setMobilePane('detail');
    recordRecentStudyItem({
      tab: 'cases',
      itemId: String(c.id),
      title: `医案 #${c.id} · ${c.diagnosis || '临床辨证施治'}`,
      subtitle: c.formula || c.pathology || '',
      categoryLabel: '临证医案',
    });
  };

  const selectDeepCaseAndTrack = (c: ClinicalCase) => {
    setSelectedDeepCase(c);
    setMobilePane('detail');
    recordRecentStudyItem({
      tab: 'cases',
      itemId: c.id,
      title: c.title,
      subtitle: `${c.category} · ${c.patient}`,
      categoryLabel: '经典重案',
    });
  };

  // Detect mentioned formulas, HT codes, and acupoints in active merged case
  const mergedCaseLinks = useMemo(() => {
    if (!selectedMergedCase) return { formulas: [], hantang: [], points: [] };
    const text = `${selectedMergedCase.formula || ''} ${selectedMergedCase.insights || ''} ${selectedMergedCase.pathology || ''}`;
    const acuText = `${selectedMergedCase.acupuncture || ''} ${selectedMergedCase.insights || ''}`;
    const matchedFormulas = formulasData.filter(f => text.includes(f.name)).slice(0, 4);
    const matchedHT = hantangData.filter(h => text.includes(h.code) || text.includes(h.name)).slice(0, 3);
    const matchedPoints = acupunctureData
      .filter(p => {
        const shortName = p.name.replace(/穴$/, '');
        return shortName.length >= 2 && acuText.includes(shortName);
      })
      .slice(0, 5);
    return { formulas: matchedFormulas, hantang: matchedHT, points: matchedPoints };
  }, [selectedMergedCase]);

  const deepCaseLinks = useMemo(() => {
    const text = `${selectedDeepCase.title} ${selectedDeepCase.niPathogenesis} ${selectedDeepCase.keyInsights}`;
    return formulasData.filter(f => text.includes(f.name)).slice(0, 4);
  }, [selectedDeepCase]);

  const deepCategories = [
    { id: 'all', label: '全部精选' },
    { id: '肿瘤癌症', label: '肿瘤癌症类' },
    { id: '心脑血管', label: '心脑血管类' },
    { id: '代谢与坏疽', label: '代谢坏疽类' },
    { id: '免疫与难治', label: '免疫难治类' },
    { id: '妇科与杂病', label: '妇科杂病类' },
  ];

  const fullCategories = [
    { id: 'all', label: '全部 1257 例' },
    { id: 'cancer', label: '癌症肿瘤 (286)' },
    { id: 'cardiovascular', label: '心脑血管 (152)' },
    { id: 'internal', label: '脏腑杂病 (170)' },
    { id: 'neurological', label: '神经精神 (29)' },
    { id: 'autoimmune', label: '自身免疫 (8)' },
    { id: 'metabolic', label: '代谢疾病 (19)' },
    { id: 'other', label: '门诊全科 (593)' },
  ];

  // Deep Cases Filter
  const filteredDeepCases = useMemo(() => {
    return clinicalCasesData.filter(c => {
      if (deepCategory !== 'all' && c.category !== deepCategory) return false;
      if (drillMode && drillFilter !== 'all') {
        const st = drillStatusMap[getDeepDrillKey(c.id)];
        if (drillFilter === 'unseen' && st) return false;
        if (drillFilter === 'review' && st !== 'review') return false;
        if (drillFilter === 'mastered' && st !== 'mastered') return false;
      }
      if (deepQuery) {
        if (matchPinyinQuery(c.title, deepQuery)) return true;
        if (matchPinyinQuery(c.patient, deepQuery)) return true;
        if (matchPinyinQuery(c.symptoms, deepQuery)) return true;
        if (matchPinyinQuery(c.source, deepQuery)) return true;
        if (matchPinyinQuery(c.category, deepQuery)) return true;
        return false;
      }
      return true;
    });
  }, [deepCategory, deepQuery, drillMode, drillFilter, drillStatusMap]);

  // Full Cases Filter
  const filteredFullCases = useMemo(() => {
    return allMergedCases.filter(c => {
      if (fullCategory !== 'all' && c.category !== fullCategory) return false;
      if (drillMode && drillFilter !== 'all') {
        const st = drillStatusMap[getMergedDrillKey(c.id)];
        if (drillFilter === 'unseen' && st) return false;
        if (drillFilter === 'review' && st !== 'review') return false;
        if (drillFilter === 'mastered' && st !== 'mastered') return false;
      }
      if (fullQuery) {
        const q = fullQuery.trim();
        if (matchPinyinQuery(c.diagnosis, q)) return true;
        if (matchPinyinQuery(c.pathology, q)) return true;
        if (matchPinyinQuery(c.formula, q)) return true;
        if (matchPinyinQuery(c.insights, q)) return true;
        if (matchPinyinQuery(c.patient, q)) return true;
        if (matchPinyinQuery(c.acupuncture, q)) return true;
        if (c.id.toString() === q) return true;
        return false;
      }
      return true;
    });
  }, [allMergedCases, fullCategory, fullQuery, drillMode, drillFilter, drillStatusMap]);

  // Pagination for Full Cases
  const totalPages = Math.ceil(filteredFullCases.length / pageSize) || 1;
  const paginatedCases = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredFullCases.slice(start, start + pageSize);
  }, [filteredFullCases, currentPage]);

  const handlePickRandomCase = () => {
    if (viewMode === 'full') {
      const pool = filteredFullCases.filter(c => Boolean(c.formula));
      const candidates = pool.length > 0 ? pool : filteredFullCases;
      if (candidates.length === 0) return;
      const randomIdx = Math.floor(Math.random() * candidates.length);
      const picked = candidates[randomIdx];
      const fullIdx = filteredFullCases.findIndex(c => c.id === picked.id);
      if (fullIdx >= 0) setCurrentPage(Math.floor(fullIdx / pageSize) + 1);
      const k = getMergedDrillKey(picked.id);
      setRevealedKeys(prev => {
        const next = { ...prev };
        delete next[k];
        return next;
      });
      selectMergedCaseAndTrack(picked);
    } else {
      if (filteredDeepCases.length === 0) return;
      const randomIdx = Math.floor(Math.random() * filteredDeepCases.length);
      const picked = filteredDeepCases[randomIdx];
      const k = getDeepDrillKey(picked.id);
      setRevealedKeys(prev => {
        const next = { ...prev };
        delete next[k];
        return next;
      });
      selectDeepCaseAndTrack(picked);
    }
  };

  const handleCategoryChange = (catId: string) => {
    setFullCategory(catId);
    setCurrentPage(1);
  };

  const handleQueryChange = (val: string) => {
    setFullQuery(val);
    setCurrentPage(1);
  };

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'cancer': return '肿瘤癌症';
      case 'cardiovascular': return '心脑血管';
      case 'internal': return '脏腑内科';
      case 'autoimmune': return '自身免疫';
      case 'neurological': return '神经精神';
      case 'metabolic': return '代谢疾病';
      default: return '全科门诊';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      
      {/* Unified Page Header */}
      <PageHeader
        icon={FileText}
        badgeText="临证医案"
        badgeSubtext="1,257例佛州汉唐实录 · 精选深度剖析 · 隐方考校"
        title="倪海厦重症医案与临证心法全库"
        description="收录佛州汉唐诊所与《人纪》带教实战中的 1,257 例结构化真实医案，全景呈现诊断、病机、方剂剂量与转归，并可开启「隐方考校」自拟处方演练。"
        rightAction={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setDrillMode(v => !v);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 border text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                drillMode
                  ? 'bg-[#A6281D] border-[#A6281D] text-[#FBF6EB]'
                  : 'bg-[#FBF6EB] border-[#D8C6A8] text-[#2A2016] hover:border-[#A6281D] hover:text-[#A6281D]'
              }`}
            >
              {drillMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-[#A6281D]" />}
              <span>{drillMode ? '隐方考校中' : '开启隐方考校'}</span>
            </button>
            {drillMode && (
              <button
                type="button"
                onClick={handlePickRandomCase}
                className="px-3 py-1.5 border border-[#A6281D]/50 bg-[#F4EBD9] hover:bg-[#A6281D] hover:text-[#FBF6EB] text-xs font-serif font-bold text-[#A6281D] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>随机抽案</span>
              </button>
            )}
          </div>
        }
      />

      {/* Blind-Prescription Drill Status & Filter Bar */}
      {drillMode && (
        <div className="mb-5 px-4 py-3 border border-[#A6281D]/40 bg-[#FBF6EB] flex items-center justify-between flex-wrap gap-3 text-xs font-serif">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="vermilion-stamp">隐方考校</span>
            <span className="text-[#4A3B2C]">
              已隐去原方、针灸与按语——先凭四诊自拟辨证，再揭晓倪师处方。
            </span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 font-mono tabular-nums text-[11px]">
              <span className="text-[#2C6A4F] font-bold">已吃透 {drillStats.mastered}</span>
              <span className="text-[#C4B091]">·</span>
              <span className="text-[#B45309] font-bold">需复盘 {drillStats.review}</span>
            </div>
            <div className="flex items-center gap-1 border-l border-[#D8C6A8] pl-3">
              {(
                [
                  { id: 'all', label: '全部' },
                  { id: 'unseen', label: '未标记' },
                  { id: 'review', label: '需复盘' },
                  { id: 'mastered', label: '已吃透' },
                ] as const
              ).map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setDrillFilter(f.id);
                    setCurrentPage(1);
                  }}
                  className={`px-2 py-0.5 border text-[11px] transition-colors ${
                    drillFilter === f.id
                      ? 'border-[#A6281D] bg-[#A6281D] text-[#FBF6EB] font-bold'
                      : 'border-[#D8C6A8] text-[#6B5644] hover:border-[#A6281D]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Hairlined Mode Switcher */}
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6 border-b border-[#D8C6A8]">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
          <button
            onClick={() => {
              setViewMode('full');
              setMobilePane('list');
            }}
            className={`py-2.5 text-xs sm:text-sm font-serif transition-colors flex items-center gap-1.5 whitespace-nowrap border-b-2 -mb-[1px] ${
              viewMode === 'full'
                ? 'border-[#A6281D] text-[#A6281D] font-bold'
                : 'border-transparent text-[#6B5644] hover:text-[#2A2016]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>1,257 例全量医案库</span>
          </button>
          <button
            onClick={() => {
              setViewMode('deep');
              setMobilePane('list');
            }}
            className={`py-2.5 text-xs sm:text-sm font-serif transition-colors flex items-center gap-1.5 whitespace-nowrap border-b-2 -mb-[1px] ${
              viewMode === 'deep'
                ? 'border-[#A6281D] text-[#A6281D] font-bold'
                : 'border-transparent text-[#6B5644] hover:text-[#2A2016]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>经典重案深度剖析</span>
          </button>
        </div>

        <div className="text-xs text-[#8A7662] font-mono tabular-nums py-2">
          {viewMode === 'full' 
            ? `检索到 ${filteredFullCases.length} 例`
            : `收录 ${filteredDeepCases.length} 例专案`}
        </div>
      </div>

      {/* Mode 1: 1257 Full Structured Cases View */}
      {viewMode === 'full' && (
        <div className="space-y-6">
          {/* Hairlined Category Filter & Search Bar */}
          <div className={`${mobilePane === 'detail' ? 'hidden lg:flex' : 'flex'} flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#D8C6A8]`}>
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
              {fullCategories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`pb-1 text-xs font-serif whitespace-nowrap transition-colors border-b ${
                    fullCategory === cat.id
                      ? 'border-[#A6281D] text-[#A6281D] font-bold'
                      : 'border-transparent text-[#6B5644] hover:text-[#2A2016]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8A7662]" />
              <input
                type="text"
                placeholder="搜索病名/方剂/病机/拼音 (如: 十枣汤、肝癌)..."
                value={fullQuery}
                onChange={e => handleQueryChange(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-[#FBF6EB] border border-[#D8C6A8] text-xs sm:text-sm text-[#2A2016] focus:outline-none focus:border-[#A6281D]"
              />
            </div>
          </div>

          {/* Mobile Back Bar */}
          {mobilePane === 'detail' && selectedMergedCase && (
            <MobileBackBar
              onBack={() => setMobilePane('list')}
              backLabel={`返回医案列表 (${filteredFullCases.length})`}
              currentTitle={selectedMergedCase.diagnosis || `医案 #${selectedMergedCase.id}`}
              meta={`#${selectedMergedCase.id} · ${getCategoryLabel(selectedMergedCase.category)}`}
            />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cases Hairlined Ledger (5 cols) */}
            <aside className={`${mobilePane === 'detail' ? 'hidden lg:block' : 'block'} lg:col-span-5 lg:border-r lg:border-[#D8C6A8] lg:pr-6 space-y-3`}>
              <div className="flex items-center justify-between text-[11px] font-serif text-[#8A7662] tracking-widest">
                <span>病案卷目</span>
                <span className="font-mono tabular-nums">第 {currentPage} / {totalPages} 页</span>
              </div>

              <div className="border-y border-[#D8C6A8] divide-y divide-[#E8DBC5] lg:max-h-[680px] lg:overflow-y-auto custom-scrollbar">
                {casesLoading ? (
                  <div className="py-10 text-center text-sm font-serif text-[#6B5644]">
                    正在按需加载 1,257 例汉唐结构化医案库...
                  </div>
                ) : paginatedCases.length === 0 ? (
                  <div className="py-10 text-center text-sm font-serif text-[#6B5644]">
                    未找到匹配的医案，请尝试更改搜索关键词。
                  </div>
                ) : (
                  paginatedCases.map(c => {
                    const isSelected = selectedMergedCase?.id === c.id;
                    const dKey = getMergedDrillKey(c.id);
                    const dStatus = drillStatusMap[dKey];
                    const hidePreviewFormula = drillMode && !revealedKeys[dKey];
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => selectMergedCaseAndTrack(c)}
                        className={`w-full text-left py-3 pr-2 transition-colors block ${
                          isSelected
                            ? 'border-l-2 border-[#A6281D] pl-3 bg-[#FBF6EB]'
                            : 'border-l-2 border-transparent pl-2.5 hover:bg-[#FBF6EB]/70'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="flex items-baseline gap-2 min-w-0">
                            <span className="text-[11px] font-mono tabular-nums font-bold text-[#A6281D]">
                              #{c.id}
                            </span>
                            <span className="text-[11px] font-serif text-[#8A7662] shrink-0">
                              {getCategoryLabel(c.category)}
                            </span>
                            {dStatus === 'mastered' && (
                              <span className="text-[10px] font-serif text-[#2C6A4F] border border-[#2C6A4F]/40 px-1">
                                已吃透
                              </span>
                            )}
                            {dStatus === 'review' && (
                              <span className="text-[10px] font-serif text-[#B45309] border border-[#B45309]/40 px-1">
                                需复盘
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {c.date && (
                              <span className="text-[10px] text-[#8A7662] font-mono tabular-nums">
                                {c.date}
                              </span>
                            )}
                            <ChevronRight className="w-3.5 h-3.5 text-[#8A7662] lg:hidden" />
                          </div>
                        </div>

                        <h4 className={`font-serif text-sm sm:text-base mt-1 leading-snug ${isSelected ? 'font-bold text-[#A6281D]' : 'font-bold text-[#2A2016]'}`}>
                          {c.diagnosis || (c.pathology ? c.pathology.slice(0, 30) + '...' : `医案 #${c.id}`)}
                        </h4>

                        {c.formula && (
                          hidePreviewFormula ? (
                            <div className="mt-1 text-[11px] font-serif text-[#8A7662] italic">
                              〔隐方考校中 · 点击入案自拟方药〕
                            </div>
                          ) : (
                            <div className="mt-1 text-xs text-[#6B5644] line-clamp-1">
                              <span className="text-[#A6281D] font-serif mr-1">方：</span>{c.formula}
                            </div>
                          )
                        )}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-1 text-xs font-serif">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 border border-[#D8C6A8] text-[#6B5644] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#A6281D] hover:text-[#A6281D]"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 inline mr-1" /> 上一页
                  </button>
                  <span className="text-[#8A7662] font-mono tabular-nums">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 border border-[#D8C6A8] text-[#6B5644] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#A6281D] hover:text-[#A6281D]"
                  >
                    下一页 <ChevronRight className="w-3.5 h-3.5 inline ml-1" />
                  </button>
                </div>
              )}
            </aside>

            {/* Case Archival Dossier (7 cols) */}
            <div className={`${mobilePane === 'list' ? 'hidden lg:block' : 'block'} lg:col-span-7 lg:sticky lg:top-[76px]`}>
              {selectedMergedCase ? (
                <article className="song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-6">
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[#8A7662] opacity-60 select-none pointer-events-none"
                  >
                    佛州汉唐临证医案档 · #{selectedMergedCase.id}
                  </div>

                  {/* Header */}
                  <header className="border-b border-[#D8C6A8] pb-4 space-y-2.5">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="vermilion-stamp font-mono">医案 #{selectedMergedCase.id}</span>
                        <span className="text-xs font-serif text-[#6B5644]">
                          {getCategoryLabel(selectedMergedCase.category)}
                        </span>
                        {selectedMergedCase.date && (
                          <span className="text-xs text-[#8A7662] flex items-center gap-1 font-mono tabular-nums">
                            <Calendar className="w-3 h-3 text-[#A6281D]" />
                            {selectedMergedCase.date}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <BookmarkButton
                          tab="cases"
                          itemId={String(selectedMergedCase.id)}
                          title={`医案 #${selectedMergedCase.id} · ${selectedMergedCase.diagnosis || '临床辨证施治'}`}
                          subtitle={selectedMergedCase.formula || selectedMergedCase.pathology || ''}
                          categoryLabel="临证医案"
                          compact
                        />
                        <button
                          onClick={() => setExportModalOpen(true)}
                          className="px-2.5 py-1.5 border border-[#D8C6A8] hover:border-[#A6281D] hover:text-[#A6281D] text-xs font-serif font-medium text-[#6B5644] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Printer className="w-3.5 h-3.5 text-[#A6281D]" />
                          <span>宣纸打印</span>
                        </button>
                      </div>
                    </div>
                    <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#2A2016] tracking-tight leading-snug">
                      {selectedMergedCase.diagnosis || '临床辨证施治案'}
                    </h3>
                  </header>

                  {/* Structured Patient & Background Hairlined Row */}
                  {(selectedMergedCase.patient || selectedMergedCase.westernBackground) && (
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-[#E8DBC5] text-xs sm:text-sm">
                      {selectedMergedCase.patient && (
                        <div>
                          <dt className="text-[11px] font-serif text-[#8A7662] mb-1">患者情况</dt>
                          <dd className="text-[#2A2016] leading-relaxed">{selectedMergedCase.patient}</dd>
                        </div>
                      )}
                      {selectedMergedCase.westernBackground && (
                        <div className={selectedMergedCase.patient ? 'sm:border-l sm:border-[#E8DBC5] sm:pl-4' : ''}>
                          <dt className="text-[11px] font-serif text-[#8A7662] mb-1">西医诊断与病史</dt>
                          <dd className="text-[#2A2016] leading-relaxed">{selectedMergedCase.westernBackground}</dd>
                        </div>
                      )}
                    </dl>
                  )}

                  {/* Ni Pathogenesis as Vermilion Marginalia */}
                  {selectedMergedCase.pathology && (
                    <section className="song-marginalia-note">
                      <div className="text-xs font-bold text-[#A6281D] flex items-center gap-2 font-serif tracking-[0.14em]">
                        <span className="song-kicker-mark" aria-hidden="true" />
                        <span>中医关键病机与四诊分析</span>
                      </div>
                      <p className="text-sm sm:text-[15px] text-[#2A2016] font-serif">
                        {selectedMergedCase.pathology}
                      </p>
                    </section>
                  )}

                  {/* Blind-Prescription Drill Gate vs Full Prescription Reveal */}
                  {(() => {
                    const mergedKey = getMergedDrillKey(selectedMergedCase.id);
                    const isMasked = drillMode && !revealedKeys[mergedKey];
                    const currentStatus = drillStatusMap[mergedKey];
                    const draftText = selfDrafts[mergedKey] || '';

                    if (isMasked) {
                      return (
                        <section className="border border-dashed border-[#A6281D]/55 bg-[#F4EBD9]/55 p-5 sm:p-6 space-y-4">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <div className="flex items-center gap-2">
                              <span className="vermilion-stamp">隐方考校</span>
                              <span className="font-serif font-bold text-sm text-[#2A2016]">
                                先断六经病机与方药，再揭晓倪师原方
                              </span>
                            </div>
                            <span className="text-[11px] font-serif text-[#8A7662]">
                              原方 · 针灸 · 转归 · 按语已暂隐
                            </span>
                          </div>
                          <textarea
                            rows={2}
                            value={draftText}
                            onChange={e =>
                              setSelfDrafts(prev => ({ ...prev, [mergedKey]: e.target.value }))
                            }
                            placeholder="选填：在此拟定你的辨证立法与处方（例如：太阳阳明合病 · 大青龙汤或柴胡桂枝汤加减）..."
                            className="w-full p-3 bg-[#FBF6EB] border border-[#D8C6A8] text-xs sm:text-sm text-[#2A2016] font-serif focus:outline-none focus:border-[#A6281D]"
                          />
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <span className="text-[11px] font-serif text-[#6B5644]">
                              提示：亦可默思于心，直接点击揭晓核对。
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedKeys(prev => ({ ...prev, [mergedKey]: true }))
                              }
                              className="px-4 py-2 bg-[#A6281D] hover:bg-[#8F2016] text-[#FBF6EB] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>揭晓倪师原方与按语</span>
                            </button>
                          </div>
                        </section>
                      );
                    }

                    return (
                      <>
                        {/* Show self-prescription draft for contrast when drilled */}
                        {drillMode && draftText.trim() && (
                          <section className="border-l-2 border-[#B45309] bg-[#F4EBD9]/50 px-4 py-2.5 text-xs sm:text-sm font-serif space-y-1">
                            <div className="text-[11px] font-bold text-[#B45309]">我的自拟辨证与方药</div>
                            <p className="text-[#2A2016] leading-relaxed whitespace-pre-wrap">{draftText}</p>
                          </section>
                        )}

                        {/* Formula & Dosage */}
                        {selectedMergedCase.formula && (
                          <section className="space-y-2">
                            <div className="text-xs font-bold text-[#A6281D] font-serif tracking-[0.14em] flex items-center justify-between">
                              <span className="flex items-center gap-1.5">
                                <Activity className="w-3.5 h-3.5" /> 【处方组成与实战剂量】
                              </span>
                              <span className="text-[11px] text-[#8A7662] font-normal">倪师临床化裁</span>
                            </div>
                            <div className="border-y border-[#E8DBC5] py-3 space-y-1">
                              <div className="font-serif font-bold text-base text-[#2A2016]">
                                {selectedMergedCase.formula.split(/[，,]/)[0]}
                              </div>
                              <div className="text-xs sm:text-sm text-[#4A3B2C] leading-relaxed">
                                {selectedMergedCase.formula}
                              </div>
                            </div>
                          </section>
                        )}

                        {/* Acupuncture */}
                        {selectedMergedCase.acupuncture && selectedMergedCase.acupuncture !== '未提及' && (
                          <section className="space-y-1.5">
                            <div className="text-xs font-bold text-[#2C6A4F] font-serif flex items-center gap-1.5">
                              <Syringe className="w-3.5 h-3.5" /> 【配合针灸穴位方案】
                            </div>
                            <p className="text-xs sm:text-sm text-[#2A2016] leading-relaxed">
                              {selectedMergedCase.acupuncture}
                            </p>
                          </section>
                        )}

                        {/* Outcome with subtle celadon left rule */}
                        {selectedMergedCase.outcome && (
                          <section className="border-l-2 border-[#2C6A4F] pl-4 py-1 text-xs sm:text-sm text-[#2A2016] space-y-1">
                            <div className="font-bold flex items-center gap-1.5 text-[#2C6A4F] font-serif text-xs">
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>疗程转归与疗效</span>
                            </div>
                            <p className="leading-relaxed">{selectedMergedCase.outcome}</p>
                          </section>
                        )}

                        {/* Lifestyle Advice & Insights */}
                        {(selectedMergedCase.insights || selectedMergedCase.lifestyleAdvice) && (
                          <section className="pt-4 border-t border-[#E8DBC5] text-xs sm:text-sm text-[#2A2016] space-y-2">
                            {selectedMergedCase.lifestyleAdvice && (
                              <div>
                                <strong className="text-[#6B5644] font-serif">【生活医嘱】</strong>
                                <span className="ml-1 leading-relaxed">{selectedMergedCase.lifestyleAdvice}</span>
                              </div>
                            )}
                            {selectedMergedCase.insights && (
                              <div>
                                <strong className="text-[#A6281D] font-serif">【倪师核心观点与心法】</strong>
                                <span className="ml-1 leading-relaxed font-serif">{selectedMergedCase.insights}</span>
                              </div>
                            )}
                          </section>
                        )}

                        {/* Drill Self-Evaluation Bar */}
                        {drillMode && (
                          <section className="pt-3 border-t border-[#D8C6A8] flex items-center justify-between flex-wrap gap-2.5 text-xs font-serif">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[#6B5644]">本案复盘评定：</span>
                              <button
                                type="button"
                                onClick={() => updateCaseDrillStatus(mergedKey, 'mastered')}
                                className={`px-2.5 py-1 border inline-flex items-center gap-1 transition-colors ${
                                  currentStatus === 'mastered'
                                    ? 'bg-[#2C6A4F] border-[#2C6A4F] text-[#FBF6EB] font-bold'
                                    : 'border-[#2C6A4F]/50 text-[#2C6A4F] hover:bg-[#2C6A4F]/10'
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>已吃透</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => updateCaseDrillStatus(mergedKey, 'review')}
                                className={`px-2.5 py-1 border inline-flex items-center gap-1 transition-colors ${
                                  currentStatus === 'review'
                                    ? 'bg-[#B45309] border-[#B45309] text-[#FBF6EB] font-bold'
                                    : 'border-[#B45309]/50 text-[#B45309] hover:bg-[#B45309]/10'
                                }`}
                              >
                                <Flag className="w-3.5 h-3.5" />
                                <span>需复盘</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedKeys(prev => {
                                    const next = { ...prev };
                                    delete next[mergedKey];
                                    return next;
                                  })
                                }
                                className="px-2 py-1 text-[#8A7662] hover:text-[#2A2016] inline-flex items-center gap-1"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>重新隐方</span>
                              </button>
                            </div>
                              <button
                                type="button"
                                onClick={handlePickRandomCase}
                                className="px-3 py-1 bg-[#A6281D] hover:bg-[#8F2016] text-[#FBF6EB] font-bold inline-flex items-center gap-1 transition-colors"
                              >
                                <Shuffle className="w-3 h-3" />
                                <span>随机下一案</span>
                              </button>
                          </section>
                        )}

                        {/* One-Click Convert to SM-2 Flashcard Bar */}
                        <section className="pt-3 border-t border-[#E8DBC5] flex items-center justify-between flex-wrap gap-2 text-xs font-serif">
                          <button
                            type="button"
                            onClick={() => handleConvertMergedCaseToCard(selectedMergedCase)}
                            className="px-3 py-1.5 border border-[#A6281D]/55 bg-[#FBF6EB] text-[#A6281D] hover:bg-[#A6281D] hover:text-[#FBF6EB] font-bold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>
                              {flashcardFeedbackKey === mergedKey
                                ? '已入今日 SM-2 辨证闪卡 ✓'
                                : '制为 SM-2 辨证闪卡'}
                            </span>
                          </button>
                          {flashcardFeedbackKey === mergedKey && onNavigate && (
                            <button
                              type="button"
                              onClick={() => onNavigate('flashcards')}
                              className="text-[#2C6A4F] font-bold hover:underline"
                            >
                              前往闪卡案台立即温习 →
                            </button>
                          )}
                        </section>

                        {/* Cross-Module References opening ReferenceDrawer inline */}
                        {(onOpenReference || onNavigate) &&
                          (mergedCaseLinks.formulas.length > 0 ||
                            mergedCaseLinks.hantang.length > 0 ||
                            mergedCaseLinks.points.length > 0) && (
                            <footer className="pt-4 border-t border-[#E8DBC5] space-y-2">
                              <div className="text-xs font-serif font-bold text-[#6B5644]">
                                本案涉及方穴（点击即开「朱批浮笺」核对克数与定位）
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {mergedCaseLinks.formulas.map(f => (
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
                                    className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#A6281D]/40 hover:bg-[#A6281D] hover:text-[#FBF6EB] text-xs font-serif font-medium text-[#A6281D] transition-colors"
                                  >
                                    <span>经方：{f.name}</span>
                                  </button>
                                ))}
                                {mergedCaseLinks.hantang.map(ht => (
                                  <button
                                    key={ht.code}
                                    type="button"
                                    onClick={() =>
                                      onOpenReference
                                        ? onOpenReference({ type: 'hantang', id: ht.code })
                                        : onNavigate &&
                                          onNavigate('hantang', ht.code, {
                                            tab: 'hantang',
                                            itemId: ht.code,
                                            title: `${ht.code} · ${ht.name}`,
                                            subtitle: ht.indications,
                                            categoryLabel: '汉唐方剂',
                                          })
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#D8C6A8] hover:border-[#A6281D] hover:text-[#A6281D] text-xs font-serif font-medium text-[#2A2016] transition-colors"
                                  >
                                    <span className="font-mono">{ht.code}</span>
                                    <span>{ht.name}</span>
                                  </button>
                                ))}
                                {mergedCaseLinks.points.map(pt => (
                                  <button
                                    key={pt.name}
                                    type="button"
                                    onClick={() =>
                                      onOpenReference
                                        ? onOpenReference({ type: 'acupoint', id: pt.name })
                                        : onNavigate &&
                                          onNavigate('acupuncture', pt.name, {
                                            tab: 'acupuncture',
                                            itemId: pt.name,
                                            title: `${pt.name} · ${pt.meridian}`,
                                            subtitle: pt.indications,
                                            categoryLabel: '针灸图鉴',
                                          })
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#2C6A4F]/40 hover:bg-[#2C6A4F] hover:text-[#FBF6EB] text-xs font-serif font-medium text-[#2C6A4F] transition-colors"
                                  >
                                    <span>穴位：{pt.name}</span>
                                  </button>
                                ))}
                              </div>
                            </footer>
                          )}
                      </>
                    );
                  })()}
                </article>
              ) : (
                <div className="py-12 text-center border-y border-[#D8C6A8] font-serif text-[#6B5644]">
                  请从左侧列表选择一则医案查看详情。
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: Deep Analysis View */}
      {viewMode === 'deep' && (
        <div className="space-y-6">
          {/* Hairlined Category Filter & Search Bar */}
          <div className={`${mobilePane === 'detail' ? 'hidden lg:flex' : 'flex'} flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#D8C6A8]`}>
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
              {deepCategories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setDeepCategory(cat.id)}
                  className={`pb-1 text-xs font-serif whitespace-nowrap transition-colors border-b ${
                    deepCategory === cat.id
                      ? 'border-[#A6281D] text-[#A6281D] font-bold'
                      : 'border-transparent text-[#6B5644] hover:text-[#2A2016]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#8A7662]" />
              <input
                type="text"
                placeholder="搜索医案/病名/首字母..."
                value={deepQuery}
                onChange={e => setDeepQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-[#FBF6EB] border border-[#D8C6A8] text-xs text-[#2A2016] focus:outline-none focus:border-[#A6281D]"
              />
            </div>
          </div>

          {/* Mobile Back Bar */}
          {mobilePane === 'detail' && (
            <MobileBackBar
              onBack={() => setMobilePane('list')}
              backLabel={`返回精选重案 (${filteredDeepCases.length})`}
              currentTitle={selectedDeepCase.title}
              meta={selectedDeepCase.category}
            />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Hairlined Deep Cases Ledger (5 cols) */}
            <aside className={`${mobilePane === 'detail' ? 'hidden lg:block' : 'block'} lg:col-span-5 lg:border-r lg:border-[#D8C6A8] lg:pr-6`}>
              <div className="border-y border-[#D8C6A8] divide-y divide-[#E8DBC5] lg:max-h-[640px] lg:overflow-y-auto custom-scrollbar">
                {filteredDeepCases.map(c => {
                  const isSelected = selectedDeepCase.id === c.id;
                  const dStatus = drillStatusMap[getDeepDrillKey(c.id)];
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => selectDeepCaseAndTrack(c)}
                      className={`w-full text-left py-3 pr-2 transition-colors block ${
                        isSelected
                          ? 'border-l-2 border-[#A6281D] pl-3 bg-[#FBF6EB]'
                          : 'border-l-2 border-transparent pl-2.5 hover:bg-[#FBF6EB]/70'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-[11px] font-serif text-[#A6281D] font-bold shrink-0">
                            {c.category}
                          </span>
                          {dStatus === 'mastered' && (
                            <span className="text-[10px] font-serif text-[#2C6A4F] border border-[#2C6A4F]/40 px-1">
                              已吃透
                            </span>
                          )}
                          {dStatus === 'review' && (
                            <span className="text-[10px] font-serif text-[#B45309] border border-[#B45309]/40 px-1">
                              需复盘
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 min-w-0">
                          <span className="text-[11px] text-[#8A7662] font-serif truncate max-w-[160px]">
                            {c.source.split(' / ')[0]}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#8A7662] lg:hidden shrink-0" />
                        </div>
                      </div>

                      <h4 className={`font-serif text-sm sm:text-base mt-1 ${isSelected ? 'font-bold text-[#A6281D]' : 'font-bold text-[#2A2016]'}`}>
                        {c.title}
                      </h4>

                      <p className="text-xs text-[#6B5644] mt-1 line-clamp-2">
                        {c.patient} {c.symptoms}
                      </p>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Right Column: Song-Edition Deep Case Dossier (7 cols) */}
            <div className={`${mobilePane === 'list' ? 'hidden lg:block' : 'block'} lg:col-span-7 lg:sticky lg:top-[76px]`}>
              <article className="song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-6">
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[#8A7662] opacity-60 select-none pointer-events-none"
                >
                  经方重症深析案 · {selectedDeepCase.category}
                </div>

                {/* Case Header */}
                <header className="border-b border-[#D8C6A8] pb-4 space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="vermilion-stamp">{selectedDeepCase.category}</span>
                      <span className="text-xs text-[#6B5644] flex items-center gap-1 font-serif">
                        <BookOpen className="w-3.5 h-3.5 text-[#A6281D]" />
                        {selectedDeepCase.source}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BookmarkButton
                        tab="cases"
                        itemId={selectedDeepCase.id}
                        title={selectedDeepCase.title}
                        subtitle={`${selectedDeepCase.category} · ${selectedDeepCase.patient}`}
                        categoryLabel="经典重案"
                        compact
                      />
                      <button
                        onClick={() => setExportModalOpen(true)}
                        className="px-2.5 py-1.5 border border-[#D8C6A8] hover:border-[#A6281D] hover:text-[#A6281D] text-xs font-serif font-medium text-[#6B5644] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Printer className="w-3.5 h-3.5 text-[#A6281D]" />
                        <span>宣纸打印</span>
                      </button>
                    </div>
                  </div>
                  <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#2A2016] tracking-tight leading-snug">
                    {selectedDeepCase.title}
                  </h3>
                </header>

                {/* Patient & Symptoms */}
                <dl className="space-y-2.5 pb-4 border-b border-[#E8DBC5] text-xs sm:text-sm">
                  <div>
                    <dt className="inline font-serif font-bold text-[#6B5644]">【患者主诉】</dt>
                    <dd className="inline text-[#2A2016] ml-1">{selectedDeepCase.patient}</dd>
                  </div>
                  <div>
                    <dt className="inline font-serif font-bold text-[#6B5644]">【临床证候】</dt>
                    <dd className="inline text-[#2A2016] ml-1">{selectedDeepCase.symptoms}</dd>
                  </div>
                  <div>
                    <dt className="inline font-serif font-bold text-[#6B5644]">【四诊合参】</dt>
                    <dd className="inline text-[#2A2016] ml-1">{selectedDeepCase.fourExams}</dd>
                  </div>
                </dl>

                {/* Blind-Prescription Drill Gate vs Deep Analysis Reveal */}
                {(() => {
                  const deepKey = getDeepDrillKey(selectedDeepCase.id);
                  const isMasked = drillMode && !revealedKeys[deepKey];
                  const currentStatus = drillStatusMap[deepKey];
                  const draftText = selfDrafts[deepKey] || '';

                  if (isMasked) {
                    return (
                      <section className="border border-dashed border-[#A6281D]/55 bg-[#F4EBD9]/55 p-5 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <span className="vermilion-stamp">隐方考校</span>
                            <span className="font-serif font-bold text-sm text-[#2A2016]">
                              先据主诉与四诊拟定六经病机与处方
                            </span>
                          </div>
                          <span className="text-[11px] font-serif text-[#8A7662]">
                            病机透视 · 处方剂量 · 转归心法已暂隐
                          </span>
                        </div>
                        <textarea
                          rows={2}
                          value={draftText}
                          onChange={e =>
                            setSelfDrafts(prev => ({ ...prev, [deepKey]: e.target.value }))
                          }
                          placeholder="选填：写下你的六经归经、关键病机与拟用经方..."
                          className="w-full p-3 bg-[#FBF6EB] border border-[#D8C6A8] text-xs sm:text-sm text-[#2A2016] font-serif focus:outline-none focus:border-[#A6281D]"
                        />
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <span className="text-[11px] font-serif text-[#6B5644]">
                            拟定后揭晓倪师原案立方与加减思路对照。
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedKeys(prev => ({ ...prev, [deepKey]: true }))
                            }
                            className="px-4 py-2 bg-[#A6281D] hover:bg-[#8F2016] text-[#FBF6EB] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>揭晓倪师病机与原方</span>
                          </button>
                        </div>
                      </section>
                    );
                  }

                  return (
                    <>
                      {drillMode && draftText.trim() && (
                        <section className="border-l-2 border-[#B45309] bg-[#F4EBD9]/50 px-4 py-2.5 text-xs sm:text-sm font-serif space-y-1">
                          <div className="text-[11px] font-bold text-[#B45309]">我的自拟辨证与方药</div>
                          <p className="text-[#2A2016] leading-relaxed whitespace-pre-wrap">{draftText}</p>
                        </section>
                      )}

                      {/* Ni Haisha Pathogenesis Analysis */}
                      <section className="song-marginalia-note">
                        <div className="text-xs font-bold text-[#A6281D] flex items-center gap-2 font-serif tracking-[0.14em]">
                          <span className="song-kicker-mark" aria-hidden="true" />
                          <span>倪师病机透视与辨证立方思路</span>
                        </div>
                        <p className="text-sm sm:text-[15px] text-[#2A2016] font-serif">
                          {selectedDeepCase.niPathogenesis}
                        </p>
                      </section>

                      {/* Tabular Prescription & Dosage */}
                      <section className="space-y-2.5">
                        <div className="text-xs font-bold text-[#A6281D] font-serif tracking-[0.14em]">
                          【经方处方与实战剂量】
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 border-y border-[#D8C6A8] py-2 text-xs sm:text-sm">
                          {selectedDeepCase.prescription.map((herb, idx) => (
                            <div key={idx} className="flex items-baseline justify-between py-1.5 border-b border-[#E8DBC5]/70">
                              <span className="font-serif font-bold text-[#2A2016]">{herb.herb}</span>
                              <span className="text-[#A6281D] font-mono tabular-nums font-bold">{herb.dose}</span>
                            </div>
                          ))}
                        </div>
                        <div className="text-xs sm:text-sm text-[#6B5644] pt-1 leading-[1.82] tracking-[0.025em]">
                          <strong className="font-serif text-[#2A2016] tracking-[0.05em]">用法调服：</strong>{selectedDeepCase.usage}
                        </div>
                      </section>

                      {/* Treatment Results & Turning Point */}
                      <section className="border-l-2 border-[#2C6A4F] pl-4 py-1.5 text-sm sm:text-[15px] text-[#2A2016] space-y-1.5">
                        <div className="font-bold flex items-center gap-1.5 text-[#2C6A4F] font-serif text-xs tracking-[0.1em]">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>临证转归与疗效记录</span>
                        </div>
                        <p className="font-serif">{selectedDeepCase.results}</p>
                      </section>

                      {/* Key Clinical Insights */}
                      <section className="pt-4 border-t border-[#E8DBC5] text-sm sm:text-[15px] text-[#2A2016] leading-[1.88] tracking-[0.03em]">
                        <strong className="text-[#A6281D] font-serif tracking-[0.08em]">【倪师心法要诀】</strong>
                        <span className="ml-1.5 font-serif">{selectedDeepCase.keyInsights}</span>
                      </section>

                      {drillMode && (
                        <section className="pt-3 border-t border-[#D8C6A8] flex items-center justify-between flex-wrap gap-2.5 text-xs font-serif">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[#6B5644]">本案复盘评定：</span>
                            <button
                              type="button"
                              onClick={() => updateCaseDrillStatus(deepKey, 'mastered')}
                              className={`px-2.5 py-1 border inline-flex items-center gap-1 transition-colors ${
                                currentStatus === 'mastered'
                                  ? 'bg-[#2C6A4F] border-[#2C6A4F] text-[#FBF6EB] font-bold'
                                  : 'border-[#2C6A4F]/50 text-[#2C6A4F] hover:bg-[#2C6A4F]/10'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>已吃透</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => updateCaseDrillStatus(deepKey, 'review')}
                              className={`px-2.5 py-1 border inline-flex items-center gap-1 transition-colors ${
                                currentStatus === 'review'
                                  ? 'bg-[#B45309] border-[#B45309] text-[#FBF6EB] font-bold'
                                  : 'border-[#B45309]/50 text-[#B45309] hover:bg-[#B45309]/10'
                              }`}
                            >
                              <Flag className="w-3.5 h-3.5" />
                              <span>需复盘</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedKeys(prev => {
                                  const next = { ...prev };
                                  delete next[deepKey];
                                  return next;
                                })
                              }
                              className="px-2 py-1 text-[#8A7662] hover:text-[#2A2016] inline-flex items-center gap-1"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>重新隐方</span>
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={handlePickRandomCase}
                            className="px-3 py-1 bg-[#A6281D] hover:bg-[#8F2016] text-[#FBF6EB] font-bold inline-flex items-center gap-1 transition-colors"
                          >
                            <Shuffle className="w-3 h-3" />
                            <span>随机下一案</span>
                          </button>
                        </section>
                      )}

                      {/* One-Click Convert Deep Case to SM-2 Flashcard */}
                      <section className="pt-3 border-t border-[#E8DBC5] flex items-center justify-between flex-wrap gap-2 text-xs font-serif">
                        <button
                          type="button"
                          onClick={() => handleConvertDeepCaseToCard(selectedDeepCase)}
                          className="px-3 py-1.5 border border-[#A6281D]/55 bg-[#FBF6EB] text-[#A6281D] hover:bg-[#A6281D] hover:text-[#FBF6EB] font-bold inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>
                            {flashcardFeedbackKey === deepKey
                              ? '已入今日 SM-2 辨证闪卡 ✓'
                              : '制为 SM-2 辨证闪卡'}
                          </span>
                        </button>
                        {flashcardFeedbackKey === deepKey && onNavigate && (
                          <button
                            type="button"
                            onClick={() => onNavigate('flashcards')}
                            className="text-[#2C6A4F] font-bold hover:underline"
                          >
                            前往闪卡案台立即温习 →
                          </button>
                        )}
                      </section>

                      {(onOpenReference || onNavigate) && deepCaseLinks.length > 0 && (
                        <footer className="pt-4 border-t border-[#E8DBC5] space-y-2">
                          <div className="text-xs font-serif font-bold text-[#6B5644]">
                            本案关联经方（点击即开「朱批浮笺」）
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {deepCaseLinks.map(f => (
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
                                className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#A6281D]/40 hover:bg-[#A6281D] hover:text-[#FBF6EB] text-xs font-serif font-medium text-[#A6281D] transition-colors"
                              >
                                <span>经方：{f.name}</span>
                              </button>
                            ))}
                          </div>
                        </footer>
                      )}
                    </>
                  );
                })()}
              </article>
            </div>

          </div>
        </div>
      )}

    
      {/* Ancient Parchment Print Modal */}
      {viewMode === 'full' && selectedMergedCase && (
        <ExportCardModal
          isOpen={exportModalOpen}
          onClose={() => setExportModalOpen(false)}
          title={selectedMergedCase.diagnosis || '临床辨证施治案'}
          subtitle={selectedMergedCase.patient ? '患者：' + selectedMergedCase.patient : undefined}
          source="佛州汉唐中医学院 · 倪海厦医案珍藏"
          content={'【四诊与病机分析】\n' + (selectedMergedCase.pathology || '无详细四诊记录') + '\n\n【处方组成与实战剂量】\n' + (selectedMergedCase.formula || '无详细方药记录') + (selectedMergedCase.acupuncture ? '\n\n【配合针灸方案】\n' + selectedMergedCase.acupuncture : '') + (selectedMergedCase.outcome ? '\n\n【疗程转归与效果】\n' + selectedMergedCase.outcome : '') + (selectedMergedCase.insights ? '\n\n【倪师心法要诀】\n' + selectedMergedCase.insights : '')}
          tags={[selectedMergedCase.category, selectedMergedCase.date].filter(Boolean) as string[]}
        />
      )}

      {viewMode === 'deep' && selectedDeepCase && (
        <ExportCardModal
          isOpen={exportModalOpen}
          onClose={() => setExportModalOpen(false)}
          title={selectedDeepCase.title + ' (' + selectedDeepCase.category + ')'}
          subtitle={'患者：' + selectedDeepCase.patient}
          source="倪海厦经方辨证深析精案"
          content={'【临床证候与四诊】\n' + selectedDeepCase.symptoms + '\n四诊合参：' + selectedDeepCase.fourExams + '\n\n【病机透视与立法】\n' + selectedDeepCase.niPathogenesis + '\n\n【处方组成与剂量】\n' + selectedDeepCase.prescription.map(p => p.herb + ' ' + p.dose).join('，') + '\n用法：' + selectedDeepCase.usage + '\n\n【临证疗效与转归】\n' + selectedDeepCase.results + '\n\n【倪师要诀】\n' + selectedDeepCase.keyInsights}
          tags={[selectedDeepCase.category]}
        />
      )}
</div>
  );
};

