import React, { useState, useMemo } from 'react';
import { clinicalCasesData, allMergedCases, ClinicalCase, MergedCase } from '../data/cases';
import { PageHeader } from './PageHeader';
import { matchPinyinQuery } from '../utils/pinyin';
import { ExportCardModal } from './ExportCardModal';
import { 
  FileText, 
  Search, 
  Sparkles, 
  CheckCircle,
  Stethoscope,
  ShieldCheck,
  Award,
  ChevronRight,
  BookOpen,
  Layers,
  ChevronLeft,
  Calendar,
  User,
  Activity,
  HeartPulse,
  Syringe,
  HelpCircle,
  AlertCircle,
  Printer
} from 'lucide-react';

export const ClinicalCases: React.FC = () => {
  const [viewMode, setViewMode] = useState<'full' | 'deep'>('full');
  const [exportModalOpen, setExportModalOpen] = useState(false);
  
  // States for Deep Analysis Mode
  const [selectedDeepCase, setSelectedDeepCase] = useState<ClinicalCase>(clinicalCasesData[0]);
  const [deepCategory, setDeepCategory] = useState<string>('all');
  const [deepQuery, setDeepQuery] = useState('');

  // States for 1257 Full Cases Mode

  const [fullCategory, setFullCategory] = useState<string>('all');
  const [fullQuery, setFullQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMergedCase, setSelectedMergedCase] = useState<MergedCase | null>(allMergedCases[0] || null);
  const pageSize = 15;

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
  }, [deepCategory, deepQuery]);

  // Full Cases Filter
  const filteredFullCases = useMemo(() => {
    return allMergedCases.filter(c => {
      if (fullCategory !== 'all' && c.category !== fullCategory) return false;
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
  }, [fullCategory, fullQuery]);

  // Pagination for Full Cases
  const totalPages = Math.ceil(filteredFullCases.length / pageSize) || 1;
  const paginatedCases = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredFullCases.slice(start, start + pageSize);
  }, [filteredFullCases, currentPage]);

  const handleCategoryChange = (catId: string) => {
    setFullCategory(catId);
    setCurrentPage(1);
  };

  const handleQueryChange = (val: string) => {
    setFullQuery(val);
    setCurrentPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      
      {/* Unified Page Header */}
      <PageHeader
        icon={FileText}
        badgeText="名医医案智库"
        badgeSubtext="1257例结构化医案 · 佛州汉唐实录"
        title="倪海厦重症医案与临证心法全库"
        description="系统收录倪海厦先生于美国佛州汉唐中医诊所与《人纪》带教实战中的 1,257 例全量真实医案，诊断、病机、方剂剂量、针灸与转归全景结构化呈现。"
      />

      {/* Mode Switcher */}
      <div className="flex items-center justify-between flex-wrap gap-4 mb-6 bg-[#FAF7F2] p-2 rounded-2xl border border-[#D8C6A8]">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('full')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 ${
              viewMode === 'full'
                ? 'bg-[#A6281D] text-white shadow-xs'
                : 'text-[#6B5644] hover:bg-white/80'
            }`}
          >
            <Layers className="w-4 h-4" />
            1,257 例全量结构化医案库
          </button>
          <button
            onClick={() => setViewMode('deep')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 ${
              viewMode === 'deep'
                ? 'bg-[#A6281D] text-white shadow-xs'
                : 'text-[#6B5644] hover:bg-white/80'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            汉唐经典重案深度图解
          </button>
        </div>

        <div className="text-xs text-[#6B5644] font-medium px-2">
          {viewMode === 'full' 
            ? `共检索到 ${filteredFullCases.length} 例医案`
            : `收录 ${filteredDeepCases.length} 例深度专案`}
        </div>
      </div>

      {/* Mode 1: 1257 Full Structured Cases View */}
      {viewMode === 'full' && (
        <div className="space-y-6">
          {/* Category Filter & Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {fullCategories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                    fullCategory === cat.id
                      ? 'bg-[#A6281D] text-white font-bold shadow-xs'
                      : 'bg-white text-[#6B5644] border border-[#D8C6A8] hover:border-[#A6281D]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#6B5644]" />
              <input
                type="text"
                placeholder="搜索病名/方剂/病机/拼音 (如: 十枣汤、肝癌、HA)..."
                value={fullQuery}
                onChange={e => handleQueryChange(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-white rounded-xl border border-[#D8C6A8] text-xs sm:text-sm focus:outline-none focus:border-[#A6281D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Cases List (5 cols) */}
            <div className="lg:col-span-5 space-y-3">
              <div className="max-h-[680px] overflow-y-auto pr-1 space-y-2.5">
                {paginatedCases.length === 0 ? (
                  <div className="p-8 text-center bg-white rounded-2xl border border-[#D8C6A8] text-sm text-[#6B5644]">
                    未找到匹配的医案，请尝试更改搜索关键词。
                  </div>
                ) : (
                  paginatedCases.map(c => {
                    const isSelected = selectedMergedCase?.id === c.id;
                    return (
                      <div
                        key={c.id}
                        onClick={() => setSelectedMergedCase(c)}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-white border-[#A6281D] shadow-md ring-2 ring-[#b9382c]/20'
                            : 'bg-white/90 border-[#D8C6A8] hover:bg-white hover:border-[#A6281D]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                            #{c.id}
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            c.category === 'cancer' ? 'bg-rose-100 text-rose-800' :
                            c.category === 'cardiovascular' ? 'bg-amber-100 text-amber-800' :
                            c.category === 'internal' ? 'bg-blue-100 text-blue-800' :
                            c.category === 'autoimmune' ? 'bg-indigo-100 text-indigo-800' :
                            c.category === 'neurological' ? 'bg-purple-100 text-purple-800' :
                            c.category === 'metabolic' ? 'bg-teal-100 text-teal-800' :
                            'bg-stone-100 text-stone-700'
                          }`}>
                            {c.category === 'cancer' ? '肿瘤癌症' :
                             c.category === 'cardiovascular' ? '心脑血管' :
                             c.category === 'internal' ? '脏腑内科' :
                             c.category === 'autoimmune' ? '自身免疫' :
                             c.category === 'neurological' ? '神经精神' :
                             c.category === 'metabolic' ? '代谢疾病' : '全科门诊'}
                          </span>
                          {c.date && (
                            <span className="text-[10px] text-[#6B5644] font-mono">
                              {c.date}
                            </span>
                          )}
                        </div>

                        <h4 className="font-serif font-bold text-sm sm:text-base text-[#2A2016] mt-2">
                          {c.diagnosis || (c.pathology ? c.pathology.slice(0, 30) + '...' : `医案 #${c.id}`)}
                        </h4>

                        {c.patient && (
                          <p className="text-xs text-[#6B5644] mt-1 flex items-center gap-1">
                            <User className="w-3 h-3 text-[#A6281D]" /> {c.patient}
                          </p>
                        )}

                        {c.formula && (
                          <div className="mt-2 text-xs text-[#6B5644] line-clamp-1 bg-[#FAF7F2] px-2 py-1 rounded-lg border border-[#D8C6A8]/60">
                            <strong className="text-[#A6281D]">方：</strong>{c.formula}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-2 px-1 text-xs">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 rounded-lg border border-[#D8C6A8] bg-white text-[#6B5644] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#A6281D]"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 inline mr-1" /> 上一页
                  </button>
                  <span className="text-[#6B5644] font-mono">
                    第 {currentPage} / {totalPages} 页
                  </span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 rounded-lg border border-[#D8C6A8] bg-white text-[#6B5644] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#A6281D]"
                  >
                    下一页 <ChevronRight className="w-3.5 h-3.5 inline ml-1" />
                  </button>
                </div>
              )}
            </div>

            {/* Case Details (7 cols) */}
            <div className="lg:col-span-7">
              {selectedMergedCase ? (
                <div className="bg-white rounded-3xl border border-[#D8C6A8] p-6 sm:p-8 shadow-sm space-y-6">
                  {/* Header */}
                  <div className="border-b border-[#D8C6A8] pb-4 space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-50 text-[#A6281D] font-bold border border-rose-200">
                        医案记录 #{selectedMergedCase.id}
                      </span>
                      <div>
                      <button
                        onClick={() => setExportModalOpen(true)}
                        className="px-3 py-1 rounded-xl bg-white border border-[#D8C6A8] hover:border-[#A6281D] hover:text-[#A6281D] text-xs font-bold text-[#6B5644] flex items-center gap-1 shadow-2xs transition-all"
                      >
                        <Printer className="w-3.5 h-3.5 text-[#A6281D]" />
                        <span>古风宣纸卡片打印</span>
                      </button>
                    </div>
                    {selectedMergedCase.date && (
                        <span className="text-xs text-[#6B5644] flex items-center gap-1 font-mono">
                          <Calendar className="w-3.5 h-3.5 text-[#A6281D]" />
                          诊治日期：{selectedMergedCase.date}
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#2A2016]">
                      {selectedMergedCase.diagnosis || '临床辨证施治案'}
                    </h3>
                  </div>

                  {/* Patient & Background */}
                  <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#D8C6A8] space-y-2 text-xs sm:text-sm">
                    {selectedMergedCase.patient && (
                      <div>
                        <strong className="text-[#2A2016]">【患者情况】</strong>
                        <span className="text-[#6B5644] ml-1">{selectedMergedCase.patient}</span>
                      </div>
                    )}
                    {selectedMergedCase.westernBackground && (
                      <div>
                        <strong className="text-[#2A2016]">【西医诊断/病史】</strong>
                        <span className="text-[#6B5644] ml-1">{selectedMergedCase.westernBackground}</span>
                      </div>
                    )}
                  </div>

                  {/* Ni Pathogenesis */}
                  {selectedMergedCase.pathology && (
                    <div className="p-5 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-1.5">
                      <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                        <Stethoscope className="w-4 h-4 text-amber-700" />
                        中医关键病机与四诊分析
                      </div>
                      <p className="text-xs sm:text-sm text-amber-950 leading-relaxed font-sans">
                        {selectedMergedCase.pathology}
                      </p>
                    </div>
                  )}

                  {/* Formula & Dosage */}
                  {selectedMergedCase.formula && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#6B5644] uppercase flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <Activity className="w-3.5 h-3.5 text-[#A6281D]" /> 具体处方、剂量与治疗组成
                        </span>
                        <span className="text-[10px] text-[#A6281D] bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                          倪师临床化裁
                        </span>
                      </div>
                      <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#D8C6A8] text-xs sm:text-sm text-[#2A2016] leading-relaxed font-sans shadow-2xs">
                        <div className="font-serif font-bold text-base text-[#A6281D] mb-1">
                          {selectedMergedCase.formula.split(/[，,]/)[0]}
                        </div>
                        <div className="text-xs text-[#6B5644] leading-relaxed">
                          {selectedMergedCase.formula}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Acupuncture */}
                  {selectedMergedCase.acupuncture && selectedMergedCase.acupuncture !== '未提及' && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#6B5644] uppercase flex items-center gap-1">
                        <Syringe className="w-3.5 h-3.5 text-[#A6281D]" /> 配合针灸穴位方案
                      </div>
                      <div className="p-3 bg-indigo-50/60 rounded-2xl border border-indigo-200 text-xs sm:text-sm text-indigo-950">
                        {selectedMergedCase.acupuncture}
                      </div>
                    </div>
                  )}

                  {/* Outcome */}
                  {selectedMergedCase.outcome && (
                    <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs sm:text-sm text-emerald-950 space-y-1">
                      <div className="font-bold flex items-center gap-1 text-emerald-900">
                        <CheckCircle className="w-4 h-4 text-emerald-700" />
                        疗程转归与疗效
                      </div>
                      <p className="leading-relaxed font-sans">{selectedMergedCase.outcome}</p>
                    </div>
                  )}

                  {/* Lifestyle Advice & Insights */}
                  {(selectedMergedCase.insights || selectedMergedCase.lifestyleAdvice) && (
                    <div className="p-4 rounded-2xl bg-stone-100 text-stone-900 text-xs sm:text-sm border border-stone-200 space-y-2">
                      {selectedMergedCase.lifestyleAdvice && (
                        <div>
                          <strong className="text-stone-700">【生活医嘱】</strong>
                          <span className="ml-1 text-stone-800">{selectedMergedCase.lifestyleAdvice}</span>
                        </div>
                      )}
                      {selectedMergedCase.insights && (
                        <div>
                          <strong className="text-[#A6281D]">【倪师核心观点与心法】</strong>
                          <span className="ml-1 text-stone-800">{selectedMergedCase.insights}</span>
                        </div>
                      )}
                    </div>
                  )}

                </div>
              ) : (
                <div className="p-12 text-center bg-white rounded-3xl border border-[#D8C6A8] text-[#6B5644]">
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
          {/* Category Filter & Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {deepCategories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setDeepCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                    deepCategory === cat.id
                      ? 'bg-[#A6281D] text-white font-bold shadow-xs'
                      : 'bg-white text-[#6B5644] border border-[#D8C6A8] hover:border-[#A6281D]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#6B5644]" />
              <input
                type="text"
                placeholder="搜索医案/病名/首字母..."
                value={deepQuery}
                onChange={e => setDeepQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-white rounded-xl border border-[#D8C6A8] text-xs focus:outline-none focus:border-[#A6281D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Cases List (5 cols) */}
            <div className="lg:col-span-5 space-y-3 max-h-[640px] overflow-y-auto pr-1">
              {filteredDeepCases.map(c => {
                const isSelected = selectedDeepCase.id === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedDeepCase(c)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-white border-[#A6281D] shadow-md ring-2 ring-[#b9382c]/20'
                        : 'bg-white/80 border-[#D8C6A8] hover:bg-white hover:border-[#A6281D]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        c.category === '肿瘤癌症' ? 'bg-rose-100 text-rose-900' :
                        c.category === '心脑血管' ? 'bg-amber-100 text-amber-900' :
                        c.category === '代谢与坏疽' ? 'bg-purple-100 text-purple-900' :
                        c.category === '免疫与难治' ? 'bg-indigo-100 text-indigo-900' :
                        'bg-emerald-100 text-emerald-900'
                      }`}>
                        {c.category}
                      </span>
                      <span className="text-[10px] text-[#6B5644] font-serif truncate max-w-[160px]">
                        {c.source.split(' / ')[0]}
                      </span>
                    </div>

                    <h4 className="font-serif font-bold text-sm sm:text-base text-[#2A2016] mt-1.5">
                      {c.title}
                    </h4>

                    <p className="text-xs text-[#6B5644] mt-1 line-clamp-2">
                      {c.patient} {c.symptoms}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Right Column: Case Full Medical Record (7 cols) */}
            <div className="lg:col-span-7">
              <div className="bg-white rounded-3xl border border-[#D8C6A8] p-6 sm:p-8 shadow-sm space-y-6">
                
                {/* Case Header */}
                <div className="border-b border-[#D8C6A8] pb-5 space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-50 text-[#A6281D] font-bold border border-rose-200">
                      {selectedDeepCase.category} · 实录真案
                    </span>
                    <span className="text-xs text-[#6B5644] flex items-center gap-1 font-serif">
                      <BookOpen className="w-3.5 h-3.5 text-[#A6281D]" />
                      出处：{selectedDeepCase.source}
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#2A2016]">
                    {selectedDeepCase.title}
                  </h3>
                </div>

                {/* Patient & Symptoms */}
                <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#D8C6A8] space-y-2 text-xs sm:text-sm">
                  <div>
                    <strong className="text-[#2A2016]">【患者主诉】</strong>
                    <span className="text-[#6B5644] ml-1">{selectedDeepCase.patient}</span>
                  </div>
                  <div>
                    <strong className="text-[#2A2016]">【临床证候】</strong>
                    <span className="text-[#6B5644] ml-1">{selectedDeepCase.symptoms}</span>
                  </div>
                  <div>
                    <strong className="text-[#2A2016]">【四诊合参】</strong>
                    <span className="text-[#6B5644] ml-1">{selectedDeepCase.fourExams}</span>
                  </div>
                </div>

                {/* Ni Haisha Pathogenesis Analysis */}
                <div className="p-5 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-1.5">
                  <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <Stethoscope className="w-4 h-4 text-amber-700" />
                    倪师病机透视与辨证立方思路
                  </div>
                  <p className="text-xs sm:text-sm text-amber-950 leading-relaxed font-sans">
                    {selectedDeepCase.niPathogenesis}
                  </p>
                </div>

                {/* Prescription & Dosage */}
                <div>
                  <div className="text-xs font-bold text-[#6B5644] uppercase mb-2">经方处方与实战剂量</div>
                  <div className="flex flex-wrap gap-2 p-3 bg-[#FAF7F2] rounded-2xl border border-[#D8C6A8]">
                    {selectedDeepCase.prescription.map((herb, idx) => (
                      <span key={idx} className="px-3 py-1 rounded-xl bg-white border border-[#D8C6A8] text-xs font-medium text-[#2A2016]">
                        {herb.herb} <strong className="text-[#A6281D] font-sans">{herb.dose}</strong>
                      </span>
                    ))}
                  </div>
                  <div className="text-xs text-[#6B5644] mt-1.5 px-1">
                    <strong>用法调服：</strong>{selectedDeepCase.usage}
                  </div>
                </div>

                {/* Treatment Results & Turning Point */}
                <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs sm:text-sm text-emerald-950 space-y-1">
                  <div className="font-bold flex items-center gap-1 text-emerald-900">
                    <CheckCircle className="w-4 h-4 text-emerald-700" />
                    临证转归与疗效记录
                  </div>
                  <p className="leading-relaxed font-sans">{selectedDeepCase.results}</p>
                </div>

                {/* Key Clinical Insights */}
                <div className="p-4 rounded-2xl bg-stone-100 text-stone-900 text-xs sm:text-sm border border-stone-200">
                  <strong className="text-[#A6281D]">【倪师心法要诀】</strong>
                  <span className="ml-1 text-stone-800">{selectedDeepCase.keyInsights}</span>
                </div>

              </div>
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

