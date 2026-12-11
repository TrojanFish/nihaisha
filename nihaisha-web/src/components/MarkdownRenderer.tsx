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
  fontSizeClass = 'text-sm sm:text-base',
  lineSpacingClass = 'leading-relaxed'
}) => {
  return (
    <div className={`markdown-tcm-reader font-serif text-[#2A2421] ${fontSizeClass} ${lineSpacingClass}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Table Component
          table: ({ node, ...props }) => (
            <div className="my-6 overflow-x-auto rounded-2xl border border-[#D5C7B3] shadow-xs bg-white">
              <table className="min-w-full divide-y divide-[#D5C7B3] text-left text-xs sm:text-sm" {...props} />
            </div>
          ),
          thead: ({ node, ...props }) => (
            <thead className="bg-[#FAF7F2] border-b border-[#D5C7B3] font-serif font-bold text-[#2A2421]" {...props} />
          ),
          th: ({ node, ...props }) => (
            <th className="px-4 py-3 border-r border-[#E5DCD0] last:border-r-0 tracking-wider whitespace-nowrap font-bold" {...props} />
          ),
          tbody: ({ node, ...props }) => (
            <tbody className="divide-y divide-[#E5DCD0]/70 bg-white" {...props} />
          ),
          tr: ({ node, ...props }) => (
            <tr className="hover:bg-amber-50/40 transition-colors" {...props} />
          ),
          td: ({ node, ...props }) => (
            <td className="px-4 py-3 text-[#4A3F36] border-r border-[#E5DCD0]/50 last:border-r-0 align-top leading-normal" {...props} />
          ),

          // Headings
          h1: ({ node, ...props }) => (
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#2A2421] mt-8 mb-4 pb-2 border-b border-[#D5C7B3] flex items-center gap-2" {...props} />
          ),
          h2: ({ node, ...props }) => (
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#8A241B] mt-6 mb-3 pb-1.5 border-b border-[#E5DCD0] flex items-center gap-2" {...props} />
          ),
          h3: ({ node, ...props }) => (
            <h3 className="text-lg sm:text-xl font-serif font-bold text-[#8A241B] mt-5 mb-2.5" {...props} />
          ),
          h4: ({ node, ...props }) => (
            <h4 className="text-base sm:text-lg font-serif font-semibold text-[#5A4F46] mt-4 mb-2" {...props} />
          ),

          // Blockquotes
          blockquote: ({ node, ...props }) => (
            <blockquote className="my-4 pl-4 pr-3 py-3.5 rounded-r-2xl border-l-4 border-[#b9382c] bg-amber-50/80 text-amber-950 font-serif leading-relaxed shadow-2xs italic text-xs sm:text-sm" {...props} />
          ),

          // Lists
          ul: ({ node, ...props }) => (
            <ul className="list-disc list-outside ml-6 my-3 space-y-1.5 text-[#3E342F]" {...props} />
          ),
          ol: ({ node, ...props }) => (
            <ol className="list-decimal list-outside ml-6 my-3 space-y-1.5 text-[#3E342F]" {...props} />
          ),
          li: ({ node, ...props }) => (
            <li className="leading-relaxed" {...props} />
          ),

          // Inline formatting
          strong: ({ node, ...props }) => (
            <strong className="font-bold text-[#b9382c]" {...props} />
          ),
          em: ({ node, ...props }) => (
            <em className="text-[#6B5E55] italic font-serif" {...props} />
          ),
          code: ({ node, ...props }) => (
            <code className="px-1.5 py-0.5 rounded-md bg-[#FAF7F2] border border-[#E5DCD0] font-mono text-xs text-[#8A241B] font-bold" {...props} />
          ),
          hr: ({ node, ...props }) => (
            <hr className="my-6 border-[#E5DCD0]" {...props} />
          ),
          p: ({ node, ...props }) => (
            <p className="my-3 text-justify leading-relaxed text-[#2A2421]" {...props} />
          )
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
