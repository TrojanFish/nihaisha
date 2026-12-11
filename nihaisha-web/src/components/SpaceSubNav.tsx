import React from 'react';
import { SPACE_DEFINITIONS, TabId, getSpaceForTab } from '../utils/navigation';

interface SpaceSubNavProps {
  activeTab: TabId;
  onNavigate: (tab: TabId, itemId?: string) => void;
}

export const SpaceSubNav: React.FC<SpaceSubNavProps> = ({ activeTab, onNavigate }) => {
  const spaceId = getSpaceForTab(activeTab);
  if (spaceId === 'home') return null;

  const space = SPACE_DEFINITIONS.find(s => s.id === spaceId);
  if (!space) return null;

  return (
    <div className="border-b border-[#D8C6A8] bg-[#FBF6EB]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1 sm:gap-5 py-2.5">
            <span className="hidden lg:inline-flex items-center gap-1.5 text-xs font-serif text-[#6B5644] pr-4 border-r border-[#D8C6A8] shrink-0">
              <span className="text-[#A6281D] font-bold">{space.numeral}</span>
              <span>{space.label}</span>
            </span>

            {space.subTabs.map(sub => {
              const isActive = activeTab === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onNavigate(sub.id)}
                  className={`relative px-2.5 sm:px-1 py-1 text-xs sm:text-sm font-serif whitespace-nowrap transition-colors ${
                    isActive
                      ? 'text-[#A6281D] font-bold'
                      : 'text-[#6B5644] hover:text-[#2A2016]'
                  }`}
                >
                  {sub.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-[11px] h-[2px] bg-[#A6281D]" />
                  )}
                </button>
              );
            })}
          </div>

          <span className="hidden xl:inline text-[11px] text-[#8A7662] truncate">
            {space.subTabs.find(s => s.id === activeTab)?.shortDesc || space.subtitle}
          </span>
        </div>
      </div>
    </div>
  );
};
