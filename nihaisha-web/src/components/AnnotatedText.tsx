import React, { useMemo } from 'react';
import { formulasData } from '../data/formulas';
import { acupunctureData } from '../data/acupuncture';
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

function getEntityLookup(): EntityLookup {
  if (cachedLookup) return cachedLookup;

  const map = new Map<string, ReferenceTarget>();
  const terms: string[] = [];

  // Register classic formulas (length >= 3 to avoid ambiguous 2-char collisions)
  for (const f of formulasData) {
    if (f.name.length >= 3 && !map.has(f.name)) {
      map.set(f.name, { type: 'formula', id: f.id });
      terms.push(f.name);
    }
  }

  // Register acupoints (both with and without trailing 穴)
  for (const a of acupunctureData) {
    if (a.name.length >= 2 && !map.has(a.name)) {
      map.set(a.name, { type: 'acupoint', id: a.name });
      terms.push(a.name);
    }
    const shortName = a.name.replace(/穴$/, '');
    if (shortName.length >= 2 && !map.has(shortName)) {
      // Explicit whitelist for well-known 2-char acupoint names (excluding ambiguous words like 太阳)
      const knownShortPoints = new Set(['人中', '天突', '大椎', '百会', '合谷', '内关', '外关', '太冲', '关元', '气海', '中脘', '涌泉', '血海', '曲池', '委中', '承山', '风池', '列缺', '尺泽', '神门', '太溪', '命门', '膻中', '期门', '章门', '公孙', '丰隆', '天枢', '昆仑', '至阴', '少商', '商阳', '中冲', '少冲', '迎香', '印堂']);
      if (shortName.length >= 3 || knownShortPoints.has(shortName)) {
        map.set(shortName, { type: 'acupoint', id: a.name });
        terms.push(shortName);
      }
    }
  }

  // Sort longest terms first so 大青龙汤 matches before 青龙汤
  terms.sort((a, b) => b.length - a.length);
  const htPattern = 'HT-\\d{1,3}';
  const combined = `(${htPattern}|${terms.map(escapeRegex).join('|')})`;

  cachedLookup = {
    regex: new RegExp(combined, 'g'),
    map,
  };
  return cachedLookup;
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
        const isAcu = refTarget.type === 'acupoint';
        parts.push(
          <button
            key={`ent-${keyIdx++}`}
            type="button"
            onClick={() => onOpenReference(refTarget)}
            title={isAcu ? `点击展开穴位「${matched}」朱批浮笺` : `点击展开「${matched}」方解与克数换算`}
            className={`annotated-entity ${isAcu ? 'annotated-entity-acu' : ''}`}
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
