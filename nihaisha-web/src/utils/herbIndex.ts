import { formulasData, Formula } from '../data/formulas';
import { hantangData, HanTangItem } from '../data/hantangFormulas';
import { MergedCase } from '../data/cases';

export interface HerbFormulaUsage {
  formula: Formula;
  herbLabel: string;
  dosage: string;
}

export interface HerbIndexEntry {
  baseName: string;
  usages: HerbFormulaUsage[];
  formulaCount: number;
}

export function normalizeBaseHerbName(raw: string): string {
  const cleaned = raw
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/^(生|炮|炙|炒|制|熟|干|淡|清|法|姜|酒|醋|盐|蜜|煨|炒黑|黑|炒焦|焦)/, '')
    .trim();
  // Preserve well-known canonical two-char names that start with prefixes above
  if (raw.includes('生附子')) return '附子';
  if (raw.includes('炮附子')) return '附子';
  if (raw.includes('附子')) return '附子';
  if (raw.includes('干姜')) return '干姜';
  if (raw.includes('生姜')) return '生姜';
  if (raw.includes('生地') || raw.includes('干地黄')) return '地黄';
  if (raw.includes('熟地')) return '熟地黄';
  if (raw.includes('甘草')) return '甘草';
  if (raw.includes('芍药') || raw.includes('白芍') || raw.includes('赤芍')) return '芍药';
  if (raw.includes('半夏')) return '半夏';
  if (raw.includes('石膏')) return '石膏';
  if (raw.includes('桂枝')) return '桂枝';
  if (raw.includes('麻黄')) return '麻黄';
  if (raw.includes('柴胡')) return '柴胡';
  if (raw.includes('大黄')) return '大黄';
  if (raw.includes('黄芩')) return '黄芩';
  if (raw.includes('黄连')) return '黄连';
  if (raw.includes('黄柏')) return '黄柏';
  if (raw.includes('茯苓')) return '茯苓';
  if (raw.includes('白术')) return '白术';
  if (raw.includes('泽泻')) return '泽泻';
  if (raw.includes('人参')) return '人参';
  if (raw.includes('大枣')) return '大枣';
  if (raw.includes('细辛')) return '细辛';
  if (raw.includes('当归')) return '当归';
  if (raw.includes('杏仁')) return '杏仁';
  if (raw.includes('枳实')) return '枳实';
  if (raw.includes('厚朴')) return '厚朴';
  if (raw.includes('芒硝')) return '芒硝';
  if (raw.includes('葛根')) return '葛根';
  if (raw.includes('吴茱萸')) return '吴茱萸';
  if (raw.includes('五味子')) return '五味子';
  if (raw.includes('牡丹皮') || raw.includes('丹皮')) return '牡丹皮';
  if (raw.includes('麻子仁') || raw.includes('火麻仁') || raw === '麻仁') return '火麻仁';
  if (raw.includes('防己')) return '防己';
  if (raw.includes('瓜蒌') || raw.includes('栝楼')) return '瓜蒌实';
  if (raw.includes('蜀椒') || raw.includes('川椒') || raw.includes('花椒')) return '蜀椒';
  if (raw.includes('茵陈')) return '茵陈蒿';
  if (raw.includes('橘皮') || raw.includes('陈皮')) return '陈皮';
  if (raw.includes('麦冬') || raw.includes('麦门冬')) return '麦门冬';
  return cleaned || raw.trim();
}

export function buildReverseHerbIndex(): HerbIndexEntry[] {
  const map = new Map<string, HerbFormulaUsage[]>();

  for (const formula of formulasData) {
    const seenInFormula = new Set<string>();
    for (const ing of formula.ingredients) {
      const base = normalizeBaseHerbName(ing.herb);
      if (!base || seenInFormula.has(base)) continue;
      seenInFormula.add(base);
      const list = map.get(base) || [];
      list.push({
        formula,
        herbLabel: ing.herb,
        dosage: ing.dosage,
      });
      map.set(base, list);
    }
  }

  return Array.from(map.entries())
    .map(([baseName, usages]) => ({
      baseName,
      usages,
      formulaCount: usages.length,
    }))
    .sort((a, b) => b.formulaCount - a.formulaCount || a.baseName.localeCompare(b.baseName, 'zh-CN'));
}

export function findHanTangByHerb(herbName: string): HanTangItem[] {
  const q = herbName.trim();
  if (!q) return [];
  return hantangData.filter(
    h =>
      h.prototype.includes(q) ||
      h.notes.includes(q) ||
      h.indications.includes(q) ||
      h.name.includes(q)
  );
}

export function findCasesByHerb(herbName: string, cases: MergedCase[], limit = 12): MergedCase[] {
  const q = herbName.trim();
  if (!q) return [];
  return cases
    .filter(
      c =>
        c.formula.includes(q) ||
        c.pathology.includes(q) ||
        c.diagnosis.includes(q)
    )
    .slice(0, limit);
}

export interface FormulaCompareRow {
  baseHerb: string;
  isSharedByAll: boolean;
  cells: Array<{ herbLabel: string; dosage: string } | null>;
}

export function buildFormulaComparisonMatrix(selected: Formula[]): {
  rows: FormulaCompareRow[];
  sharedCount: number;
  uniqueCount: number;
} {
  if (selected.length === 0) {
    return { rows: [], sharedCount: 0, uniqueCount: 0 };
  }

  const herbOrder: string[] = [];
  const perFormulaMaps = selected.map(f => {
    const m = new Map<string, { herbLabel: string; dosage: string }>();
    for (const ing of f.ingredients) {
      const base = normalizeBaseHerbName(ing.herb);
      if (!m.has(base)) {
        m.set(base, { herbLabel: ing.herb, dosage: ing.dosage });
      }
      if (!herbOrder.includes(base)) {
        herbOrder.push(base);
      }
    }
    return m;
  });

  const rows: FormulaCompareRow[] = herbOrder.map(baseHerb => {
    const cells = perFormulaMaps.map(m => m.get(baseHerb) || null);
    const presentCount = cells.filter(Boolean).length;
    return {
      baseHerb,
      isSharedByAll: selected.length >= 2 && presentCount === selected.length,
      cells,
    };
  });

  // Sort shared herbs first, then by frequency descending
  rows.sort((a, b) => {
    const countA = a.cells.filter(Boolean).length;
    const countB = b.cells.filter(Boolean).length;
    if (countB !== countA) return countB - countA;
    return a.baseHerb.localeCompare(b.baseHerb, 'zh-CN');
  });

  const sharedCount = rows.filter(r => r.isSharedByAll).length;
  return {
    rows,
    sharedCount,
    uniqueCount: rows.length - sharedCount,
  };
}
