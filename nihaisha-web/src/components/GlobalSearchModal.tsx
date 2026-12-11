import React, { useState } from 'react';
import { formulasData } from '../data/formulas';
import { hantangData } from '../data/hantangFormulas';
import { acupunctureData } from '../data/acupuncture';
import { hexagramsData } from '../data/hexagrams';
import { clinicalCasesData, allMergedCases } from '../data/cases';
import { booksData } from '../data/books';
import { matchPinyinQuery } from '../utils/pinyin';
import { 
  Search, 
  X, 
  FlaskConical, 
  Pill, 
  Activity, 
  Compass, 
  FileText, 
  ChevronRight,
  Sparkles,
  BookOpen
} from 'lucide-react';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const q = query.trim();

  const matchedFormulas = q ? formulasData.filter(f => 
    matchPinyinQuery(f.name, q) || matchPinyinQuery(f.indications, q)
  ).slice(0, 3) : [];

  const matchedHanTang = q ? hantangData.filter(h => 
    matchPinyinQuery(h.code, q) || matchPinyinQuery(h.name, q) || matchPinyinQuery(h.indications, q)
  ).slice(0, 3) : [];

  const matchedAcu = q ? acupunctureData.filter(a => 
    matchPinyinQuery(a.name, q) || matchPinyinQuery(a.indications, q)
  ).slice(0, 3) : [];

  const matchedCases = q ? allMergedCases.filter(c => 
    matchPinyinQuery(c.diagnosis, q) || matchPinyinQuery(c.formula, q) || matchPinyinQuery(c.pathology, q) || matchPinyinQuery(c.patient, q)
  ).slice(0, 3) : [];

  const matchedBooks = q ? booksData.filter(b => 
    matchPinyinQuery(b.title, q) || matchPinyinQuery(b.desc, q) || matchPinyinQuery(b.subtitle, q)
  ).slice(0, 2) : [];

  const totalMatches = matchedFormulas.length + matchedHanTang.length + matchedAcu.length + matchedCases.length + matchedBooks.length;


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-[#E5DCD0] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Search Input Bar */}
        <div className="p-4 sm:p-5 border-b border-[#E5DCD0] flex items-center gap-3 bg-[#FAF8F5]">
          <Search className="w-5 h-5 text-[#b9382c] shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="全库全局检索 (支持方名、拼音、首字母如: GZT、HT48、足三里)..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm sm:text-base text-[#2A2421] placeholder-[#7A6E65] focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-[#EAE3D6] text-[#7A6E65]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results List */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {!query ? (
            <div className="py-12 text-center text-xs text-[#7A6E65] space-y-2">
              <Sparkles className="w-6 h-6 text-[#b9382c] mx-auto opacity-70" />
              <p>输入经方、汉唐方剂代号、穴位名称或疾病症候进行全局速查</p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                {['桂枝汤 (GZT)', 'HT-48 脑瘤丸', '足三里 (ZSL)', '干姜附子', '胸痹心痛', '乾为天'].map(k => (
                  <span
                    key={k}
                    onClick={() => setQuery(k.split(' ')[0])}
                    className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E5DCD0] text-[11px] cursor-pointer hover:border-[#b9382c]"
                  >
                    {k}
                  </span>
                ))}
              </div>
            </div>
          ) : totalMatches === 0 ? (
            <div className="py-12 text-center text-xs text-[#7A6E65]">
              未检索到与 “{query}” 相关的经方或穴位条目
            </div>
          ) : (
            <>
              {/* Matched Formulas */}
              {matchedFormulas.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#7A6E65] flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5 text-[#b9382c]" /> 伤寒金匮经方
                  </div>
                  {matchedFormulas.map(f => (
                    <div
                      key={f.id}
                      onClick={() => {
                        onNavigate('matcher');
                        onClose();
                      }}
                      className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E5DCD0] hover:border-[#b9382c] cursor-pointer flex items-center justify-between"
                    >
                      <div>
                        <div className="font-serif font-bold text-sm text-[#2A2421]">{f.name}</div>
                        <div className="text-xs text-[#7A6E65] line-clamp-1 mt-0.5">{f.indications}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#7A6E65]" />
                    </div>
                  ))}
                </div>
              )}

              {/* Matched HanTang */}
              {matchedHanTang.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#7A6E65] flex items-center gap-1.5">
                    <Pill className="w-3.5 h-3.5 text-purple-700" /> 汉唐方剂 (HT系列)
                  </div>
                  {matchedHanTang.map(h => (
                    <div
                      key={h.code}
                      onClick={() => {
                        onNavigate('hantang');
                        onClose();
                      }}
                      className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E5DCD0] hover:border-purple-600 cursor-pointer flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-serif font-bold text-sm text-[#2A2421]">{h.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-100 text-purple-900 font-bold">{h.code}</span>
                        </div>
                        <div className="text-xs text-[#7A6E65] line-clamp-1 mt-0.5">{h.indications}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#7A6E65]" />
                    </div>
                  ))}
                </div>
              )}

              {/* Matched Acupoints */}
              {matchedAcu.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#7A6E65] flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-700" /> 针灸核心穴位
                  </div>
                  {matchedAcu.map(a => (
                    <div
                      key={a.name}
                      onClick={() => {
                        onNavigate('acupuncture');
                        onClose();
                      }}
                      className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E5DCD0] hover:border-emerald-600 cursor-pointer flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-serif font-bold text-sm text-[#2A2421]">{a.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900">{a.meridian}</span>
                        </div>
                        <div className="text-xs text-[#7A6E65] line-clamp-1 mt-0.5">{a.indications}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#7A6E65]" />
                    </div>
                  ))}
                </div>
              )}

              {/* Matched Cases */}
              {matchedCases.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#7A6E65] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#b9382c]" /> 1,257 医案库条目
                  </div>
                  {matchedCases.map(c => (
                    <div
                      key={c.id}
                      onClick={() => {
                        onNavigate('cases');
                        onClose();
                      }}
                      className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E5DCD0] hover:border-[#b9382c] cursor-pointer flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-stone-200 text-stone-700">#{c.id}</span>
                          <span className="font-serif font-bold text-sm text-[#2A2421]">{c.diagnosis || '临床辨证施治'}</span>
                          {c.patient && <span className="text-xs text-[#7A6E65]">({c.patient})</span>}
                        </div>
                        <div className="text-xs text-[#7A6E65] line-clamp-1 mt-0.5">{c.formula || c.pathology}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#7A6E65]" />
                    </div>
                  ))}
                </div>
              )}

              {/* Matched Books */}
              {matchedBooks.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#7A6E65] flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-blue-700" /> 典籍与专论讲义
                  </div>
                  {matchedBooks.map(b => (
                    <div
                      key={b.id}
                      onClick={() => {
                        onNavigate('reader');
                        onClose();
                      }}
                      className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E5DCD0] hover:border-blue-600 cursor-pointer flex items-center justify-between"
                    >
                      <div>
                        <div className="font-serif font-bold text-sm text-[#2A2421]">{b.title}</div>
                        <div className="text-xs text-[#7A6E65] line-clamp-1 mt-0.5">{b.subtitle}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#7A6E65]" />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#FAF7F2] border-t border-[#E5DCD0] text-[11px] text-[#7A6E65] text-center">
          按 ESC 键或点击外部即可关闭检索弹窗
        </div>

      </div>
    </div>
  );
};
