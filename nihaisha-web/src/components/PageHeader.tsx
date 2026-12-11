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
  icon: Icon,
  badgeText,
  badgeSubtext,
  title,
  description,
  rightAction
}) => {
  return (
    <div className="mb-8 border-b-2 border-double border-[#D8C6A8] pb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          {/* Ancient Vermilion Seal Badge */}
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="ancient-seal text-xs">
              <Icon className="w-3.5 h-3.5 mr-1 inline text-[#A6281D]" />
              {badgeText}
            </span>
            {badgeSubtext && (
              <span className="text-xs text-[#6B5644] font-serif tracking-wide">
                · {badgeSubtext}
              </span>
            )}
          </div>

          <h2 className="font-serif font-bold text-2xl sm:text-3xl lg:text-4xl text-[#2A2016] tracking-wide">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-[#6B5644] font-serif leading-relaxed mt-2 max-w-3xl">
            {description}
          </p>
        </div>

        {rightAction && (
          <div className="shrink-0 flex items-center gap-2">
            {rightAction}
          </div>
        )}
      </div>
    </div>
  );
};
