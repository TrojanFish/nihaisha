import React, { useState, useMemo, useEffect } from 'react';
import {
  ZHONGJING_PULSES,
  ABDOMINAL_ZONES,
  TENDER_POINT_DIAGNOSTICS,
  PulseItem,
} from '../data/diagnostics';
import { PageHeader } from './PageHeader';
import { TabId } from '../utils/navigation';
import type { ReferenceTarget } from './ReferenceDrawer';
import {
  Activity,
  Stethoscope,
  Crosshair,
  BookOpen,
  Sparkles,
  AlertTriangle,
  FlaskConical,
  MapPin,
  ClipboardPlus,
  Check,
} from 'lucide-react';
import { pinFindingToCase } from '../utils/clinicalCaseSession';

interface DiagnosticsAtlasProps {
  initialItemId?: string;
  onNavigate?: (tab: TabId, itemId?: string) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
}

type DiagTab = 'pulse' | 'abdomen' | 'tender';
type PulseGroupFilter = '全部' | PulseItem['group'];

const PULSE_GROUPS: PulseGroupFilter[] = [
  '全部',
  '浮脉类',
  '沉脉类',
  '迟数类',
  '虚实弦滑类',
  '危候律动类',
];

export const DiagnosticsAtlas: React.FC<DiagnosticsAtlasProps> = ({
  initialItemId,
  onNavigate,
  onOpenReference,
}) => {
  const [activeTab, setActiveTab] = useState<DiagTab>('pulse');
  const [pulseGroup, setPulseGroup] = useState<PulseGroupFilter>('全部');
  const [selectedPulseId, setSelectedPulseId] = useState<string>(ZHONGJING_PULSES[0].id);
  const [selectedZoneId, setSelectedZoneId] = useState<string>(ABDOMINAL_ZONES[0].id);
  const [selectedTenderId, setSelectedTenderId] = useState<string>(TENDER_POINT_DIAGNOSTICS[0].id);
  const [pinnedNoticeId, setPinnedNoticeId] = useState<string | null>(null);

  const handlePinFinding = (
    id: string,
    category: 'pulse' | 'abdomen' | 'tender',
    title: string,
    summary: string,
    diagnosticRefId: string
  ) => {
    pinFindingToCase({ id, category, title, summary, diagnosticRefId });
    setPinnedNoticeId(id);
    window.setTimeout(() => setPinnedNoticeId(prev => (prev === id ? null : prev)), 2000);
  };

  useEffect(() => {
    if (!initialItemId) return;
    if (initialItemId === 'pulse' || initialItemId === 'abdomen' || initialItemId === 'tender') {
      setActiveTab(initialItemId);
      return;
    }
    const foundPulse = ZHONGJING_PULSES.find(
      p => p.id === initialItemId || p.name.includes(initialItemId)
    );
    if (foundPulse) {
      setActiveTab('pulse');
      setSelectedPulseId(foundPulse.id);
      return;
    }
    const foundZone = ABDOMINAL_ZONES.find(
      z => z.id === initialItemId || z.name.includes(initialItemId)
    );
    if (foundZone) {
      setActiveTab('abdomen');
      setSelectedZoneId(foundZone.id);
      return;
    }
    const foundTender = TENDER_POINT_DIAGNOSTICS.find(
      t => t.id === initialItemId || t.vertebraOrSite.includes(initialItemId)
    );
    if (foundTender) {
      setActiveTab('tender');
      setSelectedTenderId(foundTender.id);
    }
  }, [initialItemId]);

  const filteredPulses = useMemo(() => {
    if (pulseGroup === '全部') return ZHONGJING_PULSES;
    return ZHONGJING_PULSES.filter(p => p.group === pulseGroup);
  }, [pulseGroup]);

  const activePulse = useMemo(() => {
    return (
      filteredPulses.find(p => p.id === selectedPulseId) ||
      filteredPulses[0] ||
      ZHONGJING_PULSES[0]
    );
  }, [filteredPulses, selectedPulseId]);

  const activeZone = useMemo(
    () => ABDOMINAL_ZONES.find(z => z.id === selectedZoneId) || ABDOMINAL_ZONES[0],
    [selectedZoneId]
  );

  const activeTender = useMemo(
    () =>
      TENDER_POINT_DIAGNOSTICS.find(t => t.id === selectedTenderId) ||
      TENDER_POINT_DIAGNOSTICS[0],
    [selectedTenderId]
  );

  const openFormula = (formulaName: string) => {
    if (onOpenReference) {
      onOpenReference({ type: 'formula', id: formulaName });
    } else if (onNavigate) {
      onNavigate('matcher', formulaName);
    }
  };

  const openAcupoint = (pointName: string) => {
    if (onOpenReference) {
      onOpenReference({ type: 'acupoint', id: pointName });
    } else if (onNavigate) {
      onNavigate('acupuncture', pointName);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <PageHeader
        icon={Stethoscope}
        badgeText="临证案台 · 切诊与腹诊"
        badgeSubtext="脉腹合参 · 压痛铁证"
        title="仲景脉诊 · 腹诊九区 · 特异性压痛诊察台"
        description="复现《伤寒》《金匮》核心脉象波形与经方对应、胸腹九区触诊鉴别（痞/结胸/胸胁苦满/蓄血/肠痈/少腹不仁），以及倪师临床独门胸椎 T3–T10 与下肢奇穴压痛诊法。"
      />

      {/* Top Segmented Mode Bar */}
      <div className="flex flex-wrap border border-[var(--card-border)] bg-[var(--card-bg)]">
        {[
          {
            id: 'pulse' as const,
            label: '仲景脉诊曲线图谱',
            count: `${ZHONGJING_PULSES.length} 脉`,
            icon: Activity,
          },
          {
            id: 'abdomen' as const,
            label: '伤寒金匮腹诊九区图',
            count: `${ABDOMINAL_ZONES.length} 区`,
            icon: Crosshair,
          },
          {
            id: 'tender' as const,
            label: '脊柱与肢体压痛点诊法',
            count: `${TENDER_POINT_DIAGNOSTICS.length} 铁证`,
            icon: MapPin,
          },
        ].map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[200px] px-4 py-3 text-left border-b-2 md:border-b-0 md:border-r last:border-r-0 border-[var(--card-border)] transition-colors flex items-center justify-between gap-2 ${
                active
                  ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                  : 'bg-[var(--card-bg)] text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              <span className="inline-flex items-center gap-2 font-serif text-sm">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </span>
              <span
                className={`text-[11px] font-mono px-1.5 py-0.5 border ${
                  active
                    ? 'border-[var(--accent-on-solid)] text-[var(--accent-on-solid)] opacity-85'
                    : 'border-[var(--card-border)] text-[var(--text-subtle)] bg-[var(--bg-surface-soft)]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ========================== TAB 1: PULSE ========================== */}
      {activeTab === 'pulse' && (
        <div className="space-y-5">
          {/* Group Filter Strip */}
          <div className="flex flex-wrap items-center gap-2 p-3 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
            <span className="text-xs font-serif font-bold text-[var(--text-muted)] mr-1">
              脉类筛选：
            </span>
            {PULSE_GROUPS.map(grp => {
              const active = pulseGroup === grp;
              return (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setPulseGroup(grp)}
                  className={`px-3 py-1 text-xs font-serif border transition-colors ${
                    active
                      ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--accent-solid)] font-bold'
                      : 'bg-[var(--card-bg)] text-[var(--text-main)] border-[var(--card-border)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                  }`}
                >
                  {grp}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Pulse Waveform Matrix */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredPulses.map(pulse => {
                const isSelected = activePulse.id === pulse.id;
                const isCritical = pulse.group === '危候律动类';
                return (
                  <button
                    key={pulse.id}
                    type="button"
                    onClick={() => setSelectedPulseId(pulse.id)}
                    className={`text-left p-4 border transition-colors flex flex-col gap-3 ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--bg-surface-hover)]'
                        : 'border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent-border)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-serif font-bold text-base text-[var(--text-main)]">
                          {pulse.name}
                        </div>
                        <div className="text-[11px] font-serif text-[var(--text-subtle)] mt-0.5">
                          {pulse.group} · {pulse.depth}
                        </div>
                      </div>
                      {isCritical && (
                        <span className="px-1.5 py-0.5 text-[10px] font-serif border border-[var(--accent)] text-[var(--accent)] bg-[var(--bg-surface-soft)] shrink-0">
                          危候
                        </span>
                      )}
                    </div>

                    {/* Song Ink Pulse Waveform SVG */}
                    <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] px-2 py-1.5">
                      <svg
                        viewBox="0 0 220 52"
                        className="w-full h-11 overflow-visible"
                        aria-label={`${pulse.name}脉象波形`}
                      >
                        <line
                          x1="0"
                          y1="14"
                          x2="220"
                          y2="14"
                          stroke="var(--card-border)"
                          strokeWidth="0.8"
                          strokeDasharray="3 3"
                        />
                        <line
                          x1="0"
                          y1="28"
                          x2="220"
                          y2="28"
                          stroke="var(--card-border)"
                          strokeWidth="0.8"
                          strokeDasharray="3 3"
                        />
                        <line
                          x1="0"
                          y1="42"
                          x2="220"
                          y2="42"
                          stroke="var(--card-border)"
                          strokeWidth="0.8"
                          strokeDasharray="3 3"
                        />
                        <path
                          d={pulse.svgPath}
                          fill="none"
                          stroke={isSelected ? 'var(--accent)' : 'var(--text-main)'}
                          strokeWidth={isSelected ? '2.2' : '1.7'}
                          strokeLinecap="square"
                          strokeLinejoin="miter"
                        />
                      </svg>
                    </div>

                    <p className="text-xs font-serif text-[var(--text-muted)] line-clamp-2 leading-relaxed">
                      {pulse.tactileDesc}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right Pulse Detail Folio */}
            <div className="lg:col-span-5 lg:sticky lg:top-20 border border-[var(--card-border)] bg-[var(--card-bg)] p-5 space-y-4">
              <div className="pb-3 border-b border-[var(--card-border)] flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-serif tracking-widest text-[var(--accent)] font-bold">
                    {activePulse.group} · 脉位：{activePulse.depth}
                  </div>
                  <h3 className="font-serif font-bold text-xl text-[var(--text-main)] mt-1">
                    {activePulse.name}
                  </h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      handlePinFinding(
                        `diag-pulse-${activePulse.id}`,
                        'pulse',
                        activePulse.name,
                        `${activePulse.depth} · ${activePulse.meridianLink}`,
                        `pulse:${activePulse.id}`
                      )
                    }
                    className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                  >
                    {pinnedNoticeId === `diag-pulse-${activePulse.id}` ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--jade)]" />
                        <span className="text-[var(--jade)]">已入案笺</span>
                      </>
                    ) : (
                      <>
                        <ClipboardPlus className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>加入案笺</span>
                      </>
                    )}
                  </button>
                  <span className="vermilion-stamp px-2 py-0.5 text-xs shrink-0">仲景脉法</span>
                </div>
              </div>

              {/* Large Waveform with Floating / Mid / Deep Depth Labels */}
              <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-3">
                <div className="flex items-center justify-between text-[10px] font-serif text-[var(--text-subtle)] mb-1">
                  <span>浮（轻取皮肤） / 中（候气血） / 沉（重按至骨）</span>
                  <span className="font-mono">{activePulse.depth}</span>
                </div>
                <svg viewBox="0 0 220 52" className="w-full h-16">
                  <line
                    x1="0"
                    y1="14"
                    x2="220"
                    y2="14"
                    stroke="var(--card-border)"
                    strokeWidth="0.8"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1="0"
                    y1="28"
                    x2="220"
                    y2="28"
                    stroke="var(--card-border)"
                    strokeWidth="0.8"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1="0"
                    y1="42"
                    x2="220"
                    y2="42"
                    stroke="var(--card-border)"
                    strokeWidth="0.8"
                    strokeDasharray="3 3"
                  />
                  <path
                    d={activePulse.svgPath}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.4"
                    strokeLinecap="square"
                  />
                </svg>
              </div>

              <div className="space-y-3 text-sm font-serif">
                <div className="p-3 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                  <div className="text-xs font-bold text-[var(--text-subtle)] mb-1">
                    指下触感与体状
                  </div>
                  <p className="text-[var(--text-main)] leading-relaxed">
                    {activePulse.tactileDesc}
                  </p>
                </div>

                <div className="p-3 border border-[var(--card-border)] bg-[var(--card-bg)]">
                  <div className="text-xs font-bold text-[var(--jade)] mb-1">
                    六经病位与主病方向
                  </div>
                  <p className="text-[var(--text-main)] leading-relaxed">
                    {activePulse.meridianLink}
                  </p>
                </div>

                <div className="p-3.5 border-l-2 border-l-[var(--accent)] border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                  <div className="text-xs font-bold text-[var(--accent)] mb-1 inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>倪师临证脉理心法</span>
                  </div>
                  <p className="text-[var(--text-main)] leading-relaxed">
                    {activePulse.niCommentary}
                  </p>
                </div>

                <div className="pt-2 border-t border-[var(--card-border)]">
                  <div className="text-xs font-bold text-[var(--text-subtle)] mb-2 inline-flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>代表经方（点击调阅详解）</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activePulse.formulas.map(f => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => openFormula(f)}
                        className="px-2.5 py-1 text-xs font-serif border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================== TAB 2: ABDOMEN ========================== */}
      {activeTab === 'abdomen' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Song Anatomical Abdomen Plate */}
          <div className="lg:col-span-5 border border-[var(--card-border)] bg-[var(--card-bg)] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-2.5">
              <div>
                <h3 className="font-serif font-bold text-base text-[var(--text-main)]">
                  伤寒金匮腹诊九区图
                </h3>
                <p className="text-xs font-serif text-[var(--text-subtle)] mt-0.5">
                  点击胸腹任意区域，即时鉴别痞、结胸、胸胁苦满、蓄血与肠痈
                </p>
              </div>
              <span className="text-[11px] font-mono text-[var(--text-subtle)]">
                仰卧正视图
              </span>
            </div>

            <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-3">
              <svg
                viewBox="0 0 300 300"
                className="w-full max-w-[360px] mx-auto block select-none"
                aria-label="伤寒金匮腹诊九区交互图"
              >
                {/* Torso Outer Contour */}
                <path
                  d="M 48 22 C 30 70, 26 140, 32 220 C 36 258, 68 286, 150 292 C 232 286, 264 258, 268 220 C 274 140, 270 70, 252 22"
                  fill="var(--card-bg)"
                  stroke="var(--card-border)"
                  strokeWidth="1.5"
                />
                {/* Sternum & Rib Arch Guide */}
                <path
                  d="M 150 16 L 150 40 M 150 40 Q 92 48, 38 96 M 150 40 Q 208 48, 262 96"
                  fill="none"
                  stroke="var(--text-subtle)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  opacity="0.6"
                />
                {/* Center Ren Meridian Line */}
                <line
                  x1="150"
                  y1="40"
                  x2="150"
                  y2="286"
                  stroke="var(--card-border)"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                />
                {/* Navel Marker */}
                <circle
                  cx="150"
                  cy="170"
                  r="4"
                  fill="var(--card-bg)"
                  stroke="var(--text-subtle)"
                  strokeWidth="1.2"
                />

                {/* 9 Clickable Abdominal Zones */}
                {ABDOMINAL_ZONES.map((zone, idx) => {
                  const isActive = zone.id === activeZone.id;
                  const { x, y, w, h } = zone.svgRect;
                  const shortTitle = zone.name.split('（')[0].slice(0, 4);
                  return (
                    <g
                      key={zone.id}
                      onClick={() => setSelectedZoneId(zone.id)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedZoneId(zone.id);
                        }
                      }}
                    >
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        fill={isActive ? 'var(--accent-solid)' : 'var(--bg-surface-hover)'}
                        fillOpacity={isActive ? 0.9 : 0.72}
                        stroke={isActive ? 'var(--accent)' : 'var(--card-border)'}
                        strokeWidth={isActive ? 2 : 1.1}
                      />
                      <text
                        x={x + w / 2}
                        y={y + h / 2 - 4}
                        textAnchor="middle"
                        fontSize="9"
                        fontFamily="monospace"
                        fill={isActive ? 'var(--accent-on-solid)' : 'var(--text-subtle)'}
                      >
                        {`0${idx + 1}`}
                      </text>
                      <text
                        x={x + w / 2}
                        y={y + h / 2 + 9}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight={isActive ? '700' : '600'}
                        fill={isActive ? 'var(--accent-on-solid)' : 'var(--text-main)'}
                      >
                        {shortTitle}
                      </text>
                    </g>
                  );
                })}

                {/* Anatomical Orientation Labels */}
                <text x="42" y="294" fontSize="9.5" fill="var(--text-subtle)">
                  患者右侧 (肝/胆/阑尾)
                </text>
                <text x="258" y="294" textAnchor="end" fontSize="9.5" fill="var(--text-subtle)">
                  患者左侧 (蓄血急结)
                </text>
              </svg>
            </div>

            {/* Quick Zone List Pills (Zero-radius rectangular grid) */}
            <div className="grid grid-cols-3 gap-1.5">
              {ABDOMINAL_ZONES.map((zone, idx) => {
                const isActive = zone.id === activeZone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedZoneId(zone.id)}
                    className={`px-2 py-1.5 text-left text-xs font-serif border transition-colors truncate ${
                      isActive
                        ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--accent-solid)] font-bold'
                        : 'bg-[var(--bg-surface-soft)] text-[var(--text-main)] border-[var(--card-border)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-75 mr-1">0{idx + 1}</span>
                    {zone.name.split('（')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Abdominal Zone Detail Card */}
          <div className="lg:col-span-7 border border-[var(--card-border)] bg-[var(--card-bg)] p-6 space-y-5">
            <div className="pb-4 border-b border-[var(--card-border)] flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-serif font-bold text-[var(--accent)] tracking-wider">
                  触诊部位 · {activeZone.regionLabel}
                </div>
                <h3 className="font-serif font-bold text-2xl text-[var(--text-main)] mt-1">
                  {activeZone.name}
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    handlePinFinding(
                      `diag-abd-${activeZone.id}`,
                      'abdomen',
                      activeZone.name,
                      `${activeZone.regionLabel} · ${activeZone.palpationSign}`,
                      `abdomen:${activeZone.id}`
                    )
                  }
                  className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                >
                  {pinnedNoticeId === `diag-abd-${activeZone.id}` ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--jade)]" />
                      <span className="text-[var(--jade)]">已入案笺</span>
                    </>
                  ) : (
                    <>
                      <ClipboardPlus className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>加入案笺</span>
                    </>
                  )}
                </button>
                <span className="vermilion-stamp px-2 py-0.5 text-xs shrink-0">腹证铁据</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 font-serif text-sm">
              <div className="p-4 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                <div className="text-xs font-bold text-[var(--text-subtle)] mb-1.5">
                  指下腹证表现（按压特征）
                </div>
                <p className="text-[var(--text-main)] leading-relaxed">
                  {activeZone.palpationSign}
                </p>
              </div>

              <div className="p-4 border-l-2 border-l-[var(--gold)] border border-[var(--card-border)] bg-[var(--card-bg)]">
                <div className="text-xs font-bold text-[var(--gold)] mb-1.5 inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>《伤寒论》《金匮要略》经文原据</span>
                </div>
                <p className="text-[var(--text-main)] leading-relaxed">
                  「{activeZone.classicQuote}」
                </p>
              </div>

              <div className="p-4 border-l-2 border-l-[var(--accent)] border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                <div className="text-xs font-bold text-[var(--accent)] mb-1.5 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>临证鉴别与类方取舍</span>
                </div>
                <p className="text-[var(--text-main)] leading-relaxed">
                  {activeZone.differentialNotes}
                </p>
              </div>
            </div>

            {/* Formulas + Acupoints Action Footer */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--card-border)]">
              <div>
                <div className="text-xs font-serif font-bold text-[var(--text-subtle)] mb-2">
                  对证经方（点击查方）
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeZone.formulas.map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => openFormula(f)}
                      className="px-2.5 py-1 text-xs font-serif border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs font-serif font-bold text-[var(--text-subtle)] mb-2">
                  协同配穴（点击定位）
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeZone.acupoints.map(pt => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => openAcupoint(pt)}
                      className="px-2.5 py-1 text-xs font-serif border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--jade)] hover:border-[var(--jade)] transition-colors"
                    >
                      {pt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================== TAB 3: TENDER POINTS ========================== */}
      {activeTab === 'tender' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Tender Point Selector List */}
          <div className="lg:col-span-5 space-y-2">
            {TENDER_POINT_DIAGNOSTICS.map(item => {
              const active = item.id === activeTender.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedTenderId(item.id)}
                  className={`w-full text-left p-4 border transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--bg-surface-hover)] border-l-4 border-l-[var(--accent)]'
                      : 'border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent-border)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif font-bold text-sm text-[var(--accent)]">
                      {item.vertebraOrSite}
                    </span>
                    <span className="text-[11px] font-serif text-[var(--text-subtle)]">
                      触诊压痛铁证
                    </span>
                  </div>
                  <div className="font-serif font-bold text-base text-[var(--text-main)] mt-1">
                    {item.organOrDisease}
                  </div>
                  <div className="text-xs font-serif text-[var(--text-muted)] mt-1">
                    {item.location}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Clinical Tender Point Protocol */}
          <div className="lg:col-span-7 lg:sticky lg:top-20 border border-[var(--card-border)] bg-[var(--card-bg)] p-6 space-y-5">
            <div className="pb-4 border-b border-[var(--card-border)] flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-serif font-bold text-[var(--accent)] tracking-wider">
                  {activeTender.vertebraOrSite}
                </div>
                <h3 className="font-serif font-bold text-2xl text-[var(--text-main)] mt-1">
                  {activeTender.organOrDisease}
                </h3>
                <p className="text-xs font-serif text-[var(--text-subtle)] mt-1">
                  解剖定位：{activeTender.location}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    handlePinFinding(
                      `diag-tender-${activeTender.id}`,
                      'tender',
                      `${activeTender.vertebraOrSite} · ${activeTender.organOrDisease}`,
                      activeTender.inspectionMethod,
                      `tender:${activeTender.id}`
                    )
                  }
                  className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                >
                  {pinnedNoticeId === `diag-tender-${activeTender.id}` ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--jade)]" />
                      <span className="text-[var(--jade)]">已入案笺</span>
                    </>
                  ) : (
                    <>
                      <ClipboardPlus className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>加入案笺</span>
                    </>
                  )}
                </button>
                <span className="vermilion-stamp px-2 py-0.5 text-xs shrink-0">倪师诊法</span>
              </div>
            </div>

            <div className="space-y-4 font-serif text-sm">
              <div className="p-4 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                <div className="text-xs font-bold text-[var(--text-subtle)] mb-1.5">
                  按压检查手法与阳性反应
                </div>
                <p className="text-[var(--text-main)] leading-relaxed">
                  {activeTender.inspectionMethod}
                </p>
              </div>

              <div className="p-4 border-l-2 border-l-[var(--accent)] border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                <div className="text-xs font-bold text-[var(--accent)] mb-1.5 inline-flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>倪师临床判读与痊愈金标准</span>
                </div>
                <p className="text-[var(--text-main)] leading-relaxed">
                  {activeTender.niClinicalRule}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--card-border)]">
              <div>
                <div className="text-xs font-serif font-bold text-[var(--text-subtle)] mb-2">
                  核心经方（点击查方）
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeTender.formulas.map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => openFormula(f)}
                      className="px-2.5 py-1 text-xs font-serif border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs font-serif font-bold text-[var(--text-subtle)] mb-2">
                  针灸诊治穴位（点击定位）
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeTender.acupoints.map(pt => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => openAcupoint(pt)}
                      className="px-2.5 py-1 text-xs font-serif border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--jade)] hover:border-[var(--jade)] transition-colors"
                    >
                      {pt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
