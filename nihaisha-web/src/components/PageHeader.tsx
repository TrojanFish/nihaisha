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
    <header className="song-frame pt-5 pb-5 mb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="vermilion-stamp tracking-wider shrink-0">
              {badgeText}
            </span>
            {badgeSubtext && (
              <span className="text-[#6B5644] font-serif tracking-wide">
                {badgeSubtext}
              </span>
            )}
          </div>

          <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#2A2016] tracking-tight leading-snug">
            {title}
          </h2>
          <p className="text-xs sm:text-sm font-serif text-[#6B5644] leading-relaxed max-w-3xl">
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
