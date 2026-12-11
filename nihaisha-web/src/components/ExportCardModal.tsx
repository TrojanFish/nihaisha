import React, { useState } from 'react';
import { X, Printer, Copy, Check, Type, Sparkles, FileDown } from 'lucide-react';

interface ExportCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  source?: string;
  content: string;
  tags?: string[];
}

export const ExportCardModal: React.FC<ExportCardModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  source,
  content,
  tags
}) => {
  const [copied, setCopied] = useState(false);
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(`【${title}】\n${subtitle ? subtitle + '\n' : ''}${source ? '出处：' + source + '\n\n' : ''}${content}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'sm': return 'text-xs sm:text-sm leading-relaxed';
      case 'lg': return 'text-base sm:text-lg leading-loose';
      default: return 'text-sm sm:text-base leading-relaxed';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-fadeIn overflow-y-auto">
      <div className="w-full max-w-3xl bg-[#FBF6EB] rounded-3xl border border-[#D8C6A8] shadow-2xl overflow-hidden flex flex-col max-h-[92vh] my-auto">
        
        {/* Top Control Bar */}
        <div className="p-4 border-b border-[#D8C6A8] flex items-center justify-between bg-[#F4EBD9] shrink-0">
          <div className="flex items-center gap-2">
            <span className="ancient-seal text-xs">
              <Sparkles className="w-3.5 h-3.5 mr-1 inline text-[#A6281D]" />
              古风宣纸排版
            </span>
            <span className="text-xs text-[#6B5644] font-serif hidden sm:inline">
              · 经典线装书式排版打印预览
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Font Size Adjuster */}
            <div className="flex items-center bg-[#EFE4CE] p-0.5 rounded-xl border border-[#D8C6A8] text-[11px]">
              {(['sm', 'base', 'lg'] as const).map(sz => (
                <button
                  key={sz}
                  onClick={() => setFontSize(sz)}
                  className={`px-2 py-0.5 rounded-lg font-bold transition-all ${
                    fontSize === sz ? 'bg-[#A6281D] text-white' : 'text-[#6B5644] hover:text-[#2A2016]'
                  }`}
                >
                  {sz === 'sm' ? '小' : sz === 'base' ? '中' : '大'}
                </button>
              ))}
            </div>

            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-xl border border-[#D8C6A8] bg-[#FBF6EB] text-xs font-bold text-[#6B5644] hover:border-[#A6281D] hover:text-[#A6281D] flex items-center gap-1 shadow-2xs transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-[#A6281D]" />}
              <span>{copied ? '已复制' : '复制文本'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-xl bg-[#A6281D] text-white text-xs font-bold hover:bg-[#8F2016] flex items-center gap-1 shadow-xs transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>打印 / 存PDF</span>
            </button>

            <button 
              onClick={onClose} 
              className="p-1.5 rounded-xl hover:bg-[#EFE4CE] text-[#6B5644] transition-colors"
              title="关闭"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Paper Canvas */}
        <div className="p-4 sm:p-8 overflow-y-auto bg-[#F4EBD9] flex-1 flex justify-center custom-scrollbar">
          <div className="w-full max-w-2xl bg-[#FBF6EB] border-4 border-double border-[#A6281D]/30 rounded-2xl p-6 sm:p-10 shadow-md space-y-6 relative h-fit min-h-full">
            
            {/* Ancient Watermark Seal */}
            <div className="absolute top-4 right-4 w-20 h-20 border-2 border-[#A6281D]/20 rounded-xl flex items-center justify-center text-[#A6281D]/25 font-serif font-bold text-sm rotate-12 select-none pointer-events-none">
              漢唐經方
            </div>

            {/* Header */}
            <div className="text-center border-b-2 border-double border-[#A6281D]/30 pb-5 space-y-2">
              <span className="text-xs font-serif text-[#6B5644] tracking-widest uppercase block">
                {source || '倪海厦经方经典数字化大典'}
              </span>
              <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#2A2016] tracking-wide">
                {title}
              </h2>
              {subtitle && (
                <p className="text-xs sm:text-sm text-[#6B5644] font-serif tracking-wider">
                  {subtitle}
                </p>
              )}
            </div>

            {/* Content Body with customized Font Size */}
            <div className={`font-serif text-[#2A2016] whitespace-pre-wrap py-2 font-classic ${getFontSizeClass()}`}>
              {content}
            </div>

            {/* Tags & Footer Seal */}
            <div className="pt-5 border-t border-[#D8C6A8] flex items-center justify-between text-xs text-[#6B5644] font-serif flex-wrap gap-2">
              <div className="flex flex-wrap gap-1.5">
                {tags && tags.length > 0 && tags.map(t => (
                  <span key={t} className="text-[11px] bg-[#EFE4CE] border border-[#D8C6A8] px-2 py-0.5 rounded-md font-sans">
                    #{t}
                  </span>
                ))}
              </div>
              <div className="text-right">
                <span className="text-[11px] tracking-wider text-[#A6281D]">
                  阳化气 · 阴成形 · 上医治未病
                </span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
