import React, { useMemo } from 'react';
import { formulasData } from '../data/formulas';
import { acupunctureData } from '../data/acupuncture';
import { bencaoHerbsData } from '../data/bencaoHerbs';
import {
  ZHONGJING_PULSES,
  ABDOMINAL_ZONES,
  TENDER_POINT_DIAGNOSTICS,
} from '../data/diagnostics';
import { ReferenceTarget } from './ReferenceDrawer';

interface AnnotatedTextProps {
  text: string;
  onOpenReference?: (target: ReferenceTarget) => void;
  className?: string;
}

interface EntityLookup {
  regex: RegExp;
  map: Map<string, ReferenceTarget>;
}

let cachedLookup: EntityLookup | null = null;

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const HERB_PROCESSED_ALIASES: Array<[string, string]> = [
  ['生附子', '附子'],
  ['炮附子', '附子'],
  ['炙甘草', '甘草'],
  ['生石膏', '石膏'],
  ['法半夏', '半夏'],
  ['制半夏', '半夏'],
  ['姜半夏', '半夏'],
  ['炒白术', '白术'],
  ['生白术', '白术'],
  ['生地黄', '地黄'],
  ['干地黄', '地黄'],
  ['熟地黄', '地黄'],
  ['白芍药', '芍药'],
  ['赤芍药', '芍药'],
  ['白芍', '芍药'],
  ['赤芍', '芍药'],
  ['生牡蛎', '牡蛎'],
  ['生龙骨', '龙骨'],
  ['牡丹皮', '牡丹皮'],
  ['丹皮', '牡丹皮'],
  ['苦杏仁', '杏仁'],
  ['麦冬', '麦门冬'],
  ['天冬', '天门冬'],
  ['伏龙肝', '灶心土'],
  ['土鳖虫', '䗪虫'],
  ['元胡', '延胡索'],
  ['栝楼根', '天花粉'],
  ['生硫磺', '硫磺'],
  ['怀牛膝', '牛膝'],
  ['川牛膝', '牛膝'],
  ['京大戟', '大戟'],
  ['瓜蒌实', '瓜蒌实'],
];

const PULSE_INVERTED_TERMS: Array<[string, string]> = [
  ['脉浮', '浮脉'],
  ['脉沉', '沉脉'],
  ['脉迟', '迟脉'],
  ['脉数', '数脉'],
  ['脉弦', '弦脉'],
  ['脉紧', '紧脉'],
  ['脉滑', '滑脉'],
  ['脉涩', '涩脉'],
  ['脉洪', '洪脉'],
  ['脉微', '微脉'],
  ['脉细微', '微脉'],
  ['脉结代', '结代脉'],
  ['脉芤', '芤脉'],
];

const AMBIGUOUS_HERB_EXCLUSIONS = new Set([
  '人参', // keep? Actually 人参 is unambiguous! Only exclude words that appear as non-herb prose:
  '百合', // unambiguous in Shanghan/Jingui
]);
// True prose-collision exclusions only:
const HERB_SKIP_SET = new Set(['石榴', '生姜皮']);

function getEntityLookup(): EntityLookup {
  if (cachedLookup) return cachedLookup;

  const map = new Map<string, ReferenceTarget>();
  const terms: string[] = [];

  const register = (term: string, target: ReferenceTarget) => {
    const clean = term.trim();
    if (clean.length < 2 || map.has(clean)) return;
    map.set(clean, target);
    terms.push(clean);
  };

  // 1. Register classic formulas (length >= 3 to avoid ambiguous 2-char collisions)
  for (const f of formulasData) {
    if (f.name.length >= 3) {
      register(f.name, { type: 'formula', id: f.id });
    }
  }

  // 2. Register acupoints (both with and without trailing 穴)
  const knownShortPoints = new Set([
    '人中', '天突', '大椎', '百会', '合谷', '内关', '外关', '太冲', '关元', '气海',
    '中脘', '涌泉', '血海', '曲池', '委中', '承山', '风池', '列缺', '尺泽', '神门',
    '太溪', '命门', '膻中', '期门', '章门', '公孙', '丰隆', '天枢', '昆仑', '至阴',
    '少商', '商阳', '中冲', '少冲', '迎香', '印堂', '复溜', '太渊', '照海', '申脉',
  ]);
  for (const a of acupunctureData) {
    register(a.name, { type: 'acupoint', id: a.name });
    const shortName = a.name.replace(/穴$/, '');
    if (shortName.length >= 3 || knownShortPoints.has(shortName)) {
      register(shortName, { type: 'acupoint', id: a.name });
    }
  }

  // 3. Register Bencao herbs (canonical name + classical processed variants)
  const herbNameToId = new Map<string, string>();
  for (const h of bencaoHerbsData) {
    const canonical = h.name.replace(/[（(][^）)]*[）)]/g, '').trim();
    herbNameToId.set(canonical, h.id);
    if (canonical.length >= 2 && !HERB_SKIP_SET.has(canonical)) {
      register(canonical, { type: 'bencao', id: h.id });
    }
  }
  for (const [alias, canonical] of HERB_PROCESSED_ALIASES) {
    const id = herbNameToId.get(canonical);
    if (id) {
      register(alias, { type: 'bencao', id });
    } else {
      // Fallback: match herb whose cleaned name contains canonical
      const matchedHerb = bencaoHerbsData.find(h => h.name.includes(canonical));
      if (matchedHerb) register(alias, { type: 'bencao', id: matchedHerb.id });
    }
  }

  // 4. Register Zhongjing 12 Pulses, Abdominal Signs, and Tender Points
  for (const p of ZHONGJING_PULSES) {
    const cleanPulse = p.name.replace(/[（(][^）)]*[）)]/g, '').trim();
    register(cleanPulse, { type: 'diagnostic', id: p.id });
  }
  for (const [inverted, pulseName] of PULSE_INVERTED_TERMS) {
    const found = ZHONGJING_PULSES.find(p => p.name.includes(pulseName));
    if (found) register(inverted, { type: 'diagnostic', id: found.id });
  }
  for (const z of ABDOMINAL_ZONES) {
    const cleanZone = z.name.replace(/[（(][^）)]*[）)]/g, '').trim();
    if (cleanZone.length >= 3) {
      register(cleanZone, { type: 'diagnostic', id: z.id });
    }
  }
  for (const t of TENDER_POINT_DIAGNOSTICS) {
    const cleanTender = t.vertebraOrSite.replace(/[（(][^）)]*[）)]/g, '').trim();
    if (cleanTender.length >= 3) {
      register(cleanTender, { type: 'diagnostic', id: t.id });
    }
  }
  // Keep AMBIGUOUS_HERB_EXCLUSIONS referenced cleanly (no unused var)
  void AMBIGUOUS_HERB_EXCLUSIONS;

  // Sort longest terms first so 大青龙汤 matches before 青龙汤 and 桂枝汤 matches before 桂枝
  terms.sort((a, b) => b.length - a.length);
  const htPattern = 'HT-\\d{1,3}';
  const combined = `(${htPattern}|${terms.map(escapeRegex).join('|')})`;

  cachedLookup = {
    regex: new RegExp(combined, 'g'),
    map,
  };
  return cachedLookup;
}

export function findAnnotatedEntities(
  text: string
): Array<{ matched: string; target: ReferenceTarget }> {
  if (!text) return [];
  const { regex, map } = getEntityLookup();
  regex.lastIndex = 0;
  const found: Array<{ matched: string; target: ReferenceTarget }> = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const matched = match[0];
    let target = map.get(matched);
    if (!target && /^HT-\d{1,3}$/i.test(matched)) {
      target = { type: 'hantang', id: matched.toUpperCase() };
    }
    if (target) {
      found.push({ matched, target });
    }
  }
  return found;
}

export const AnnotatedText: React.FC<AnnotatedTextProps> = ({
  text,
  onOpenReference,
  className = '',
}) => {
  const nodes = useMemo(() => {
    if (!text || !onOpenReference) return [text];
    const { regex, map } = getEntityLookup();
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    regex.lastIndex = 0;

    let keyIdx = 0;
    while ((match = regex.exec(text)) !== null) {
      const matched = match[0];
      const start = match.index;
      if (start > lastIndex) {
        parts.push(text.slice(lastIndex, start));
      }

      let target: ReferenceTarget | undefined = map.get(matched);
      if (!target && /^HT-\d{1,3}$/i.test(matched)) {
        target = { type: 'hantang', id: matched.toUpperCase() };
      }

      if (target) {
        const refTarget = target;
        const typeClass =
          refTarget.type === 'acupoint'
            ? 'annotated-entity-acu'
            : refTarget.type === 'bencao'
            ? 'annotated-entity-herb'
            : refTarget.type === 'diagnostic'
            ? 'annotated-entity-diag'
            : '';
        const titleHint =
          refTarget.type === 'acupoint'
            ? `点击展开穴位「${matched}」朱批浮笺`
            : refTarget.type === 'bencao'
            ? `点击展开本草「${matched}」性味归经与现代药理`
            : refTarget.type === 'diagnostic'
            ? `点击展开诊法「${matched}」波形与主病方证`
            : `点击展开「${matched}」方解与克数换算`;
        parts.push(
          <button
            key={`ent-${keyIdx++}`}
            type="button"
            onClick={() => onOpenReference(refTarget)}
            title={titleHint}
            className={`annotated-entity ${typeClass}`}
          >
            {matched}
          </button>
        );
      } else {
        parts.push(matched);
      }
      lastIndex = start + matched.length;
    }

    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }
    return parts;
  }, [text, onOpenReference]);

  return <span className={className}>{nodes}</span>;
};
