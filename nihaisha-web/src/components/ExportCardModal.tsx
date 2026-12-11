import React, { useState, useEffect } from 'react';
import { X, Printer, Copy, Check } from 'lucide-react';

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
  tags,
}) => {
  const [copied, setCopied] = useState(false);
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(
      `【${title}】\n${subtitle ? subtitle + '\n' : ''}${source ? '出处：' + source + '\n\n' : ''}${content}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'sm':
        return 'text-xs sm:text-sm leading-relaxed';
      case 'lg':
        return 'text-base sm:text-lg leading-loose';
      default:
        return 'text-sm sm:text-base leading-relaxed';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/55 backdrop-blur-xs overflow-y-auto"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl song-sheet shadow-2xl overflow-hidden flex flex-col max-h-[92vh] my-auto">
        {/* Top Control Bar */}
        <div className="px-5 py-3.5 border-b border-[#D8C6A8] flex items-center justify-between bg-[#F4EBD9] shrink-0 gap-2 flex-wrap">
          <div className="flex items-center gap-2.5">
            <span className="vermilion-stamp px-1.5 py-0.5 text-[11px]">雕版打印</span>
            <span className="text-xs text-[#6B5644] font-serif hidden sm:inline">
              宋版线装书式排版预览
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-[#FBF6EB] border border-[#D8C6A8] divide-x divide-[#D8C6A8] text-[11px]">
              {(['sm', 'base', 'lg'] as const).map(sz => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontSize(sz)}
                  className={`px-2 py-1 font-serif font-bold transition-colors ${
                    fontSize === sz
                      ? 'bg-[#A6281D] text-[#FBF6EB]'
                      : 'text-[#6B5644] hover:text-[#2A2016]'
                  }`}
                >
                  {sz === 'sm' ? '小' : sz === 'base' ? '中' : '大'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 border border-[#D8C6A8] bg-[#FBF6EB] text-xs font-serif text-[#2A2016] hover:border-[#A6281D] inline-flex items-center gap-1 transition-colors"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#2C6A4F]" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#A6281D]" />
              )}
              <span>{copied ? '已复制' : '复制文本'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-[#A6281D] text-[#FBF6EB] text-xs font-serif font-bold hover:bg-[#8F2016] inline-flex items-center gap-1 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>打印 / 存 PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 hover:bg-[#EFE4CE] text-[#6B5644] hover:text-[#2A2016] transition-colors"
              aria-label="关闭打印预览"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Paper Canvas */}
        <div className="p-4 sm:p-8 overflow-y-auto bg-[#F4EBD9] flex-1 flex justify-center">
          <div className="w-full max-w-2xl bg-[#FBF6EB] border-4 border-double border-[#A6281D]/35 p-6 sm:p-10 space-y-6 relative h-fit min-h-full">
            {/* Watermark Seal */}
            <div
              aria-hidden="true"
              className="absolute top-4 right-4 w-16 h-16 border border-[#A6281D]/25 flex items-center justify-center text-[#A6281D]/30 font-serif font-bold text-xs rotate-12 select-none pointer-events-none"
            >
              漢唐經方
            </div>

            {/* Header */}
            <div className="text-center border-b-2 border-double border-[#A6281D]/30 pb-5 space-y-2">
              <span className="text-xs font-serif text-[#6B5644] tracking-widest block">
                {source || '倪海厦经方书房'}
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

            {/* Content Body */}
            <div className={`font-serif text-[#2A2016] whitespace-pre-wrap py-2 ${getFontSizeClass()}`}>
              {content}
            </div>

            {/* Footer */}
            <div className="pt-5 border-t border-[#D8C6A8] flex items-center justify-between text-xs text-[#6B5644] font-serif flex-wrap gap-2">
              <div className="flex items-center flex-wrap gap-x-2 gap-y-1">
                {tags &&
                  tags.length > 0 &&
                  tags.map((t, i) => (
                    <React.Fragment key={t}>
                      {i > 0 && <span className="opacity-45">·</span>}
                      <span>{t}</span>
                    </React.Fragment>
                  ))}
              </div>
              <span className="text-[11px] tracking-wider text-[#A6281D]">
                阳化气 · 阴成形 · 上医治未病
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
