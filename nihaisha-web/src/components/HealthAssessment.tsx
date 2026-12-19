import React, { useState } from 'react';
import { healthStandardsData } from '../data/healthCheck';
import { resolveVerifiedFormulas } from '../data/acupointShanghan';
import { PageHeader } from './PageHeader';
import { ReferenceTarget } from './ReferenceDrawer';
import { TabId } from '../utils/navigation';
import {
  pinFindingToCase,
  getClinicalCaseDraft,
  updateClinicalCaseDraft,
} from '../utils/clinicalCaseSession';
import {
  HeartPulse,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  History,
  ArrowUpRight,
  Sparkles,
  Compass,
  ClipboardPlus,
} from 'lucide-react';

interface HealthAssessmentProps {
  onOpenReference?: (target: ReferenceTarget) => void;
  onNavigate?: (tab: TabId, itemId?: string) => void;
}

interface HistoryRecord {
  date: string;
  score: number;
  level: string;
  scores?: number[];
}

interface TargetedGuidance {
  meridian: string;
  formulas: string[];
  acupoints: string[];
  actionNote: string;
}

const SHORT_AXIS_LABELS = ['睡眠安和', '胃口消化', '大便顺畅', '手足温寒', '口渴气化', '阳应/冲任'];

// Option-level targeted pathology -> meridian, verified formulas, and verified acupoints
const OPTION_GUIDANCE_MAP: Record<string, TargetedGuidance> = {
  // Q1 睡眠
  '1-1': {
    meridian: '足厥阴肝经（丑时 1–3 点）',
    formulas: ['小柴胡汤', '柴胡加龙骨牡蛎汤'],
    acupoints: ['太冲', '期门', '阳陵泉'],
    actionNote: '晚间 23 点前务必入睡以助血归于肝，睡前可按揉太冲、行间疏泄肝郁。',
  },
  '1-2': {
    meridian: '手太阴肺经（寅时 3–5 点）',
    formulas: ['小青龙汤', '麻黄汤'],
    acupoints: ['太渊', '肺俞', '尺泽'],
    actionNote: '忌寒凉冷饮伤肺气，寅时醒来伴胸闷咳嗽者当重视温化寒饮、宣降肺气。',
  },
  '1-3': {
    meridian: '手少阴心经 · 阳明胃腑',
    formulas: ['黄连阿胶汤', '半夏泻心汤'],
    acupoints: ['神门', '内关', '照海'],
    actionNote: '晚餐宜清淡七分饱，睡前温水泡脚并轻揉涌泉、神门以引心火下交肾水。',
  },
  // Q2 胃口
  '2-1': {
    meridian: '足太阴脾经 · 足阳明胃经',
    formulas: ['理中汤 (人参汤)', '半夏泻心汤'],
    acupoints: ['足三里', '中脘', '公孙'],
    actionNote: '晨起空腹饮温热生姜红枣水，忌早餐食用冰牛奶生果，可温灸中脘与足三里。',
  },
  '2-2': {
    meridian: '足阳明胃经（中消胃热）',
    formulas: ['白虎加人参汤', '调胃承气汤'],
    acupoints: ['内庭', '足三里', '曲池'],
    actionNote: '忌辛辣烧烤甜腻，宜清胃热而生津液，慎防脾胃阴津暗耗。',
  },
  '2-3': {
    meridian: '中焦升降枢机（脾胃气滞）',
    formulas: ['半夏泻心汤', '桂枝加芍药汤'],
    acupoints: ['中脘', '内关', '足三里'],
    actionNote: '细嚼慢咽、餐后缓行百步，点按公孙配内关以畅通胃心胸气机。',
  },
  // Q3 大便
  '3-1': {
    meridian: '手阳明大肠经（卯时 5–7 点）',
    formulas: ['麻子仁丸', '小承气汤', '大承气汤'],
    acupoints: ['天枢', '支沟', '上巨虚'],
    actionNote: '区分热秘（口渴腹胀拒按）与寒秘（手足冰凉无便意），按揉天枢、支沟助肠腑传导。',
  },
  '3-2': {
    meridian: '足太阴脾经 · 足少阴肾经',
    formulas: ['理中汤 (人参汤)', '四逆汤'],
    acupoints: ['神阙', '关元', '足三里'],
    actionNote: '严戒生冷瓜果冷饮，神阙隔盐隔姜温灸配合关元灸最能振奋脾肾命火。',
  },
  // Q4 手足温寒
  '4-1': {
    meridian: '手少阴心阳 · 足厥阴肝脉',
    formulas: ['当归四逆汤', '四逆汤', '真武汤'],
    acupoints: ['关元', '涌泉', '命门'],
    actionNote: '每晚温水泡脚至微汗，坚持温灸关元、命门以助心阳下行温煦四肢末梢。',
  },
  '4-2': {
    meridian: '少阴心肾水火失济',
    formulas: ['黄连阿胶汤', '温经汤'],
    acupoints: ['太溪', '涌泉', '复溜'],
    actionNote: '忌熬夜耗阴与盲目大寒清火，当辨明阴虚内热或真寒假热，滋水引火归元。',
  },
  // Q5 口渴气化
  '5-1': {
    meridian: '阳明气分 · 太阳蓄水',
    formulas: ['白虎加人参汤', '五苓散'],
    acupoints: ['曲池', '合谷', '太溪'],
    actionNote: '改冰饮为小口温饮，若渴饮水入即吐或小便不利当从三焦水液气化调治。',
  },
  '5-2': {
    meridian: '三焦水饮 · 肾阳气化',
    formulas: ['真武汤', '苓桂术甘汤', '五苓散'],
    acupoints: ['水分', '阴陵泉', '关元'],
    actionNote: '不渴乃体内已有宿饮寒湿停聚之象，宜温阳化饮、灸水分与阴陵泉以利水湿。',
  },
  // Q6 阳应/冲任
  '6-1': {
    meridian: '足少阴肾经 · 任冲胞宫',
    formulas: ['温经汤', '桂枝茯苓丸', '四逆汤'],
    acupoints: ['关元', '三阴交', '命门'],
    actionNote: '下焦虚寒或瘀血积聚者严禁经期受凉冷饮，温灸关元配三阴交、血海暖宫化瘀。',
  },
  '6-2': {
    meridian: '足厥阴肝经 · 阳明胃脉',
    formulas: ['小柴胡汤', '温经汤'],
    acupoints: ['期门', '太冲', '三阴交'],
    actionNote: '舒畅情志、强心阳以助经血顺畅下行，可轻柔按揉太冲、足临泣疏泄肝胆郁结。',
  },
};

const HealthRadarChart: React.FC<{
  currentScores: number[];
  previousScores?: number[];
}> = ({ currentScores, previousScores }) => {
  const cx = 140;
  const cy = 128;
  const maxR = 82;

  const getPoint = (axisIdx: number, value: number) => {
    const angle = (-90 + axisIdx * 60) * (Math.PI / 180);
    const r = (value / 2) * maxR;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    };
  };

  const buildPolygon = (vals: number[]) =>
    vals
      .map((v, idx) => {
        const pt = getPoint(idx, Math.max(0.22, v));
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <div className="bronze-plate border border-[var(--card-border)] p-3 space-y-2">
      <div className="flex items-center justify-between text-[11px] font-serif">
        <span className="font-bold text-[var(--text-main)]">六维阴阳气化雷达图</span>
        <div className="flex items-center gap-2.5 text-[10px] text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-[var(--accent-solid)] inline-block" />
            <span>本次</span>
          </span>
          {previousScores && previousScores.length === 6 && (
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-0.5 border-t border-dashed border-[var(--jade)] inline-block" />
              <span>上次</span>
            </span>
          )}
        </div>
      </div>

      <svg
        viewBox="0 0 280 256"
        role="img"
        aria-label="倪海厦健康六大金标准雷达图"
        className="w-full max-w-[280px] mx-auto h-auto block select-none"
      >
        <rect x="0" y="0" width="280" height="256" fill="var(--plate-bg-inner)" />

        {/* Concentric Hexagons (Level 1 = Suboptimal, Level 2 = Perfect Standard) */}
        {[0.5, 1, 1.5, 2].map(level => (
          <polygon
            key={level}
            points={Array.from({ length: 6 }, (_, i) => {
              const p = getPoint(i, level);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(' ')}
            fill="none"
            stroke="var(--bronze-detail)"
            strokeWidth={level === 2 ? '1.1' : '0.6'}
            strokeDasharray={level === 1 ? '3 2' : undefined}
            opacity={level === 2 ? 0.75 : 0.4}
          />
        ))}

        {/* Radial Axes & Axis Labels */}
        {SHORT_AXIS_LABELS.map((label, idx) => {
          const outer = getPoint(idx, 2);
          const lbl = getPoint(idx, 2.48);
          const val = currentScores[idx] ?? 0;
          return (
            <g key={label}>
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="var(--bronze-detail)"
                strokeWidth="0.65"
                opacity="0.45"
              />
              <text
                x={lbl.x}
                y={lbl.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="10"
                fontFamily="serif"
                fontWeight={val < 2 ? '700' : '500'}
                fill={val === 0 ? 'var(--meridian-cinnabar)' : val === 1 ? 'var(--meridian-ochre)' : 'var(--plate-ink)'}
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Previous Record Comparison Polygon */}
        {previousScores && previousScores.length === 6 && (
          <polygon
            points={buildPolygon(previousScores)}
            fill="var(--meridian-jade)"
            fillOpacity="0.08"
            stroke="var(--meridian-jade)"
            strokeWidth="1.2"
            strokeDasharray="3.5 2.5"
          />
        )}

        {/* Current Assessment Polygon */}
        <polygon
          points={buildPolygon(currentScores)}
          fill="var(--meridian-cinnabar)"
          fillOpacity="0.18"
          stroke="var(--meridian-cinnabar)"
          strokeWidth="1.8"
        />

        {/* Data Vertex Dots */}
        {currentScores.map((val, idx) => {
          const pt = getPoint(idx, Math.max(0.22, val));
          return (
            <circle
              key={idx}
              cx={pt.x}
              cy={pt.y}
              r="3.2"
              fill={val === 2 ? 'var(--meridian-jade)' : 'var(--meridian-cinnabar)'}
              stroke="var(--plate-bg-inner)"
              strokeWidth="1"
            />
          );
        })}
      </svg>
    </div>
  );
};

export const HealthAssessment: React.FC<HealthAssessmentProps> = ({
  onOpenReference,
  onNavigate,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<{ [qId: number]: number }>({});
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pinnedReport, setPinnedReport] = useState(false);
  const [pinnedItemId, setPinnedItemId] = useState<number | null>(null);
  const [history, setHistory] = useState<HistoryRecord[]>(() => {
    try {
      const saved = localStorage.getItem('nihaixia_health_history');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  const totalQuestions = healthStandardsData.length;
  const currentQ = healthStandardsData[currentStep];

  const handleSelectOption = (qId: number, optionIdx: number) => {
    setSelectedOptions(prev => ({ ...prev, [qId]: optionIdx }));
  };

  const currentScores = healthStandardsData.map(q => {
    const selectedIdx = selectedOptions[q.id];
    return selectedIdx !== undefined && q.options[selectedIdx] ? q.options[selectedIdx].score : 0;
  });

  const totalScore = currentScores.reduce((acc, s) => acc + s, 0);
  const maxScore = totalQuestions * 2;
  const answeredCount = Object.keys(selectedOptions).length;

  const getEvaluation = (score: number) => {
    if (score >= 10) {
      return {
        level: '健康上吉 · 阴阳和合',
        badge: '上池之水 · 气化顺畅',
        toneClass: 'text-[var(--jade)] border-[var(--jade-border)]',
        desc: '恭喜！您的心火与肾水循环顺畅，水火既济，阳密乃固。按照倪师物理医学标准，体内无阴实死血积聚之患，心力充盈，气血畅达。',
      };
    } else if (score >= 6) {
      return {
        level: '中焦虚寒 · 阳气受阻',
        badge: '水寒不化 · 阴阳失和',
        toneClass: 'text-[var(--gold)] border-[var(--gold-border)]',
        desc: '注意！您的身体已出现阳气不足或阴寒初凝之迹象（如手足不温、夜间易醒等）。心火未能充分下行加热小肠，属于亚健康至早期病变临界期，宜早依下方失分项靶向调摄。',
      };
    } else {
      return {
        level: '阴实初萌 · 极度虚寒',
        badge: '阴寒痼结 · 急需温阳',
        toneClass: 'text-[var(--accent)] border-[var(--accent-border)]',
        desc: '警惕！下焦冰冷，阳气严重亏虚，水湿废料滞留体内化为阴实之隐患。倪师常言：万病始于下焦寒，请结合下方失分项经络与经方参考尽早调理，重症请及时面诊专业经方中医。',
      };
    }
  };

  const evalResult = getEvaluation(totalScore);

  const deficientItems = healthStandardsData
    .map(q => {
      const optIdx = selectedOptions[q.id];
      const opt = optIdx !== undefined ? q.options[optIdx] : null;
      if (!opt || opt.score >= 2) return null;
      const guidance = OPTION_GUIDANCE_MAP[`${q.id}-${optIdx}`];
      return { q, opt, optIdx, guidance };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const handleSubmit = () => {
    setSubmitted(true);
    const newRecord: HistoryRecord = {
      date: new Date().toLocaleDateString('zh-CN'),
      score: totalScore,
      level: evalResult.level,
      scores: currentScores,
    };
    const updated = [newRecord, ...history].slice(0, 6);
    setHistory(updated);
    try {
      localStorage.setItem('nihaixia_health_history', JSON.stringify(updated));
    } catch {}
  };

  const handleCopyReport = () => {
    const text = `【倪海厦六大健康金标准自检诊断书】\n评测日期：${new Date().toLocaleDateString()}\n总得分：${totalScore} / ${maxScore} 分 (${evalResult.level})\n结论：${evalResult.desc}\n\n【六项评测明细】\n${healthStandardsData
      .map(q => {
        const optIdx = selectedOptions[q.id];
        const opt = optIdx !== undefined ? q.options[optIdx] : null;
        return `• ${q.title}：${opt ? `${opt.label}（${opt.score}/2分）` : '未评测'}`;
      })
      .join('\n')}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePinReportToCase = () => {
    pinFindingToCase({
      id: `health-summary-${totalScore}`,
      category: 'symptom',
      title: `六大金标准自测：${totalScore}/${maxScore}分 · ${evalResult.level}`,
      summary: evalResult.desc,
    });
    for (const item of deficientItems) {
      const axisIdx = healthStandardsData.findIndex(q => q.id === item.q.id);
      const axisName = SHORT_AXIS_LABELS[axisIdx] || item.q.title;
      pinFindingToCase({
        id: `health-deficient-${item.q.id}-${item.optIdx}`,
        category: 'symptom',
        title: `自测异常 · ${axisName}（${item.opt.score}/2分）`,
        summary: `${item.opt.label}。${item.opt.analysis}`,
      });
    }
    const currentDraft = getClinicalCaseDraft();
    if (!currentDraft.chiefComplaint.trim() && deficientItems.length > 0) {
      updateClinicalCaseDraft({
        chiefComplaint: deficientItems.map(d => d.opt.label).join('；'),
      });
    }
    setPinnedReport(true);
    setTimeout(() => setPinnedReport(false), 2000);
  };

  const handlePinDeficientItem = (qId: number, title: string, optLabel: string, analysis: string, score: number, optIdx: number) => {
    pinFindingToCase({
      id: `health-deficient-${qId}-${optIdx}`,
      category: 'symptom',
      title: `自测异常 · ${title}（${score}/2分）`,
      summary: `${optLabel}。${analysis}`,
    });
    setPinnedItemId(qId);
    setTimeout(() => {
      setPinnedItemId(prev => (prev === qId ? null : prev));
    }, 1800);
  };

  const previousScores = history.length >= 2 ? history[1].scores : undefined;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <PageHeader
        icon={HeartPulse}
        badgeText="临证案台 · 上医治未病"
        badgeSubtext="倪氏健康六大基线 · 雷达辨证与靶向浮笺"
        title="倪海厦健康六大金标准自检笺"
        description="依倪海厦先生临床判定正常人之六大核心生理指标（睡眠、胃口、大便、手足温寒、口渴、阳应/经期）逐项自核，生成六维阴阳雷达图与失分项经络经方靶向参考。"
      />

      {!submitted ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Hairlined 6-Standard Index */}
          <aside className="lg:col-span-4 lg:border-r lg:border-[var(--card-border)] lg:pr-6">
            <div className="flex items-center justify-between pb-2.5 border-b border-[var(--card-border)] text-xs text-[var(--text-muted)]">
              <span className="font-serif font-bold text-[var(--text-main)]">六大基线目</span>
              <span className="font-mono tabular-nums">
                已填 {answeredCount} / {totalQuestions}
              </span>
            </div>

            <div className="divide-y divide-[var(--card-border-subtle)]">
              {healthStandardsData.map((q, idx) => {
                const active = idx === currentStep;
                const answered = selectedOptions[q.id] !== undefined;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentStep(idx)}
                    className={`w-full text-left py-3 pl-3 pr-2 transition-colors flex items-center justify-between gap-2 ${
                      active
                        ? 'border-l-2 border-[var(--accent)] bg-[var(--bg-surface-soft)]'
                        : 'border-l-2 border-transparent hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono tabular-nums text-[var(--text-subtle)]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`font-serif text-sm truncate ${
                            active ? 'font-bold text-[var(--accent)]' : 'font-medium text-[var(--text-main)]'
                          }`}
                        >
                          {q.title}
                        </span>
                      </div>
                    </div>
                    {answered && (
                      <span className="shrink-0 w-4 h-4 border border-[var(--jade-border)] text-[var(--jade)] inline-flex items-center justify-center">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Song Assessment Sheet */}
          <div className="lg:col-span-8 song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-6">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[var(--text-subtle)] opacity-60 select-none pointer-events-none"
            >
              健康六标准自检笺
            </div>

            <div className="flex items-center justify-between border-b border-[var(--card-border-subtle)] pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="vermilion-stamp px-1.5 py-0.5 text-[11px] font-mono tabular-nums">
                  {String(currentStep + 1).padStart(2, '0')}
                </span>
                <span className="text-xs font-serif font-bold text-[var(--accent)]">
                  第 {currentStep + 1} / {totalQuestions} 项
                </span>
              </div>
              <span className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
                进度 {Math.round(((currentStep + 1) / totalQuestions) * 100)}%
              </span>
            </div>

            <div className="space-y-4">
              <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] tracking-tight leading-snug">
                {currentQ.title}
              </h3>
              <p className="song-marginalia-note text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-relaxed">
                {currentQ.standard}
              </p>

              <div className="divide-y divide-[var(--card-border-subtle)] border-y border-[var(--card-border)] pt-1">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = selectedOptions[currentQ.id] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectOption(currentQ.id, idx)}
                      className={`w-full text-left py-3.5 px-3.5 transition-colors flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'border-l-2 border-[var(--accent)] bg-[var(--bg-surface-soft)] text-[var(--text-main)]'
                          : 'border-l-2 border-transparent hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)]'
                      }`}
                    >
                      <span className="text-xs sm:text-sm font-serif leading-relaxed">
                        {opt.label}
                      </span>
                      <span
                        className={`w-4 h-4 shrink-0 border flex items-center justify-center ${
                          isSelected
                            ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                            : 'border-[var(--card-border)]'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3">
              <button
                type="button"
                onClick={() => setCurrentStep(s => Math.max(0, s - 1))}
                disabled={currentStep === 0}
                className="px-4 py-2 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs font-serif text-[var(--text-main)] disabled:opacity-40 inline-flex items-center gap-1 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>上一项</span>
              </button>

              {currentStep < totalQuestions - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep(s => s + 1)}
                  disabled={selectedOptions[currentQ.id] === undefined}
                  className="px-5 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold disabled:opacity-40 inline-flex items-center gap-1 transition-colors"
                >
                  <span>下一项</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={answeredCount < totalQuestions}
                  className="px-6 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold disabled:opacity-40 transition-colors"
                >
                  生成物理医学自检书
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8 max-w-5xl mx-auto">
          {/* Song-Edition Diagnosis Dossier + 6-Axis Radar */}
          <div className="song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-6">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[var(--text-subtle)] opacity-60 select-none pointer-events-none"
            >
              倪氏六标准诊断书
            </div>

            <div className="flex items-start justify-between flex-wrap gap-4 border-b border-[var(--card-border-subtle)] pb-5">
              <div className="space-y-2">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className={`px-2 py-0.5 border text-xs font-serif font-bold ${evalResult.toneClass}`}>
                    {evalResult.badge}
                  </span>
                  <span className="vermilion-stamp font-mono tabular-nums">
                    {totalScore} / {maxScore} 分
                  </span>
                </div>
                <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] tracking-tight leading-snug">
                  {evalResult.level}
                </h3>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handlePinReportToCase}
                  className="px-3.5 py-2 border border-[var(--accent-border)] bg-[var(--accent-light)] hover:bg-[var(--accent-solid)] text-xs font-serif font-bold text-[var(--accent)] hover:text-[var(--accent-on-solid)] inline-flex items-center gap-1.5 transition-colors"
                >
                  {pinnedReport ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>已收入案笺</span>
                    </>
                  ) : (
                    <>
                      <ClipboardPlus className="w-3.5 h-3.5" />
                      <span>全部体征加入案笺</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCopyReport}
                  className="px-3.5 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif text-[var(--text-main)] hover:border-[var(--accent)] inline-flex items-center gap-1.5 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--jade)]" />
                      <span className="text-[var(--jade)] font-semibold">已复制诊断书</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>复制诊断书</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setCurrentStep(0);
                    setSelectedOptions({});
                  }}
                  className="p-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                  title="重新自测"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Radar + Summary Split */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5">
                <HealthRadarChart
                  currentScores={currentScores}
                  previousScores={previousScores}
                />
              </div>

              <div className="md:col-span-7 space-y-4">
                <div className="song-marginalia-note space-y-1.5">
                  <div className="text-xs font-serif font-bold text-[var(--accent)]">倪师物理医学总评</div>
                  <p className="text-sm font-serif text-[var(--text-main)] leading-relaxed">{evalResult.desc}</p>
                </div>

                {/* Six-Item Score Matrix */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {healthStandardsData.map((q, idx) => {
                    const optIdx = selectedOptions[q.id];
                    const opt = optIdx !== undefined ? q.options[optIdx] : null;
                    const score = opt?.score ?? 0;
                    return (
                      <div
                        key={q.id}
                        className="pb-2.5 border-b border-[var(--card-border-subtle)] space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 font-serif">
                          <span className="font-bold text-[var(--text-main)]">
                            <span className="font-mono text-[var(--text-subtle)] mr-1.5">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            {SHORT_AXIS_LABELS[idx]}
                          </span>
                          <span
                            className={`font-mono font-bold ${
                              score === 2
                                ? 'text-[var(--jade)]'
                                : score === 1
                                ? 'text-[var(--gold)]'
                                : 'text-[var(--accent)]'
                            }`}
                          >
                            {score} / 2
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--text-muted)] leading-relaxed line-clamp-2">
                          {opt?.analysis || '未填选'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Targeted Deficient-Item Clinical Action Cards (失分项靶向调理笺) */}
          {deficientItems.length > 0 && (
            <section className="song-sheet p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--card-border-subtle)] pb-3.5">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--accent)]" />
                  <h4 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)]">
                    失分项靶向经络与经方自查笺（共 {deficientItems.length} 项待调摄）
                  </h4>
                </div>
                <span className="text-[11px] font-serif text-[var(--text-subtle)]">
                  点击经方或穴位即刻展开朱批浮笺
                </span>
              </div>

              <div className="space-y-4">
                {deficientItems.map(({ q, opt, optIdx, guidance }) => {
                  const linkedFormulas = guidance
                    ? resolveVerifiedFormulas(guidance.formulas)
                    : [];
                  return (
                    <div
                      key={q.id}
                      className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between flex-wrap gap-2 border-b border-[var(--card-border-subtle)] pb-2">
                        <div>
                          <div className="text-sm font-serif font-bold text-[var(--accent)]">
                            {q.title}
                          </div>
                          <p className="text-xs font-serif text-[var(--text-main)] mt-0.5">
                            {opt.analysis}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 flex-wrap">
                          {guidance && (
                            <span className="px-2 py-0.5 border border-[var(--jade-border)] bg-[var(--card-bg)] text-[10px] font-serif font-bold text-[var(--jade)] inline-flex items-center gap-1">
                              <Compass className="w-3 h-3" />
                              <span>{guidance.meridian}</span>
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              handlePinDeficientItem(
                                q.id,
                                q.title,
                                opt.label,
                                opt.analysis,
                                opt.score,
                                optIdx
                              )
                            }
                            className="px-2 py-0.5 border border-[var(--accent-border)] bg-[var(--card-bg)] hover:bg-[var(--accent-solid)] text-[11px] font-serif font-bold text-[var(--accent)] hover:text-[var(--accent-on-solid)] inline-flex items-center gap-1 transition-colors"
                          >
                            {pinnedItemId === q.id ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>已入案</span>
                              </>
                            ) : (
                              <>
                                <ClipboardPlus className="w-3 h-3" />
                                <span>加入案笺</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {guidance && (
                        <>
                          <p className="text-xs font-serif text-[var(--text-main)] leading-relaxed">
                            <strong className="text-[var(--text-muted)]">日常调摄要诀：</strong>
                            {guidance.actionNote}
                          </p>

                          <div className="flex flex-wrap items-center gap-4 pt-1">
                            {linkedFormulas.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[11px] font-serif text-[var(--text-muted)]">
                                  参看经方：
                                </span>
                                {linkedFormulas.map(f => (
                                  <button
                                    key={f.id}
                                    type="button"
                                    onClick={() => {
                                      if (onOpenReference) {
                                        onOpenReference({ type: 'formula', id: f.id });
                                      } else if (onNavigate) {
                                        onNavigate('matcher', f.id);
                                      }
                                    }}
                                    className="px-2 py-0.5 border border-[var(--accent-border)] bg-[var(--card-bg)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-[11px] font-serif font-bold text-[var(--accent)] inline-flex items-center gap-0.5 transition-colors"
                                  >
                                    <span>{f.name.replace(/\s*\(.*?\)/g, '')}</span>
                                    <ArrowUpRight className="w-3 h-3" />
                                  </button>
                                ))}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[11px] font-serif text-[var(--text-muted)]">
                                调理要穴：
                              </span>
                              {guidance.acupoints.map(pt => (
                                <button
                                  key={pt}
                                  type="button"
                                  onClick={() => {
                                    if (onOpenReference) {
                                      onOpenReference({ type: 'acupoint', id: pt });
                                    } else if (onNavigate) {
                                      onNavigate('acupuncture', pt);
                                    }
                                  }}
                                  className="px-2 py-0.5 border border-[var(--jade-border)] bg-[var(--card-bg)] hover:bg-[var(--jade-solid)] hover:text-[var(--accent-on-solid)] text-[11px] font-serif font-bold text-[var(--jade)] inline-flex items-center gap-0.5 transition-colors"
                                >
                                  <span>{pt}</span>
                                  <ArrowUpRight className="w-3 h-3" />
                                </button>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              <p className="text-[11px] font-serif text-[var(--text-subtle)]">
                注：以上经方与穴位仅供《伤寒论》与《针灸大成》研习对照，个体用药须经专业执业医师四诊合参后处方。
              </p>
            </section>
          )}

          {/* Historical Trend Ledger */}
          {history.length > 0 && (
            <div className="song-sheet p-6 space-y-3">
              <h4 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug flex items-center gap-2 pb-2.5 border-b border-[var(--card-border-subtle)]">
                <History className="w-4 h-4 text-[var(--accent)]" />
                <span>历次自测记录</span>
              </h4>
              <div className="divide-y divide-[var(--card-border-subtle)]">
                {history.map((h, idx) => (
                  <div
                    key={idx}
                    className="py-2.5 flex items-center justify-between flex-wrap gap-2 text-xs"
                  >
                    <span className="text-[var(--text-muted)] font-mono tabular-nums">{h.date}</span>
                    <span className="font-serif font-bold text-[var(--accent)]">{h.level}</span>
                    <span className="font-mono tabular-nums font-bold text-[var(--text-main)]">
                      {h.score} / {maxScore} 分
                    </span>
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
