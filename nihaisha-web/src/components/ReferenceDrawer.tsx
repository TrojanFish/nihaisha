import React, { useEffect, useState, useMemo, useRef } from 'react';
import { X, ArrowUpRight, ArrowLeft, Scale, ShieldAlert, FileText, Sparkles, Compass, Ruler, Zap, BookOpen, FlaskConical, Stethoscope, Sprout, Columns2, ClipboardPlus, Check, AlertTriangle } from 'lucide-react';
import { formulasData, Formula } from '../data/formulas';
import { hantangData, HanTangItem } from '../data/hantangFormulas';
import { acupunctureData, Acupoint } from '../data/acupuncture';
import { bencaoHerbsData, CLASSIC_HERB_PAIRS, BencaoHerb, ClassicHerbPair } from '../data/bencaoHerbs';
import { getHerbPharmacology } from '../data/herbPharmacology';
import { buildReverseHerbIndex, normalizeBaseHerbName } from '../utils/herbIndex';
import {
  ZHONGJING_PULSES,
  ABDOMINAL_ZONES,
  TENDER_POINT_DIAGNOSTICS,
  PulseItem,
  AbdominalZone,
  TenderPointDiagnostic,
} from '../data/diagnostics';
import {
  pinFormulaToCase,
  pinHerbToCase,
  pinAcupointToCase,
  pinFindingToCase,
} from '../utils/clinicalCaseSession';
import { getAcupointSafetyGuide, MERIDIAN_FLOW_REGISTRY, NeedleAngleType } from '../data/acupointSafety';
import {
  getAcupointShanghanSynergy,
  resolveVerifiedFormulas,
  getRelatedAcupointNamesForFormula,
  SIX_MERIDIAN_STYLE,
} from '../data/acupointShanghan';
import { PRECISION_POINTS } from './HumanBodyMap';
import { hexagramsData, Hexagram } from '../data/hexagrams';
import { loadAllMergedCases, MergedCase } from '../data/cases';
import { TabId } from '../utils/navigation';
import { BookmarkButton } from './BookmarkButton';
import { useBodyScrollLock } from '../utils/useBodyScrollLock';

export interface ReferenceTarget {
  type: 'formula' | 'hantang' | 'acupoint' | 'hexagram' | 'bencao' | 'diagnostic' | 'herbPair';
  id: string;
}

interface ReferenceDrawerProps {
  target: ReferenceTarget | null;
  onClose: () => void;
  onNavigate: (tab: TabId, itemId?: string) => void;
  onSelectTarget?: (next: ReferenceTarget) => void;
  onOpenSafetyModal?: () => void;
}

const ANGLE_META: Record<NeedleAngleType, { title: string; badge: string }> = {
  'moxa-only': { title: '禁针 · 隔盐隔姜灸剖面', badge: '仅灸禁针' },
  'tiantu-hook': { title: '先直后平 · 贴胸骨后缘', badge: '折向平刺' },
  'oblique-spine': { title: '45° 斜刺 · 避开深层脏器', badge: '斜刺护脏' },
  'oblique-nose': { title: '向对侧鼻尖/下颌斜刺', badge: '严控方向' },
  'horizontal-subcutaneous': { title: '15° 沿皮平刺 · 护骨膜', badge: '沿皮平刺' },
  'bleed-prick': { title: '0.1 寸极浅点刺放血', badge: '浅刺点血' },
  perpendicular: { title: '90° 常规直刺 · 肌层得气', badge: '常规直刺' },
};

const NeedleAngleMiniDiagram: React.FC<{
  angleType: NeedleAngleType;
  hazardZoneLabel: string;
  riskLevel: '高慎' | '慎刺' | '常规';
}> = ({ angleType, hazardZoneLabel, riskLevel }) => {
  const meta = ANGLE_META[angleType];
  return (
    <div className="bronze-plate border border-[var(--card-border)] bg-[var(--card-bg)] p-2.5 space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[10px] font-serif">
        <span className="font-bold text-[var(--text-main)]">进针方向与解剖深度剖面图</span>
        <span
          className={`font-bold ${
            riskLevel === '高慎'
              ? 'text-[var(--accent)]'
              : riskLevel === '慎刺'
              ? 'text-[var(--gold)]'
              : 'text-[var(--jade)]'
          }`}
        >
          {meta.badge}
        </span>
      </div>

      <svg
        viewBox="0 0 280 98"
        role="img"
        aria-label={`进针剖面示意图 - ${meta.title}`}
        className="w-full h-auto block select-none"
      >
        <defs>
          <pattern id="hazardHatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="6" stroke="var(--meridian-cinnabar)" strokeWidth="1" opacity="0.35" />
          </pattern>
        </defs>

        {/* Backdrop */}
        <rect x="0" y="0" width="280" height="98" fill="var(--plate-bg-inner)" />

        {/* Anatomical Strata: Skin (y: 30-39), Muscle (y: 39-68), Deep Hazard Zone (y: 68-94) */}
        <rect x="10" y="30" width="260" height="9" fill="var(--bronze-light)" opacity="0.52" />
        <line x1="10" y1="30" x2="270" y2="30" stroke="var(--bronze-stroke)" strokeWidth="1.2" />
        <rect x="10" y="39" width="260" height="29" fill="var(--bronze-mid)" opacity="0.22" />
        <line x1="10" y1="39" x2="270" y2="39" stroke="var(--bronze-detail)" strokeWidth="0.7" strokeDasharray="3 2" opacity="0.65" />
        <rect x="10" y="68" width="260" height="24" fill="url(#hazardHatch)" stroke="var(--meridian-cinnabar)" strokeWidth="0.7" strokeDasharray="3 2" opacity="0.75" />

        {/* Layer Labels on Right */}
        <g fontSize="8" fontFamily="serif" fill="var(--plate-ink-muted)" textAnchor="end">
          <text x="266" y="37">表皮</text>
          <text x="266" y="56">肌层安全区</text>
          <text x="266" y="83" fill="var(--meridian-cinnabar)" fontWeight="700">
            深层险区
          </text>
        </g>

        {/* Specific Needle / Moxa Trajectory */}
        {angleType === 'moxa-only' && (
          <g>
            {/* Umbilicus depression + salt bed + glowing moxa cone */}
            <path d="M98,30 Q114,38 130,30" fill="var(--plate-bg-inner)" stroke="var(--bronze-stroke)" strokeWidth="1.2" />
            <ellipse cx="114" cy="29" rx="16" ry="3.5" fill="var(--bronze-specular)" stroke="var(--bronze-detail)" strokeWidth="0.8" />
            <path d="M104,27 L114,8 L124,27 Z" fill="var(--meridian-ochre)" stroke="var(--bronze-stroke)" strokeWidth="1" opacity="0.88" />
            <circle cx="114" cy="9" r="3" fill="var(--meridian-cinnabar)" />
            {/* Heat radiance rays into abdomen */}
            <path d="M106,38 L102,54 M114,39 L114,58 M122,38 L126,54" stroke="var(--meridian-ochre)" strokeWidth="1.2" strokeDasharray="2 2" />
            {/* Forbidden needle icon on left */}
            <g opacity="0.85">
              <line x1="48" y1="12" x2="62" y2="26" stroke="var(--meridian-cinnabar)" strokeWidth="1.4" />
              <line x1="62" y1="12" x2="48" y2="26" stroke="var(--meridian-cinnabar)" strokeWidth="1.4" />
              <text x="55" y="49" fontSize="8" fontFamily="serif" fontWeight="700" fill="var(--meridian-cinnabar)" textAnchor="middle">
                严禁针刺
              </text>
            </g>
          </g>
        )}

        {angleType === 'tiantu-hook' && (
          <g>
            {/* Sternum bone edge */}
            <rect x="136" y="34" width="16" height="44" rx="2" fill="var(--bronze-mid)" opacity="0.6" stroke="var(--bronze-stroke)" strokeWidth="1" />
            <text x="144" y="58" fontSize="7" fontFamily="serif" fill="var(--plate-ink)" textAnchor="middle">胸骨</text>
            {/* Forbidden straight path */}
            <line x1="124" y1="12" x2="124" y2="76" stroke="var(--meridian-cinnabar)" strokeWidth="1" strokeDasharray="2.5 2" opacity="0.7" />
            <text x="116" y="76" fontSize="7.5" fontFamily="serif" fill="var(--meridian-cinnabar)" textAnchor="end">禁直刺</text>
            {/* Correct hooked path: 0.2 cun then along sternum posterior */}
            <path d="M124,10 L124,36 Q124,44 132,48 L132,64" fill="none" stroke="var(--meridian-jade)" strokeWidth="2.1" strokeLinecap="round" />
            <circle cx="132" cy="64" r="2.2" fill="var(--meridian-jade)" />
            <text x="92" y="21" fontSize="8" fontFamily="serif" fontWeight="700" fill="var(--meridian-jade)" textAnchor="end">
              先直0.2寸→贴骨平刺
            </text>
          </g>
        )}

        {angleType === 'oblique-spine' && (
          <g>
            {/* Forbidden vertical deep needle */}
            <line x1="112" y1="12" x2="112" y2="78" stroke="var(--meridian-cinnabar)" strokeWidth="1" strokeDasharray="2.5 2" opacity="0.65" />
            <text x="106" y="78" fontSize="7.5" fontFamily="serif" fill="var(--meridian-cinnabar)" textAnchor="end">禁直刺</text>
            {/* Safe 45-deg oblique needle */}
            <line x1="92" y1="10" x2="146" y2="56" stroke="var(--meridian-jade)" strokeWidth="2.1" strokeLinecap="round" />
            <line x1="86" y1="5" x2="96" y2="14" stroke="var(--bronze-stroke)" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M118,30 A14,14 0 0,1 129,39" fill="none" stroke="var(--meridian-jade)" strokeWidth="1" />
            <text x="136" y="24" fontSize="8" fontFamily="serif" fontWeight="700" fill="var(--meridian-jade)">
              45° 斜刺肌层
            </text>
          </g>
        )}

        {angleType === 'oblique-nose' && (
          <g>
            {/* Forbidden upward/inward trajectory */}
            <line x1="128" y1="22" x2="94" y2="76" stroke="var(--meridian-cinnabar)" strokeWidth="1" strokeDasharray="2.5 2" opacity="0.68" />
            <text x="88" y="78" fontSize="7.5" fontFamily="serif" fill="var(--meridian-cinnabar)" textAnchor="end">禁向内上</text>
            {/* Safe oblique trajectory toward nose/jaw */}
            <line x1="92" y1="14" x2="156" y2="54" stroke="var(--meridian-jade)" strokeWidth="2.1" strokeLinecap="round" />
            <line x1="86" y1="10" x2="96" y2="16" stroke="var(--bronze-stroke)" strokeWidth="3.2" strokeLinecap="round" />
            <text x="158" y="23" fontSize="8" fontFamily="serif" fontWeight="700" fill="var(--meridian-jade)">
              朝对侧鼻尖/下颌斜刺
            </text>
          </g>
        )}

        {angleType === 'horizontal-subcutaneous' && (
          <g>
            {/* Safe 15-deg subcutaneous threading */}
            <line x1="66" y1="22" x2="158" y2="38" stroke="var(--meridian-jade)" strokeWidth="2.1" strokeLinecap="round" />
            <line x1="56" y1="20" x2="70" y2="23" stroke="var(--bronze-stroke)" strokeWidth="3.2" strokeLinecap="round" />
            <text x="156" y="22" fontSize="8" fontFamily="serif" fontWeight="700" fill="var(--meridian-jade)" textAnchor="middle">
              15° 沿皮平刺（皮下筋膜层）
            </text>
          </g>
        )}

        {angleType === 'bleed-prick' && (
          <g>
            {/* Superficial venous capillary */}
            <ellipse cx="122" cy="36" rx="18" ry="3" fill="var(--meridian-cinnabar)" opacity="0.35" />
            {/* Shallow 0.1 cun lancet needle */}
            <line x1="104" y1="10" x2="122" y2="35" stroke="var(--meridian-cinnabar)" strokeWidth="2.1" strokeLinecap="round" />
            <line x1="100" y1="4" x2="107" y2="14" stroke="var(--bronze-stroke)" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="126" cy="27" r="2.2" fill="var(--meridian-cinnabar)" />
            <text x="136" y="22" fontSize="8" fontFamily="serif" fontWeight="700" fill="var(--meridian-cinnabar)">
              三棱针浅刺 0.1 寸出微血
            </text>
          </g>
        )}

        {angleType === 'perpendicular' && (
          <g>
            {/* Clean 90-deg perpendicular needle into safe mid-muscle */}
            <line x1="120" y1="8" x2="120" y2="57" stroke="var(--meridian-jade)" strokeWidth="2.1" strokeLinecap="round" />
            <line x1="120" y1="4" x2="120" y2="14" stroke="var(--bronze-stroke)" strokeWidth="3.4" strokeLinecap="round" />
            <rect x="120" y="22" width="8" height="8" fill="none" stroke="var(--meridian-jade)" strokeWidth="0.9" />
            <circle cx="120" cy="57" r="2.6" fill="var(--meridian-jade)" opacity="0.8" />
            <text x="136" y="23" fontSize="8" fontFamily="serif" fontWeight="700" fill="var(--meridian-jade)">
              90° 垂直进针 · 肌层得气
            </text>
          </g>
        )}
      </svg>

      <div className="text-[10px] font-serif text-[var(--text-muted)] flex items-center justify-between gap-2">
        <span>深层避让：{hazardZoneLabel}</span>
      </div>
    </div>
  );
};

const CN_NUM: Record<string, number> = {
  半: 0.5,
  一: 1,
  二: 2,
  两: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
  十: 10,
  十二: 12,
  十四: 14,
  十六: 16,
};

function estimateGrams(dosageText: string, liangPerGram: number, multiplier: number): string | null {
  // Prefer Han weight expressions: e.g. 三两, 一两半, 半斤, 一斤, 五钱
  const halfLiangMatch = dosageText.match(/([一二三四五六七八九十])两半/);
  if (halfLiangMatch) {
    const val = (CN_NUM[halfLiangMatch[1]] || 1) + 0.5;
    return `${Math.round(val * liangPerGram * multiplier * 10) / 10}g`;
  }
  const liangMatch = dosageText.match(/(十二|十四|十六|[半一二三四五六七八九十])两/);
  if (liangMatch) {
    const val = CN_NUM[liangMatch[1]] ?? 1;
    return `${Math.round(val * liangPerGram * multiplier * 10) / 10}g`;
  }
  if (dosageText.includes('半斤')) {
    return `${Math.round(8 * liangPerGram * multiplier * 10) / 10}g`;
  }
  if (dosageText.includes('一斤')) {
    return `${Math.round(16 * liangPerGram * multiplier * 10) / 10}g`;
  }
  const qianMatch = dosageText.match(/(\d+(?:\.\d+)?)\s*钱/);
  if (qianMatch) {
    const val = parseFloat(qianMatch[1]);
    return `${Math.round(val * 3.75 * multiplier * 10) / 10}g`;
  }
  const gramMatch = dosageText.match(/(\d+(?:\.\d+)?)(?:\s*[~～-]\s*(\d+(?:\.\d+)?))?\s*g/i);
  if (gramMatch) {
    const low = parseFloat(gramMatch[1]);
    const high = gramMatch[2] ? parseFloat(gramMatch[2]) : null;
    if (high) {
      return `${Math.round(low * multiplier)}~${Math.round(high * multiplier)}g`;
    }
    return `${Math.round(low * multiplier * 10) / 10}g`;
  }
  return null;
}

export const ReferenceDrawer: React.FC<ReferenceDrawerProps> = ({
  target,
  onClose,
  onNavigate,
  onSelectTarget,
  onOpenSafetyModal,
}) => {
  const [liangStandard, setLiangStandard] = useState<3 | 15>(3);
  const [multiplier, setMultiplier] = useState<number>(1);
  const [relatedCases, setRelatedCases] = useState<MergedCase[]>([]);
  const [casesLoading, setCasesLoading] = useState(false);
  const [history, setHistory] = useState<Array<{ target: ReferenceTarget; label: string }>>([]);
  const [pinnedFeedback, setPinnedFeedback] = useState(false);
  const bodyScrollRef = useRef<HTMLDivElement | null>(null);
  const internalNavRef = useRef(false);
  const reverseHerbIndex = useMemo(() => buildReverseHerbIndex(), []);

  useBodyScrollLock(Boolean(target));

  useEffect(() => {
    if (!target) {
      setHistory([]);
      return;
    }
    if (internalNavRef.current) {
      internalNavRef.current = false;
    } else {
      setHistory([]);
    }
    bodyScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [target]);

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, onClose]);

  const resolved = useMemo(() => {
    if (!target) return null;
    if (target.type === 'formula') {
      const f = formulasData.find(
        item => item.id === target.id || item.name === target.id || item.name.includes(target.id)
      );
      return f ? { type: 'formula' as const, data: f } : null;
    }
    if (target.type === 'hantang') {
      const norm = target.id.toUpperCase();
      const h = hantangData.find(
        item => item.code.toUpperCase() === norm || item.name.includes(target.id)
      );
      return h ? { type: 'hantang' as const, data: h } : null;
    }
    if (target.type === 'acupoint') {
      const clean = target.id.replace(/（.*?）|\(.*?\)/g, '').replace(/穴$/, '').trim();
      const a = acupunctureData.find(
        item =>
          item.name === target.id ||
          item.name.replace(/（.*?）|\(.*?\)/g, '').replace(/穴$/, '').trim() === clean
      );
      return a ? { type: 'acupoint' as const, data: a } : null;
    }
    if (target.type === 'hexagram') {
      const num = Number(target.id);
      const hx = hexagramsData.find(item => item.num === num || item.name === target.id);
      return hx ? { type: 'hexagram' as const, data: hx } : null;
    }
    if (target.type === 'bencao') {
      const norm = normalizeBaseHerbName(target.id);
      const herb = bencaoHerbsData.find(
        item =>
          item.id === target.id ||
          item.name === target.id ||
          normalizeBaseHerbName(item.name) === norm ||
          (item.alias && item.alias.includes(target.id))
      );
      return herb ? { type: 'bencao' as const, data: herb } : null;
    }
    if (target.type === 'herbPair') {
      const pair = CLASSIC_HERB_PAIRS.find(
        item => item.id === target.id || item.title === target.id
      );
      return pair ? { type: 'herbPair' as const, data: pair } : null;
    }
    if (target.type === 'diagnostic') {
      const [prefix, rawId] = target.id.includes(':')
        ? (target.id.split(':') as [string, string])
        : ['', target.id];
      if (prefix === 'pulse' || !prefix) {
        const p = ZHONGJING_PULSES.find(item => item.id === rawId || item.name.includes(rawId));
        if (p) return { type: 'diagnostic' as const, kind: 'pulse' as const, data: p };
      }
      if (prefix === 'abdomen' || !prefix) {
        const z = ABDOMINAL_ZONES.find(item => item.id === rawId || item.name.includes(rawId));
        if (z) return { type: 'diagnostic' as const, kind: 'abdomen' as const, data: z };
      }
      if (prefix === 'tender' || !prefix) {
        const t = TENDER_POINT_DIAGNOSTICS.find(
          item =>
            item.id === rawId ||
            item.vertebraOrSite.includes(rawId) ||
            item.organOrDisease.includes(rawId)
        );
        if (t) return { type: 'diagnostic' as const, kind: 'tender' as const, data: t };
      }
      return null;
    }
    return null;
  }, [target]);

  const currentLabel = useMemo(() => {
    if (!resolved) return '';
    if (resolved.type === 'formula') return resolved.data.name;
    if (resolved.type === 'hantang') return `${resolved.data.code} ${resolved.data.name}`;
    if (resolved.type === 'acupoint') return resolved.data.name;
    if (resolved.type === 'bencao') return resolved.data.name;
    if (resolved.type === 'herbPair') return resolved.data.title;
    if (resolved.type === 'diagnostic') {
      if (resolved.kind === 'tender') return resolved.data.vertebraOrSite;
      return resolved.data.name;
    }
    return resolved.data.name;
  }, [resolved]);

  const canPinToCase = Boolean(resolved && resolved.type !== 'hexagram');

  const handlePinCurrentToCase = () => {
    if (!resolved) return;
    if (resolved.type === 'formula') {
      pinFormulaToCase(resolved.data.id, 'formula');
    } else if (resolved.type === 'hantang') {
      pinFormulaToCase(resolved.data.code, 'hantang');
    } else if (resolved.type === 'acupoint') {
      pinAcupointToCase({
        name: resolved.data.name,
        meridian: resolved.data.meridian,
        methodNote: '朱批浮笺联动取穴',
      });
    } else if (resolved.type === 'bencao') {
      pinHerbToCase(resolved.data.name, 9, '神农本草加味');
    } else if (resolved.type === 'herbPair') {
      pinHerbToCase(resolved.data.herbA, 9, `药对·${resolved.data.title}`);
      pinHerbToCase(resolved.data.herbB, 9, `药对·${resolved.data.title}`);
    } else if (resolved.type === 'diagnostic') {
      if (resolved.kind === 'pulse') {
        pinFindingToCase({
          id: `diag-pulse-${resolved.data.id}`,
          category: 'pulse',
          title: resolved.data.name,
          summary: `${resolved.data.depth} · ${resolved.data.meridianLink}`,
          diagnosticRefId: `pulse:${resolved.data.id}`,
        });
      } else if (resolved.kind === 'abdomen') {
        pinFindingToCase({
          id: `diag-abd-${resolved.data.id}`,
          category: 'abdomen',
          title: resolved.data.name,
          summary: `${resolved.data.regionLabel} · ${resolved.data.palpationSign}`,
          diagnosticRefId: `abdomen:${resolved.data.id}`,
        });
      } else {
        pinFindingToCase({
          id: `diag-tender-${resolved.data.id}`,
          category: 'tender',
          title: `${resolved.data.vertebraOrSite} · ${resolved.data.organOrDisease}`,
          summary: resolved.data.inspectionMethod,
          diagnosticRefId: `tender:${resolved.data.id}`,
        });
      }
    }
    setPinnedFeedback(true);
    window.setTimeout(() => setPinnedFeedback(false), 1800);
  };

  const handleSwitchTarget = (next: ReferenceTarget) => {
    if (!onSelectTarget || !target) return;
    internalNavRef.current = true;
    setHistory(prev => {
      const trimmed = prev.slice(-5);
      return [...trimmed, { target, label: currentLabel || target.id }];
    });
    onSelectTarget(next);
  };

  const handleGoBack = () => {
    if (!onSelectTarget || history.length === 0) return;
    const prevEntry = history[history.length - 1];
    internalNavRef.current = true;
    setHistory(prev => prev.slice(0, -1));
    onSelectTarget(prevEntry.target);
  };

  // Load matching clinical cases for formulas / hantang / acupoints
  useEffect(() => {
    if (
      !resolved ||
      (resolved.type !== 'formula' &&
        resolved.type !== 'hantang' &&
        resolved.type !== 'acupoint')
    ) {
      setRelatedCases([]);
      return;
    }
    let cancelled = false;
    setCasesLoading(true);
    const searchTerm =
      resolved.type === 'formula'
        ? resolved.data.name
        : resolved.type === 'hantang'
        ? resolved.data.code
        : resolved.data.name.replace(/（.*?）|\(.*?\)/g, '').replace(/穴$/, '').trim();
    loadAllMergedCases()
      .then(all => {
        if (cancelled) return;
        const matches = all
          .filter(
            c =>
              c.formula.includes(searchTerm) ||
              c.diagnosis.includes(searchTerm) ||
              c.pathology.includes(searchTerm)
          )
          .slice(0, 3);
        setRelatedCases(matches);
      })
      .finally(() => {
        if (!cancelled) setCasesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [resolved]);

  if (!target || !resolved) return null;

  const renderFormulaContent = (formula: Formula) => {
    const hasPotentHerb = formula.ingredients.some(ing =>
      /附子|乌头|麻黄|细辛|半夏|大戟|甘遂|芫花|石膏/.test(ing.herb)
    );

    return (
      <div className="space-y-6">
        {/* Title & Bookmark */}
        <div className="border-b border-[var(--card-border)] pb-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--accent)] tracking-wider">
              经方朱批 · {formula.meridian}
            </span>
            <BookmarkButton
              tab="matcher"
              itemId={formula.id}
              title={formula.name}
              subtitle={formula.indications}
              categoryLabel="经方"
            />
          </div>
          <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] tracking-tight leading-snug">{formula.name}</h3>
          <p className="text-xs font-serif text-[var(--text-muted)]">{formula.category} · 脉象：{formula.pulse}</p>
        </div>

        {/* Inline Interactive Dosage Converter */}
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h4 className="text-xs font-serif font-bold text-[var(--text-main)] flex items-center gap-1.5 tracking-wider">
              <Scale className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>原方组成与实时克数换算</span>
            </h4>
            <div className="flex items-center gap-1 text-[11px]">
              <button
                type="button"
                onClick={() => setLiangStandard(3)}
                className={`px-2 py-0.5 border transition-colors ${
                  liangStandard === 3
                    ? 'bg-[var(--accent-solid)] text-white border-[var(--accent)]'
                    : 'bg-[var(--bg-surface-soft)] text-[var(--text-muted)] border-[var(--card-border)]'
                }`}
              >
                1两=3g
              </button>
              <button
                type="button"
                onClick={() => setLiangStandard(15)}
                className={`px-2 py-0.5 border transition-colors ${
                  liangStandard === 15
                    ? 'bg-[var(--accent-solid)] text-white border-[var(--accent)]'
                    : 'bg-[var(--bg-surface-soft)] text-[var(--text-muted)] border-[var(--card-border)]'
                }`}
              >
                1两=15g
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
            <span>剂量倍数：</span>
            {[0.5, 1, 1.5, 2].map(m => (
              <button
                key={m}
                type="button"
                onClick={() => setMultiplier(m)}
                className={`px-2 py-0.5 border font-mono tabular-nums transition-colors ${
                  multiplier === m
                    ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--card-bg)] font-bold'
                    : 'border-[var(--card-border)] text-[var(--text-muted)] hover:border-[var(--accent-border)]'
                }`}
              >
                {m}×
              </button>
            ))}
          </div>

          <div className="border-y border-[var(--card-border)] divide-y divide-[var(--card-border-subtle)] text-xs sm:text-sm">
            {formula.ingredients.map((ing, idx) => {
              const est = estimateGrams(ing.dosage, liangStandard, multiplier);
              return (
                <div key={idx} className="py-2 flex items-center justify-between gap-3">
                  <span className="font-serif font-bold text-[var(--text-main)]">{ing.herb}</span>
                  <div className="text-right font-mono tabular-nums">
                    <span className="text-[var(--text-muted)] text-xs">{ing.dosage}</span>
                    {est && (
                      <span className="ml-2 font-bold text-[var(--accent)]">≈ {est}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {hasPotentHerb && (
            <div className="song-marginalia-note text-xs text-[var(--text-main)] flex items-start justify-between gap-2">
              <div className="flex items-start gap-1.5">
                <ShieldAlert className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                <span>含峻烈或需先煎/注意配伍之药味，临证须遵循炮制煎服法与十八反规范。</span>
              </div>
              {onOpenSafetyModal && (
                <button
                  type="button"
                  onClick={onOpenSafetyModal}
                  className="text-[var(--accent)] font-serif font-bold hover:underline shrink-0"
                >
                  查禁忌
                </button>
              )}
            </div>
          )}
        </div>

        {/* Indications & Ni Commentary */}
        <div className="space-y-4 text-xs sm:text-sm leading-relaxed">
          <div>
            <h4 className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-wider mb-1">主治证候</h4>
            <p className="text-[var(--text-main)] font-serif">{formula.indications}</p>
          </div>
          <div className="pl-3.5 border-l-2 border-[var(--accent)] space-y-1">
            <h4 className="text-xs font-serif font-bold text-[var(--accent)] tracking-wider">倪师临证朱批</h4>
            <p className="text-[var(--text-main)] font-serif">{formula.niInsights}</p>
          </div>
          {formula.contraindications && (
            <div>
              <h4 className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-wider mb-1">禁忌与注意</h4>
              <p className="text-[var(--text-muted)]">{formula.contraindications}</p>
            </div>
          )}
        </div>

        {/* Reverse-linked Paired Acupoints (由方寻穴 · 针药合参) */}
        {(() => {
          const pairedPoints = getRelatedAcupointNamesForFormula(formula.name);
          if (pairedPoints.length === 0) return null;
          return (
            <div className="border-t border-[var(--card-border)] pt-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-[var(--jade)] font-serif flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>本方针药合参常用配穴</span>
                </h4>
                <span className="text-[10px] font-serif text-[var(--text-subtle)]">点击直查穴位浮笺</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {pairedPoints.map(ptName => (
                  <button
                    key={ptName}
                    type="button"
                    onClick={() => {
                      if (onSelectTarget) {
                        handleSwitchTarget({ type: 'acupoint', id: ptName });
                      } else {
                        onClose();
                        onNavigate('acupuncture', ptName);
                      }
                    }}
                    className="px-2 py-1 border border-[var(--jade-border)] bg-[var(--bg-surface-soft)] hover:bg-[var(--jade-solid)] hover:text-[var(--accent-on-solid)] text-[11px] font-serif font-bold text-[var(--jade)] transition-colors inline-flex items-center gap-1"
                  >
                    <span>{ptName}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-75" />
                  </button>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Matching Real Cases */}
        <div className="space-y-2.5 pt-2 border-t border-[var(--card-border)]">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-serif font-bold text-[var(--text-main)] flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>相关汉唐真案</span>
            </h4>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('cases', `q:${formula.name}`);
              }}
              className="text-xs text-[var(--accent)] hover:underline flex items-center gap-0.5"
            >
              <span>全部同方医案</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          {casesLoading ? (
            <p className="text-xs text-[var(--text-muted)]">正在检索 1,257 例医案...</p>
          ) : relatedCases.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">可点击上方链接按方名关键词检索全部医案。</p>
          ) : (
            <div className="divide-y divide-[var(--card-border-subtle)] border-y border-[var(--card-border-subtle)]">
              {relatedCases.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('cases', String(c.id));
                  }}
                  className="w-full text-left py-2.5 hover:pl-1 transition-all group"
                >
                  <div className="text-xs font-serif font-bold text-[var(--text-main)] group-hover:text-[var(--accent)]">
                    医案 #{c.id} · {c.diagnosis || '临证施治'}
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                    {c.formula || c.pathology}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer Action */}
        <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigate('converter', formula.id);
            }}
            className="w-full py-2.5 px-3 border border-[var(--accent)] bg-[var(--card-bg)] hover:bg-[var(--accent-solid)] text-[var(--accent)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Scale className="w-3.5 h-3.5" />
            <span>载入合方配伍台</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigate('matcher', formula.id);
            }}
            className="w-full py-2.5 px-3 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>展开完整辨证</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  };

  const renderHanTangContent = (ht: HanTangItem) => (
    <div className="space-y-6">
      <div className="border-b border-[var(--card-border)] pb-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold text-[var(--accent)]">{ht.code} · {ht.category}</span>
          <BookmarkButton
            tab="hantang"
            itemId={ht.code}
            title={`${ht.code} ${ht.name}`}
            subtitle={ht.indications}
            categoryLabel="汉唐方"
          />
        </div>
        <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] tracking-tight leading-snug">{ht.name}</h3>
        <p className="text-xs font-serif text-[var(--text-muted)]">经方原型：{ht.prototype}</p>
      </div>

      <div className="space-y-4 text-xs sm:text-sm leading-relaxed">
        <div>
          <h4 className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-wider mb-1">主治适应证</h4>
          <p className="text-[var(--text-main)] font-serif">{ht.indications}</p>
        </div>
        <div className="pl-3.5 border-l-2 border-[var(--accent)] space-y-1">
          <h4 className="text-xs font-serif font-bold text-[var(--accent)] tracking-wider">倪师汉唐批注</h4>
          <p className="text-[var(--text-main)] font-serif">{ht.notes}</p>
        </div>
      </div>

      {relatedCases.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-[var(--card-border)]">
          <h4 className="text-xs font-serif font-bold text-[var(--text-main)] tracking-wider">相关临床医案</h4>
          <div className="divide-y divide-[var(--card-border-subtle)] border-y border-[var(--card-border-subtle)]">
            {relatedCases.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('cases', String(c.id));
                }}
                className="w-full text-left py-2 hover:pl-1 transition-all group"
              >
                <div className="text-xs font-serif font-bold text-[var(--text-main)] group-hover:text-[var(--accent)]">
                  医案 #{c.id} · {c.diagnosis}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          onClose();
          onNavigate('hantang', ht.code);
        }}
        className="w-full py-2.5 px-4 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs sm:text-sm font-serif font-medium flex items-center justify-center gap-1.5 transition-colors"
      >
        <span>在汉唐百方查看详情</span>
        <ArrowUpRight className="w-4 h-4" />
      </button>
    </div>
  );

  const renderAcupointContent = (acu: Acupoint) => {
    const cleanAcu = acu.name.replace(/（.*?）|\(.*?\)/g, '').replace(/穴$/, '').trim();
    const precision = PRECISION_POINTS.find(
      p => p.name.replace(/（.*?）|\(.*?\)/g, '').replace(/穴$/, '').trim() === cleanAcu
    );
    const meridianSpec = MERIDIAN_FLOW_REGISTRY.find(m => m.id === acu.meridian);
    const safety = getAcupointSafetyGuide(acu);
    const shanghan = getAcupointShanghanSynergy(acu);
    const sixStyle = SIX_MERIDIAN_STYLE[shanghan.sixMeridian];
    const linkedFormulas = resolveVerifiedFormulas(shanghan.formulas);

    return (
      <div className="space-y-5">
        {/* Header & Meridian Metadata */}
        <div className="border-b border-[var(--card-border)] pb-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-serif flex-wrap">
              <span className="font-semibold text-[var(--jade)]">{acu.meridian}</span>
              {meridianSpec && (
                <>
                  <span className="text-[var(--text-subtle)]" aria-hidden="true">·</span>
                  <span className="text-[var(--text-muted)]">{meridianSpec.shichen} ({meridianSpec.hours})</span>
                </>
              )}
            </div>
            <BookmarkButton
              tab="acupuncture"
              itemId={acu.name}
              title={acu.name}
              subtitle={`${acu.meridian} · ${acu.category}`}
              categoryLabel="针灸穴位"
            />
          </div>
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] tracking-tight leading-snug">
              {acu.name}
              <span className="ml-2 text-sm font-normal text-[var(--text-muted)]">{acu.pinyin}</span>
            </h3>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`px-1.5 py-0.5 border text-[10px] font-serif font-bold ${sixStyle.badgeClass}`}
              >
                伤寒 · {shanghan.sixMeridian}
              </span>
              {precision?.isEmergency9 && (
                <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">
                  急救第 {precision.emergencyOrder} 穴
                </span>
              )}
            </div>
          </div>
          <p className="text-xs text-[var(--text-muted)] font-serif">{acu.category}</p>
        </div>

        {/* Ni Haisha Lecture Core Takeaways (倪海厦针灸临证心法) */}
        <div className="song-marginalia-note space-y-1.5 text-xs sm:text-sm leading-relaxed">
          <h4 className="text-xs font-bold text-[var(--accent)] font-serif tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>倪海厦针灸心法与下针要点</span>
          </h4>
          <p className="text-[var(--text-main)] font-serif">{acu.niNeedleMethod}</p>
        </div>

        {/* Shanghan Lun Six-Meridian Differentiation & Jingfang Synergy (《伤寒论》六经辨证与针药合参) */}
        <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-4 space-y-3 text-xs leading-relaxed">
          <div className="flex items-start justify-between gap-2 flex-wrap border-b border-[var(--card-border-subtle)] pb-2">
            <div className="space-y-0.5">
              <h4 className="font-bold text-[var(--accent)] font-serif tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>《伤寒论》六经辨证 · 针药合参</span>
              </h4>
              <p className="text-[11px] font-serif font-semibold text-[var(--text-main)]">
                {shanghan.syndromeTitle}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className={`px-1.5 py-0.5 border text-[10px] font-serif font-bold ${sixStyle.badgeClass}`}>
                {shanghan.sixMeridian}
              </span>
              {shanghan.secondaryTag && (
                <span className="px-1.5 py-0.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-[10px] font-serif text-[var(--text-muted)]">
                  {shanghan.secondaryTag}
                </span>
              )}
            </div>
          </div>

          {linkedFormulas.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-serif text-[var(--text-muted)]">
                <span>关联经方（点击即刻展开方解与汉制折算）</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {linkedFormulas.map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      if (onSelectTarget) {
                        handleSwitchTarget({ type: 'formula', id: f.id });
                      } else {
                        onClose();
                        onNavigate('matcher', f.id);
                      }
                    }}
                    className="px-2.5 py-1 border border-[var(--accent-border)] bg-[var(--card-bg)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-[11px] font-serif font-bold text-[var(--accent)] transition-colors inline-flex items-center gap-1"
                  >
                    <span>{f.name.replace(/\s*\(.*?\)/g, '')}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-80" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5 pt-1 border-t border-[var(--card-border-subtle)]">
            <p className="text-[var(--text-main)] font-serif">
              <strong className="text-[var(--jade)]">辨证眼目：</strong>
              {shanghan.jingfangTip}
            </p>
            <p className="text-[var(--text-main)] font-serif leading-relaxed">
              <strong className="text-[var(--accent)]">针药合参批注：</strong>
              {shanghan.synergyNote}
            </p>
          </div>
        </div>

        {/* Emergency Protocol if applicable */}
        {precision?.isEmergency9 && precision.emergencyMethod && (
          <div className="border border-[var(--accent-border)] bg-[var(--bg-surface-soft)] p-3.5 space-y-1 text-xs leading-relaxed">
            <h4 className="font-bold text-[var(--accent)] font-serif flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              <span>人纪急救刺血灸法要诀</span>
            </h4>
            <p className="text-[var(--text-main)] font-serif">{precision.emergencyMethod}</p>
          </div>
        )}

        {/* Indications & Bone Benchmark */}
        <div className="space-y-4 text-xs sm:text-sm leading-relaxed">
          <div className="pb-3.5 border-b border-[var(--card-border-subtle)]">
            <h4 className="text-xs font-bold text-[var(--text-muted)] font-serif tracking-wider mb-1">
              主治病症与临床功效
            </h4>
            <p className="text-[var(--text-main)] font-serif">{acu.indications}</p>
          </div>

          <div className="pb-3.5 border-b border-[var(--card-border-subtle)] space-y-1.5">
            <h4 className="text-xs font-bold text-[var(--jade)] font-serif tracking-wider flex items-center gap-1.5">
              <Ruler className="w-3.5 h-3.5" />
              <span>《灵枢·骨度》精准取穴定位</span>
            </h4>
            <p className="text-[var(--text-main)] font-serif">{acu.location}</p>
            {precision && (
              <p className="text-xs text-[var(--text-muted)] font-serif">
                骨度折量：{precision.cunFormula}
              </p>
            )}
          </div>

          {/* Acupuncture Contraindications & Safety Protocol (针灸操作禁忌) */}
          <div className="border border-[var(--accent-border)] bg-[var(--bg-surface-soft)] p-4 space-y-2.5 text-xs leading-relaxed">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-bold text-[var(--accent)] font-serif flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>针灸操作禁忌 · {safety.cautionTitle}</span>
              </h4>
              <span className="vermilion-stamp px-1.5 py-0.5 text-[10px] shrink-0">
                {safety.riskLevel}
              </span>
            </div>
            <NeedleAngleMiniDiagram
              angleType={safety.angleType}
              hazardZoneLabel={safety.hazardZoneLabel}
              riskLevel={safety.riskLevel}
            />
            <p className="text-[var(--text-main)] font-serif">{safety.contraindications}</p>
            <p className="text-[var(--text-muted)] font-serif pt-1.5 border-t border-[var(--card-border-subtle)]">
              <strong className="text-[var(--text-main)]">标准进针深度：</strong>
              {safety.needleDepthRule}
            </p>
          </div>
        </div>

        {/* Related Acupuncture Clinical Cases */}
        <div className="space-y-2 pt-2 border-t border-[var(--card-border)]">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-[var(--text-main)] font-serif flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>相关针灸配穴真案</span>
            </h4>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('cases', `q:${cleanAcu}`);
              }}
              className="text-xs text-[var(--accent)] hover:underline flex items-center gap-0.5 font-serif"
            >
              <span>全部同穴医案</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          {casesLoading ? (
            <p className="text-xs text-[var(--text-muted)] font-serif">正在检索 1,257 例医案...</p>
          ) : relatedCases.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] font-serif">
              可点击上方链接按「{cleanAcu}」检索全部临床医案。
            </p>
          ) : (
            <div className="divide-y divide-[var(--card-border-subtle)] border-y border-[var(--card-border-subtle)]">
              {relatedCases.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('cases', String(c.id));
                  }}
                  className="w-full text-left py-2.5 hover:pl-1 transition-all group"
                >
                  <div className="text-xs font-serif font-bold text-[var(--text-main)] group-hover:text-[var(--accent)]">
                    医案 #{c.id} · {c.diagnosis || '临证施治'}
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                    {c.formula || c.pathology}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onNavigate('acupuncture', acu.name);
          }}
          className="w-full py-2.5 px-4 bg-[var(--jade-solid)] hover:opacity-90 text-[var(--accent-on-solid)] text-xs sm:text-sm font-serif font-medium flex items-center justify-center gap-1.5 transition-opacity"
        >
          <Compass className="w-4 h-4" />
          <span>定位至天圣铜人图谱</span>
        </button>
      </div>
    );
  };

  const renderHexagramContent = (hx: Hexagram) => (
    <div className="space-y-6">
      <div className="border-b border-[var(--card-border)] pb-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[var(--accent)]">天纪易经 · 第 {hx.num} 卦</span>
          <BookmarkButton
            tab="hexagrams"
            itemId={String(hx.num)}
            title={`${hx.symbol} ${hx.name}`}
            subtitle={hx.image}
            categoryLabel="天纪易经"
          />
        </div>
        <div className="flex items-baseline gap-3">
          <span className="text-4xl text-[var(--text-main)]">{hx.symbol}</span>
          <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] tracking-tight leading-snug">{hx.name}</h3>
          <span className="text-xs text-[var(--text-muted)]">{hx.pinyin}</span>
        </div>
        <p className="text-xs font-serif text-[var(--text-muted)]">
          上卦：{hx.upperTrigram} · 下卦：{hx.lowerTrigram}
        </p>
      </div>

      <div className="space-y-4 text-xs sm:text-sm leading-relaxed">
        <div>
          <h4 className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-wider mb-1">卦辞与象传</h4>
          <p className="text-[var(--text-main)] font-serif">{hx.judgment}</p>
          <p className="text-[var(--text-muted)] font-serif mt-1">{hx.image}</p>
        </div>
        <div className="pl-3.5 border-l-2 border-[var(--accent)] space-y-1">
          <h4 className="text-xs font-serif font-bold text-[var(--accent)] tracking-wider">倪师天纪人间道精解</h4>
          <p className="text-[var(--text-main)] font-serif">{hx.niTianjiInsights}</p>
        </div>
        <div>
          <h4 className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-wider mb-1">占断要诀</h4>
          <p className="text-[var(--text-main)]">{hx.divinationKey}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          onClose();
          onNavigate('hexagrams', String(hx.num));
        }}
        className="w-full py-2.5 px-4 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs sm:text-sm font-serif font-medium flex items-center justify-center gap-1.5 transition-colors"
      >
        <Sparkles className="w-4 h-4" />
        <span>进入 64 卦互动变爻台</span>
      </button>
    </div>
  );

  const renderBencaoContent = (herb: BencaoHerb) => {
    const pharm = getHerbPharmacology(herb.name);
    const normName = normalizeBaseHerbName(herb.name);
    const reverseEntry = reverseHerbIndex.find(e => e.baseName === normName);

    return (
      <div className="space-y-5">
        <div className="border-b border-[var(--card-border)] pb-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-serif font-bold text-[var(--jade)] tracking-wider inline-flex items-center gap-1.5">
              <Sprout className="w-3.5 h-3.5" />
              <span>神农本草经 · {herb.grade} · {herb.nature}</span>
            </span>
            <BookmarkButton
              tab="bencao"
              itemId={herb.id}
              title={`${herb.name} · ${herb.grade}`}
              subtitle={herb.niCommentary}
              categoryLabel="神农本草"
            />
          </div>
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)]">
              {herb.name}
            </h3>
            {herb.alias && (
              <span className="text-xs font-serif text-[var(--text-subtle)]">
                又名：{herb.alias}
              </span>
            )}
          </div>
          <div className="text-xs font-serif text-[var(--text-muted)]">
            五味：{herb.flavors.join(' · ')} · 归经：{herb.meridians.join(' / ')}经
          </div>
        </div>

        <div className="space-y-4 text-xs sm:text-sm font-serif leading-relaxed">
          <div className="p-3.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
            <div className="text-[11px] font-bold text-[var(--text-subtle)] mb-1">
              《神农本草经》原文
            </div>
            <p className="text-[var(--text-main)]">{herb.shennongOriginal}</p>
          </div>

          <div className="p-3.5 border border-[var(--card-border)] bg-[var(--card-bg)] space-y-1">
            <div className="text-xs font-bold text-[var(--accent)]">倪师临证心法</div>
            <p className="text-[var(--text-main)]">{herb.niCommentary}</p>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            <div className="p-3 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
              <span className="font-bold text-[var(--jade)]">炮制煎法：</span>
              <span className="text-[var(--text-muted)]">{herb.processing}</span>
            </div>
            <div className="p-3 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
              <span className="font-bold text-[var(--text-main)]">常用剂量：</span>
              <span className="text-[var(--text-muted)]">{herb.dosageNote}</span>
            </div>
            <div className="p-3 border border-[var(--accent-border)] bg-[var(--accent-light)] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
              <span className="text-[var(--text-main)]">
                <strong className="text-[var(--accent)]">慎用禁忌：</strong>
                {herb.caution}
              </span>
            </div>
          </div>

          {/* Inline Modern Pharmacology & Peer-Reviewed Citations */}
          {pharm && (
            <div className="p-4 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] space-y-2.5">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--card-border-subtle)] pb-2">
                <span className="text-xs font-bold text-[var(--jade)] inline-flex items-center gap-1.5">
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>现代药理学活性成分与文献引证</span>
                </span>
                <span className="text-[10px] font-mono text-[var(--text-subtle)] truncate max-w-[160px]">
                  {pharm.latinName}
                </span>
              </div>
              <div className="space-y-1.5 text-xs">
                <div>
                  <span className="font-bold text-[var(--text-subtle)]">主要活性成分：</span>
                  <span className="text-[var(--text-main)]">
                    {pharm.activeCompounds
                      .map(c => (c.english ? `${c.name} (${c.english})` : c.name))
                      .join('；')}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-[var(--text-subtle)]">作用机制与靶点：</span>
                  <span className="text-[var(--text-muted)]">
                    {pharm.mechanisms.join('；')}
                  </span>
                </div>
                {pharm.decoctionOrSafetyNote && (
                  <div className="text-[var(--accent)]">
                    <span className="font-bold">现代毒理 / 煎煮提示：</span>
                    <span>{pharm.decoctionOrSafetyNote}</span>
                  </div>
                )}
                <div className="pt-1.5 border-t border-[var(--card-border-subtle)] space-y-1">
                  <div className="text-[11px] font-bold text-[var(--text-subtle)]">参考药典与研究文献</div>
                  {pharm.references.map((ref, idx) => (
                    <div key={idx} className="text-[11px] text-[var(--text-subtle)] leading-snug">
                      [{idx + 1}] {ref.authors} ({ref.year}). {ref.title}. <em>{ref.journal}</em>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Cross-linked Classic Formulas containing this herb */}
          {reverseEntry && reverseEntry.usages.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[var(--card-border-subtle)]">
              <div className="text-xs font-bold text-[var(--text-subtle)]">
                含此味药的经典经方（共 {reverseEntry.formulaCount} 首 · 点击即开浮笺）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {reverseEntry.usages.slice(0, 12).map(u => (
                  <button
                    key={u.formula.id}
                    type="button"
                    onClick={() => handleSwitchTarget({ type: 'formula', id: u.formula.id })}
                    className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif text-[var(--text-main)] transition-colors"
                  >
                    {u.formula.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onNavigate('bencao', herb.id);
          }}
          className="w-full py-2.5 px-4 bg-[var(--jade-solid)] hover:opacity-90 text-[var(--accent-on-solid)] text-xs sm:text-sm font-serif font-bold flex items-center justify-center gap-1.5 transition-opacity"
        >
          <Sprout className="w-4 h-4" />
          <span>前往《神农本草典》完整页</span>
        </button>
      </div>
    );
  };

  const renderHerbPairContent = (pair: ClassicHerbPair) => (
    <div className="space-y-5">
      <div className="border-b border-[var(--card-border)] pb-4 space-y-2">
        <div className="text-xs font-serif font-bold text-[var(--accent)] tracking-wider inline-flex items-center gap-1.5">
          <Columns2 className="w-3.5 h-3.5" />
          <span>经方黄金药对 · 配比 {pair.ratio}</span>
        </div>
        <h3 className="font-serif font-bold text-xl text-[var(--text-main)]">{pair.title}</h3>
        <div className="flex items-center gap-2 pt-1">
          {[pair.herbA, pair.herbB].map(h => (
            <button
              key={h}
              type="button"
              onClick={() => handleSwitchTarget({ type: 'bencao', id: h })}
              className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--jade)] hover:text-[var(--jade)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1"
            >
              <span>{h}</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3.5 text-xs sm:text-sm font-serif leading-relaxed">
        <div className="p-3.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
          <div className="text-xs font-bold text-[var(--jade)] mb-1">配伍协同机理</div>
          <p className="text-[var(--text-main)]">{pair.mechanism}</p>
        </div>
        <div className="p-3.5 border border-[var(--card-border)] bg-[var(--card-bg)]">
          <div className="text-xs font-bold text-[var(--accent)] mb-1">倪师临证心法</div>
          <p className="text-[var(--text-main)]">{pair.niInsight}</p>
        </div>
        <div className="space-y-2 pt-2 border-t border-[var(--card-border-subtle)]">
          <div className="text-xs font-bold text-[var(--text-subtle)]">代表经方</div>
          <div className="flex flex-wrap gap-1.5">
            {pair.formulas.map(fName => (
              <button
                key={fName}
                type="button"
                onClick={() => handleSwitchTarget({ type: 'formula', id: fName })}
                className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)]"
              >
                {fName}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          onClose();
          onNavigate('bencao', 'pairs');
        }}
        className="w-full py-2.5 px-4 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs sm:text-sm font-serif font-bold flex items-center justify-center gap-1.5 transition-colors"
      >
        <Columns2 className="w-4 h-4" />
        <span>前往十六组经方药对全览</span>
      </button>
    </div>
  );

  const renderDiagnosticContent = (
    diag:
      | { kind: 'pulse'; data: PulseItem }
      | { kind: 'abdomen'; data: AbdominalZone }
      | { kind: 'tender'; data: TenderPointDiagnostic }
  ) => {
    const formulas = diag.data.formulas;
    const acupoints = diag.kind === 'pulse' ? [] : diag.data.acupoints;
    const targetId = diag.data.id;

    return (
      <div className="space-y-5">
        <div className="border-b border-[var(--card-border)] pb-4 space-y-2">
          <div className="text-xs font-serif font-bold text-[var(--accent)] tracking-wider inline-flex items-center gap-1.5">
            <Stethoscope className="w-3.5 h-3.5" />
            <span>
              {diag.kind === 'pulse'
                ? `仲景脉诊 · ${diag.data.group} · ${diag.data.depth}`
                : diag.kind === 'abdomen'
                ? `伤寒金匮腹诊 · ${diag.data.regionLabel}`
                : `特异性压痛诊法 · ${diag.data.vertebraOrSite}`}
            </span>
          </div>
          <h3 className="font-serif font-bold text-xl text-[var(--text-main)]">
            {diag.kind === 'tender' ? diag.data.organOrDisease : diag.data.name}
          </h3>
        </div>

        {diag.kind === 'pulse' && (
          <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-3">
            <svg viewBox="0 0 220 52" className="w-full h-14">
              <line x1="0" y1="14" x2="220" y2="14" stroke="var(--card-border)" strokeWidth="0.8" strokeDasharray="3 3" />
              <line x1="0" y1="28" x2="220" y2="28" stroke="var(--card-border)" strokeWidth="0.8" strokeDasharray="3 3" />
              <line x1="0" y1="42" x2="220" y2="42" stroke="var(--card-border)" strokeWidth="0.8" strokeDasharray="3 3" />
              <path d={diag.data.svgPath} fill="none" stroke="var(--accent)" strokeWidth="2.2" />
            </svg>
          </div>
        )}

        <div className="space-y-3.5 text-xs sm:text-sm font-serif leading-relaxed">
          {diag.kind === 'pulse' && (
            <>
              <div className="p-3.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                <div className="text-xs font-bold text-[var(--text-subtle)] mb-1">指下触感</div>
                <p className="text-[var(--text-main)]">{diag.data.tactileDesc}</p>
              </div>
              <div className="p-3.5 border border-[var(--card-border)] bg-[var(--card-bg)]">
                <div className="text-xs font-bold text-[var(--jade)] mb-1">六经病位</div>
                <p className="text-[var(--text-main)]">{diag.data.meridianLink}</p>
              </div>
              <div className="p-3.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                <div className="text-xs font-bold text-[var(--accent)] mb-1">倪师临证心法</div>
                <p className="text-[var(--text-main)]">{diag.data.niCommentary}</p>
              </div>
            </>
          )}

          {diag.kind === 'abdomen' && (
            <>
              <div className="p-3.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                <div className="text-xs font-bold text-[var(--text-subtle)] mb-1">腹证按压特征</div>
                <p className="text-[var(--text-main)]">{diag.data.palpationSign}</p>
              </div>
              <div className="p-3.5 border border-[var(--card-border)] bg-[var(--card-bg)]">
                <div className="text-xs font-bold text-[var(--gold)] mb-1">仲景原据</div>
                <p className="text-[var(--text-main)]">「{diag.data.classicQuote}」</p>
              </div>
              <div className="p-3.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                <div className="text-xs font-bold text-[var(--accent)] mb-1">临证类方鉴别</div>
                <p className="text-[var(--text-main)]">{diag.data.differentialNotes}</p>
              </div>
            </>
          )}

          {diag.kind === 'tender' && (
            <>
              <div className="p-3.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                <div className="text-xs font-bold text-[var(--text-subtle)] mb-1">定位与检查手法</div>
                <p className="text-[var(--text-main)]">
                  {diag.data.location} — {diag.data.inspectionMethod}
                </p>
              </div>
              <div className="p-3.5 border border-[var(--card-border)] bg-[var(--card-bg)]">
                <div className="text-xs font-bold text-[var(--accent)] mb-1">倪师临证与痊愈铁证</div>
                <p className="text-[var(--text-main)]">{diag.data.niClinicalRule}</p>
              </div>
            </>
          )}

          {formulas.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[var(--card-border-subtle)]">
              <div className="text-xs font-bold text-[var(--text-subtle)]">对证代表经方</div>
              <div className="flex flex-wrap gap-1.5">
                {formulas.map(f => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => handleSwitchTarget({ type: 'formula', id: f })}
                    className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif text-[var(--text-main)]"
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          )}

          {acupoints.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[var(--card-border-subtle)]">
              <div className="text-xs font-bold text-[var(--text-subtle)]">协同诊治穴位</div>
              <div className="flex flex-wrap gap-1.5">
                {acupoints.map(pt => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => handleSwitchTarget({ type: 'acupoint', id: pt })}
                    className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--jade)] text-xs font-serif text-[var(--jade)]"
                  >
                    {pt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onNavigate('diagnostics', targetId);
          }}
          className="w-full py-2.5 px-4 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs sm:text-sm font-serif font-bold flex items-center justify-center gap-1.5 transition-colors"
        >
          <Stethoscope className="w-4 h-4" />
          <span>前往脉腹与压痛诊察台</span>
        </button>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px] drawer-backdrop-in"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        aria-label="朱批浮笺"
        className="w-full max-w-md bg-[var(--card-bg)] border-l border-[var(--card-border)] shadow-2xl h-full flex flex-col overflow-hidden drawer-slide-in"
      >
        {/* Top Drawer Bar */}
        <div className="px-5 py-3.5 border-b border-[var(--card-border)] bg-[var(--bg-surface-soft)] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="vermilion-stamp text-[11px] px-1.5 py-0.5 shrink-0">朱批</span>
            <span className="font-serif font-bold text-sm text-[var(--text-main)] truncate">
              案头浮笺 · 随文参看
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {canPinToCase && (
              <button
                type="button"
                onClick={handlePinCurrentToCase}
                className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-[11px] font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1 whitespace-nowrap transition-colors"
              >
                {pinnedFeedback ? (
                  <>
                    <Check className="w-3 h-3 text-[var(--jade)]" />
                    <span className="text-[var(--jade)]">已入案笺</span>
                  </>
                ) : (
                  <>
                    <ClipboardPlus className="w-3 h-3 text-[var(--accent)]" />
                    <span>加入案笺</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)] transition-colors"
              aria-label="关闭朱批浮笺"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* In-Drawer Cross-Reference Back Bar */}
        {history.length > 0 && (
          <div className="px-5 py-2 border-b border-[var(--card-border-subtle)] bg-[var(--bg-surface-hover)] flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={handleGoBack}
              className="inline-flex items-center gap-1.5 text-xs font-serif font-bold text-[var(--accent)] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>返回「{history[history.length - 1].label}」浮笺</span>
            </button>
            <span className="text-[10px] font-serif text-[var(--text-subtle)]">跨卷合参联动</span>
          </div>
        )}

        {/* Scrollable Body */}
        <div ref={bodyScrollRef} className="flex-1 overflow-y-auto p-5 sm:p-6">
          {resolved.type === 'formula' && renderFormulaContent(resolved.data)}
          {resolved.type === 'hantang' && renderHanTangContent(resolved.data)}
          {resolved.type === 'acupoint' && renderAcupointContent(resolved.data)}
          {resolved.type === 'hexagram' && renderHexagramContent(resolved.data)}
          {resolved.type === 'bencao' && renderBencaoContent(resolved.data)}
          {resolved.type === 'herbPair' && renderHerbPairContent(resolved.data)}
          {resolved.type === 'diagnostic' && renderDiagnosticContent(resolved)}
        </div>
      </aside>
    </div>
  );
};
