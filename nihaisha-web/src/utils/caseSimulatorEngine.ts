import { MergedCase, clinicalCasesData } from '../data/cases';
import { formulasData, Formula } from '../data/formulas';
import { normalizeBaseHerbName } from './herbIndex';

export type SixMeridianStage =
  | '太阳'
  | '阳明'
  | '少阳'
  | '太阴'
  | '少阴'
  | '厥阴'
  | '杂病';

export interface BlindedCaseHint {
  level: 1 | 2 | 3;
  title: string;
  content: string;
}

export interface BlindedCaseQuestion {
  uid: string;
  caseId: number;
  sourceLabel: string;
  date: string;
  patient: string;
  category: string;
  blindedDiagnosis: string;
  blindedPathology: string;
  westernBackground: string;
  correctFormula: Formula;
  correctStage: SixMeridianStage;
  matchMethod: 'exact_name' | 'herb_signature';
  options: Formula[];
  hints: [BlindedCaseHint, BlindedCaseHint, BlindedCaseHint];
  originalCase: MergedCase;
}

export interface SimulatorStats {
  totalAttempted: number;
  totalCorrect: number;
  currentStreak: number;
  bestStreak: number;
  masteredUids: string[];
  wrongUids: string[];
}

const SIMULATOR_STATS_KEY = 'nihaisha_case_simulator_stats_v1';

// Compact Traditional -> Simplified mapping covering high-frequency TCM formula & symptom characters
const TRAD_TO_SIMP: Record<string, string> = {
  湯: '汤', 當: '当', 歸: '归', 黃: '黄', 龍: '龙', 風: '风', 氣: '气', 實: '实',
  陽: '阳', 陰: '阴', 瀉: '泻', 藥: '药', 薑: '姜', 棗: '枣', 脈: '脉', 證: '证',
  經: '经', 補: '补', 溫: '温', 潤: '润', 連: '连', 膠: '胶', 蠣: '蛎', 頭: '头',
  體: '体', 烏: '乌', 術: '术', 朮: '术', 豬: '猪', 澤: '泽', 蔞: '蒌', 麥: '麦',
  門: '门', 貝: '贝', 蘇: '苏', 葉: '叶', 漢: '汉', 腎: '肾', 膽: '胆', 腸: '肠',
  濕: '湿', 溼: '湿', 熱: '热', 虛: '虚', 鬱: '郁', 驚: '惊', 嘔: '呕', 滿: '满',
  脹: '胀', 瘡: '疮', 腫: '肿', 積: '积', 塊: '块', 發: '发', 復: '复', 轉: '转',
  動: '动', 獨: '独', 雙: '双', 兩: '两', 參: '参', 黨: '党', 陳: '陈', 殼: '壳',
  蓮: '莲', 翹: '翘', 銀: '银', 鮮: '鲜', 乾: '干', 燒: '烧', 煉: '炼', 飲: '饮',
  蔥: '葱', 細: '细', 梔: '栀', 藍: '蓝', 荊: '荆', 遠: '远', 蘭: '兰', 紅: '红',
  餘: '余', 糧: '粮', 鱉: '鳖', 龜: '龟', 蟅: '䗪', 蟲: '虫', 蠍: '蝎', 蛻: '蜕',
  蠶: '蚕', 鉤: '钩', 決: '决', 蘆: '芦', 敗: '败', 醬: '酱', 魚: '鱼', 齒: '齿',
  莧: '苋', 鴉: '鸦', 邊: '边', 眾: '众', 調: '调', 濟: '济', 吳: '吴', 還: '还',
  櫃: '柜', 匱: '匮', 貫: '贯', 養: '养', 耆: '芪', 裡: '里', 裏: '里', 臟: '脏',
  癥: '症', 續: '续', 瘧: '疟', 達: '达', 遙: '遥', 痺: '痹', 痙: '痉', 癲: '癫',
  癇: '痫', 癱: '瘫', 脅: '胁', 脇: '胁', 診: '诊',
};

export function normalizeTraditionalText(text: string): string {
  if (!text) return '';
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    out += TRAD_TO_SIMP[ch] ?? ch;
  }
  return out;
}

const SORTED_FORMULAS = [...formulasData]
  .filter(f => f.name.length >= 3)
  .sort((a, b) => b.name.length - a.name.length);

const FORMULA_BASE_HERBS_CACHE = new Map<string, string[]>(
  formulasData.map(f => [
    f.id,
    Array.from(new Set(f.ingredients.map(i => normalizeBaseHerbName(i.herb)).filter(Boolean))),
  ])
);

export function inferSixMeridianStage(formula: Formula): SixMeridianStage {
  const cat = formula.category || '';
  if (cat.includes('太阳')) return '太阳';
  if (cat.includes('阳明')) return '阳明';
  if (cat.includes('少阳')) return '少阳';
  if (cat.includes('太阴')) return '太阴';
  if (cat.includes('少阴')) return '少阴';
  if (cat.includes('厥阴')) return '厥阴';
  return '杂病';
}

export const SIX_MERIDIAN_STAGES: SixMeridianStage[] = [
  '太阳',
  '阳明',
  '少阳',
  '太阴',
  '少阴',
  '厥阴',
  '杂病',
];

export function redactFormulaLeakage(text: string, formulaName: string): string {
  if (!text || !formulaName) return text;
  const cleanName = formulaName.replace(/[（(][^）)]*[）)]/g, '').trim();
  if (cleanName.length < 2) return text;

  // Mask both original simplified name and any Traditional equivalent in text
  const normalized = normalizeTraditionalText(text);
  let result = '';
  let i = 0;
  while (i < text.length) {
    if (normalized.slice(i, i + cleanName.length) === cleanName) {
      result += '「████」';
      i += cleanName.length;
    } else {
      result += text[i];
      i += 1;
    }
  }
  return result;
}

export function extractPrimaryFormulaForCase(c: MergedCase): {
  formula: Formula;
  matchMethod: 'exact_name' | 'herb_signature';
  matchedHerbs: string[];
} | null {
  const formulaField = normalizeTraditionalText(c.formula || '');
  const contextField = normalizeTraditionalText(
    `${c.formula || ''} ${c.principles || ''} ${c.insights || ''}`
  );

  // Pass 1: Explicit classical formula name in prescription field first
  for (const f of SORTED_FORMULAS) {
    const cleanName = f.name.replace(/[（(][^）)]*[）)]/g, '').trim();
    if (cleanName.length >= 3 && formulaField.includes(cleanName)) {
      return { formula: f, matchMethod: 'exact_name', matchedHerbs: [] };
    }
  }

  // Pass 2: Explicit classical formula name in principles / insights
  for (const f of SORTED_FORMULAS) {
    const cleanName = f.name.replace(/[（(][^）)]*[）)]/g, '').trim();
    if (cleanName.length >= 3 && contextField.includes(cleanName)) {
      return { formula: f, matchMethod: 'exact_name', matchedHerbs: [] };
    }
  }

  // Pass 3: Herb-signature matching on raw prescription herbs (>= 3 overlapping canonical herbs and >= 65% of classical formula)
  if (formulaField.length >= 8) {
    let bestFormula: Formula | null = null;
    let bestScore = 0;
    let bestOverlap: string[] = [];

    for (const f of formulasData) {
      const baseHerbs = FORMULA_BASE_HERBS_CACHE.get(f.id) || [];
      if (baseHerbs.length < 3) continue;
      const overlap = baseHerbs.filter(h => h.length >= 2 && formulaField.includes(h));
      const coverage = overlap.length / baseHerbs.length;
      if (overlap.length >= 3 && coverage >= 0.65) {
        const score = overlap.length * 10 + coverage * 5;
        if (score > bestScore) {
          bestScore = score;
          bestFormula = f;
          bestOverlap = overlap;
        }
      }
    }

    if (bestFormula) {
      return {
        formula: bestFormula,
        matchMethod: 'herb_signature',
        matchedHerbs: bestOverlap,
      };
    }
  }

  return null;
}

// Deterministic hash so options order is consistent per caseId without Math.random instability in tests
function seededHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickDistractors(correct: Formula, seedKey: string): Formula[] {
  const targetStage = inferSixMeridianStage(correct);
  const sameStage = formulasData.filter(
    f => f.id !== correct.id && inferSixMeridianStage(f) === targetStage
  );
  const otherStage = formulasData.filter(
    f => f.id !== correct.id && inferSixMeridianStage(f) !== targetStage
  );

  const sortBySeed = (arr: Formula[], salt: string) =>
    [...arr].sort(
      (a, b) => seededHash(`${seedKey}-${salt}-${a.id}`) - seededHash(`${seedKey}-${salt}-${b.id}`)
    );

  const picked: Formula[] = [];
  const sameSorted = sortBySeed(sameStage, 'same');
  const otherSorted = sortBySeed(otherStage, 'other');

  // 2 clinically close same-meridian distractors + 1 contrasting meridian distractor
  for (const f of sameSorted) {
    if (picked.length < 2) picked.push(f);
  }
  for (const f of otherSorted) {
    if (picked.length < 3 && !picked.some(p => p.id === f.id)) {
      picked.push(f);
    }
  }
  return picked.slice(0, 3);
}

export function buildBlindedCaseQuestion(
  c: MergedCase,
  sourceLabel = '佛州汉唐实录'
): BlindedCaseQuestion | null {
  const patho = (c.pathology || '').trim();
  const diag = (c.diagnosis || '').trim();
  if (patho.length < 24 && diag.length < 18) return null;

  const extracted = extractPrimaryFormulaForCase(c);
  if (!extracted) return null;

  const { formula: correctFormula, matchMethod } = extracted;
  const correctStage = inferSixMeridianStage(correctFormula);
  const seedKey = `${sourceLabel}-${c.id}-${correctFormula.id}`;
  const distractors = pickDistractors(correctFormula, seedKey);
  if (distractors.length < 3) return null;

  const options = [correctFormula, ...distractors].sort(
    (a, b) => seededHash(`${seedKey}-opt-${a.id}`) - seededHash(`${seedKey}-opt-${b.id}`)
  );

  const blindedDiagnosis = redactFormulaLeakage(diag || '临床实录辨证', correctFormula.name);
  const blindedPathology = redactFormulaLeakage(patho, correctFormula.name);

  const keyHerbs = correctFormula.ingredients
    .slice(0, 4)
    .map(i => i.herb)
    .join('、');

  const hints: [BlindedCaseHint, BlindedCaseHint, BlindedCaseHint] = [
    {
      level: 1,
      title: '一阶提示 · 六经归属与病机类别',
      content: `本案主方归属「${correctStage}」体系，对应证类为【${correctFormula.category}】。请重点辨别表里寒热与正邪虚实。`,
    },
    {
      level: 2,
      title: '二阶提示 · 经方主证与倪师抓手',
      content: redactFormulaLeakage(
        `${correctFormula.indications}${correctFormula.niInsights ? `；倪师辨证要点：${correctFormula.niInsights}` : ''}`,
        correctFormula.name
      ),
    },
    {
      level: 3,
      title: '三阶提示 · 核心君臣药味线索',
      content: `该主方核心药味包含：${keyHerbs}（共 ${correctFormula.ingredients.length} 味）。请结合上症定夺主方。`,
    },
  ];

  return {
    uid: `sim-${sourceLabel === '深度精案' ? 'deep' : 'full'}-${c.id}`,
    caseId: c.id,
    sourceLabel,
    date: c.date || '',
    patient: c.patient || '门诊患者',
    category: c.category || 'other',
    blindedDiagnosis,
    blindedPathology,
    westernBackground: redactFormulaLeakage(c.westernBackground || '', correctFormula.name),
    correctFormula,
    correctStage,
    matchMethod,
    options,
    hints,
    originalCase: c,
  };
}

function convertCuratedCasesToMerged(): MergedCase[] {
  return clinicalCasesData.map((dc, idx) => ({
    id: 9001 + idx,
    date: dc.source,
    patient: dc.patient,
    diagnosis: dc.title,
    pathology: `【主诉症状】${dc.symptoms}\n【四诊切验】${dc.fourExams}\n【辨证病机】${dc.niPathogenesis}`,
    westernBackground: dc.category,
    formula: `${dc.usage}；处方：${dc.prescription.map(p => `${p.herb}${p.dose}`).join('、')}`,
    acupuncture: '',
    principles: dc.niPathogenesis,
    outcome: dc.results,
    lifestyleAdvice: '',
    insights: dc.keyInsights,
    category: dc.category,
  }));
}

export function buildSimulatorPool(fullCases: MergedCase[]): BlindedCaseQuestion[] {
  const pool: BlindedCaseQuestion[] = [];
  const seenUid = new Set<string>();

  // 1. Flagship curated heavy-duty cases first (rich four-exams & clear commentary)
  for (const mc of convertCuratedCasesToMerged()) {
    const q = buildBlindedCaseQuestion(mc, '深度精案');
    if (q && !seenUid.has(q.uid)) {
      seenUid.add(q.uid);
      pool.push(q);
    }
  }

  // 2. Real Han-Tang clinic records from cases_full.json
  for (const c of fullCases) {
    const q = buildBlindedCaseQuestion(c, '佛州汉唐实录');
    if (q && !seenUid.has(q.uid)) {
      seenUid.add(q.uid);
      pool.push(q);
    }
  }

  return pool;
}

const SIMULATOR_STATS_EVENT = 'nihaisha-simulator-stats-updated';

export function createEmptySimulatorStats(): SimulatorStats {
  return {
    totalAttempted: 0,
    totalCorrect: 0,
    currentStreak: 0,
    bestStreak: 0,
    masteredUids: [],
    wrongUids: [],
  };
}

export function normalizeSimulatorStats(raw: unknown): SimulatorStats {
  if (!raw || typeof raw !== 'object') return createEmptySimulatorStats();
  const parsed = raw as Partial<SimulatorStats>;
  const masteredUids = Array.isArray(parsed.masteredUids)
    ? Array.from(new Set(parsed.masteredUids.filter((id): id is string => typeof id === 'string')))
    : [];
  const wrongUids = Array.isArray(parsed.wrongUids)
    ? Array.from(new Set(parsed.wrongUids.filter((id): id is string => typeof id === 'string')))
    : [];
  const totalAttempted =
    typeof parsed.totalAttempted === 'number' && parsed.totalAttempted >= 0
      ? Math.floor(parsed.totalAttempted)
      : 0;
  const totalCorrect =
    typeof parsed.totalCorrect === 'number' && parsed.totalCorrect >= 0
      ? Math.min(Math.floor(parsed.totalCorrect), Math.max(totalAttempted, Math.floor(parsed.totalCorrect)))
      : 0;
  const currentStreak =
    typeof parsed.currentStreak === 'number' && parsed.currentStreak >= 0
      ? Math.floor(parsed.currentStreak)
      : 0;
  const bestStreak =
    typeof parsed.bestStreak === 'number' && parsed.bestStreak >= 0
      ? Math.max(Math.floor(parsed.bestStreak), currentStreak)
      : currentStreak;
  return {
    totalAttempted,
    totalCorrect,
    currentStreak,
    bestStreak,
    masteredUids,
    wrongUids,
  };
}

function persistSimulatorStats(stats: SimulatorStats): SimulatorStats {
  try {
    localStorage.setItem(SIMULATOR_STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SIMULATOR_STATS_EVENT, { detail: stats }));
  }
  return stats;
}

export function getSimulatorStats(): SimulatorStats {
  try {
    const raw = localStorage.getItem(SIMULATOR_STATS_KEY);
    if (!raw) return createEmptySimulatorStats();
    return normalizeSimulatorStats(JSON.parse(raw));
  } catch {
    return createEmptySimulatorStats();
  }
}

export function replaceSimulatorStats(raw: unknown): SimulatorStats {
  return persistSimulatorStats(normalizeSimulatorStats(raw));
}

export function recordSimulatorAttempt(uid: string, isCorrect: boolean): SimulatorStats {
  const prev = getSimulatorStats();
  const nextStreak = isCorrect ? prev.currentStreak + 1 : 0;
  const masteredSet = new Set(prev.masteredUids);
  const wrongSet = new Set(prev.wrongUids);
  if (isCorrect) {
    masteredSet.add(uid);
    wrongSet.delete(uid);
  } else {
    wrongSet.add(uid);
  }
  const next: SimulatorStats = {
    totalAttempted: prev.totalAttempted + 1,
    totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
    currentStreak: nextStreak,
    bestStreak: Math.max(prev.bestStreak, nextStreak),
    masteredUids: Array.from(masteredSet),
    wrongUids: Array.from(wrongSet),
  };
  return persistSimulatorStats(next);
}

export function subscribeSimulatorStats(listener: (stats: SimulatorStats) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<SimulatorStats>;
    listener(custom.detail ? normalizeSimulatorStats(custom.detail) : getSimulatorStats());
  };
  window.addEventListener(SIMULATOR_STATS_EVENT, handler);
  return () => window.removeEventListener(SIMULATOR_STATS_EVENT, handler);
}
