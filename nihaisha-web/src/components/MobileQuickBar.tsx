import React, { useEffect, useMemo, useState } from 'react';
import { TabId } from '../utils/navigation';
import {
  ClinicalCaseDraft,
  getClinicalCaseDraft,
  getClinicalCaseDraftCount,
  subscribeClinicalCaseDraft,
} from '../utils/clinicalCaseSession';
import { checkHerbConflicts } from '../utils/herbSafetyEngine';
import { Home, Scale, Search, ClipboardList } from 'lucide-react';

interface MobileQuickBarProps {
  activeTab: TabId;
  onNavigate: (tab: TabId, itemId?: string) => void;
  onOpenSearch: () => void;
  onOpenCaseDrawer: () => void;
}

export const MobileQuickBar: React.FC<MobileQuickBarProps> = ({
  activeTab,
  onNavigate,
  onOpenSearch,
  onOpenCaseDrawer,
}) => {
  const [draft, setDraft] = useState<ClinicalCaseDraft>(() => getClinicalCaseDraft());

  useEffect(() => {
    return subscribeClinicalCaseDraft(setDraft);
  }, []);

  const caseCount = getClinicalCaseDraftCount(draft);
  const conflictCount = useMemo(
    () => checkHerbConflicts(draft.herbs.map(h => h.displayHerb)).length,
    [draft.herbs]
  );

  const isHome = activeTab === 'home';
  const isDiff = activeTab === 'differentials';

  return (
    <nav
      aria-label="移动端快捷导航"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-[var(--card-border)] bg-[var(--card-bg)] shadow-lg print:hidden"
    >
      <div className="grid grid-cols-4 divide-x divide-[var(--card-border-subtle)] h-14">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-serif transition-colors ${
            isHome
              ? 'text-[var(--accent)] font-bold bg-[var(--bg-surface-soft)]'
              : 'text-[var(--text-muted)] active:bg-[var(--bg-surface-hover)]'
          }`}
        >
          {isHome && (
            <span
              aria-hidden="true"
              className="absolute top-0 inset-x-0 h-[2px] bg-[var(--accent-solid)]"
            />
          )}
          <Home className="w-4 h-4" />
          <span>书房</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('differentials')}
          className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-serif transition-colors ${
            isDiff
              ? 'text-[var(--accent)] font-bold bg-[var(--bg-surface-soft)]'
              : 'text-[var(--text-muted)] active:bg-[var(--bg-surface-hover)]'
          }`}
        >
          {isDiff && (
            <span
              aria-hidden="true"
              className="absolute top-0 inset-x-0 h-[2px] bg-[var(--accent-solid)]"
            />
          )}
          <Scale className="w-4 h-4" />
          <span>类方对决</span>
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-serif text-[var(--text-muted)] active:bg-[var(--bg-surface-hover)] transition-colors"
        >
          <Search className="w-4 h-4 text-[var(--accent)]" />
          <span>全库检索</span>
        </button>

        <button
          type="button"
          onClick={onOpenCaseDrawer}
          aria-label="打开当前临证案笺"
          className="relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-serif text-[var(--text-muted)] active:bg-[var(--bg-surface-hover)] transition-colors"
        >
          <div className="relative inline-flex items-center">
            <ClipboardList className="w-4 h-4 text-[var(--accent)]" />
            {caseCount > 0 && (
              <span className="ml-1 px-1 py-0.5 text-[10px] font-mono tabular-nums font-bold leading-none bg-[var(--accent-solid)] text-[var(--accent-on-solid)]">
                {caseCount}
              </span>
            )}
          </div>
          <span className={conflictCount > 0 ? 'text-[var(--accent)] font-bold' : ''}>
            {conflictCount > 0 ? `案笺·忌${conflictCount}` : '临证案笺'}
          </span>
        </button>
      </div>
    </nav>
  );
};
