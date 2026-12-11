import React from 'react';
import { Heart, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#E8DFD1] bg-[#FAF7F2] py-10 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
        
        <div className="flex items-center justify-center gap-2 font-serif text-lg font-bold text-[#2A2421]">
          <span>☯️ 倪海厦中医与易学数字化知识库</span>
        </div>

        <p className="text-xs text-[#7A6E65] max-w-2xl mx-auto leading-relaxed">
          本平台旨在传承与发扬倪海厦先生之中医学术思想与易经道统，内容仅供中医爱好者及从业人员学术研究与文化交流参考。
          临证用药请在具有执业资质的专业中医师指导下辨证施治。
        </p>

        <div className="pt-4 border-t border-[#E8DFD1]/60 text-[11px] text-[#A89F95] flex flex-wrap items-center justify-center gap-4">
          <span>人纪五经 · 天纪三道 · 汉唐方剂</span>
          <span>•</span>
          <span>传承正统经方之道</span>
        </div>

      </div>
    </footer>
  );
};
