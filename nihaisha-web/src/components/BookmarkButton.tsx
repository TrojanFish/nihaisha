import React, { useState, useEffect } from 'react';
import { Bookmark } from 'lucide-react';
import { TabId } from '../utils/navigation';
import { isItemBookmarked, toggleBookmark, subscribeBookmarks } from '../utils/studyProgress';

interface BookmarkButtonProps {
  tab: TabId;
  itemId: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  compact?: boolean;
}

export const BookmarkButton: React.FC<BookmarkButtonProps> = ({
  tab,
  itemId,
  title,
  subtitle,
  categoryLabel,
  compact = false,
}) => {
  const [saved, setSaved] = useState(() => isItemBookmarked(tab, itemId));

  useEffect(() => {
    setSaved(isItemBookmarked(tab, itemId));
    return subscribeBookmarks(() => {
      setSaved(isItemBookmarked(tab, itemId));
    });
  }, [tab, itemId]);

  const handleToggle = () => {
    const res = toggleBookmark({
      tab,
      itemId,
      title,
      subtitle,
      categoryLabel,
    });
    setSaved(res.saved);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={saved}
      title={saved ? '移出研习收藏' : '加入研习收藏'}
      className={`inline-flex items-center gap-1.5 border text-xs font-serif font-bold transition-colors whitespace-nowrap shrink-0 ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-1.5'
      } ${
        saved
          ? 'border-[var(--accent-border)] bg-[var(--accent-solid)]/[0.08] text-[var(--accent)]'
          : 'border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
      }`}
    >
      <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-[var(--accent)] text-[var(--accent)]' : ''}`} />
      <span>{saved ? '已收藏' : '收藏'}</span>
    </button>
  );
};
