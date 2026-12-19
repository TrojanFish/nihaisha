import React, { useState, useMemo } from 'react';
import { SHICHEN_LIST, getCurrentShichen, getCurrentSolarTerm } from '../utils/timeContext';
import { TabId } from '../utils/navigation';
import { ReferenceTarget } from './ReferenceDrawer';
import { ArrowUpRight } from 'lucide-react';

interface ShichenDialProps {
  now: Date;
  onNavigate: (tab: TabId, itemId?: string) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
  selectedIndex?: number;
  onSelectIndex?: (idx: number) => void;
  hideFooterLink?: boolean;
}

const BRANCH_CHARS = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const ORGAN_SHORT = ['胆', '肝', '肺', '大肠', '胃', '脾', '心', '小肠', '膀胱', '肾', '心包', '三焦'];

const CX = 170;
const CY = 170;

function polar(r: number, degFromTop: number) {
  const rad = ((degFromTop - 90) * Math.PI) / 180;
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) };
}

function wedgePath(innerR: number, outerR: number, startDeg: number, endDeg: number) {
  const p1 = polar(outerR, startDeg);
  const p2 = polar(outerR, endDeg);
  const p3 = polar(innerR, endDeg);
  const p4 = polar(innerR, startDeg);
  return `M${p1.x.toFixed(2)},${p1.y.toFixed(2)} A${outerR},${outerR} 0 0,1 ${p2.x.toFixed(2)},${p2.y.toFixed(2)} L${p3.x.toFixed(2)},${p3.y.toFixed(2)} A${innerR},${innerR} 0 0,0 ${p4.x.toFixed(2)},${p4.y.toFixed(2)} Z`;
}

export const ShichenDial: React.FC<ShichenDialProps> = ({
  now,
  onNavigate,
  onOpenReference,
  selectedIndex,
  onSelectIndex,
  hideFooterLink = false,
}) => {
  const liveShichen = useMemo(() => getCurrentShichen(now), [now]);
  const liveSolarTerm = useMemo(() => getCurrentSolarTerm(now), [now]);
  const liveIndex = useMemo(
    () => Math.max(0, SHICHEN_LIST.findIndex((s) => s.shichen === liveShichen.shichen)),
    [liveShichen]
  );

  const [inspectedIdx, setInspectedIdx] = useState<number | null>(null);
  const activeIdx = selectedIndex !== undefined ? selectedIndex : (inspectedIdx ?? liveIndex);
  const activeInfo = SHICHEN_LIST[activeIdx] || liveShichen;
  const primaryPoint = activeInfo.keyPoint.split('/')[0].trim();

  const handleSelectBranch = (idx: number) => {
    if (onSelectIndex) {
      onSelectIndex(idx);
    } else {
      setInspectedIdx(idx === liveIndex ? null : idx);
    }
  };

  // 子时 at top (0°), clockwise 30° per shichen
  const pointerAngle = activeIdx * 30;
  // Day (卯 90° -> 酉 270° through 午 180°) vs Night (酉 270° -> 卯 90° through 子 0°)
  const dayStart = polar(158, 90);
  const dayEnd = polar(158, 270);

  return (
    <div className="flex flex-col items-center w-full">
      {/* Song Astronomical Brass-Engraved Shichen Dial */}
      <div className="bronze-plate relative w-full max-w-[330px] aspect-square select-none">
        <svg viewBox="0 0 340 340" className="w-full h-full" role="img" aria-label={`子午流注十二时辰星仪 - ${activeInfo.shichen}`}>
          <defs>
            <radialGradient id="shichenPlateBg" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stopColor="var(--plate-bg-inner)" />
              <stop offset="84%" stopColor="var(--plate-bg-outer)" />
              <stop offset="100%" stopColor="var(--bronze-mid)" stopOpacity="0.35" />
            </radialGradient>
          </defs>

          {/* Outer Brass Bezel & Day/Night Arc (昼阳夜阴弧) */}
          <circle cx={CX} cy={CY} r="164" fill="url(#shichenPlateBg)" stroke="var(--bronze-stroke)" strokeWidth="1.35" />
          <circle cx={CX} cy={CY} r="154" fill="none" stroke="var(--plate-frame)" strokeWidth="0.75" />
          {/* Day Yang Arc (bottom half: 卯-辰-巳-午-未-申-酉, ochre gold) */}
          <path
            d={`M${dayStart.x},${dayStart.y} A158,158 0 0,1 ${dayEnd.x},${dayEnd.y}`}
            fill="none"
            stroke="var(--meridian-ochre)"
            strokeWidth="3.2"
            opacity="0.52"
          />
          {/* Night Yin Arc (top half: 酉-戌-亥-子-丑-寅-卯, celadon jade) */}
          <path
            d={`M${dayEnd.x},${dayEnd.y} A158,158 0 0,1 ${dayStart.x},${dayStart.y}`}
            fill="none"
            stroke="var(--meridian-jade)"
            strokeWidth="3.2"
            opacity="0.45"
          />

          {/* 48 Fine Vernier Ticks (半时辰刻度) */}
          {Array.from({ length: 48 }).map((_, i) => {
            const deg = i * 7.5;
            const isBranchBoundary = i % 4 === 2;
            const isCenter = i % 4 === 0;
            const r1 = isBranchBoundary ? 147 : isCenter ? 149 : 151;
            const p1 = polar(r1, deg);
            const p2 = polar(154, deg);
            return (
              <line
                key={i}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="var(--plate-frame)"
                strokeWidth={isBranchBoundary ? 1 : 0.6}
                opacity={isBranchBoundary ? 0.85 : 0.45}
              />
            );
          })}

          {/* Inner Concentric Rings */}
          <circle cx={CX} cy={CY} r="146" fill="none" stroke="var(--plate-frame)" strokeWidth="0.85" />
          <circle cx={CX} cy={CY} r="108" fill="none" stroke="var(--plate-frame)" strokeWidth="0.7" strokeDasharray="2.5 3" />
          <circle cx={CX} cy={CY} r="76" fill="var(--plate-bg-inner)" stroke="var(--bronze-stroke)" strokeWidth="1.2" />

          {/* 12 Interactive Shichen Wedges */}
          {BRANCH_CHARS.map((branch, idx) => {
            const centerDeg = idx * 30;
            const startDeg = centerDeg - 15;
            const endDeg = centerDeg + 15;
            const isSelected = idx === activeIdx;
            const isLive = idx === liveIndex;

            const sectorD = wedgePath(76, 146, startDeg, endDeg);
            const branchPos = polar(128, centerDeg);
            const organPos = polar(92, centerDeg);
            const liveDotPos = polar(141, centerDeg);

            return (
              <g
                key={branch}
                onClick={() => handleSelectBranch(idx)}
                className="cursor-pointer"
              >
                <path
                  d={sectorD}
                  fill={isSelected ? 'var(--meridian-cinnabar)' : 'transparent'}
                  fillOpacity={isSelected ? 0.14 : 0}
                  stroke="var(--plate-frame)"
                  strokeWidth={isSelected ? 1.15 : 0.55}
                  strokeOpacity={isSelected ? 0.9 : 0.45}
                  className="transition-colors duration-200 hover:fill-[var(--meridian-cinnabar)] hover:fill-opacity-10"
                />

                {/* Active Shichen Highlight Ring */}
                {isSelected && (
                  <circle
                    cx={branchPos.x}
                    cy={branchPos.y}
                    r="14.5"
                    fill="var(--meridian-cinnabar)"
                  />
                )}

                {/* Live Current Shichen Micro Dot */}
                {isLive && (
                  <circle
                    cx={liveDotPos.x}
                    cy={liveDotPos.y}
                    r="2.4"
                    fill={isSelected ? 'var(--meridian-ochre)' : 'var(--meridian-cinnabar)'}
                  />
                )}

                <text
                  x={branchPos.x}
                  y={branchPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="14"
                  fontFamily="serif"
                  fontWeight={isSelected ? '700' : '600'}
                  fill={isSelected ? '#FBF6EB' : 'var(--plate-ink)'}
                >
                  {branch}
                </text>

                <text
                  x={organPos.x}
                  y={organPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="9.5"
                  fontFamily="serif"
                  fontWeight={isSelected ? '700' : '500'}
                  fill={isSelected ? 'var(--meridian-cinnabar)' : 'var(--plate-ink-muted)'}
                >
                  {ORGAN_SHORT[idx]}
                </text>
              </g>
            );
          })}

          {/* Smooth-Rotating Sculpted Vermilion Pointer */}
          <g
            style={{
              transform: `rotate(${pointerAngle}deg)`,
              transformOrigin: `${CX}px ${CY}px`,
              transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="pointer-events-none"
          >
            <polygon
              points={`${CX},${CY - 82} ${CX - 5},${CY - 70} ${CX + 5},${CY - 70}`}
              fill="var(--meridian-cinnabar)"
            />
            <line
              x1={CX}
              y1={CY - 72}
              x2={CX}
              y2={CY - 58}
              stroke="var(--meridian-cinnabar)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>

          {/* Inner Engraving Hairline */}
          <circle cx={CX} cy={CY} r="68" fill="none" stroke="var(--plate-frame-inner)" strokeWidth="0.7" strokeDasharray="2 3" />

          {/* Center Astronomical Readout */}
          <text
            x={CX}
            y={CY - 28}
            textAnchor="middle"
            fontSize="9.5"
            fontFamily="serif"
            fill="var(--plate-ink-muted)"
            letterSpacing="2"
          >
            {activeIdx === liveIndex ? '此刻当令' : '点击地支切换'}
          </text>
          <text
            x={CX}
            y={CY + 2}
            textAnchor="middle"
            fontSize="26"
            fontFamily="serif"
            fontWeight="700"
            fill="var(--meridian-cinnabar)"
          >
            {activeInfo.shichen}
          </text>
          <text
            x={CX}
            y={CY + 23}
            textAnchor="middle"
            fontSize="10.5"
            fontFamily="monospace"
            fill="var(--plate-ink-muted)"
          >
            {activeInfo.timeRange}
          </text>
          <text
            x={CX}
            y={CY + 41}
            textAnchor="middle"
            fontSize="10.5"
            fontFamily="serif"
            fill="var(--plate-ink)"
          >
            节气 · {liveSolarTerm.name}
          </text>
        </svg>
      </div>

      {/* Hairlined Dial Readout & Direct Actions */}
      <div className="w-full max-w-[330px] mt-3 pt-3 border-t border-[var(--card-border)] space-y-2 text-xs">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-serif font-bold text-sm text-[var(--text-main)]">
            {activeInfo.meridian}
          </span>
          <button
            type="button"
            onClick={() =>
              onOpenReference
                ? onOpenReference({ type: 'acupoint', id: primaryPoint })
                : onNavigate('acupuncture', primaryPoint)
            }
            className="text-[var(--jade)] hover:underline font-medium"
          >
            要穴：{activeInfo.keyPoint}
          </button>
        </div>
        <p className="text-[var(--text-muted)] leading-relaxed">{activeInfo.tip}</p>

        <div className="pt-2 border-t border-[var(--card-border-subtle)] flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
          <span>
            {liveSolarTerm.name}养{liveSolarTerm.organ} · {liveSolarTerm.tip}
          </span>
          {!hideFooterLink && (
            <button
              type="button"
              onClick={() => onNavigate('meridian_clock')}
              className="text-[var(--accent)] hover:underline inline-flex items-center gap-0.5 shrink-0 font-medium"
            >
              <span>天时全图</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
