import React, { useEffect } from 'react';
import { X, Keyboard } from 'lucide-react';
import { useBodyScrollLock } from '../utils/useBodyScrollLock';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ShortcutRow {
  keys: string[];
  label: string;
}

interface ShortcutGroup {
  title: string;
  subtitle: string;
  items: ShortcutRow[];
}

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    title: '全站检索与书房开关',
    subtitle: 'GLOBAL CONTROLS',
    items: [
      { keys: ['⌘ / Ctrl', 'K'], label: '唤出十部原典与方穴总检' },
      { keys: ['?'], label: '打开 / 关闭本快捷键指南' },
      { keys: ['Esc'], label: '关闭当前弹窗、浮笺或典籍侧栏' },
    ],
  },
  {
    title: '两键直达殿堂（先按 G 再按目标键）',
    subtitle: 'VIM-STYLE CHORDS',
    items: [
      { keys: ['G', 'H'], label: '返回首页 · 案头总览' },
      { keys: ['G', 'R'], label: '典籍原典精读馆' },
      { keys: ['G', 'M'], label: '经方六经辨证台' },
      { keys: ['G', 'L'], label: '类方鉴别与限时对决台' },
      { keys: ['G', 'C'], label: '跟诊医案全书库' },
      { keys: ['G', 'F'], label: 'SM-2 经方心法闪卡' },
      { keys: ['G', 'D'], label: '汉制剂量与合方配伍台' },
      { keys: ['G', 'A'], label: '十四经络与子午流注' },
    ],
  },
  {
    title: '典籍阅读与闪卡研修',
    subtitle: 'READER & FLASHCARDS',
    items: [
      { keys: ['←', '→'], label: '典籍馆切换上 / 下一章节' },
      { keys: ['N'], label: '典籍馆展开 / 收起本章札记' },
      { keys: ['W'], label: '切换宋刻「乌丝栏」界格' },
      { keys: ['F'], label: '切换无干扰专注精读模式' },
      { keys: ['Space'], label: '闪卡翻转查看辨证答案' },
      { keys: ['1', '2', '3', '4'], label: '闪卡 SM-2 四级记忆评分' },
    ],
  },
];

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="书房快捷键指南"
    >
      <div
        className="w-full max-w-2xl song-sheet shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Song double rule header */}
        <div className="px-6 py-4 border-b border-[var(--card-border)] bg-[var(--bg-surface-soft)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="vermilion-stamp w-8 h-8 flex items-center justify-center shrink-0">
              <Keyboard className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-serif text-base font-bold tracking-[0.14em] text-[var(--text-main)]">
                书房键位指要
              </h2>
              <p className="text-[11px] font-mono tracking-[0.16em] text-[var(--text-muted)] uppercase">
                KEYBOARD SHORTCUTS · 按 ? 随时唤出
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭快捷键指南"
            className="p-1.5 border border-[var(--card-border)] text-[var(--text-muted)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {SHORTCUT_GROUPS.map((group) => (
            <section key={group.title} className="space-y-2.5">
              <div className="flex items-baseline justify-between border-b border-[var(--card-border)] pb-1.5">
                <h3 className="font-serif text-sm font-bold tracking-[0.08em] text-[var(--text-main)]">
                  <span className="text-[var(--accent)] mr-1.5">▪</span>
                  {group.title}
                </h3>
                <span className="text-[10px] font-mono tracking-[0.18em] text-[var(--text-subtle)]">
                  {group.subtitle}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                {group.items.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 py-1 border-b border-dashed border-[var(--card-border)]"
                  >
                    <span className="text-xs font-serif text-[var(--text-muted)] leading-relaxed">
                      {item.label}
                    </span>
                    <span className="inline-flex items-center gap-1 shrink-0">
                      {item.keys.map((k, idx) => (
                        <React.Fragment key={k}>
                          {idx > 0 && (
                            <span className="text-[10px] text-[var(--text-subtle)] font-mono">
                              +
                            </span>
                          )}
                          <kbd className="min-w-[24px] px-1.5 py-0.5 text-center font-mono text-[11px] font-semibold bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-[var(--text-main)]">
                            {k}
                          </kbd>
                        </React.Fragment>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Footer note */}
        <div className="px-6 py-3 border-t border-[var(--card-border)] bg-[var(--bg-surface-soft)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
          <span className="font-serif tracking-[0.06em]">
            输入框聚焦时自动屏蔽单键与双键快捷键，以免误触。
          </span>
          <span className="font-mono tracking-[0.14em] text-[var(--accent)] font-bold">
            ESC 关闭
          </span>
        </div>
      </div>
    </div>
  );
};
