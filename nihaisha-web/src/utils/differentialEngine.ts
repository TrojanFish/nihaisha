import { formulasData, Formula } from '../data/formulas';
import {
  FORMULA_DIFFERENTIAL_GROUPS,
  FormulaDifferentialGroup,
  DifferentialDuelScenario,
} from '../data/formulaDifferentials';
import { normalizeBaseHerbName } from './herbIndex';

export interface HerbDiffRow {
  baseHerb: string;
  presence: 'all' | 'partial' | 'unique';
  presentCount: number;
  dosageByFormulaId: Record<string, string | null>;
}

export interface PairwiseHerbDiffResult {
  formulas: Formula[];
  rows: HerbDiffRow[];
  sharedAllCount: number;
  partialCount: number;
  uniqueCount: number;
}

export interface DuelQuestionInstance {
  scenario: DifferentialDuelScenario;
  group: FormulaDifferentialGroup;
  options: Formula[];
  correctFormula: Formula;
  trapFormula: Formula;
}

export interface DifferentialStats {
  totalAttempted: number;
  totalCorrect: number;
  currentStreak: number;
  bestStreak: number;
  bestTimedScore: number;
  masteredScenarioIds: string[];
  wrongScenarioIds: string[];
  groupMastery: Record<string, { attempted: number; correct: number }>;
}

export const DIFFERENTIAL_STATS_KEY = 'nihaisha_differential_stats_v1';
const DIFFERENTIAL_STATS_EVENT = 'nihaisha-differential-stats-updated';

const FORMULA_BY_ID = new Map<string, Formula>(formulasData.map(f => [f.id, f]));

export function getFormulaById(id: string): Formula | undefined {
  return FORMULA_BY_ID.get(id);
}

/**
 * Deterministic herb-by-herb diff across sibling formulas using canonical base herb names.
 * Sorts shared core herbs first, then partial overlap, then distinguishing signature herbs.
 */
export function buildPairwiseHerbDiff(formulaIds: string[]): PairwiseHerbDiffResult {
  const formulas = formulaIds
    .map(id => FORMULA_BY_ID.get(id))
    .filter((f): f is Formula => Boolean(f));

  const herbMap = new Map<string, Record<string, string | null>>();

  for (const f of formulas) {
    for (const ing of f.ingredients) {
      const base = normalizeBaseHerbName(ing.herb);
      if (!base) continue;
      if (!herbMap.has(base)) {
        const init: Record<string, string | null> = {};
        for (const form of formulas) init[form.id] = null;
        herbMap.set(base, init);
      }
      const row = herbMap.get(base)!;
      const label = ing.dosage ? `${ing.herb} · ${ing.dosage}` : ing.herb;
      row[f.id] = row[f.id] ? `${row[f.id]} / ${label}` : label;
    }
  }

  const rows: HerbDiffRow[] = [];
  let sharedAllCount = 0;
  let partialCount = 0;
  let uniqueCount = 0;

  for (const [baseHerb, dosageByFormulaId] of herbMap.entries()) {
    const presentCount = formulas.filter(f => Boolean(dosageByFormulaId[f.id])).length;
    let presence: HerbDiffRow['presence'];
    if (presentCount === formulas.length && formulas.length > 1) {
      presence = 'all';
      sharedAllCount++;
    } else if (presentCount >= 2) {
      presence = 'partial';
      partialCount++;
    } else {
      presence = 'unique';
      uniqueCount++;
    }
    rows.push({
      baseHerb,
      presence,
      presentCount,
      dosageByFormulaId,
    });
  }

  const rank: Record<HerbDiffRow['presence'], number> = { all: 0, partial: 1, unique: 2 };
  rows.sort((a, b) => {
    if (rank[a.presence] !== rank[b.presence]) return rank[a.presence] - rank[b.presence];
    if (b.presentCount !== a.presentCount) return b.presentCount - a.presentCount;
    return a.baseHerb.localeCompare(b.baseHerb, 'zh-CN');
  });

  return {
    formulas,
    rows,
    sharedAllCount,
    partialCount,
    uniqueCount,
  };
}

/**
 * Deterministic hash for consistent option ordering when needed, or Fisher-Yates shuffle for live drills.
 */
function deterministicOrder<T>(items: T[], seedStr: string): T[] {
  const copy = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildDifferentialDuelDeck(options?: {
  groupId?: string;
  onlyWrong?: boolean;
  shuffleSalt?: string;
}): DuelQuestionInstance[] {
  const stats = options?.onlyWrong ? getDifferentialStats() : null;
  const wrongSet = stats ? new Set(stats.wrongScenarioIds) : null;

  const targetGroups =
    options?.groupId && options.groupId !== 'all'
      ? FORMULA_DIFFERENTIAL_GROUPS.filter(g => g.id === options.groupId)
      : FORMULA_DIFFERENTIAL_GROUPS;

  const instances: DuelQuestionInstance[] = [];

  for (const group of targetGroups) {
    const groupFormulas = group.formulaIds
      .map(id => FORMULA_BY_ID.get(id))
      .filter((f): f is Formula => Boolean(f));

    for (const scenario of group.duelScenarios) {
      if (wrongSet && !wrongSet.has(scenario.id)) continue;
      const correctFormula = FORMULA_BY_ID.get(scenario.correctFormulaId);
      const trapFormula = FORMULA_BY_ID.get(scenario.trapFormulaId);
      if (!correctFormula || !trapFormula) continue;

      // Always include all sibling formulas from the group (3-4 crisp sibling choices)
      const optionPool = new Map<string, Formula>();
      optionPool.set(correctFormula.id, correctFormula);
      optionPool.set(trapFormula.id, trapFormula);
      for (const f of groupFormulas) {
        optionPool.set(f.id, f);
      }

      const orderedOptions = deterministicOrder(
        Array.from(optionPool.values()),
        `${scenario.id}-${options?.shuffleSalt ?? 'base'}`
      );

      instances.push({
        scenario,
        group,
        options: orderedOptions,
        correctFormula,
        trapFormula,
      });
    }
  }

  return deterministicOrder(instances, `deck-${options?.groupId ?? 'all'}-${options?.shuffleSalt ?? '0'}`);
}

export function createEmptyDifferentialStats(): DifferentialStats {
  return {
    totalAttempted: 0,
    totalCorrect: 0,
    currentStreak: 0,
    bestStreak: 0,
    bestTimedScore: 0,
    masteredScenarioIds: [],
    wrongScenarioIds: [],
    groupMastery: {},
  };
}

export function normalizeDifferentialStats(raw: unknown): DifferentialStats {
  if (!raw || typeof raw !== 'object') return createEmptyDifferentialStats();
  const obj = raw as Partial<DifferentialStats>;
  const safeGroupMastery: Record<string, { attempted: number; correct: number }> = {};
  if (obj.groupMastery && typeof obj.groupMastery === 'object') {
    for (const [k, v] of Object.entries(obj.groupMastery)) {
      if (v && typeof v === 'object') {
        safeGroupMastery[k] = {
          attempted: Math.max(0, Number(v.attempted) || 0),
          correct: Math.max(0, Number(v.correct) || 0),
        };
      }
    }
  }
  return {
    totalAttempted: Math.max(0, Number(obj.totalAttempted) || 0),
    totalCorrect: Math.max(0, Number(obj.totalCorrect) || 0),
    currentStreak: Math.max(0, Number(obj.currentStreak) || 0),
    bestStreak: Math.max(0, Number(obj.bestStreak) || 0),
    bestTimedScore: Math.max(0, Number(obj.bestTimedScore) || 0),
    masteredScenarioIds: Array.isArray(obj.masteredScenarioIds)
      ? Array.from(new Set(obj.masteredScenarioIds.filter((x): x is string => typeof x === 'string')))
      : [],
    wrongScenarioIds: Array.isArray(obj.wrongScenarioIds)
      ? Array.from(new Set(obj.wrongScenarioIds.filter((x): x is string => typeof x === 'string')))
      : [],
    groupMastery: safeGroupMastery,
  };
}

function persistDifferentialStats(next: DifferentialStats): DifferentialStats {
  try {
    localStorage.setItem(DIFFERENTIAL_STATS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(DIFFERENTIAL_STATS_EVENT, { detail: next }));
  }
  return next;
}

export function getDifferentialStats(): DifferentialStats {
  try {
    const raw = localStorage.getItem(DIFFERENTIAL_STATS_KEY);
    if (!raw) return createEmptyDifferentialStats();
    return normalizeDifferentialStats(JSON.parse(raw));
  } catch {
    return createEmptyDifferentialStats();
  }
}

export function replaceDifferentialStats(raw: unknown): DifferentialStats {
  return persistDifferentialStats(normalizeDifferentialStats(raw));
}

export function recordDifferentialAttempt(
  scenarioId: string,
  groupId: string,
  isCorrect: boolean,
  timedSessionScore?: number
): DifferentialStats {
  const prev = getDifferentialStats();
  const nextStreak = isCorrect ? prev.currentStreak + 1 : 0;
  const mastered = new Set(prev.masteredScenarioIds);
  const wrong = new Set(prev.wrongScenarioIds);

  if (isCorrect) {
    mastered.add(scenarioId);
    wrong.delete(scenarioId);
  } else {
    wrong.add(scenarioId);
  }

  const prevGroup = prev.groupMastery[groupId] || { attempted: 0, correct: 0 };
  const nextGroupMastery = {
    ...prev.groupMastery,
    [groupId]: {
      attempted: prevGroup.attempted + 1,
      correct: prevGroup.correct + (isCorrect ? 1 : 0),
    },
  };

  return persistDifferentialStats({
    totalAttempted: prev.totalAttempted + 1,
    totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
    currentStreak: nextStreak,
    bestStreak: Math.max(prev.bestStreak, nextStreak),
    bestTimedScore:
      typeof timedSessionScore === 'number'
        ? Math.max(prev.bestTimedScore, timedSessionScore)
        : prev.bestTimedScore,
    masteredScenarioIds: Array.from(mastered),
    wrongScenarioIds: Array.from(wrong),
    groupMastery: nextGroupMastery,
  });
}

export function resetDifferentialStats(): DifferentialStats {
  return persistDifferentialStats(createEmptyDifferentialStats());
}

export function subscribeDifferentialStats(
  listener: (stats: DifferentialStats) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<DifferentialStats>;
    listener(custom.detail ?? getDifferentialStats());
  };
  window.addEventListener(DIFFERENTIAL_STATS_EVENT, handler);
  return () => window.removeEventListener(DIFFERENTIAL_STATS_EVENT, handler);
}

export const TOTAL_DIFFERENTIAL_SCENARIOS = FORMULA_DIFFERENTIAL_GROUPS.reduce(
  (sum, g) => sum + g.duelScenarios.length,
  0
);
