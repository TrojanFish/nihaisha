import React from 'react';
import { Database, Printer, Keyboard } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  onOpenBackup?: () => void;
  onOpenShortcuts?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenBackup, onOpenShortcuts }) => {
  return (
    <footer className="border-t-2 border-[var(--accent)] bg-[var(--card-bg)] pt-10 pb-11 mt-16 relative">
      {/* Subtle Song Double-Rule Top Hairline */}
      <div
        aria-hidden="true"
        className="absolute top-[3px] left-0 right-0 h-px bg-[var(--card-border)]"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto song-colophon-frame px-6 sm:px-10 py-6 sm:py-7 text-center space-y-4">
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <span className="vermilion-stamp text-xs px-2 py-0.5">漢唐牌記</span>
            <span className="font-serif text-base sm:text-lg font-bold text-[var(--text-main)] tracking-[0.06em]">
              倪海厦经方与易学数字化藏书阁
            </span>
          </div>

          <div className="song-fishtail-divider max-w-xs mx-auto" aria-hidden="true">
            <span className="song-fishtail-glyph song-fishtail-glyph-accent" />
          </div>

          <p className="text-xs text-[var(--text-muted)] max-w-2xl mx-auto leading-[1.9] tracking-[0.03em] font-serif">
            本馆旨在整理并传承倪海厦先生之中医学术思想与易经道统，所录条文、医案与象数图谱仅供中医研习者学术交流与考证参详。临证用药请务必在执业中医师辨证指导下施治。
          </p>

          <div className="pt-3.5 border-t border-[var(--card-border-subtle)] text-[11px] text-[var(--text-subtle)] tracking-[0.08em] flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <span>人纪五经 · 天纪三道 · 地纪遗稿 · 汉唐方剂</span>
            <span aria-hidden="true">·</span>
            <span>尊经重道 · 守正传薪</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors font-medium"
            >
              <Printer className="w-3 h-3" />
              <span>打印宣纸讲义</span>
            </button>
            {onOpenBackup && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenBackup}
                  className="inline-flex items-center gap-1.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors font-medium"
                >
                  <Database className="w-3 h-3" />
                  <span>档案备份与跨设备口令</span>
                </button>
              </>
            )}
            {onOpenShortcuts && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenShortcuts}
                  className="inline-flex items-center gap-1.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors font-medium"
                >
                  <Keyboard className="w-3 h-3" />
                  <span>快捷键 (?)</span>
                </button>
              </>
            )}
          </div>

          <div className="flex justify-center pt-1">
            <PWAInstallButton compact />
          </div>
        </div>
      </div>
    </footer>
  );
};

