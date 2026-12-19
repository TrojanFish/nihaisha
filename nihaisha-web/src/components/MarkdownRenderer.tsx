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
    <div className={`markdown-tcm-reader font-serif text-[var(--text-main)] ${fontSizeClass} ${lineSpacingClass}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          table: ({ ...props }) => (
            <div className="my-6 overflow-x-auto border border-[var(--card-border)] bg-[var(--card-bg)]">
              <table className="min-w-full divide-y divide-[var(--card-border)] text-left font-sans text-xs sm:text-sm" {...props} />
            </div>
          ),
          thead: ({ ...props }) => (
            <thead className="bg-[var(--bg-surface-soft)] border-b border-[var(--card-border)] font-sans font-semibold text-[var(--text-main)]" {...props} />
          ),
          th: ({ ...props }) => (
            <th className="px-4 py-3 border-r border-[var(--card-border)] last:border-r-0 tracking-[0.05em] whitespace-nowrap font-semibold" {...props} />
          ),
          tbody: ({ ...props }) => (
            <tbody className="divide-y divide-[var(--card-border-subtle)] bg-[var(--card-bg)]" {...props} />
          ),
          tr: ({ ...props }) => (
            <tr className="hover:bg-[var(--bg-surface-hover)] transition-colors" {...props} />
          ),
          td: ({ ...props }) => (
            <td className="px-4 py-3 text-[var(--text-main)] border-r border-[var(--card-border-subtle)] last:border-r-0 align-top leading-[1.7] tracking-[0.02em] font-normal" {...props} />
          ),
          h1: ({ ...props }) => (
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--text-main)] tracking-[0.03em] leading-[1.38] mt-9 mb-4 pb-2.5 border-b border-[var(--card-border)]" {...props} />
          ),
          h2: ({ ...props }) => (
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[var(--accent)] tracking-[0.03em] leading-[1.4] mt-7 mb-3.5 pb-1.5 border-b border-[var(--card-border-subtle)]" {...props} />
          ),
          h3: ({ ...props }) => (
            <h3 className="text-lg sm:text-xl font-serif font-bold text-[var(--accent)] tracking-[0.028em] leading-[1.42] mt-6 mb-3" {...props} />
          ),
          h4: ({ ...props }) => (
            <h4 className="text-base sm:text-lg font-serif font-semibold text-[var(--text-muted)] tracking-[0.025em] leading-[1.45] mt-5 mb-2" {...props} />
          ),
          blockquote: ({ ...props }) => (
            <blockquote className="my-6 song-marginalia-note text-[var(--text-main)] font-serif text-sm sm:text-[15px]" {...props} />
          ),
          ul: ({ ...props }) => (
            <ul className="list-disc list-outside ml-6 my-4 space-y-2 text-[var(--text-main)]" {...props} />
          ),
          ol: ({ ...props }) => (
            <ol className="list-decimal list-outside ml-6 my-4 space-y-2 text-[var(--text-main)]" {...props} />
          ),
          li: ({ ...props }) => <li className="pl-0.5" {...props} />,
          strong: ({ ...props }) => <strong className="font-bold text-[var(--accent)]" {...props} />,
          em: ({ ...props }) => <em className="text-[var(--text-muted)] italic font-serif" {...props} />,
          code: ({ ...props }) => (
            <code className="px-1.5 py-0.5 bg-[var(--bg-surface-soft)] border border-[var(--card-border)] font-mono text-xs text-[var(--accent)] font-semibold" {...props} />
          ),
          hr: ({ ...props }) => <hr className="my-7 border-[var(--card-border)]" {...props} />,
          p: ({ ...props }) => <p className="my-4 text-justify text-[var(--text-main)]" {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
