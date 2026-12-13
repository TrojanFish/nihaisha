import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { getHerbPharmacology, HerbPharmacologyEntry } from '../data/herbPharmacology';
import { FlaskConical, BookOpen, ShieldAlert, X } from 'lucide-react';

interface HerbPharmacologyTooltipProps {
  herbName: string;
  compact?: boolean;
}

interface PopoverCoords {
  top: number;
  left: number;
  openAbove: boolean;
}

export const HerbPharmacologyTooltip: React.FC<HerbPharmacologyTooltipProps> = ({
  herbName,
  compact = false,
}) => {
  const entry: HerbPharmacologyEntry | null = getHerbPharmacology(herbName);
  const [hoverOpen, setHoverOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const isOpen = hoverOpen || pinnedOpen;

  const clearTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const updateCoords = useCallback(() => {
    if (!triggerRef.current || typeof window === 'undefined') return;
    const rect = triggerRef.current.getBoundingClientRect();
    const width = Math.min(380, window.innerWidth - 24);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openAbove = spaceBelow < 320 && rect.top > spaceBelow;
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));
    const top = openAbove ? rect.top - 8 : rect.bottom + 8;
    setCoords({ top, left, openAbove });
  }, []);

  const handleMouseEnter = () => {
    clearTimer();
    updateCoords();
    setHoverOpen(true);
  };

  const handleMouseLeave = () => {
    clearTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setHoverOpen(false);
      closeTimerRef.current = null;
    }, 180);
  };

  useEffect(() => {
    if (!isOpen) return;
    updateCoords();
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inTrigger = triggerRef.current?.contains(target);
      const inPopover = popoverRef.current?.contains(target);
      if (!inTrigger && !inPopover) {
        setPinnedOpen(false);
        setHoverOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPinnedOpen(false);
        setHoverOpen(false);
      }
    };
    const handleScrollOrResize = () => updateCoords();
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen, updateCoords]);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  if (!entry) return null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleMouseEnter}
        onClick={e => {
          e.stopPropagation();
          updateCoords();
          setPinnedOpen(prev => !prev);
        }}
        aria-expanded={isOpen}
        aria-label={`查看${entry.baseName}现代药理学成分与文献引用`}
        className={`inline-flex items-center gap-1 border transition-colors whitespace-nowrap shrink-0 font-serif ${
          compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
        } ${
          isOpen
            ? 'border-[var(--jade)] bg-[var(--jade)] text-[var(--accent-on-solid)] font-bold'
            : 'border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--jade)] hover:border-[var(--jade)]'
        }`}
      >
        <FlaskConical className="w-3 h-3 shrink-0" />
        <span>{compact ? '药理注' : '现代药理 · 文献注'}</span>
      </button>

      {isOpen &&
        coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={`${entry.baseName}现代药理学注释`}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={e => e.stopPropagation()}
            style={{
              position: 'fixed',
              left: `${coords.left}px`,
              top: `${coords.top}px`,
              transform: coords.openAbove ? 'translateY(-100%)' : 'none',
              width: 'min(380px, calc(100vw - 24px))',
            }}
            className="z-[90] border border-[var(--card-border)] bg-[var(--card-bg)] shadow-2xl p-4 text-left whitespace-normal font-serif space-y-3 max-h-[76vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[var(--card-border)]">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm text-[var(--text-main)]">
                    {entry.baseName} · 现代药理释义
                  </span>
                  <span className="text-[10px] font-mono text-[var(--jade)]">
                    {entry.chemicalClass}
                  </span>
                </div>
                <div className="text-[11px] italic font-sans text-[var(--text-subtle)] mt-0.5 truncate">
                  {entry.latinName}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPinnedOpen(false);
                  setHoverOpen(false);
                }}
                aria-label="关闭药理注释"
                className="p-0.5 text-[var(--text-subtle)] hover:text-[var(--accent)] shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Active Compounds */}
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-[var(--text-subtle)]">核心活性成分</div>
              <div className="text-xs text-[var(--text-main)] leading-relaxed">
                {entry.activeCompounds.map((c, idx) => (
                  <span key={c.name}>
                    <span className="font-bold text-[var(--accent)]">{c.name}</span>
                    {c.english && (
                      <span className="text-[10px] font-mono text-[var(--text-subtle)] ml-0.5">
                        ({c.english})
                      </span>
                    )}
                    {idx < entry.activeCompounds.length - 1 && (
                      <span className="mx-1.5 text-[var(--text-subtle)]">·</span>
                    )}
                  </span>
                ))}
              </div>
            </div>

            {/* Mechanisms */}
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-[var(--text-subtle)]">
                药理作用靶点与机制
              </div>
              <ul className="space-y-1 text-xs text-[var(--text-main)] leading-relaxed">
                {entry.mechanisms.map((m, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-[var(--jade)] font-mono shrink-0">0{idx + 1}.</span>
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Safety / Decoction Mechanism Note */}
            {entry.decoctionOrSafetyNote && (
              <div className="p-2.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[11px] text-[var(--text-main)] leading-relaxed flex items-start gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
                <span>{entry.decoctionOrSafetyNote}</span>
              </div>
            )}

            {/* Peer-Reviewed Literature Citation */}
            <div className="pt-2.5 border-t border-[var(--card-border)] space-y-1.5">
              <div className="text-[11px] font-bold text-[var(--gold)] inline-flex items-center gap-1">
                <BookOpen className="w-3 h-3" />
                <span>研究文献与药典引用</span>
              </div>
              {entry.references.map((ref, idx) => (
                <div
                  key={idx}
                  className="text-[11px] text-[var(--text-muted)] leading-relaxed space-y-0.5"
                >
                  <div className="font-sans text-[10.5px] text-[var(--text-main)]">
                    {ref.authors} ({ref.year}). <em>{ref.title}</em>.{' '}
                    <span className="text-[var(--text-subtle)]">{ref.journal}</span>.
                  </div>
                  <div className="text-[11px] text-[var(--text-subtle)]">
                    核心结论：{ref.keyFinding}
                  </div>
                </div>
              ))}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
