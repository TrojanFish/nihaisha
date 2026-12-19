import React, { useState, useMemo, useEffect } from 'react';
import {
  FACE_ZONES,
  FIVE_COLORS_DIAGNOSTICS,
  PALM_TEMP_RULES,
  CEZI_CASES,
  PalmAndTempRule,
} from '../data/xiangfa';
import { PageHeader } from './PageHeader';
import { TabId } from '../utils/navigation';
import type { ReferenceTarget } from './ReferenceDrawer';
import { pinFindingToCase } from '../utils/clinicalCaseSession';
import {
  Eye,
  Palette,
  Hand,
  Type,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Compass,
  ClipboardPlus,
  Check,
} from 'lucide-react';

interface XiangfaAtlasProps {
  initialItemId?: string;
  onNavigate?: (tab: TabId, itemId?: string) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
}

type XiangfaTab = 'face' | 'colors' | 'palm' | 'cezi';
type PalmCategoryFilter = '全部' | PalmAndTempRule['category'];

const PALM_CATEGORIES: PalmCategoryFilter[] = [
  '全部',
  '额掌温差辨阴阳',
  '掌纹气色望诊',
  '指甲半月与指节诊',
];

export const XiangfaAtlas: React.FC<XiangfaAtlasProps> = ({
  initialItemId,
  onNavigate,
  onOpenReference,
}) => {
  const [activeTab, setActiveTab] = useState<XiangfaTab>('face');
  const [selectedFaceId, setSelectedFaceId] = useState<string>(FACE_ZONES[0].id);
  const [palmCategory, setPalmCategory] = useState<PalmCategoryFilter>('全部');
  const [selectedCeziId, setSelectedCeziId] = useState<string>(CEZI_CASES[0].id);
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  const handlePinXiangfa = (id: string, title: string, summary: string) => {
    pinFindingToCase({
      id,
      category: 'xiangfa',
      title,
      summary,
    });
    setPinnedId(id);
    setTimeout(() => {
      setPinnedId(prev => (prev === id ? null : prev));
    }, 1800);
  };

  useEffect(() => {
    if (!initialItemId) return;
    if (
      initialItemId === 'face' ||
      initialItemId === 'colors' ||
      initialItemId === 'palm' ||
      initialItemId === 'cezi'
    ) {
      setActiveTab(initialItemId);
      return;
    }
    const foundFace = FACE_ZONES.find(
      z => z.id === initialItemId || z.palaceName.includes(initialItemId)
    );
    if (foundFace) {
      setActiveTab('face');
      setSelectedFaceId(foundFace.id);
    }
  }, [initialItemId]);

  const activeFace = useMemo(
    () => FACE_ZONES.find(z => z.id === selectedFaceId) || FACE_ZONES[0],
    [selectedFaceId]
  );

  const filteredPalmRules = useMemo(() => {
    if (palmCategory === '全部') return PALM_TEMP_RULES;
    return PALM_TEMP_RULES.filter(r => r.category === palmCategory);
  }, [palmCategory]);

  const activeCezi = useMemo(
    () => CEZI_CASES.find(c => c.id === selectedCeziId) || CEZI_CASES[0],
    [selectedCeziId]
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
        icon={Eye}
        badgeText="天时象数 · 人相望诊"
        badgeSubtext="医相双绝 · 望色知命"
        title="天纪相法与望诊气色同参台"
        description="将倪师《天纪》面相十二宫、测字拆字外应，与《黄帝内经》五色入五脏、真脏死色及额凉足温阴阳手诊打通合参，观气色而知病机与流年吉凶。"
      />

      {/* Top Segmented Mode Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[var(--card-border)] bg-[var(--card-bg)]">
        {[
          { id: 'face' as const, label: '面相十二宫与望诊', sub: '9 大核心部位', icon: Eye },
          { id: 'colors' as const, label: '五色入五脏辨生死', sub: '常色 / 病色 / 真脏', icon: Palette },
          { id: 'palm' as const, label: '手诊掌纹与额掌温差', sub: '阴阳寒热晴雨表', icon: Hand },
          { id: 'cezi' as const, label: '天纪测字与拆字心法', sub: '加减拆字外应', icon: Type },
        ].map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-left border-b lg:border-b-0 sm:border-r last:border-r-0 border-[var(--card-border)] transition-colors flex flex-col gap-1 ${
                active
                  ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                  : 'bg-[var(--card-bg)] text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              <span className="inline-flex items-center gap-2 font-serif font-bold text-sm">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </span>
              <span
                className={`text-[11px] font-serif ${
                  active ? 'text-[var(--accent-on-solid)] opacity-85' : 'text-[var(--text-subtle)]'
                }`}
              >
                {tab.sub}
              </span>
            </button>
          );
        })}
      </div>

      {/* ========================== TAB 1: FACE ZONES ========================== */}
      {activeTab === 'face' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Song Ink-Line Facial Plate */}
          <div className="lg:col-span-5 border border-[var(--card-border)] bg-[var(--card-bg)] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-2.5">
              <div>
                <h3 className="font-serif font-bold text-base text-[var(--text-main)]">
                  面部宫位与五脏气色图
                </h3>
                <p className="text-xs font-serif text-[var(--text-subtle)] mt-0.5">
                  点选面部节点，同参《天纪》流年运势与《内经》脏腑病机
                </p>
              </div>
              <span className="text-[11px] font-mono text-[var(--text-subtle)]">三停五官</span>
            </div>

            <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-3">
              <svg
                viewBox="0 0 300 300"
                className="w-full max-w-[340px] mx-auto block select-none"
                aria-label="面相十二宫与五官望诊交互图"
              >
                {/* Three Divisions Dashed Lines (上停 / 中停 / 下停) */}
                <line
                  x1="20"
                  y1="106"
                  x2="280"
                  y2="106"
                  stroke="var(--card-border)"
                  strokeWidth="0.9"
                  strokeDasharray="3 3"
                />
                <line
                  x1="20"
                  y1="194"
                  x2="280"
                  y2="194"
                  stroke="var(--card-border)"
                  strokeWidth="0.9"
                  strokeDasharray="3 3"
                />
                <text x="24" y="98" fontSize="9" fill="var(--text-subtle)">
                  上停 · 天庭
                </text>
                <text x="24" y="188" fontSize="9" fill="var(--text-subtle)">
                  中停 · 鼻颧
                </text>
                <text x="24" y="276" fontSize="9" fill="var(--text-subtle)">
                  下停 · 地阁
                </text>

                {/* Ears Outline */}
                <path
                  d="M 64 134 C 44 132, 42 184, 66 188"
                  fill="var(--card-bg)"
                  stroke="var(--text-subtle)"
                  strokeWidth="1.2"
                />
                <path
                  d="M 236 134 C 256 132, 258 184, 234 188"
                  fill="var(--card-bg)"
                  stroke="var(--text-subtle)"
                  strokeWidth="1.2"
                />

                {/* Head & Jaw Contour */}
                <path
                  d="M 68 128 C 66 64, 96 34, 150 34 C 204 34, 234 64, 232 128 C 232 192, 212 248, 174 268 C 162 274, 138 274, 126 268 C 88 248, 68 192, 68 128 Z"
                  fill="var(--card-bg)"
                  stroke="var(--text-main)"
                  strokeWidth="1.4"
                />

                {/* Brows, Eyes, Nose, Lips Classical Linework */}
                <path
                  d="M 88 112 Q 112 103, 134 112 M 166 112 Q 188 103, 212 112"
                  fill="none"
                  stroke="var(--text-main)"
                  strokeWidth="1.4"
                />
                <path
                  d="M 92 136 Q 112 128, 132 136 Q 112 143, 92 136 Z M 168 136 Q 188 128, 208 136 Q 188 143, 168 136 Z"
                  fill="var(--bg-surface-soft)"
                  stroke="var(--text-main)"
                  strokeWidth="1.1"
                />
                <circle cx="112" cy="136" r="4" fill="var(--text-main)" />
                <circle cx="188" cy="136" r="4" fill="var(--text-main)" />
                <path
                  d="M 150 128 L 146 178 Q 134 184, 140 190 Q 150 195, 160 190 Q 166 184, 154 178 L 150 128"
                  fill="none"
                  stroke="var(--text-main)"
                  strokeWidth="1.1"
                />
                <path
                  d="M 124 226 Q 150 218, 176 226 Q 150 238, 124 226 Z"
                  fill="none"
                  stroke="var(--text-main)"
                  strokeWidth="1.2"
                />

                {/* Interactive Palace Nodes */}
                {FACE_ZONES.map((zone, idx) => {
                  const active = zone.id === activeFace.id;
                  const shortLabel = zone.palaceName.match(/（(.+?)）/)?.[1] || zone.palaceName.slice(0, 2);
                  return (
                    <g
                      key={zone.id}
                      onClick={() => setSelectedFaceId(zone.id)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedFaceId(zone.id);
                        }
                      }}
                    >
                      <rect
                        x={zone.svgPos.x - 16}
                        y={zone.svgPos.y - 10}
                        width="32"
                        height="20"
                        fill={active ? 'var(--accent-solid)' : 'var(--bg-surface-hover)'}
                        stroke={active ? 'var(--accent)' : 'var(--card-border)'}
                        strokeWidth={active ? 2 : 1}
                      />
                      <text
                        x={zone.svgPos.x}
                        y={zone.svgPos.y + 4}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight={active ? '700' : '600'}
                        fill={active ? 'var(--accent-on-solid)' : 'var(--text-main)'}
                      >
                        {shortLabel.slice(0, 2)}
                      </text>
                      <title>{`${idx + 1}. ${zone.palaceName}`}</title>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Quick Selector Grid */}
            <div className="grid grid-cols-3 gap-1.5">
              {FACE_ZONES.map(zone => {
                const active = zone.id === activeFace.id;
                const shortTitle = zone.palaceName.match(/（(.+?)）/)?.[1] || zone.palaceName;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedFaceId(zone.id)}
                    className={`px-2 py-1.5 text-xs font-serif border text-left truncate transition-colors ${
                      active
                        ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--accent-solid)] font-bold'
                        : 'bg-[var(--bg-surface-soft)] text-[var(--text-main)] border-[var(--card-border)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {shortTitle}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Detailed Reading Card */}
          <div className="lg:col-span-7 border border-[var(--card-border)] bg-[var(--card-bg)] p-6 space-y-5">
            <div className="pb-4 border-b border-[var(--card-border)] flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-serif font-bold text-[var(--accent)] tracking-wider">
                  {activeFace.siteName}
                </div>
                <h3 className="font-serif font-bold text-2xl text-[var(--text-main)] mt-1">
                  {activeFace.palaceName}
                </h3>
                <div className="text-xs font-serif text-[var(--jade)] mt-1 font-bold">
                  脏腑统属：{activeFace.organLink}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                <button
                  type="button"
                  onClick={() =>
                    handlePinXiangfa(
                      `xiangfa-face-${activeFace.id}`,
                      `面相望诊 · ${activeFace.palaceName}`,
                      `${activeFace.organLink}。${activeFace.medicalInspection}`
                    )
                  }
                  className="px-2.5 py-1 border border-[var(--accent-border)] bg-[var(--accent-light)] hover:bg-[var(--accent-solid)] text-xs font-serif font-bold text-[var(--accent)] hover:text-[var(--accent-on-solid)] inline-flex items-center gap-1 transition-colors"
                >
                  {pinnedId === `xiangfa-face-${activeFace.id}` ? (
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
                <span className="vermilion-stamp px-2 py-0.5 text-xs shrink-0">医相同参</span>
              </div>
            </div>

            <div className="space-y-4 font-serif text-sm">
              <div className="p-4 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                <div className="text-xs font-bold text-[var(--gold)] mb-1.5 inline-flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>《天纪》人相学与流年格局</span>
                </div>
                <p className="text-[var(--text-main)] leading-relaxed">
                  {activeFace.xiangfaReading}
                </p>
              </div>

              <div className="p-4 border-l-2 border-l-[var(--accent)] border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                <div className="text-xs font-bold text-[var(--accent)] mb-1.5 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>《黄帝内经》气色望诊与病机</span>
                </div>
                <p className="text-[var(--text-main)] leading-relaxed">
                  {activeFace.medicalInspection}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 border border-[var(--card-border)] bg-[var(--card-bg)]">
                  <div className="text-xs font-bold text-[var(--jade)] mb-1 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>明润吉兆（生机旺）</span>
                  </div>
                  <p className="text-xs text-[var(--text-main)] leading-relaxed">
                    {activeFace.auspiciousSign}
                  </p>
                </div>
                <div className="p-3.5 border border-[var(--card-border)] bg-[var(--card-bg)]">
                  <div className="text-xs font-bold text-[var(--accent)] mb-1 inline-flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>晦暗警兆（须早截断）</span>
                  </div>
                  <p className="text-xs text-[var(--text-main)] leading-relaxed">
                    {activeFace.warningSign}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--card-border)]">
              <div>
                <div className="text-xs font-serif font-bold text-[var(--text-subtle)] mb-2">
                  关联调治经方
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeFace.formulas.map(f => (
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
                  对应针灸穴位
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeFace.acupoints.map(pt => (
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

      {/* ========================== TAB 2: FIVE COLORS ========================== */}
      {activeTab === 'colors' && (
        <div className="space-y-4">
          <div className="p-4 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs sm:text-sm font-serif text-[var(--text-main)] leading-relaxed">
            <strong className="text-[var(--accent)]">《黄帝内经》五色望诊总纲：</strong>
            望色先分「有胃气（明润含蓄如帛裹珠）」与「无胃气（枯槁外露如炭灰死草）」。纵使重病缠身，只要面色仍带明润含蓄之光，皆主生机未绝！
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FIVE_COLORS_DIAGNOSTICS.map(item => (
              <div
                key={item.color}
                className="border border-[var(--card-border)] bg-[var(--card-bg)] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3 font-serif">
                  <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-2.5">
                    <div>
                      <h3 className="font-bold text-lg text-[var(--text-main)]">{item.color}</h3>
                      <div className="text-xs text-[var(--text-subtle)]">
                        五行属{item.element} · 主{item.organ}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handlePinXiangfa(
                            `xiangfa-color-${item.color}`,
                            `五色望诊 · ${item.color}（${item.organ}）`,
                            `${item.diseaseSign}；${item.niClinicalRule}`
                          )
                        }
                        className="px-2 py-0.5 border border-[var(--accent-border)] bg-[var(--bg-surface-soft)] hover:bg-[var(--accent-solid)] text-[11px] font-serif font-bold text-[var(--accent)] hover:text-[var(--accent-on-solid)] inline-flex items-center gap-1 transition-colors"
                      >
                        {pinnedId === `xiangfa-color-${item.color}` ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>已入案</span>
                          </>
                        ) : (
                          <>
                            <ClipboardPlus className="w-3 h-3" />
                            <span>入案</span>
                          </>
                        )}
                      </button>
                      <span className="vermilion-stamp px-2 py-0.5 text-xs">{item.element}</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs leading-relaxed">
                    <div className="p-2.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                      <span className="font-bold text-[var(--jade)]">【常色明润】</span>
                      <span className="text-[var(--text-main)]">{item.normalGlow}</span>
                    </div>
                    <div className="p-2.5 border border-[var(--card-border)] bg-[var(--card-bg)]">
                      <span className="font-bold text-[var(--gold)]">【病色表现】</span>
                      <span className="text-[var(--text-main)]">{item.diseaseSign}</span>
                    </div>
                    <div className="p-2.5 border-l-2 border-l-[var(--accent)] border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                      <span className="font-bold text-[var(--accent)]">【真脏枯色】</span>
                      <span className="text-[var(--text-main)]">{item.deadTrueOrganSign}</span>
                    </div>
                  </div>

                  <p className="text-xs text-[var(--text-muted)] leading-relaxed pt-1">
                    <strong className="text-[var(--text-main)]">倪师临证诀：</strong>
                    {item.niClinicalRule}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--card-border)] flex flex-wrap gap-1.5">
                  {item.formulas.map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => openFormula(f)}
                      className="px-2 py-1 text-xs font-serif border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================== TAB 3: PALM & TEMP ========================== */}
      {activeTab === 'palm' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 p-3 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
            <span className="text-xs font-serif font-bold text-[var(--text-muted)] mr-1">
              诊察维度：
            </span>
            {PALM_CATEGORIES.map(cat => {
              const active = palmCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPalmCategory(cat)}
                  className={`px-3 py-1 text-xs font-serif border transition-colors ${
                    active
                      ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--accent-solid)] font-bold'
                      : 'bg-[var(--card-bg)] text-[var(--text-main)] border-[var(--card-border)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPalmRules.map(rule => (
              <div
                key={rule.id}
                className="border border-[var(--card-border)] bg-[var(--card-bg)] p-5 flex flex-col justify-between gap-4 font-serif"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[var(--card-border)]">
                    <div>
                      <div className="text-[11px] font-bold text-[var(--accent)]">
                        {rule.category}
                      </div>
                      <h3 className="font-bold text-base text-[var(--text-main)] mt-0.5">
                        {rule.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handlePinXiangfa(
                          `xiangfa-palm-${rule.id}`,
                          `手诊阴阳 · ${rule.title}`,
                          `${rule.abnormalState}；${rule.niExplanation}`
                        )
                      }
                      className="px-2 py-0.5 border border-[var(--accent-border)] bg-[var(--bg-surface-soft)] hover:bg-[var(--accent-solid)] text-[11px] font-serif font-bold text-[var(--accent)] hover:text-[var(--accent-on-solid)] inline-flex items-center gap-1 transition-colors shrink-0"
                    >
                      {pinnedId === `xiangfa-palm-${rule.id}` ? (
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

                  <div className="grid grid-cols-1 gap-2.5 text-xs leading-relaxed">
                    <div className="p-3 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                      <span className="font-bold text-[var(--jade)]">【常人健康象】</span>
                      <span className="text-[var(--text-main)]">{rule.normalState}</span>
                    </div>
                    <div className="p-3 border border-[var(--card-border)] bg-[var(--card-bg)]">
                      <span className="font-bold text-[var(--accent)]">【阴阳反常象】</span>
                      <span className="text-[var(--text-main)]">{rule.abnormalState}</span>
                    </div>
                  </div>

                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    <strong className="text-[var(--text-main)]">倪师剖析：</strong>
                    {rule.niExplanation}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--card-border)] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {rule.formulas.map(f => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => openFormula(f)}
                        className="px-2 py-1 text-xs border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {rule.acupoints.map(pt => (
                      <button
                        key={pt}
                        type="button"
                        onClick={() => openAcupoint(pt)}
                        className="px-2 py-1 text-xs border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--jade)] hover:border-[var(--jade)] transition-colors"
                      >
                        {pt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================== TAB 4: CEZI ========================== */}
      {activeTab === 'cezi' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 4 Classical Calligraphy Glyph Cards */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {CEZI_CASES.map(item => {
              const active = item.id === activeCezi.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedCeziId(item.id)}
                  className={`p-5 border text-center transition-colors flex flex-col items-center gap-2.5 ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--bg-surface-hover)]'
                      : 'border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent-border)]'
                  }`}
                >
                  <div
                    className={`w-16 h-16 border flex items-center justify-center font-serif text-4xl font-bold ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                        : 'border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-main)]'
                    }`}
                  >
                    {item.character}
                  </div>
                  <div className="text-xs font-serif font-bold text-[var(--accent)]">
                    {item.method}
                  </div>
                  <div className="text-[11px] font-serif text-[var(--text-muted)] line-clamp-2">
                    {item.questionContext}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Detailed Cezi Breakdown */}
          <div className="lg:col-span-7 border border-[var(--card-border)] bg-[var(--card-bg)] p-6 space-y-5 font-serif">
            <div className="pb-4 border-b border-[var(--card-border)] flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 border border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] flex items-center justify-center text-4xl font-bold shrink-0">
                  {activeCezi.character}
                </div>
                <div>
                  <div className="text-xs font-bold text-[var(--accent)]">{activeCezi.method}</div>
                  <h3 className="font-bold text-xl text-[var(--text-main)] mt-0.5">
                    测「{activeCezi.character}」字机锋拆解
                  </h3>
                  <p className="text-xs text-[var(--text-subtle)] mt-1">
                    {activeCezi.questionContext}
                  </p>
                </div>
              </div>
              <span className="vermilion-stamp px-2 py-0.5 text-xs shrink-0">天纪外应</span>
            </div>

            <div className="space-y-4 text-sm">
              <div className="p-4 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                <div className="text-xs font-bold text-[var(--text-subtle)] mb-1">
                  字形拆解与部件会意
                </div>
                <p className="text-[var(--text-main)] leading-relaxed">{activeCezi.breakdown}</p>
              </div>

              <div className="p-4 border-l-2 border-l-[var(--accent)] border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                <div className="text-xs font-bold text-[var(--accent)] mb-1 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>倪师断语与破局指点</span>
                </div>
                <p className="text-[var(--text-main)] leading-relaxed">{activeCezi.niReading}</p>
              </div>

              <div className="p-4 border border-[var(--card-border)] bg-[var(--card-bg)]">
                <div className="text-xs font-bold text-[var(--gold)] mb-1">
                  《天纪》测字总诀心法
                </div>
                <p className="text-[var(--text-muted)] leading-relaxed">{activeCezi.principle}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
