import React from 'react';
import { LucideIcon } from 'lucide-react';

interface PageHeaderProps {
  icon: LucideIcon;
  badgeText: string;
  badgeSubtext?: string;
  title: string;
  description: string;
  rightAction?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  badgeText,
  badgeSubtext,
  title,
  description,
  rightAction,
}) => {
  return (
    <header className="song-frame pt-6 pb-6 mb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="min-w-0 space-y-2.5">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="vermilion-stamp shrink-0">
              {badgeText}
            </span>
            {badgeSubtext && (
              <span className="text-[var(--text-muted)] font-serif tracking-[0.12em] inline-flex items-center gap-2">
                <span className="song-fishtail-glyph opacity-65" aria-hidden="true" />
                <span>{badgeSubtext}</span>
              </span>
            )}
          </div>

          <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[var(--text-main)] tracking-[0.03em] leading-[1.35]">
            {title}
          </h2>
          <p className="text-xs sm:text-sm font-serif text-[var(--text-muted)] leading-[1.82] tracking-[0.025em] max-w-3xl">
            {description}
          </p>
        </div>

        {rightAction && (
          <div className="shrink-0 flex items-center gap-2 self-start md:self-end">
            {rightAction}
          </div>
        )}
      </div>
    </header>
  );
};
