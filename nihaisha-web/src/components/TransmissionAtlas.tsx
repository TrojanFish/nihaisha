import React, { useMemo, useState } from 'react';
import {
  SIX_MERIDIANS_GRAPH,
  FIVE_ELEMENT_PREVENTION,
  SEVERE_DISEASE_PATHWAYS,
  SixMeridianId,
  FiveOrganId,
} from '../data/transmissionAtlas';
import { formulasData } from '../data/formulas';
import { acupunctureData } from '../data/acupuncture';
import { PageHeader } from './PageHeader';
import { ReferenceTarget } from './ReferenceDrawer';
import { TabId } from '../utils/navigation';
import {
  GitBranch,
  ShieldAlert,
  ArrowUpRight,
  Compass,
  Flame,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface TransmissionAtlasProps {
  initialItemId?: string;
  onNavigate?: (tab: TabId, itemId?: string) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
}

type AtlasView = 'six_meridians' | 'five_elements' | 'severe_pathways';

function findFormulaId(name: string): string | null {
  const clean = name.replace(/\s*\(.*?\)/g, '').trim();
  const hit = formulasData.find(
    f => f.name === name || f.name.replace(/\s*\(.*?\)/g, '').trim() === clean
  );
  return hit ? hit.id : null;
}

function findPointId(name: string): string | null {
  const clean = name.replace(/穴$/, '').trim();
  const hit = acupunctureData.find(
    p => p.name === name || p.name.replace(/穴$/, '') === clean
  );
  return hit ? hit.name : null;
}

export const TransmissionAtlas: React.FC<TransmissionAtlasProps> = ({
  initialItemId,
  onNavigate,
  onOpenReference,
}) => {
  const [view, setView] = useState<AtlasView>(() => {
    if (initialItemId === 'five_elements') return 'five_elements';
    if (initialItemId === 'severe') return 'severe_pathways';
    return 'six_meridians';
  });
  const [selectedMeridianId, setSelectedMeridianId] = useState<SixMeridianId>('taiyang');
  const [selectedOrganId, setSelectedOrganId] = useState<FiveOrganId>('wood');
  const [selectedPathwayId, setSelectedPathwayId] = useState<string>(SEVERE_DISEASE_PATHWAYS[0].id);

  const activeMeridian = useMemo(
    () => SIX_MERIDIANS_GRAPH.find(m => m.id === selectedMeridianId) || SIX_MERIDIANS_GRAPH[0],
    [selectedMeridianId]
  );

  const activeOrgan = useMemo(
    () => FIVE_ELEMENT_PREVENTION.find(o => o.id === selectedOrganId) || FIVE_ELEMENT_PREVENTION[0],
    [selectedOrganId]
  );

  const overactedOrgan = useMemo(
    () => FIVE_ELEMENT_PREVENTION.find(o => o.id === activeOrgan.overactsId)!,
    [activeOrgan]
  );
  const motherOrgan = useMemo(
    () => FIVE_ELEMENT_PREVENTION.find(o => o.id === activeOrgan.motherId)!,
    [activeOrgan]
  );
  const childOrgan = useMemo(
    () => FIVE_ELEMENT_PREVENTION.find(o => o.id === activeOrgan.childId)!,
    [activeOrgan]
  );

  const activePathway = useMemo(
    () => SEVERE_DISEASE_PATHWAYS.find(p => p.id === selectedPathwayId) || SEVERE_DISEASE_PATHWAYS[0],
    [selectedPathwayId]
  );

  const openFormula = (fName: string) => {
    const id = findFormulaId(fName);
    if (id && onOpenReference) {
      onOpenReference({ type: 'formula', id });
    } else if (id && onNavigate) {
      onNavigate('matcher', id);
    } else if (onNavigate) {
      onNavigate('matcher');
    }
  };

  const openPoint = (pName: string) => {
    const id = findPointId(pName);
    if (id && onOpenReference) {
      onOpenReference({ type: 'acupoint', id });
    } else if (id && onNavigate) {
      onNavigate('acupuncture', id);
    }
  };

  // Six-meridian SVG edges
  const meridianEdges: Array<{ from: SixMeridianId; to: SixMeridianId; kind: 'normal' | 'warn' }> = [
    { from: 'taiyang', to: 'yangming', kind: 'normal' },
    { from: 'taiyang', to: 'shaoyang', kind: 'normal' },
    { from: 'shaoyang', to: 'yangming', kind: 'normal' },
    { from: 'shaoyang', to: 'taiyin', kind: 'warn' },
    { from: 'taiyang', to: 'taiyin', kind: 'warn' },
    { from: 'taiyin', to: 'shaoyin', kind: 'warn' },
    { from: 'shaoyin', to: 'jueyin', kind: 'warn' },
  ];

  const getMeridianPos = (id: SixMeridianId) =>
    SIX_MERIDIANS_GRAPH.find(m => m.id === id)!.svgPos;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <PageHeader
        icon={GitBranch}
        badgeText="伤寒传变"
        badgeSubtext="六经传变图谱 · 五行治未病 · 阴实重症决策"
        title="六经传变与五行生克治未病图谱"
        description="全景复现张仲景六经传变截断机制、金匮「见肝之病知肝传脾当先实脾」五行治未病推演，以及倪师「阴虚→阳虚→阴实」危重症临床决策树。"
        rightAction={
          <div className="inline-flex flex-wrap border border-[var(--card-border)] bg-[var(--card-bg)] divide-x divide-[var(--card-border)]">
            {(
              [
                { id: 'six_meridians', label: '六经传变图谱' },
                { id: 'five_elements', label: '五行治未病轮' },
                { id: 'severe_pathways', label: '危重症决策树' },
              ] as const
            ).map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id)}
                className={`px-3.5 py-2 text-xs font-serif font-bold whitespace-nowrap transition-colors ${
                  view === tab.id
                    ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
      />

      {/* ================= 视图一：伤寒六经传变图谱 ================= */}
      {view === 'six_meridians' && (
        <div className="space-y-6">
          <section className="song-sheet p-5 sm:p-7 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--card-border-subtle)] pb-3">
              <div>
                <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)]">
                  伤寒六经由表入里传变交互图（点击任意经脉节点查主证与截断方）
                </h3>
                <p className="text-xs font-serif text-[var(--text-muted)] mt-0.5">
                  左侧三阳（太阳·阳明·少阳）主表实热正盛，右侧三阴（太阴·少阴·厥阴）主里虚寒脏衰；截断少阳与阳明乃防病入阴脏之大关。
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-serif text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1">
                  <span className="w-4 h-0.5 bg-[var(--jade)] inline-block" />
                  <span>三阳正传</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-4 h-0.5 border-b border-dashed border-[var(--accent)] inline-block" />
                  <span>失治/误下入三阴</span>
                </span>
              </div>
            </div>

            {/* Interactive Song SVG Graph */}
            <div className="overflow-x-auto border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-3">
              <svg
                viewBox="0 0 910 245"
                role="img"
                aria-label="伤寒六经传变图谱"
                className="w-full min-w-[680px] h-auto block select-none"
              >
                {/* Three Yang / Three Yin Division Zone */}
                <rect
                  x="16"
                  y="14"
                  width="344"
                  height="218"
                  fill="var(--jade)"
                  fillOpacity="0.05"
                  stroke="var(--card-border)"
                  strokeWidth="1"
                  strokeDasharray="4 3"
                />
                <text
                  x="28"
                  y="32"
                  fontSize="11"
                  fontFamily="serif"
                  fontWeight="700"
                  fill="var(--jade)"
                >
                  三阳界（正盛邪实 · 截断出表）
                </text>

                <rect
                  x="376"
                  y="14"
                  width="518"
                  height="218"
                  fill="var(--accent)"
                  fillOpacity="0.05"
                  stroke="var(--card-border)"
                  strokeWidth="1"
                  strokeDasharray="4 3"
                />
                <text
                  x="388"
                  y="32"
                  fontSize="11"
                  fontFamily="serif"
                  fontWeight="700"
                  fill="var(--accent)"
                >
                  三阴界（脏腑虚寒 · 回阳救逆 · 阴极阳生）
                </text>

                {/* Edges */}
                {meridianEdges.map((edge, idx) => {
                  const p1 = getMeridianPos(edge.from);
                  const p2 = getMeridianPos(edge.to);
                  const highlighted =
                    edge.from === selectedMeridianId || edge.to === selectedMeridianId;
                  return (
                    <line
                      key={idx}
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke={edge.kind === 'warn' ? 'var(--accent)' : 'var(--jade)'}
                      strokeWidth={highlighted ? 2.4 : 1.2}
                      strokeDasharray={edge.kind === 'warn' ? '5 4' : undefined}
                      opacity={highlighted ? 0.95 : 0.45}
                    />
                  );
                })}

                {/* Nodes */}
                {SIX_MERIDIANS_GRAPH.map(node => {
                  const active = node.id === selectedMeridianId;
                  const isYang = node.stageOrder <= 3;
                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.svgPos.x}, ${node.svgPos.y})`}
                      onClick={() => setSelectedMeridianId(node.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        x="-58"
                        y="-28"
                        width="116"
                        height="56"
                        fill={active ? 'var(--accent-solid)' : 'var(--card-bg)'}
                        stroke={
                          active
                            ? 'var(--accent)'
                            : isYang
                            ? 'var(--jade)'
                            : 'var(--accent-border)'
                        }
                        strokeWidth={active ? 2 : 1.2}
                      />
                      <text
                        x="0"
                        y="-5"
                        textAnchor="middle"
                        fontSize="14"
                        fontFamily="serif"
                        fontWeight="700"
                        fill={active ? 'var(--accent-on-solid)' : 'var(--text-main)'}
                      >
                        {node.name}
                      </text>
                      <text
                        x="0"
                        y="14"
                        textAnchor="middle"
                        fontSize="10"
                        fontFamily="serif"
                        fill={active ? 'var(--accent-on-solid)' : 'var(--text-muted)'}
                        opacity={active ? 0.9 : 1}
                      >
                        第 {node.stageOrder} 阶 · {isYang ? '三阳' : '三阴'}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          {/* Selected Meridian Monograph Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 song-sheet p-5 sm:p-7 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--card-border)] pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="vermilion-stamp px-2 py-0.5 text-xs">
                    第{activeMeridian.stageOrder}阶
                  </span>
                  <h3 className="font-serif font-bold text-xl text-[var(--text-main)]">
                    {activeMeridian.name}
                  </h3>
                  <span className="text-xs font-serif text-[var(--text-muted)]">
                    · {activeMeridian.organs}
                  </span>
                </div>
                <span className="text-xs font-serif font-bold text-[var(--accent)]">
                  {activeMeridian.pulse}
                </span>
              </div>

              <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-4 space-y-1">
                <div className="text-[11px] font-serif text-[var(--text-subtle)]">
                  《伤寒论》本经提纲
                </div>
                <p className="font-serif text-sm sm:text-base font-bold text-[var(--text-main)] leading-relaxed">
                  「{activeMeridian.classicOutline}」
                </p>
              </div>

              <div className="space-y-2 text-xs sm:text-sm font-serif text-[var(--text-main)] leading-relaxed">
                <p>
                  <strong className="text-[var(--text-muted)]">病机定位：</strong>
                  {activeMeridian.pathogenesis}
                </p>
                <p>
                  <strong className="text-[var(--text-muted)]">主证指征：</strong>
                  {activeMeridian.coreSymptoms.join(' · ')}
                </p>
              </div>

              <div className="border border-[var(--jade)] bg-[var(--jade-soft)] p-4 space-y-1 text-xs sm:text-sm font-serif">
                <div className="font-bold text-[var(--jade)] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>倪师截断传变要诀</span>
                </div>
                <p className="text-[var(--text-main)] leading-relaxed">
                  {activeMeridian.interceptionStrategy}
                </p>
              </div>

              <div className="border border-[var(--accent-border)] bg-[var(--accent-light)] p-4 space-y-1 text-xs sm:text-sm font-serif">
                <div className="font-bold text-[var(--accent)] flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>误治坏病禁忌</span>
                </div>
                <p className="text-[var(--text-main)] leading-relaxed">
                  {activeMeridian.mistreatmentWarning}
                </p>
              </div>
            </section>

            <section className="lg:col-span-5 song-sheet p-5 sm:p-7 space-y-5">
              <div className="space-y-2.5">
                <h4 className="text-xs font-serif font-bold text-[var(--text-main)] border-b border-[var(--card-border-subtle)] pb-2">
                  本经传变流向（点击跳转追踪下一阶）
                </h4>
                <div className="divide-y divide-[var(--card-border-subtle)] border border-[var(--card-border-subtle)]">
                  {activeMeridian.nextPaths.map(np => (
                    <button
                      key={np.target + np.label}
                      type="button"
                      onClick={() => setSelectedMeridianId(np.target)}
                      className="w-full text-left p-3 bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] transition-colors space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-serif font-bold text-[var(--accent)]">
                        <span>→ {np.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </div>
                      <p className="text-xs font-serif text-[var(--text-muted)] leading-relaxed">
                        {np.condition}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--card-border-subtle)]">
                <div className="text-xs font-serif font-bold text-[var(--text-muted)]">
                  本经核心截断经方（点击即开浮笺）
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeMeridian.formulas.map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => openFormula(f)}
                      className="px-2.5 py-1.5 border border-[var(--accent-border)] bg-[var(--card-bg)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold text-[var(--accent)] inline-flex items-center gap-1 transition-colors"
                    >
                      <span>{f.replace(/\s*\(.*?\)/g, '')}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--card-border-subtle)]">
                <div className="text-xs font-serif font-bold text-[var(--text-muted)]">
                  本经针灸调治要穴
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeMeridian.acupoints.map(pt => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => openPoint(pt)}
                      className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--jade)] hover:text-[var(--jade)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1 transition-colors"
                    >
                      <span>{pt}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ================= 视图二：五行生克治未病轮 ================= */}
      {view === 'five_elements' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Five-Element SVG Wheel */}
          <section className="lg:col-span-6 song-sheet p-5 sm:p-6 space-y-4">
            <div className="border-b border-[var(--card-border-subtle)] pb-3">
              <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)]">
                五行生克「上工治未病」互动截断图
              </h3>
              <p className="text-xs font-serif text-[var(--text-muted)] mt-1">
                点选当前受病之脏，红虚线即标出「相乘必传之靶脏」（如：见肝之病知肝传脾，当先实脾）。
              </p>
            </div>

            <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-3">
              <svg
                viewBox="0 0 500 320"
                role="img"
                aria-label="五行生克治未病截断图"
                className="w-full h-auto block select-none"
              >
                {/* Outer Sheng (Generation) Pentagon */}
                {FIVE_ELEMENT_PREVENTION.map(org => {
                  const child = FIVE_ELEMENT_PREVENTION.find(o => o.id === org.childId)!;
                  const isMotherChildActive =
                    org.id === activeOrgan.id || org.childId === activeOrgan.id;
                  return (
                    <line
                      key={`sheng-${org.id}`}
                      x1={org.svgPos.x}
                      y1={org.svgPos.y}
                      x2={child.svgPos.x}
                      y2={child.svgPos.y}
                      stroke="var(--jade)"
                      strokeWidth={isMotherChildActive ? 2.2 : 1.1}
                      opacity={isMotherChildActive ? 0.85 : 0.35}
                    />
                  );
                })}

                {/* Inner Ke (Overacting / Transmission) Pentagram */}
                {FIVE_ELEMENT_PREVENTION.map(org => {
                  const target = FIVE_ELEMENT_PREVENTION.find(o => o.id === org.overactsId)!;
                  const isActiveTransmission = org.id === activeOrgan.id;
                  return (
                    <line
                      key={`ke-${org.id}`}
                      x1={org.svgPos.x}
                      y1={org.svgPos.y}
                      x2={target.svgPos.x}
                      y2={target.svgPos.y}
                      stroke="var(--accent)"
                      strokeWidth={isActiveTransmission ? 2.8 : 1}
                      strokeDasharray={isActiveTransmission ? '6 3' : '3 4'}
                      opacity={isActiveTransmission ? 1 : 0.28}
                    />
                  );
                })}

                {/* 5 Organ Nodes */}
                {FIVE_ELEMENT_PREVENTION.map(org => {
                  const isSelf = org.id === activeOrgan.id;
                  const isTarget = org.id === activeOrgan.overactsId;
                  return (
                    <g
                      key={org.id}
                      transform={`translate(${org.svgPos.x}, ${org.svgPos.y})`}
                      onClick={() => setSelectedOrganId(org.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        x="-48"
                        y="-28"
                        width="96"
                        height="56"
                        fill={
                          isSelf
                            ? 'var(--accent-solid)'
                            : isTarget
                            ? 'var(--gold-soft)'
                            : 'var(--card-bg)'
                        }
                        stroke={
                          isSelf
                            ? 'var(--accent)'
                            : isTarget
                            ? 'var(--gold)'
                            : 'var(--card-border)'
                        }
                        strokeWidth={isSelf || isTarget ? 2 : 1.2}
                      />
                      <text
                        x="0"
                        y="-4"
                        textAnchor="middle"
                        fontSize="15"
                        fontFamily="serif"
                        fontWeight="700"
                        fill={
                          isSelf
                            ? 'var(--accent-on-solid)'
                            : isTarget
                            ? 'var(--gold)'
                            : 'var(--text-main)'
                        }
                      >
                        {org.organ} · {org.element}
                      </text>
                      <text
                        x="0"
                        y="15"
                        textAnchor="middle"
                        fontSize="10"
                        fontFamily="serif"
                        fill={
                          isSelf
                            ? 'var(--accent-on-solid)'
                            : isTarget
                            ? 'var(--gold)'
                            : 'var(--text-subtle)'
                        }
                      >
                        {isSelf ? '当前病脏' : isTarget ? '先实此脏(截断)' : '点击择脏'}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          {/* Right Detailed Prevention Strategy */}
          <section className="lg:col-span-6 song-sheet p-5 sm:p-7 space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--card-border)] pb-3">
              <div className="flex items-center gap-2">
                <span className="vermilion-stamp px-2 py-0.5 text-xs">
                  {activeOrgan.organ}{activeOrgan.element}受病
                </span>
                <h3 className="font-serif font-bold text-xl text-[var(--text-main)]">
                  见{activeOrgan.organ}之病，先实「{overactedOrgan.organ}{overactedOrgan.element}」
                </h3>
              </div>
              <span className="text-xs font-serif text-[var(--accent)] font-bold">
                预警：{activeOrgan.shichenWarning}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-px bg-[var(--card-border)] border border-[var(--card-border)] text-xs font-serif">
              <div className="bg-[var(--card-bg)] p-3 space-y-1">
                <div className="text-[10px] text-[var(--text-subtle)]">母脏（虚则补母）</div>
                <div className="font-bold text-[var(--jade)]">
                  {motherOrgan.organ}（{motherOrgan.element}）
                </div>
              </div>
              <div className="bg-[var(--bg-surface-soft)] p-3 space-y-1">
                <div className="text-[10px] text-[var(--accent)] font-bold">相乘首传（必先截断）</div>
                <div className="font-bold text-[var(--accent)]">
                  {overactedOrgan.organ}（{overactedOrgan.element}）
                </div>
              </div>
              <div className="bg-[var(--card-bg)] p-3 space-y-1">
                <div className="text-[10px] text-[var(--text-subtle)]">子脏（实则泻子）</div>
                <div className="font-bold text-[var(--text-main)]">
                  {childOrgan.organ}（{childOrgan.element}）
                </div>
              </div>
            </div>

            <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-4 text-sm font-serif text-[var(--text-main)] leading-relaxed">
              {activeOrgan.classicQuote}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-serif font-bold text-[var(--accent)] flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" />
                <span>倪师「治未病」临床截断大法</span>
              </div>
              <p className="text-xs sm:text-sm font-serif text-[var(--text-main)] leading-loose">
                {activeOrgan.niPreventionStrategy}
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-[var(--card-border-subtle)]">
              <div className="space-y-1.5">
                <div className="text-xs font-serif font-bold text-[var(--text-muted)]">
                  治未病截断经方
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeOrgan.interceptFormulas.map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => openFormula(f)}
                      className="px-2.5 py-1.5 border border-[var(--accent-border)] bg-[var(--card-bg)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold text-[var(--accent)] inline-flex items-center gap-1 transition-colors"
                    >
                      <span>{f.replace(/\s*\(.*?\)/g, '')}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-serif font-bold text-[var(--text-muted)]">
                  截断护脏要穴
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeOrgan.interceptAcupoints.map(pt => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => openPoint(pt)}
                      className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--jade)] hover:text-[var(--jade)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1 transition-colors"
                    >
                      <span>{pt}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ================= 视图三：汉唐危重症临床决策路径 ================= */}
      {view === 'severe_pathways' && (
        <div className="space-y-6">
          {/* Disease Selector Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
            {SEVERE_DISEASE_PATHWAYS.map(path => {
              const active = path.id === activePathway.id;
              return (
                <button
                  key={path.id}
                  type="button"
                  onClick={() => setSelectedPathwayId(path.id)}
                  className={`p-4 text-left transition-colors ${
                    active
                      ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                      : 'bg-[var(--card-bg)] text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
                  }`}
                >
                  <div className="font-serif font-bold text-sm leading-snug">{path.title}</div>
                  <div
                    className={`text-[11px] font-serif mt-1 truncate ${
                      active ? 'opacity-90' : 'text-[var(--text-subtle)]'
                    }`}
                  >
                    {path.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          <section className="song-sheet p-5 sm:p-8 space-y-6">
            <div className="border-b border-[var(--card-border)] pb-4 space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="vermilion-stamp px-2 py-0.5 text-xs">扶阳攻坚决策树</span>
                <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)]">
                  {activePathway.title}
                </h3>
              </div>
              <p className="text-xs sm:text-sm font-serif text-[var(--text-main)] leading-loose">
                {activePathway.niCoreThesis}
              </p>
            </div>

            {/* 3-Stage Progression Chain (阴虚 -> 阳虚 -> 阴实) */}
            <div className="space-y-2">
              <div className="text-xs font-serif font-bold text-[var(--text-muted)]">
                三阶病机演进链（早察即截，莫待阴实）
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
                {activePathway.progressionChain.map((step, i) => (
                  <div key={i} className="bg-[var(--bg-surface-soft)] p-4 space-y-1.5">
                    <div className="text-[11px] font-mono tabular-nums font-bold text-[var(--accent)]">
                      阶段 0{i + 1}
                    </div>
                    <p className="text-xs sm:text-sm font-serif text-[var(--text-main)] leading-relaxed">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Step-by-Step Clinical Treatment Matrix */}
            <div className="space-y-3">
              <div className="text-xs font-serif font-bold text-[var(--text-muted)]">
                分阶辨证施治方案（经方 + 针灸并施）
              </div>
              <div className="space-y-3">
                {activePathway.treatmentSteps.map((st, idx) => (
                  <div
                    key={idx}
                    className="border border-[var(--card-border)] bg-[var(--card-bg)] p-4 sm:p-5 space-y-3"
                  >
                    <div className="font-serif font-bold text-sm sm:text-base text-[var(--accent)]">
                      {st.stage}
                    </div>
                    <p className="text-xs sm:text-sm font-serif text-[var(--text-main)] leading-relaxed">
                      {st.strategy}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--card-border-subtle)]">
                      <span className="text-[11px] font-serif text-[var(--text-subtle)]">经方：</span>
                      {st.formulas.map(f => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => openFormula(f)}
                          className="px-2.5 py-1 border border-[var(--accent-border)] bg-[var(--accent-light)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold text-[var(--accent)] inline-flex items-center gap-1 transition-colors"
                        >
                          <span>{f.replace(/\s*\(.*?\)/g, '')}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      ))}
                      <span className="text-[11px] font-serif text-[var(--text-subtle)] ml-2">
                        针灸：
                      </span>
                      {st.acupoints.map(pt => (
                        <button
                          key={pt}
                          type="button"
                          onClick={() => openPoint(pt)}
                          className="px-2 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--jade)] hover:text-[var(--jade)] text-xs font-serif font-bold text-[var(--text-main)] transition-colors"
                        >
                          {pt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Inspection & Good Prognosis 2-Col Footer */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-[var(--card-border)]">
              <div className="space-y-2">
                <div className="text-xs font-serif font-bold text-[var(--accent)] flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>临证体表指征与压痛点自查</span>
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm font-serif text-[var(--text-main)] leading-relaxed">
                  {activePathway.keyInspectionSigns.map((sign, i) => (
                    <li key={i}>· {sign}</li>
                  ))}
                </ul>
              </div>

              <div className="border border-[var(--jade)] bg-[var(--jade-soft)] p-4 space-y-2">
                <div className="text-xs font-serif font-bold text-[var(--jade)] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>倪师转归吉兆（阳回阴退之明证）</span>
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm font-serif text-[var(--text-main)] leading-relaxed">
                  {activePathway.goodPrognosisSignals.map((sig, i) => (
                    <li key={i}>· {sig}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
