import React, { useState, useEffect } from 'react';
import { healthStandardsData, HealthQuestion } from '../data/healthCheck';
import { PageHeader } from './PageHeader';
import { 
  HeartPulse, 
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Activity,
  Bed,
  Utensils,
  Sun,
  Flame,
  Droplets,
  Award,
  Copy,
  Check,
  History
} from 'lucide-react';

const STEP_ICONS = [Bed, Utensils, Activity, Flame, Droplets, Sun];

interface HistoryRecord {
  date: string;
  score: number;
  level: string;
}

export const HealthAssessment: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<{ [qId: number]: number }>({});
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<HistoryRecord[]>(() => {
    try {
      const saved = localStorage.getItem('nihaixia_health_history');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  const totalQuestions = healthStandardsData.length;
  const currentQ = healthStandardsData[currentStep];

  const handleSelectOption = (qId: number, optionIdx: number) => {
    setSelectedOptions(prev => ({ ...prev, [qId]: optionIdx }));
  };

  const calculateTotalScore = () => {
    let total = 0;
    healthStandardsData.forEach(q => {
      const selectedIdx = selectedOptions[q.id];
      if (selectedIdx !== undefined && q.options[selectedIdx]) {
        total += q.options[selectedIdx].score;
      }
    });
    return total;
  };

  const totalScore = calculateTotalScore();
  const maxScore = totalQuestions * 2; // 12 points max

  const getEvaluation = (score: number) => {
    if (score >= 10) {
      return {
        level: '健康上吉 · 阴阳和合',
        badge: '上池之水 · 气化顺畅',
        color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
        barColor: 'bg-emerald-600',
        desc: '恭喜！您的心火与肾水循环顺畅，水火既济，阳密乃固。按照倪师物理医学标准，体内无阴实死血积聚之患，心力充盈，气血畅达。'
      };
    } else if (score >= 6) {
      return {
        level: '中焦虚寒 · 阳气受阻',
        badge: '水寒不化 · 阴阳失和',
        color: 'text-amber-700 bg-amber-50 border-amber-200',
        barColor: 'bg-amber-600',
        desc: '注意！您的身体已出现阳气不足或阴寒初凝之迹象（如手足不温、夜间易醒等）。心火未能充分下行加热小肠，属于亚健康至早期病变临界期。'
      };
    } else {
      return {
        level: '阴实初萌 · 极度虚寒',
        badge: '阴寒痼结 · 急需温阳',
        color: 'text-rose-700 bg-rose-50 border-rose-200',
        barColor: 'bg-rose-600',
        desc: '警惕！下焦冰冷，阳气严重亏虚，水湿废料滞留体内化为阴实之重症隐患。倪师常言：万病始于下焦寒，必须尽速温阳利水破阴实。'
      };
    }
  };

  const evalResult = getEvaluation(totalScore);

  const handleSubmit = () => {
    setSubmitted(true);
    const newRecord: HistoryRecord = {
      date: new Date().toLocaleDateString('zh-CN'),
      score: totalScore,
      level: evalResult.level
    };
    const updated = [newRecord, ...history].slice(0, 5);
    setHistory(updated);
    try {
      localStorage.setItem('nihaixia_health_history', JSON.stringify(updated));
    } catch (e) {}
  };

  const handleCopyReport = () => {
    const text = `【倪海厦六大健康金标准自检诊断书】\n评测日期：${new Date().toLocaleDateString()}\n总得分：${totalScore} / 12 分 (${evalResult.level})\n结论：${evalResult.desc}\n\n【六项评测明细】\n${healthStandardsData.map(q => {
      const optIdx = selectedOptions[q.id];
      const opt = optIdx !== undefined ? q.options[optIdx] : null;
      return `• ${q.title}：${opt ? opt.label : '未评测'}`;
    }).join('\n')}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <PageHeader
        icon={HeartPulse}
        badgeText="上医治未病"
        badgeSubtext="倪氏健康六大基线 · 自检体检单"
        title="倪海厦健康六大金标准自我评估系统"
        description="依倪海厦先生临床判定正常人之六大核心生理指标（睡眠/食欲/大便/小便/手足额温/阳反应），做自己最好的上医。"
      />

      {!submitted ? (
        <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-10 shadow-sm max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-between border-b border-[#E5DCD0] pb-4">
            <span className="text-xs font-bold text-[#b9382c]">
              第 {currentStep + 1} / {totalQuestions} 项：{currentQ.title}
            </span>
            <span className="text-xs text-[#7A6E65] font-mono">
              完成进度：{Math.round(((currentStep + 1) / totalQuestions) * 100)}%
            </span>
          </div>

          <div className="space-y-4">
            <h3 className="font-serif font-bold text-lg sm:text-xl text-[#2A2421]">
              {currentQ.title}
            </h3>
            <p className="text-xs sm:text-sm text-[#5A4F46] leading-relaxed">
              {currentQ.standard}
            </p>

            <div className="space-y-2.5 pt-2">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOptions[currentQ.id] === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => handleSelectOption(currentQ.id, idx)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-rose-50/60 border-[#b9382c] shadow-xs'
                        : 'bg-[#FAF8F5] border-[#E5DCD0] hover:bg-white'
                    }`}
                  >
                    <span className="text-xs sm:text-sm text-[#2A2421] font-medium">{opt.label}</span>
                    <span className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      isSelected ? 'border-[#b9382c] bg-[#b9382c] text-white' : 'border-[#D5C7B3]'
                    }`}>
                      {isSelected && <Check className="w-3 h-3" />}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-[#E5DCD0]">
            <button
              onClick={() => setCurrentStep(s => Math.max(0, s - 1))}
              disabled={currentStep === 0}
              className="px-4 py-2 rounded-xl border border-[#E5DCD0] text-xs font-bold text-[#5A4F46] disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4 inline mr-1" /> 上一项
            </button>

            {currentStep < totalQuestions - 1 ? (
              <button
                onClick={() => setCurrentStep(s => s + 1)}
                disabled={selectedOptions[currentQ.id] === undefined}
                className="px-5 py-2 rounded-xl bg-[#b9382c] text-white text-xs font-bold disabled:opacity-40"
              >
                下一项 <ChevronRight className="w-4 h-4 inline ml-1" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={selectedOptions[currentQ.id] === undefined}
                className="px-6 py-2 rounded-xl bg-[#b9382c] text-white text-xs font-bold shadow-xs hover:bg-[#a12f24]"
              >
                提交生成评估报告
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-8 max-w-4xl mx-auto">
          
          {/* Result Card */}
          <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-10 shadow-sm space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[#E5DCD0] pb-4">
              <div>
                <span className={`text-xs px-3 py-1 rounded-full font-bold border ${evalResult.color}`}>
                  {evalResult.badge}
                </span>
                <h3 className="font-serif font-bold text-2xl sm:text-3xl text-[#2A2421] mt-2">
                  评估等级：{evalResult.level}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyReport}
                  className="px-4 py-2 rounded-xl border border-[#E5DCD0] bg-[#FAF8F5] text-xs font-bold text-[#5A4F46] hover:border-[#b9382c] hover:text-[#b9382c] flex items-center gap-1.5 transition-all shadow-2xs"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">已复制诊断书</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>复制体检书</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setCurrentStep(0);
                    setSelectedOptions({});
                  }}
                  className="p-2 rounded-xl border border-[#E5DCD0] bg-[#FAF8F5] text-[#5A4F46] hover:text-[#b9382c]"
                  title="重新自测"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E5DCD0] space-y-2">
              <div className="text-xs font-bold text-[#7A6E65] uppercase">【倪师物理医学评语】</div>
              <p className="text-xs sm:text-sm text-[#2A2421] leading-relaxed font-sans">{evalResult.desc}</p>
            </div>

            {/* Breakdown List */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-[#7A6E65] uppercase">六大指标测评明细</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {healthStandardsData.map(q => {
                  const optIdx = selectedOptions[q.id];
                  const opt = optIdx !== undefined ? q.options[optIdx] : null;
                  return (
                    <div key={q.id} className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#E5DCD0] space-y-1">
                      <div className="text-xs font-bold text-[#b9382c]">{q.title}</div>
                      <div className="text-xs text-[#2A2421]">{opt?.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* History Trend */}
          {history.length > 0 && (
            <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 shadow-sm space-y-3">
              <h4 className="font-serif font-bold text-base text-[#2A2421] flex items-center gap-1.5">
                <History className="w-4 h-4 text-[#b9382c]" /> 历史自测记录与健康趋势
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {history.map((h, idx) => (
                  <div key={idx} className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E5DCD0] text-xs space-y-0.5">
                    <div className="text-[#7A6E65] font-mono">{h.date}</div>
                    <div className="font-bold text-[#2A2421]">得分：{h.score} / 12 分</div>
                    <div className="text-[11px] text-[#b9382c]">{h.level}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
