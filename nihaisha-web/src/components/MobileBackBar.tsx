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
    <div className="lg:hidden sticky top-[60px] z-30 -mx-4 px-4 py-2.5 mb-4 bg-[#F4EBD9]/95 backdrop-blur-sm border-b border-[#D8C6A8] flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#D8C6A8] bg-[#FBF6EB] text-xs font-serif font-bold text-[#2A2016] hover:border-[#A6281D] hover:text-[#A6281D] transition-colors whitespace-nowrap shrink-0"
      >
        <ArrowLeft className="w-3.5 h-3.5 text-[#A6281D]" />
        <span>{backLabel}</span>
      </button>

      <div className="min-w-0 flex-1 text-right">
        <div className="text-xs font-serif font-bold text-[#2A2016] truncate">
          {currentTitle}
        </div>
        {meta && (
          <div className="text-[10px] text-[#6B5644] font-mono tabular-nums truncate">
            {meta}
          </div>
        )}
      </div>
    </div>
  );
};
