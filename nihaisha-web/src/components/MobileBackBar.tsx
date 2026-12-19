import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface MobileBackBarProps {
  onBack: () => void;
  backLabel?: string;
  currentTitle: string;
  meta?: string;
}

export const MobileBackBar: React.FC<MobileBackBarProps> = ({
  onBack,
  backLabel = '返回目录',
  currentTitle,
  meta
}) => {
  return (
    <div className="lg:hidden sticky top-[60px] z-30 -mx-4 px-4 py-2.5 mb-4 bg-[var(--bg-surface-soft)] backdrop-blur-sm border-b border-[var(--card-border)] flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] text-xs font-serif font-bold text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
      >
        <ArrowLeft className="w-3.5 h-3.5 text-[var(--accent)]" />
        <span>{backLabel}</span>
      </button>

      <div className="min-w-0 flex-1 text-right">
        <div className="text-xs font-serif font-bold text-[var(--text-main)] truncate">
          {currentTitle}
        </div>
        {meta && (
          <div className="text-[10px] text-[var(--text-muted)] font-mono tabular-nums truncate">
            {meta}
          </div>
        )}
      </div>
    </div>
  );
};
