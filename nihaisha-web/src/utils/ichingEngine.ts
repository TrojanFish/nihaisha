// Authentic I Ching Engine:
// 1. Jing Fang Eight Palaces (京房八宫) + Shi/Ying (世应) + NaJia (浑天甲子纳支) + Six Relations (六亲) + Six Beasts (六神)
// 2. Zhouyi Six-Yao Position Analysis (当位 · 得中 · 相应 · 系辞位诀)
// 3. Plum Blossom Numerology (梅花易数：时辰起卦 / 报数起卦 + 体用五行生克)
// 4. Classical Three-Coin Divination (金钱课：老阳○ / 少阴 / 少阳 / 老阴× 多动爻推演)

import { hexagramsData, Hexagram } from '../data/hexagrams';
import { calculateFourPillars, solarToLunar, EARTHLY_BRANCHES, HEAVENLY_STEMS } from './ziweiEngine';

export type FiveElement = '金' | '木' | '水' | '火' | '土';

export interface EightPalaceEntry {
  id: string;
  label: string;
  element: FiveElement | null;
  range: number[] | null;
}

export const EIGHT_PALACES_CONFIG: EightPalaceEntry[] = [
  { id: 'all', label: '全部64卦', element: null, range: null },
  { id: 'qian', label: '乾宫八卦 (金)', element: '金', range: [1, 44, 33, 12, 20, 23, 35, 14] },
  { id: 'kan', label: '坎宫八卦 (水)', element: '水', range: [29, 60, 3, 63, 49, 55, 36, 7] },
  { id: 'gen', label: '艮宫八卦 (土)', element: '土', range: [52, 22, 26, 41, 38, 10, 61, 53] },
  { id: 'zhen', label: '震宫八卦 (木)', element: '木', range: [51, 16, 40, 32, 46, 48, 28, 17] },
  { id: 'xun', label: '巽宫八卦 (木)', element: '木', range: [57, 9, 37, 42, 25, 21, 27, 18] },
  { id: 'li', label: '离宫八卦 (火)', element: '火', range: [30, 56, 50, 64, 4, 59, 6, 13] },
  { id: 'kun', label: '坤宫八卦 (土)', element: '土', range: [2, 24, 19, 11, 34, 43, 5, 8] },
  { id: 'dui', label: '兑宫八卦 (金)', element: '金', range: [58, 47, 45, 31, 39, 15, 62, 54] },
];

export const PALACE_RANKS = ['本宫', '一世', '二世', '三世', '四世', '五世', '游魂', '归魂'] as const;

// Shi (世爻) 0-based line index by rank (0=初 .. 5=上); Ying (应爻) is always (shi + 3) % 6
const SHI_LINE_BY_RANK = [5, 0, 1, 2, 3, 4, 3, 2];

export const TRIGRAM_LINES: Record<string, [number, number, number]> = {
  '天 (乾)': [1, 1, 1],
  '泽 (兑)': [1, 1, 0],
  '火 (离)': [1, 0, 1],
  '雷 (震)': [1, 0, 0],
  '风 (巽)': [0, 1, 1],
  '水 (坎)': [0, 1, 0],
  '山 (艮)': [0, 0, 1],
  '地 (坤)': [0, 0, 0],
};

// Xiantian (先天八卦数): 1乾 2兑 3离 4震 5巽 6坎 7艮 8坤
export const XIANTIAN_TRIGRAM_BY_NUM: Record<number, string> = {
  1: '天 (乾)',
  2: '泽 (兑)',
  3: '火 (离)',
  4: '雷 (震)',
  5: '风 (巽)',
  6: '水 (坎)',
  7: '山 (艮)',
  8: '地 (坤)',
};

export const TRIGRAM_ELEMENT: Record<string, FiveElement> = {
  '天 (乾)': '金',
  '泽 (兑)': '金',
  '火 (离)': '火',
  '雷 (震)': '木',
  '风 (巽)': '木',
  '水 (坎)': '水',
  '山 (艮)': '土',
  '地 (坤)': '土',
};

export interface TrigramMeta {
  key: string; // e.g. '天 (乾)'
  name: string; // 乾
  nature: string; // 天
  glyph: string; // ☰
  xiantianNum: number; // 1..8
  element: FiveElement;
  lines: [number, number, number];
}

export const XIANTIAN_TRIGRAMS_META: TrigramMeta[] = [
  { key: '天 (乾)', name: '乾', nature: '天', glyph: '☰', xiantianNum: 1, element: '金', lines: [1, 1, 1] },
  { key: '泽 (兑)', name: '兑', nature: '泽', glyph: '☱', xiantianNum: 2, element: '金', lines: [1, 1, 0] },
  { key: '火 (离)', name: '离', nature: '火', glyph: '☲', xiantianNum: 3, element: '火', lines: [1, 0, 1] },
  { key: '雷 (震)', name: '震', nature: '雷', glyph: '☳', xiantianNum: 4, element: '木', lines: [1, 0, 0] },
  { key: '风 (巽)', name: '巽', nature: '风', glyph: '☴', xiantianNum: 5, element: '木', lines: [0, 1, 1] },
  { key: '水 (坎)', name: '坎', nature: '水', glyph: '☵', xiantianNum: 6, element: '水', lines: [0, 1, 0] },
  { key: '山 (艮)', name: '艮', nature: '山', glyph: '☶', xiantianNum: 7, element: '土', lines: [0, 0, 1] },
  { key: '地 (坤)', name: '坤', nature: '地', glyph: '☷', xiantianNum: 8, element: '土', lines: [0, 0, 0] },
];

export function evaluateMovingYaoTransform(
  baseEl: FiveElement,
  changedEl: FiveElement
): { label: string; tone: 'good' | 'warn' | 'neutral' } {
  if (baseEl === changedEl) return { label: '化比和', tone: 'good' };
  const generates: Record<FiveElement, FiveElement> = {
    木: '火',
    火: '土',
    土: '金',
    金: '水',
    水: '木',
  };
  const controls: Record<FiveElement, FiveElement> = {
    木: '土',
    土: '水',
    水: '火',
    火: '金',
    金: '木',
  };
  if (generates[changedEl] === baseEl) return { label: '回头生', tone: 'good' };
  if (controls[changedEl] === baseEl) return { label: '回头克', tone: 'warn' };
  if (generates[baseEl] === changedEl) return { label: '化泄气', tone: 'neutral' };
  return { label: '化克出', tone: 'neutral' };
}

// Authentic Hun Tian Jia Zi (浑天甲子纳甲): [lower 3 stems+branches, upper 3 stems+branches]
const NAJIA_TABLE: Record<
  string,
  {
    lowerStem: string;
    lowerBranches: [string, string, string];
    upperStem: string;
    upperBranches: [string, string, string];
  }
> = {
  '天 (乾)': { lowerStem: '甲', lowerBranches: ['子', '寅', '辰'], upperStem: '壬', upperBranches: ['午', '申', '戌'] },
  '雷 (震)': { lowerStem: '庚', lowerBranches: ['子', '寅', '辰'], upperStem: '庚', upperBranches: ['午', '申', '戌'] },
  '水 (坎)': { lowerStem: '戊', lowerBranches: ['寅', '辰', '午'], upperStem: '戊', upperBranches: ['申', '戌', '子'] },
  '山 (艮)': { lowerStem: '丙', lowerBranches: ['辰', '午', '申'], upperStem: '丙', upperBranches: ['戌', '子', '寅'] },
  '地 (坤)': { lowerStem: '乙', lowerBranches: ['未', '巳', '卯'], upperStem: '癸', upperBranches: ['丑', '亥', '酉'] },
  '风 (巽)': { lowerStem: '辛', lowerBranches: ['丑', '亥', '酉'], upperStem: '辛', upperBranches: ['未', '巳', '卯'] },
  '火 (离)': { lowerStem: '己', lowerBranches: ['卯', '丑', '亥'], upperStem: '己', upperBranches: ['酉', '未', '巳'] },
  '泽 (兑)': { lowerStem: '丁', lowerBranches: ['巳', '卯', '丑'], upperStem: '丁', upperBranches: ['亥', '酉', '未'] },
};

const BRANCH_ELEMENT: Record<string, FiveElement> = {
  子: '水',
  亥: '水',
  寅: '木',
  卯: '木',
  巳: '火',
  午: '火',
  申: '金',
  酉: '金',
  辰: '土',
  戌: '土',
  丑: '土',
  未: '土',
};

const SIX_BEASTS = ['青龙', '朱雀', '勾陈', '螣蛇', '白虎', '玄武'] as const;

const XICI_POSITION_NOTES = [
  '初爻 · 潜藏始萌，难知慎始',
  '二爻 · 下卦得中，二多誉',
  '三爻 · 内外之交，三多凶',
  '四爻 · 近君承上，四多惧',
  '五爻 · 尊位得中，五多功',
  '上爻 · 盈极当退，上易知',
] as const;

const LINES_TO_TRIGRAM: Record<string, string> = Object.fromEntries(
  Object.entries(TRIGRAM_LINES).map(([name, bits]) => [bits.join(''), name])
);

export function getHexLines(hex: Hexagram): number[] {
  const lower = TRIGRAM_LINES[hex.lowerTrigram] || [1, 1, 1];
  const upper = TRIGRAM_LINES[hex.upperTrigram] || [1, 1, 1];
  return [...lower, ...upper];
}

export function findHexByLines(lines: number[]): Hexagram | undefined {
  const lower = LINES_TO_TRIGRAM[lines.slice(0, 3).join('')];
  const upper = LINES_TO_TRIGRAM[lines.slice(3, 6).join('')];
  return hexagramsData.find(h => h.lowerTrigram === lower && h.upperTrigram === upper);
}

export function getClassicalYaoName(yaoIdx: number, isYang: boolean): string {
  const num = isYang ? '九' : '六';
  if (yaoIdx === 0) return `初${num}`;
  if (yaoIdx === 5) return `上${num}`;
  const posNames = ['', '二', '三', '四', '五'];
  return `${num}${posNames[yaoIdx]}`;
}

export function getSixRelation(palaceEl: FiveElement, yaoEl: FiveElement): string {
  if (palaceEl === yaoEl) return '兄弟';
  const generates: Record<FiveElement, FiveElement> = {
    木: '火',
    火: '土',
    土: '金',
    金: '水',
    水: '木',
  };
  const controls: Record<FiveElement, FiveElement> = {
    木: '土',
    土: '水',
    水: '火',
    火: '金',
    金: '木',
  };
  if (generates[yaoEl] === palaceEl) return '父母';
  if (generates[palaceEl] === yaoEl) return '子孙';
  if (controls[palaceEl] === yaoEl) return '妻财';
  return '官鬼';
}

export function getSixBeastsStartIndex(dayStemIdx: number): number {
  if (dayStemIdx <= 1) return 0; // 甲乙起青龙
  if (dayStemIdx <= 3) return 1; // 丙丁起朱雀
  if (dayStemIdx === 4) return 2; // 戊起勾陈
  if (dayStemIdx === 5) return 3; // 己起螣蛇
  if (dayStemIdx <= 7) return 4; // 庚辛起白虎
  return 5; // 壬癸起玄武
}

export interface NajiaYaoInfo {
  yaoIdx: number; // 0=初 .. 5=上
  isYang: boolean;
  classicalName: string; // 初九 / 六二 ...
  stemBranch: string; // 甲子 / 壬午 ...
  element: FiveElement;
  sixRelation: string; // 父母/兄弟/子孙/妻财/官鬼
  sixBeast: string; // 青龙..玄武
  roleMark: '世' | '应' | null;
  isProper: boolean; // 当位
  isCentral: boolean; // 得中 (二/五)
  isResonant: boolean; // 相应 (初四/二五/三上阴阳相配)
  xiciNote: string;
}

export interface HexagramNajiaProfile {
  palaceLabel: string;
  palaceElement: FiveElement;
  rankLabel: string;
  shiLine: number;
  yingLine: number;
  todayDayGanzhi: string;
  lines: NajiaYaoInfo[];
}

export function buildHexagramNajia(hex: Hexagram, refDate: Date = new Date()): HexagramNajiaProfile {
  let palaceLabel = '乾宫八卦';
  let palaceElement: FiveElement = '金';
  let rankIdx = 0;

  for (const p of EIGHT_PALACES_CONFIG) {
    if (!p.range || !p.element) continue;
    const idx = p.range.indexOf(hex.num);
    if (idx !== -1) {
      palaceLabel = p.label.replace(/\s*\(.+?\)/, '');
      palaceElement = p.element;
      rankIdx = idx;
      break;
    }
  }

  const shiLine = SHI_LINE_BY_RANK[rankIdx];
  const yingLine = (shiLine + 3) % 6;

  const h = refDate.getHours();
  const shichenIdx = h === 23 ? 0 : Math.floor((h + 1) / 2) % 12;
  const fp = calculateFourPillars(
    refDate.getFullYear(),
    refDate.getMonth() + 1,
    refDate.getDate(),
    shichenIdx
  );
  const beastStart = getSixBeastsStartIndex(fp.dayStemIdx);

  const bits = getHexLines(hex);
  const lowerSpec = NAJIA_TABLE[hex.lowerTrigram] || NAJIA_TABLE['天 (乾)'];
  const upperSpec = NAJIA_TABLE[hex.upperTrigram] || NAJIA_TABLE['天 (乾)'];

  const lines: NajiaYaoInfo[] = bits.map((bit, yaoIdx) => {
    const isYang = bit === 1;
    const isLower = yaoIdx < 3;
    const stem = isLower ? lowerSpec.lowerStem : upperSpec.upperStem;
    const branch = isLower
      ? lowerSpec.lowerBranches[yaoIdx]
      : upperSpec.upperBranches[yaoIdx - 3];
    const element = BRANCH_ELEMENT[branch];
    const sixRelation = getSixRelation(palaceElement, element);
    const sixBeast = SIX_BEASTS[(beastStart + yaoIdx) % 6];
    const roleMark = yaoIdx === shiLine ? '世' : yaoIdx === yingLine ? '应' : null;
    const isProper = yaoIdx % 2 === 0 ? isYang : !isYang;
    const isCentral = yaoIdx === 1 || yaoIdx === 4;
    const partnerIdx = (yaoIdx + 3) % 6;
    const isResonant = bits[yaoIdx] !== bits[partnerIdx];

    return {
      yaoIdx,
      isYang,
      classicalName: getClassicalYaoName(yaoIdx, isYang),
      stemBranch: `${stem}${branch}`,
      element,
      sixRelation,
      sixBeast,
      roleMark,
      isProper,
      isCentral,
      isResonant,
      xiciNote: XICI_POSITION_NOTES[yaoIdx],
    };
  });

  return {
    palaceLabel,
    palaceElement,
    rankLabel: PALACE_RANKS[rankIdx],
    shiLine,
    yingLine,
    todayDayGanzhi: fp.day,
    lines,
  };
}

// === Classical Three-Coin Toss (金钱课) ===
export interface CoinTossResult {
  coins: [boolean, boolean, boolean]; // true = 背(花/阳), false = 字(阴)
  value: 6 | 7 | 8 | 9;
  label: '老阴 ×' | '少阳 —' | '少阴 --' | '老阳 ○';
  bit: 0 | 1;
  isMoving: boolean;
}

export function tossThreeCoins(): CoinTossResult {
  const c1 = Math.random() < 0.5;
  const c2 = Math.random() < 0.5;
  const c3 = Math.random() < 0.5;
  const backs = (c1 ? 1 : 0) + (c2 ? 1 : 0) + (c3 ? 1 : 0);
  // 3 backs -> 老阳(9 动), 1 back -> 少阳(7 静), 2 backs -> 少阴(8 静), 0 backs -> 老阴(6 动)
  if (backs === 3) {
    return { coins: [c1, c2, c3], value: 9, label: '老阳 ○', bit: 1, isMoving: true };
  }
  if (backs === 0) {
    return { coins: [c1, c2, c3], value: 6, label: '老阴 ×', bit: 0, isMoving: true };
  }
  if (backs === 1) {
    return { coins: [c1, c2, c3], value: 7, label: '少阳 —', bit: 1, isMoving: false };
  }
  return { coins: [c1, c2, c3], value: 8, label: '少阴 --', bit: 0, isMoving: false };
}

// === Plum Blossom Numerology (梅花易数) ===
export interface MeihuaReading {
  sourceLabel: string;
  baseHex: Hexagram;
  nuclearHex: Hexagram;
  changedHex: Hexagram;
  movingYaoIdx: number; // 0..5
  tiTrigram: string;
  yongTrigram: string;
  tiElement: FiveElement;
  yongElement: FiveElement;
  changedYongElement: FiveElement;
  verdictTitle: string;
  verdictTone: 'auspicious' | 'neutral' | 'caution';
  verdictDetail: string;
}

function evaluateTiYong(ti: FiveElement, yong: FiveElement): {
  relation: string;
  tone: 'auspicious' | 'neutral' | 'caution';
  summary: string;
} {
  if (ti === yong) {
    return {
      relation: '体用比和',
      tone: 'auspicious',
      summary: '内外同气相求，顺水推舟，百事和顺可成。',
    };
  }
  const generates: Record<FiveElement, FiveElement> = {
    木: '火',
    火: '土',
    土: '金',
    金: '水',
    水: '木',
  };
  const controls: Record<FiveElement, FiveElement> = {
    木: '土',
    土: '水',
    水: '火',
    火: '金',
    金: '木',
  };
  if (generates[yong] === ti) {
    return {
      relation: '用生体（大吉）',
      tone: 'auspicious',
      summary: '外境生扶本我，有进益、贵人相助之喜。',
    };
  }
  if (controls[ti] === yong) {
    return {
      relation: '体克用（吉）',
      tone: 'auspicious',
      summary: '我能驾驭事局，虽略费心力，终可掌控得成。',
    };
  }
  if (generates[ti] === yong) {
    return {
      relation: '体生用（小耗）',
      tone: 'neutral',
      summary: '精气外泄、付出偏多，防事成而有劳顿破耗。',
    };
  }
  return {
    relation: '用克体（宜慎）',
    tone: 'caution',
    summary: '外势压制本我，阻力偏重，宜守静待机切勿强攻。',
  };
}

export function buildMeihuaFromTrigrams(
  upperNum: number,
  lowerNum: number,
  movingYaoIdx: number,
  sourceLabel: string
): MeihuaReading | null {
  const upperTri = XIANTIAN_TRIGRAM_BY_NUM[((upperNum - 1) % 8 + 8) % 8 + 1];
  const lowerTri = XIANTIAN_TRIGRAM_BY_NUM[((lowerNum - 1) % 8 + 8) % 8 + 1];
  const baseLines = [...TRIGRAM_LINES[lowerTri], ...TRIGRAM_LINES[upperTri]];
  const baseHex = findHexByLines(baseLines);
  if (!baseHex) return null;

  const nuclearLines = [
    baseLines[1],
    baseLines[2],
    baseLines[3],
    baseLines[2],
    baseLines[3],
    baseLines[4],
  ];
  const changedLines = [...baseLines];
  changedLines[movingYaoIdx] = changedLines[movingYaoIdx] === 1 ? 0 : 1;

  const nuclearHex = findHexByLines(nuclearLines) || baseHex;
  const changedHex = findHexByLines(changedLines) || baseHex;

  // Moving line in lower (0..2) -> lower is 用, upper is 体; Moving line in upper (3..5) -> upper is 用, lower is 体
  const isMovingInLower = movingYaoIdx < 3;
  const tiTrigram = isMovingInLower ? baseHex.upperTrigram : baseHex.lowerTrigram;
  const yongTrigram = isMovingInLower ? baseHex.lowerTrigram : baseHex.upperTrigram;
  const changedYongTrigram = isMovingInLower ? changedHex.lowerTrigram : changedHex.upperTrigram;

  const tiElement = TRIGRAM_ELEMENT[tiTrigram];
  const yongElement = TRIGRAM_ELEMENT[yongTrigram];
  const changedYongElement = TRIGRAM_ELEMENT[changedYongTrigram];

  const baseEval = evaluateTiYong(tiElement, yongElement);
  const endEval = evaluateTiYong(tiElement, changedYongElement);

  return {
    sourceLabel,
    baseHex,
    nuclearHex,
    changedHex,
    movingYaoIdx,
    tiTrigram,
    yongTrigram,
    tiElement,
    yongElement,
    changedYongElement,
    verdictTitle: `体${tiElement} · 用${yongElement}（${baseEval.relation}）→ 变用${changedYongElement}（${endEval.relation}）`,
    verdictTone: endEval.tone,
    verdictDetail: `当下之象：${baseEval.summary} 终局归宿（变卦）：${endEval.summary}`,
  };
}

export function castMeihuaByTime(now: Date = new Date()): MeihuaReading | null {
  const h = now.getHours();
  const hourBranchIdx = h === 23 ? 0 : Math.floor((h + 1) / 2) % 12;
  const lunar = solarToLunar(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const yearBranchIdx = (((lunar.lunarYear - 4) % 12) + 12) % 12;
  const yearStemIdx = (((lunar.lunarYear - 4) % 10) + 10) % 10;

  const yNum = yearBranchIdx + 1;
  const mNum = lunar.lunarMonth;
  const dNum = lunar.lunarDay;
  const hNum = hourBranchIdx + 1;

  const upperNum = (yNum + mNum + dNum) % 8 || 8;
  const lowerNum = (yNum + mNum + dNum + hNum) % 8 || 8;
  const movingYaoIdx = ((yNum + mNum + dNum + hNum) % 6 || 6) - 1;

  const label = `时辰起卦 · ${HEAVENLY_STEMS[yearStemIdx]}${EARTHLY_BRANCHES[yearBranchIdx]}年 ${lunar.label.replace(/^农历\s*\d+年/, '')} ${EARTHLY_BRANCHES[hourBranchIdx]}时`;
  return buildMeihuaFromTrigrams(upperNum, lowerNum, movingYaoIdx, label);
}

export function castMeihuaByNumbers(numA: number, numB: number, numC?: number): MeihuaReading | null {
  const a = Math.max(1, Math.abs(Math.floor(numA)));
  const b = Math.max(1, Math.abs(Math.floor(numB)));
  const c = numC && numC > 0 ? Math.floor(numC) : 0;
  const upperNum = a % 8 || 8;
  const lowerNum = b % 8 || 8;
  const movingYaoIdx = ((a + b + c) % 6 || 6) - 1;
  const label = c > 0 ? `报数起卦 · 上数 ${a} / 下数 ${b} / 动数 ${c}` : `报数起卦 · 上数 ${a} / 下数 ${b}`;
  return buildMeihuaFromTrigrams(upperNum, lowerNum, movingYaoIdx, label);
}
