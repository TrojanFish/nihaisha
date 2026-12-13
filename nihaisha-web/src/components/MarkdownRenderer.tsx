import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
  fontSizeClass?: string;
  lineSpacingClass?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  fontSizeClass = 'text-[15px] sm:text-base',
  lineSpacingClass = 'leading-[1.95] tracking-[0.032em]',
}) => {
  return (
    <div className={`markdown-tcm-reader font-serif text-[#2A2016] ${fontSizeClass} ${lineSpacingClass}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          table: ({ ...props }) => (
            <div className="my-6 overflow-x-auto border border-[#D8C6A8] bg-[#FBF6EB]">
              <table className="min-w-full divide-y divide-[#D8C6A8] text-left font-sans text-xs sm:text-sm" {...props} />
            </div>
          ),
          thead: ({ ...props }) => (
            <thead className="bg-[#F4EBD9] border-b border-[#D8C6A8] font-sans font-semibold text-[#2A2016]" {...props} />
          ),
          th: ({ ...props }) => (
            <th className="px-4 py-3 border-r border-[#D8C6A8] last:border-r-0 tracking-[0.05em] whitespace-nowrap font-semibold" {...props} />
          ),
          tbody: ({ ...props }) => (
            <tbody className="divide-y divide-[#E8DBC5] bg-[#FBF6EB]" {...props} />
          ),
          tr: ({ ...props }) => (
            <tr className="hover:bg-[#F4EBD9]/60 transition-colors" {...props} />
          ),
          td: ({ ...props }) => (
            <td className="px-4 py-3 text-[#3B2E22] border-r border-[#E8DBC5] last:border-r-0 align-top leading-[1.7] tracking-[0.02em] font-normal" {...props} />
          ),
          h1: ({ ...props }) => (
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#2A2016] tracking-[0.03em] leading-[1.38] mt-9 mb-4 pb-2.5 border-b border-[#D8C6A8]" {...props} />
          ),
          h2: ({ ...props }) => (
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#A6281D] tracking-[0.03em] leading-[1.4] mt-7 mb-3.5 pb-1.5 border-b border-[#E8DBC5]" {...props} />
          ),
          h3: ({ ...props }) => (
            <h3 className="text-lg sm:text-xl font-serif font-bold text-[#A6281D] tracking-[0.028em] leading-[1.42] mt-6 mb-3" {...props} />
          ),
          h4: ({ ...props }) => (
            <h4 className="text-base sm:text-lg font-serif font-semibold text-[#5C4938] tracking-[0.025em] leading-[1.45] mt-5 mb-2" {...props} />
          ),
          blockquote: ({ ...props }) => (
            <blockquote className="my-6 song-marginalia-note text-[#3B2E22] font-serif text-sm sm:text-[15px]" {...props} />
          ),
          ul: ({ ...props }) => (
            <ul className="list-disc list-outside ml-6 my-4 space-y-2 text-[#2A2016]" {...props} />
          ),
          ol: ({ ...props }) => (
            <ol className="list-decimal list-outside ml-6 my-4 space-y-2 text-[#2A2016]" {...props} />
          ),
          li: ({ ...props }) => <li className="pl-0.5" {...props} />,
          strong: ({ ...props }) => <strong className="font-bold text-[#A6281D]" {...props} />,
          em: ({ ...props }) => <em className="text-[#5C4938] italic font-serif" {...props} />,
          code: ({ ...props }) => (
            <code className="px-1.5 py-0.5 bg-[#F4EBD9] border border-[#D8C6A8] font-mono text-xs text-[#A6281D] font-semibold" {...props} />
          ),
          hr: ({ ...props }) => <hr className="my-7 border-[#D8C6A8]" {...props} />,
          p: ({ ...props }) => <p className="my-4 text-justify text-[#2A2016]" {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
