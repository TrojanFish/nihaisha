import React from 'react';
import { Database } from 'lucide-react';

interface FooterProps {
  onOpenBackup?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenBackup }) => {
  return (
    <footer className="border-t border-[#D8C6A8] bg-[#FBF6EB] py-9 mt-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3.5">
        <div className="flex items-center justify-center gap-2 font-serif text-base sm:text-lg font-bold text-[#2A2016]">
          <span>倪海厦经方与易学数字化知识库</span>
        </div>

        <p className="text-xs text-[#6B5644] max-w-2xl mx-auto leading-relaxed">
          本平台旨在传承与整理倪海厦先生之中医学术思想与易经道统，内容仅供中医爱好者及从业人员学术研读与文化交流参考。
          临证用药请在具有执业资质的专业中医师指导下辨证施治。
        </p>

        <div className="pt-3.5 border-t border-[#D8C6A8]/70 text-[11px] text-[#8A7662] flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <span>人纪五经 · 天纪三道 · 汉唐方剂</span>
          <span aria-hidden="true">·</span>
          <span>传承正统经方之道</span>
          {onOpenBackup && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenBackup}
                className="inline-flex items-center gap-1 text-[#6B5644] hover:text-[#A6281D] transition-colors"
              >
                <Database className="w-3 h-3" />
                <span>本地研习数据备份与恢复</span>
              </button>
            </>
          )}
        </div>
      </div>
    </footer>
  );
};
