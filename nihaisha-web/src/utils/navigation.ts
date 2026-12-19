export type SpaceId = 'home' | 'study' | 'clinic' | 'cosmos';

export type TabId =
  | 'home'
  | 'matcher'
  | 'differentials'
  | 'bencao'
  | 'transmission'
  | 'diagnostics'
  | 'xiangfa'
  | 'cases'
  | 'flashcards'
  | 'converter'
  | 'meridian_clock'
  | 'solar_terms'
  | 'health'
  | 'reader'
  | 'hantang'
  | 'acupuncture'
  | 'tianji_calc'
  | 'hexagrams'
  | 'fengshui';

export interface RouteState {
  tab: TabId;
  itemId?: string;
}

export interface RecentStudyItem {
  tab: TabId;
  itemId?: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  timestamp: number;
}

const VALID_TABS = new Set<TabId>([
  'home',
  'matcher',
  'differentials',
  'bencao',
  'transmission',
  'diagnostics',
  'xiangfa',
  'cases',
  'flashcards',
  'converter',
  'meridian_clock',
  'solar_terms',
  'health',
  'reader',
  'hantang',
  'acupuncture',
  'tianji_calc',
  'hexagrams',
  'fengshui',
]);

const SPACE_ALIAS_DEFAULT_TAB: Record<Exclude<SpaceId, 'home'>, TabId> = {
  study: 'reader',
  clinic: 'matcher',
  cosmos: 'acupuncture',
};

export const TAB_TO_SPACE: Record<TabId, SpaceId> = {
  home: 'home',
  reader: 'study',
  bencao: 'study',
  flashcards: 'study',
  matcher: 'clinic',
  differentials: 'clinic',
  transmission: 'clinic',
  diagnostics: 'clinic',
  hantang: 'clinic',
  cases: 'clinic',
  health: 'clinic',
  converter: 'clinic',
  acupuncture: 'cosmos',
  hexagrams: 'cosmos',
  xiangfa: 'cosmos',
  meridian_clock: 'cosmos',
  solar_terms: 'cosmos',
  tianji_calc: 'cosmos',
  fengshui: 'cosmos',
};

export interface SpaceDefinition {
  id: Exclude<SpaceId, 'home'>;
  numeral: string;
  label: string;
  subtitle: string;
  defaultTab: TabId;
  subTabs: Array<{ id: TabId; label: string; shortDesc: string }>;
}

export const SPACE_DEFINITIONS: SpaceDefinition[] = [
  {
    id: 'study',
    numeral: '壹',
    label: '研经书房',
    subtitle: '人纪五经、天纪三道、地纪遗稿精读，神农本草药典与闪卡复习',
    defaultTab: 'reader',
    subTabs: [
      { id: 'reader', label: '典籍精读', shortDesc: '13 部经典原文、地纪遗稿与朱批浮笺' },
      { id: 'bencao', label: '神农本草典', shortDesc: '百味三品药典、炮制剂量与16组经典药对' },
      { id: 'flashcards', label: '记忆复习', shortDesc: '收藏条目与经方主证 SM-2 自测' },
    ],
  },
  {
    id: 'clinic',
    numeral: '贰',
    label: '临证案台',
    subtitle: '症状辨证、六经传变治未病、脉腹压痛诊法、汉唐百方与1257真案',
    defaultTab: 'matcher',
    subTabs: [
      { id: 'matcher', label: '辨证查方', shortDesc: '135+ 经方反查与现代药理文献矩阵' },
      { id: 'differentials', label: '类方鉴别', shortDesc: '12大经方类方并列对照与限时对决' },
      { id: 'transmission', label: '六经传变图', shortDesc: '六经传变、五行治未病与危重决策树' },
      { id: 'diagnostics', label: '脉诊与腹诊', shortDesc: '仲景脉波图、腹诊九区与胸椎压痛点' },
      { id: 'cases', label: '1257 医案', shortDesc: '佛州汉唐实证医案检索' },
      { id: 'hantang', label: '汉唐百方', shortDesc: 'HT-01 至 HT-100 专方' },
      { id: 'health', label: '十问自测', shortDesc: '六大健康金标准自查' },
      { id: 'converter', label: '剂量速算', shortDesc: '汉制两升铢分精密换算' },
    ],
  },
  {
    id: 'cosmos',
    numeral: '叁',
    label: '天时象数',
    subtitle: '针灸五大配穴、64卦纳甲变爻、紫微飞星、人相望诊、阳宅与节气',
    defaultTab: 'acupuncture',
    subTabs: [
      { id: 'acupuncture', label: '经络与配穴', shortDesc: '160+ 腧穴铜人、五输补泻与俞募原络' },
      { id: 'hexagrams', label: '64 卦变爻台', shortDesc: '金钱起卦、纳甲变爻与天纪精解' },
      { id: 'tianji_calc', label: '紫微飞星盘', shortDesc: '庙旺六煞、大小限与宫干飞星自化' },
      { id: 'xiangfa', label: '相法与望诊', shortDesc: '面相十二宫、五色辨生死、手诊测字' },
      { id: 'fengshui', label: '阳宅罗盘', shortDesc: '九宫八卦立极与长幼名位自查' },
      { id: 'meridian_clock', label: '子午流注', shortDesc: '十二时辰当令经脉与灵龟八法开穴' },
      { id: 'solar_terms', label: '二十四节气', shortDesc: '四时饮食起居与当令经方备要' },
    ],
  },
];

export const RENJI_SYLLABUS: Array<{
  order: string;
  bookId: string;
  title: string;
  shortTitle: string;
  note: string;
}> = [
  { order: '一', bookId: 'zhenjiu', title: '人纪·针灸学', shortTitle: '针灸', note: '循经取穴，初学起手' },
  { order: '二', bookId: 'bencao', title: '人纪·神农本草经', shortTitle: '本草', note: '识药气味，辨寒热性' },
  { order: '三', bookId: 'neijing', title: '人纪·黄帝内经', shortTitle: '内经', note: '明生理常，知病机变' },
  { order: '四', bookId: 'shanghan', title: '人纪·伤寒论', shortTitle: '伤寒', note: '六经辨证，外感经方' },
  { order: '五', bookId: 'jingui', title: '人纪·金匮要略', shortTitle: '金匮', note: '内科杂病，妇科诸证' },
];

export function getSpaceForTab(tab: TabId): SpaceId {
  return TAB_TO_SPACE[tab] || 'home';
}

const RECENT_STUDY_KEY = 'nihaixia_recent_study_v1';

export function parseHashRoute(hash: string): RouteState {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { tab: 'home' };

  const [rawTab, ...rest] = cleaned.split('/');
  let tab: TabId = 'home';
  if (rawTab === 'study' || rawTab === 'clinic' || rawTab === 'cosmos') {
    tab = SPACE_ALIAS_DEFAULT_TAB[rawTab];
  } else if (VALID_TABS.has(rawTab as TabId)) {
    tab = rawTab as TabId;
  }

  const rawItem = rest.length > 0 ? rest.join('/') : undefined;
  let itemId: string | undefined;
  if (rawItem) {
    try {
      itemId = decodeURIComponent(rawItem);
    } catch {
      itemId = rawItem;
    }
  }
  return { tab, itemId };
}

export function buildHashRoute(tab: TabId, itemId?: string): string {
  if (tab === 'home') return '#/';
  if (itemId) {
    return `#/${tab}/${encodeURIComponent(itemId)}`;
  }
  return `#/${tab}`;
}

const MAX_RECENT_ITEMS = 20;

export function getRecentStudyItems(): RecentStudyItem[] {
  try {
    const raw = localStorage.getItem(RECENT_STUDY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_RECENT_ITEMS);
  } catch {
    return [];
  }
}

const RECENT_STUDY_EVENT = 'nihaixia-recent-study-updated';

function persistRecentStudyItems(items: RecentStudyItem[]): RecentStudyItem[] {
  const next = items.slice(0, MAX_RECENT_ITEMS);
  try {
    localStorage.setItem(RECENT_STUDY_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota issues
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(RECENT_STUDY_EVENT, { detail: next }));
  }
  return next;
}

export function recordRecentStudyItem(item: Omit<RecentStudyItem, 'timestamp'>): RecentStudyItem[] {
  const existing = getRecentStudyItems();
  const deduped = existing.filter(
    e => !(e.tab === item.tab && (e.itemId || '') === (item.itemId || ''))
  );
  return persistRecentStudyItems([{ ...item, timestamp: Date.now() }, ...deduped]);
}

export function removeRecentStudyItem(tab: TabId, itemId?: string): RecentStudyItem[] {
  const existing = getRecentStudyItems();
  const next = existing.filter(
    e => !(e.tab === tab && (e.itemId || '') === (itemId || ''))
  );
  return persistRecentStudyItems(next);
}

export function clearRecentStudyItems(): RecentStudyItem[] {
  return persistRecentStudyItems([]);
}

export function replaceRecentStudyItems(items: RecentStudyItem[]): RecentStudyItem[] {
  const sanitized = items
    .filter(item => item && typeof item.tab === 'string' && typeof item.title === 'string')
    .map(item => ({
      tab: item.tab,
      itemId: item.itemId,
      title: item.title,
      subtitle: item.subtitle || '',
      categoryLabel: item.categoryLabel || '研习记录',
      timestamp: typeof item.timestamp === 'number' ? item.timestamp : Date.now(),
    }));
  return persistRecentStudyItems(sanitized);
}

export function subscribeRecentStudyItems(listener: (items: RecentStudyItem[]) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<RecentStudyItem[]>;
    listener(Array.isArray(custom.detail) ? custom.detail : getRecentStudyItems());
  };
  window.addEventListener(RECENT_STUDY_EVENT, handler);
  return () => window.removeEventListener(RECENT_STUDY_EVENT, handler);
}

// Legacy NAV_GROUPS preserved for any existing references
export const NAV_GROUPS: Array<{
  id: string;
  label: string;
  summary: string;
  items: Array<{ id: TabId; label: string; desc: string }>;
}> = SPACE_DEFINITIONS.map(space => ({
  id: space.id,
  label: space.label,
  summary: space.subtitle,
  items: space.subTabs.map(sub => ({
    id: sub.id,
    label: sub.label,
    desc: sub.shortDesc,
  })),
}));

export function findNavGroupForTab(tab: TabId): string | null {
  const sp = getSpaceForTab(tab);
  return sp === 'home' ? null : sp;
}
