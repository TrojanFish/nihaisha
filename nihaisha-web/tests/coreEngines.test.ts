import { describe, expect, test, beforeEach } from 'bun:test';
import { readFileSync } from 'fs';
import { join } from 'path';
import { checkHerbConflicts } from '../src/utils/herbSafetyEngine';
import {
  computeSm2NextState,
  isCardDueForReview,
  formatIntervalLabel,
  saveCustomPrescription,
  getSavedPrescriptions,
  deleteSavedPrescription,
  toggleBookmark,
  getBookmarks,
  rateFlashcardSrs,
  getFlashcardSrsMap,
  encodeSyncCode,
  importSyncCode,
  saveDivinationRecord,
  getDivinationRecords,
  updateDivinationRecord,
  deleteDivinationRecord,
  saveZiweiProfile,
  getZiweiProfiles,
  deleteZiweiProfile,
  saveFengshuiPlan,
  getFengshuiPlans,
  deleteFengshuiPlan,
  getStudyBackupStats,
} from '../src/utils/studyProgress';
import {
  XIANTIAN_TRIGRAMS_META,
  evaluateMovingYaoTransform,
  buildHexagramNajia,
  getSixRelation,
} from '../src/utils/ichingEngine';
import { hexagramsData } from '../src/data/hexagrams';
import {
  normalizeBaseHerbName,
  buildReverseHerbIndex,
  buildFormulaComparisonMatrix,
} from '../src/utils/herbIndex';
import { formulasData } from '../src/data/formulas';
import { bencaoHerbsData, CLASSIC_HERB_PAIRS } from '../src/data/bencaoHerbs';
import { acupunctureData } from '../src/data/acupuncture';
import { getHerbPharmacology, PHARMACOLOGY_COVERED_COUNT } from '../src/data/herbPharmacology';
import { deduceWuShuMotherChild } from '../src/data/acupointPairing';
import {
  solarToLunar,
  calculateFourPillars,
  getSolarTermDay,
  getSanFangSiZheng,
  calculateZiweiChart,
  getZiweiTransitForYear,
  getPalaceFlyingSihua,
} from '../src/utils/ziweiEngine';
import {
  getNajiaOpenPoint,
  calculateLingguiBafa,
  calculateTimedAcupoints,
} from '../src/utils/meridianOpenEngine';
import {
  getClinicalCaseDraft,
  updateClinicalCaseDraft,
  pinFindingToCase,
  pinFormulaToCase,
  pinHerbToCase,
  pinAcupointToCase,
  saveCurrentClinicalCase,
  getSavedClinicalRecords,
  deleteSavedClinicalRecord,
  queueCaseHerbsForDosageAbacus,
  consumeQueuedDosageHandoff,
  clearClinicalCaseDraft,
} from '../src/utils/clinicalCaseSession';
import { findAnnotatedEntities } from '../src/components/AnnotatedText';
import {
  buildSimulatorPool,
  getSimulatorStats,
  recordSimulatorAttempt,
  normalizeTraditionalText,
} from '../src/utils/caseSimulatorEngine';
import { FORMULA_DIFFERENTIAL_GROUPS } from '../src/data/formulaDifferentials';
import {
  buildPairwiseHerbDiff,
  buildDifferentialDuelDeck,
  getDifferentialStats,
  recordDifferentialAttempt,
  TOTAL_DIFFERENTIAL_SCENARIOS,
} from '../src/utils/differentialEngine';
import type { MergedCase } from '../src/data/cases';

// Minimal in-memory localStorage polyfill for Bun CLI test runner
const memoryStore = new Map<string, string>();
const mockLocalStorage = {
  getItem: (key: string) => (memoryStore.has(key) ? memoryStore.get(key)! : null),
  setItem: (key: string, value: string) => {
    memoryStore.set(key, String(value));
  },
  removeItem: (key: string) => {
    memoryStore.delete(key);
  },
  clear: () => {
    memoryStore.clear();
  },
};
(globalThis as unknown as { localStorage: typeof mockLocalStorage }).localStorage =
  mockLocalStorage;

describe('1. herbSafetyEngine (十八反 / 十九畏)', () => {
  test('detects classical 十八反 conflicts with Zhang Zhongjing commentary', () => {
    const alerts = checkHerbConflicts(['生附子', '法半夏', '炙甘草']);
    expect(alerts.length).toBeGreaterThanOrEqual(1);
    expect(alerts[0].category).toBe('十八反');
    expect(alerts[0].id.startsWith('fan-wutou-banxia')).toBe(true);
    expect(alerts[0].zhongjingException).toBeDefined();
  });

  test('detects 甘草反海藻 and 十九畏 人参畏五灵脂', () => {
    const gancaoAlerts = checkHerbConflicts(['炙甘草', '海藻']);
    expect(gancaoAlerts.some(a => a.id.startsWith('fan-gancao-zaojisuiyuan'))).toBe(true);

    const weiAlerts = checkHerbConflicts(['红参', '五灵脂']);
    expect(
      weiAlerts.some(a => a.category === '十九畏' && a.id.startsWith('wei-renshen-wulingzhi'))
    ).toBe(true);
  });

  test('returns zero conflicts for standard 桂枝汤', () => {
    const alerts = checkHerbConflicts(['桂枝', '白芍', '炙甘草', '生姜', '大枣']);
    expect(alerts).toHaveLength(0);
  });
});

describe('2. studyProgress (SM-2, Saved Prescriptions & NI-SYNC-V1)', () => {
  beforeEach(() => {
    mockLocalStorage.clear();
  });

  test('computes SM-2 intervals accurately across ratings 1..4', () => {
    const now = 1_700_000_000_000;
    const s1 = computeSm2NextState('card-1', undefined, 3, now);
    expect(s1.repetitions).toBe(1);
    expect(s1.intervalDays).toBe(1);
    expect(isCardDueForReview('card-1', { 'card-1': s1 }, now)).toBe(false);
    expect(isCardDueForReview('card-1', { 'card-1': s1 }, now + 2 * 86_400_000)).toBe(true);

    const s2 = computeSm2NextState('card-1', s1, 3, now);
    expect(s2.repetitions).toBe(2);
    expect(s2.intervalDays).toBe(6);

    const sLapse = computeSm2NextState('card-1', s2, 1, now);
    expect(sLapse.repetitions).toBe(0);
    expect(sLapse.intervalDays).toBe(0);
    expect(sLapse.lapses).toBe(1);
    expect(formatIntervalLabel(sLapse.intervalDays)).toBe('10分钟后');
  });

  test('persists SavedPrescriptions and survives NI-SYNC-V1 round-trip', () => {
    toggleBookmark({
      tab: 'matcher',
      itemId: 'guizhi-tang',
      title: '桂枝汤',
      subtitle: '太阳中风',
      categoryLabel: '经方',
      tags: ['经方重点'],
    });
    rateFlashcardSrs('fc-test-1', 4);
    const { item } = saveCustomPrescription({
      name: '柴胡桂枝加附子汤',
      herbs: [
        { herb: '柴胡', grams: 12, prep: '常规同煎', sourceTag: '小柴胡汤' },
        { herb: '生附子', grams: 9, prep: '先煎1~2小时', sourceTag: '临证加味' },
      ],
      notes: '少阳兼少阴寒化',
    });
    expect(getSavedPrescriptions()).toHaveLength(1);

    const syncCode = encodeSyncCode();
    expect(syncCode.startsWith('NI-SYNC-V1::')).toBe(true);

    // Wipe storage & restore from sync code
    mockLocalStorage.clear();
    expect(getSavedPrescriptions()).toHaveLength(0);
    expect(getBookmarks()).toHaveLength(0);

    const res = importSyncCode(syncCode);
    expect(res.ok).toBe(true);
    expect(getBookmarks()).toHaveLength(1);
    expect(getBookmarks()[0].tags).toContain('经方重点');
    expect(getFlashcardSrsMap()['fc-test-1']?.intervalDays).toBe(4);
    expect(getSavedPrescriptions()).toHaveLength(1);
    expect(getSavedPrescriptions()[0].name).toBe('柴胡桂枝加附子汤');

    deleteSavedPrescription(item.id);
    expect(getSavedPrescriptions()).toHaveLength(0);
  });
});

describe('3. herbIndex (Reverse Herb Lookup & Formula Comparison Matrix)', () => {
  test('normalizes classical processed herb names to canonical base herbs', () => {
    expect(normalizeBaseHerbName('生附子（先煎）')).toBe('附子');
    expect(normalizeBaseHerbName('炙甘草')).toBe('甘草');
    expect(normalizeBaseHerbName('炒白术')).toBe('白术');
    expect(normalizeBaseHerbName('白芍')).toBe('芍药');
    expect(normalizeBaseHerbName('丹皮')).toBe('牡丹皮');
    expect(normalizeBaseHerbName('干地黄')).toBe('地黄');
    expect(normalizeBaseHerbName('麦冬')).toBe('麦门冬');
    expect(normalizeBaseHerbName('橘皮')).toBe('陈皮');
  });

  test('builds reverse herb index sorted by formula frequency', () => {
    const index = buildReverseHerbIndex();
    expect(index.length).toBeGreaterThan(20);
    expect(index[0].formulaCount).toBeGreaterThanOrEqual(index[1].formulaCount);
    const gancao = index.find(e => e.baseName === '甘草');
    expect(gancao).toBeDefined();
    expect(gancao!.formulaCount).toBeGreaterThan(5);
  });

  test('builds side-by-side comparison matrix for multiple formulas', () => {
    const sample = formulasData.slice(0, 3);
    const matrix = buildFormulaComparisonMatrix(sample);
    expect(matrix.rows.length).toBeGreaterThan(0);
    expect(matrix.sharedCount + matrix.uniqueCount).toBe(matrix.rows.length);
    for (const row of matrix.rows) {
      expect(row.cells).toHaveLength(sample.length);
    }
  });
});

describe('4. ziweiEngine (Lunar, Four Pillars, Solar Terms & Ziwei Chart)', () => {
  test('computes valid Four Pillars, Lunar Date, and Solar Terms', () => {
    const lunar = solarToLunar(2024, 2, 10); // 甲辰年正月初一
    expect(lunar.lunarYear).toBe(2024);
    expect(lunar.lunarMonth).toBe(1);
    expect(lunar.lunarDay).toBe(1);

    const pillars = calculateFourPillars(2024, 6, 21, 6);
    expect(pillars.year.length).toBe(2);
    expect(pillars.month.length).toBe(2);
    expect(pillars.day.length).toBe(2);
    expect(pillars.hour.length).toBe(2);

    const winterSolstice = getSolarTermDay(2024, 23); // 冬至
    expect(winterSolstice.month).toBe(12);
    expect(winterSolstice.day).toBeGreaterThanOrEqual(21);
    expect(winterSolstice.day).toBeLessThanOrEqual(22);
  });

  test('computes complete 12-palace Ziwei chart and SanFangSiZheng geometry', () => {
    const chart = calculateZiweiChart(1990, 8, 15, 4, 'male');
    expect(chart.palacesByBranch).toHaveLength(12);
    expect(chart.mingBranchIdx).toBeGreaterThanOrEqual(0);
    expect(chart.mingBranchIdx).toBeLessThan(12);
    expect(chart.bureauName.length).toBeGreaterThan(0);

    const sfsz = getSanFangSiZheng(2);
    expect(sfsz).toEqual({ self: 2, opposite: 8, trineA: 6, trineB: 10 });
  });
});

describe('5. meridianOpenEngine (子午流注纳甲法 & 灵龟八法)', () => {
  test('returns authentic Xu Feng Najia open points for key stem-branch slots', () => {
    const jiaXu = getNajiaOpenPoint(0, 10); // 甲日戌时
    expect(jiaXu.isOpen).toBe(true);
    expect(jiaXu.primaryPoint).toBe('足窍阴');

    const yiYou = getNajiaOpenPoint(1, 9); // 乙日酉时
    expect(yiYou.isOpen).toBe(true);
    expect(yiYou.primaryPoint).toBe('大敦');
  });

  test('computes Linggui Bafa divisor rules and full 12-shichen day schedule', () => {
    const yangRes = calculateLingguiBafa(0, 0, 0, 0); // 甲子日甲子时 (阳日÷9)
    expect(yangRes.isYangDay).toBe(true);
    expect(yangRes.divisor).toBe(9);
    expect(yangRes.primaryPoint.length).toBeGreaterThan(0);

    const yinRes = calculateLingguiBafa(1, 1, 2, 1); // 乙丑日 (阴日÷6)
    expect(yinRes.isYangDay).toBe(false);
    expect(yinRes.divisor).toBe(6);

    const timed = calculateTimedAcupoints(2025, 3, 20, 6);
    expect(timed.daySchedule).toHaveLength(12);
    expect(timed.linggui.primaryPoint.length).toBeGreaterThan(0);
  });
});

describe('6. ichingEngine & DivinationRecord archive', () => {
  beforeEach(() => {
    mockLocalStorage.clear();
  });

  test('evaluates five-element moving yao transformations accurately', () => {
    expect(XIANTIAN_TRIGRAMS_META).toHaveLength(8);
    expect(evaluateMovingYaoTransform('木', '水')).toEqual({ label: '回头生', tone: 'good' });
    expect(evaluateMovingYaoTransform('木', '金')).toEqual({ label: '回头克', tone: 'warn' });
    expect(evaluateMovingYaoTransform('火', '火')).toEqual({ label: '化比和', tone: 'good' });
    expect(evaluateMovingYaoTransform('木', '火')).toEqual({ label: '化泄气', tone: 'neutral' });
    expect(evaluateMovingYaoTransform('木', '土')).toEqual({ label: '化克出', tone: 'neutral' });

    const qian = hexagramsData[0];
    const najia = buildHexagramNajia(qian, new Date(2025, 3, 20, 10));
    expect(najia.palaceElement).toBe('金');
    expect(najia.lines).toHaveLength(6);
    expect(getSixRelation(najia.palaceElement, '土')).toBe('父母');
  });

  test('persists DivinationRecord archive, tags, review notes and restores via NI-SYNC-V1', () => {
    const { record } = saveDivinationRecord({
      question: '问疾求医气机转机',
      method: 'coins',
      sourceLabel: '金钱课成卦 · 动爻：初爻',
      baseHexNum: 1,
      baseHexName: '乾为天',
      changedHexName: '天风姤',
      movingYaos: [0],
      category: '问疾求医',
      tags: ['#医案参验', '待追踪', '医案参验'],
    });
    expect(getDivinationRecords()).toHaveLength(1);
    expect(record.category).toBe('问疾求医');
    expect(record.tags).toEqual(['医案参验', '待追踪']);
    expect(record.archived).toBe(false);
    expect(record.reviewOutcome).toBe('pending');

    const reviewedAt = 1_750_000_000_000;
    const updated = updateDivinationRecord(record.id, {
      archived: true,
      reviewOutcome: 'accurate',
      reviewNote: '卯日气机果转顺，正应动爻生扶之象。',
      tags: ['医案参验', '应验案例'],
      reviewedAt,
    });
    expect(updated.record).not.toBeNull();
    expect(updated.record?.archived).toBe(true);
    expect(updated.record?.reviewOutcome).toBe('accurate');
    expect(updated.record?.tags).toEqual(['医案参验', '应验案例']);
    expect(updated.record?.reviewedAt).toBe(reviewedAt);

    const code = encodeSyncCode();
    mockLocalStorage.clear();
    expect(getDivinationRecords()).toHaveLength(0);

    const imported = importSyncCode(code);
    expect(imported.ok).toBe(true);
    const restored = getDivinationRecords();
    expect(restored).toHaveLength(1);
    expect(restored[0].baseHexName).toBe('乾为天');
    expect(restored[0].movingYaos).toEqual([0]);
    expect(restored[0].category).toBe('问疾求医');
    expect(restored[0].archived).toBe(true);
    expect(restored[0].reviewOutcome).toBe('accurate');
    expect(restored[0].reviewNote).toBe('卯日气机果转顺，正应动爻生扶之象。');
    expect(restored[0].tags).toEqual(['医案参验', '应验案例']);

    deleteDivinationRecord(record.id);
    expect(getDivinationRecords()).toHaveLength(0);
  });
});

describe('7. Ziwei Transit & Tianji Archive (ZiweiProfile + FengshuiPlan)', () => {
  beforeEach(() => {
    mockLocalStorage.clear();
  });

  test('computes Daxian and Liunian transit accurately for any target year', () => {
    const chart = calculateZiweiChart(1990, 6, 15, 6, 'male');
    const transit2026 = getZiweiTransitForYear(chart, 1990, 2026);
    expect(transit2026.targetYear).toBe(2026);
    expect(transit2026.nominalAge).toBe(37);
    expect(transit2026.liunianGanzhi).toBe('丙午');
    expect(transit2026.liunianBranchIdx).toBe(6); // 午
    expect(transit2026.daxianStartAge).toBeLessThanOrEqual(37);
    expect(transit2026.daxianEndAge).toBeGreaterThanOrEqual(37);
    expect(transit2026.daxianSihua.lu.endsWith('化禄')).toBe(true);
    expect(transit2026.liunianSihua.ji.endsWith('化忌')).toBe(true);
  });

  test('persists ZiweiProfileRecord and FengshuiPlanRecord across NI-SYNC-V1 round-trip', () => {
    const zw = saveZiweiProfile({
      name: '本人命盘',
      birthYear: 1990,
      birthMonth: 6,
      birthDay: 15,
      birthHour: 6,
      gender: 'male',
      bureauName: '土五局',
      fourPillarsSummary: '庚午 壬午 辛未 甲午',
      note: '重点追踪35-44岁大限',
    });
    const fs = saveFengshuiPlan({
      name: '备选新居A',
      doorOrientation: 'south',
      houseTypeLabel: '坐北朝南 · 东四宅',
      birthYear: 1988,
      gender: 'male',
      familyRoleId: 'father',
      roomLayout: {
        masterBed: '西北 (乾)',
        kitchen: '正东 (震)',
        toilet: '正西 (兑)',
        study: '东南 (巽)',
      },
      isHouseMatchMing: true,
      goodCount: 4,
      warnCount: 1,
      dangerCount: 0,
      note: '明堂开阔采光佳',
    });

    const statsBefore = getStudyBackupStats();
    expect(statsBefore.ziweiProfilesCount).toBe(1);
    expect(statsBefore.fengshuiPlansCount).toBe(1);

    const syncCode = encodeSyncCode();
    mockLocalStorage.clear();
    expect(getZiweiProfiles()).toHaveLength(0);
    expect(getFengshuiPlans()).toHaveLength(0);

    const res = importSyncCode(syncCode);
    expect(res.ok).toBe(true);
    expect(getZiweiProfiles()).toHaveLength(1);
    expect(getZiweiProfiles()[0].name).toBe('本人命盘');
    expect(getFengshuiPlans()).toHaveLength(1);
    expect(getFengshuiPlans()[0].name).toBe('备选新居A');
    expect(getFengshuiPlans()[0].goodCount).toBe(4);

    deleteZiweiProfile(zw.record.id);
    deleteFengshuiPlan(fs.record.id);
    expect(getZiweiProfiles()).toHaveLength(0);
    expect(getFengshuiPlans()).toHaveLength(0);
  });
});

describe('8. Complete Renji + Tianji + Diji Knowledge Engines', () => {
  test('contains >= 135 deduplicated Shanghan & Jingui formulas, >= 100 Bencao herbs, >= 160 acupoints, and >= 40 pharmacology entries', () => {
    expect(formulasData.length).toBeGreaterThanOrEqual(135);
    const idSet = new Set(formulasData.map(f => f.id));
    expect(idSet.size).toBe(formulasData.length);
    const canonicalNameSet = new Set(
      formulasData.map(f => f.name.replace(/[（(][^）)]*[）)]/g, '').trim())
    );
    expect(canonicalNameSet.size).toBe(formulasData.length);

    expect(bencaoHerbsData.length).toBeGreaterThanOrEqual(100);
    expect(bencaoHerbsData.some(h => h.grade === '上品')).toBe(true);
    expect(bencaoHerbsData.some(h => h.grade === '中品')).toBe(true);
    expect(bencaoHerbsData.some(h => h.grade === '下品')).toBe(true);
    expect(CLASSIC_HERB_PAIRS).toHaveLength(16);

    expect(acupunctureData.length).toBeGreaterThanOrEqual(160);
    const acupointNames = new Set(acupunctureData.map(p => p.name));
    expect(acupointNames.has('胆囊穴')).toBe(true);
    expect(acupointNames.has('阑尾穴')).toBe(true);

    expect(PHARMACOLOGY_COVERED_COUNT).toBeGreaterThanOrEqual(40);
    for (const sampleHerb of ['生附子', '桂枝', '丹皮', '炙甘草']) {
      const pharm = getHerbPharmacology(sampleHerb);
      expect(pharm).not.toBeNull();
      expect(pharm!.activeCompounds.length).toBeGreaterThan(0);
      expect(pharm!.mechanisms.length).toBeGreaterThan(0);
      expect(pharm!.references.length).toBeGreaterThan(0);
    }
  });

  test('deduces WuShu five-element mother-child acupuncture points accurately', () => {
    const kidneyDef = deduceWuShuMotherChild('足少阴肾经', 'deficiency');
    expect(kidneyDef).not.toBeNull();
    expect(kidneyDef!.primaryPoint).toBe('复溜');

    const kidneyExc = deduceWuShuMotherChild('足少阴肾经', 'excess');
    expect(kidneyExc).not.toBeNull();
    expect(kidneyExc!.primaryPoint).toBe('涌泉');
  });

  test('computes Ziwei star brightness, all 6 malefics, Xiaoxian transit, and Palace Flying Sihua', () => {
    const chart = calculateZiweiChart(1990, 6, 15, 6, 'male');
    const allMajorStars = chart.palacesByBranch.flatMap(p => p.majorStars);
    expect(allMajorStars.length).toBe(14);
    for (const s of allMajorStars) {
      expect(s.brightness).toBeDefined();
    }

    const allMinorNames = new Set(chart.palacesByBranch.flatMap(p => p.minorStars.map(a => a.name)));
    for (const malefic of ['擎羊', '陀罗', '火星', '铃星', '地空', '地劫']) {
      expect(allMinorNames.has(malefic)).toBe(true);
    }

    const transit = getZiweiTransitForYear(chart, 1990, 2026);
    expect(transit.xiaoxianPalace.palaceName.length).toBeGreaterThan(0);
    expect(transit.xiaoxianBranchIdx).toBeGreaterThanOrEqual(0);
    expect(transit.xiaoxianBranchIdx).toBeLessThan(12);

    const flying = getPalaceFlyingSihua(chart, chart.mingBranchIdx);
    expect(flying.flights).toHaveLength(4);
    expect(flying.flights.map(f => f.type)).toEqual(['禄', '权', '科', '忌']);
  });
});

describe('9. Clinical Case Session Workbench (临证合参案笺 & NI-SYNC-V1 & Abacus Handoff)', () => {
  beforeEach(() => {
    mockLocalStorage.clear();
  });

  test('pins findings, merges overlapping herbs across formulas without duplicate baseHerb, detects conflicts, and hands off to Dosage Abacus', () => {
    pinFindingToCase({
      id: 'pulse-xian',
      category: 'pulse',
      title: '弦脉',
      summary: '少阳枢机不利、胸胁苦满',
      diagnosticRefId: 'pulse-xian',
    });

    const f1 = pinFormulaToCase('f-guizhi', 'formula');
    expect(f1.added).toBe(true);
    const f2 = pinFormulaToCase('f-xiaochaihu', 'formula');
    expect(f2.added).toBe(true);

    // Overlapping herbs (甘草 / 生姜 / 大枣) should be deduplicated by baseHerb and track both formula sources
    const draft = getClinicalCaseDraft();
    const baseHerbs = draft.herbs.map(h => h.baseHerb);
    expect(new Set(baseHerbs).size).toBe(baseHerbs.length);
    const gancao = draft.herbs.find(h => h.baseHerb === '甘草');
    expect(gancao).toBeDefined();
    expect(gancao!.sources.length).toBeGreaterThanOrEqual(2);

    // Pinning 生附子 alongside 小柴胡汤's 半夏 triggers 十八反 safety alert
    pinHerbToCase('生附子', 9, '本草典加味');
    const afterFuzi = getClinicalCaseDraft();
    const conflicts = checkHerbConflicts(afterFuzi.herbs.map(h => h.displayHerb));
    expect(conflicts.some(c => c.category === '十八反')).toBe(true);

    // Pin acupoint & update notes
    pinAcupointToCase({ name: '足三里', meridian: '足阳明胃经', methodNote: '合穴补土' });
    updateClinicalCaseDraft({
      title: '柴胡桂枝合方临证案',
      chiefComplaint: '往来寒热、胸胁苦满兼畏寒',
      notes: '先煎附子，观察胃气恢复',
    });

    // Archive record & verify NI-SYNC-V1 round-trip
    const { record } = saveCurrentClinicalCase();
    expect(getSavedClinicalRecords()).toHaveLength(1);
    expect(getStudyBackupStats().savedClinicalRecordsCount).toBe(1);

    const syncCode = encodeSyncCode();
    mockLocalStorage.clear();
    expect(getSavedClinicalRecords()).toHaveLength(0);

    const imported = importSyncCode(syncCode);
    expect(imported.ok).toBe(true);
    const restored = getSavedClinicalRecords();
    expect(restored).toHaveLength(1);
    expect(restored[0].title).toBe('柴胡桂枝合方临证案');
    expect(restored[0].formulas).toHaveLength(2);
    expect(restored[0].acupoints.some(a => a.name === '足三里')).toBe(true);

    // Verify one-shot Dosage Abacus handoff
    queueCaseHerbsForDosageAbacus(restored[0]);
    const handoff = consumeQueuedDosageHandoff();
    expect(handoff).not.toBeNull();
    expect(handoff!.herbs.length).toBe(restored[0].herbs.length);
    expect(handoff!.title).toBe('柴胡桂枝合方临证案');
    // Second consumption must be null (one-shot)
    expect(consumeQueuedDosageHandoff()).toBeNull();

    deleteSavedClinicalRecord(record.id);
    expect(getSavedClinicalRecords()).toHaveLength(0);
    clearClinicalCaseDraft();
    expect(getClinicalCaseDraft().herbs).toHaveLength(0);
  });
});

describe('10. 100% Bencao Pharmacology, BookReader Entity Links & Blinded Case Simulator', () => {
  beforeEach(() => {
    mockLocalStorage.clear();
  });

  test('provides 100% (104/104) modern pharmacology coverage for every herb in bencaoHerbsData', () => {
    expect(bencaoHerbsData.length).toBeGreaterThanOrEqual(104);
    const missing: string[] = [];
    for (const herb of bencaoHerbsData) {
      const entry = getHerbPharmacology(herb.name);
      if (
        !entry ||
        entry.activeCompounds.length === 0 ||
        entry.mechanisms.length === 0 ||
        entry.references.length === 0
      ) {
        missing.push(herb.name);
      }
    }
    expect(missing).toEqual([]);
    expect(PHARMACOLOGY_COVERED_COUNT).toBeGreaterThanOrEqual(104);
  });

  test('detects formulas, acupoints, Bencao herbs, and Zhongjing pulse diagnostics with longest-first precedence', () => {
    const sample = '太阳中风，脉浮缓，桂枝汤主之；若下焦虚寒配生附子、山药，并针足三里、关元；少阳见弦脉。';
    const hits = findAnnotatedEntities(sample);
    const byText = new Map(hits.map(h => [h.matched, h.target]));

    // Longest-first: 桂枝汤 must resolve as a formula, NOT be split into 桂枝 (herb) + 汤
    expect(byText.get('桂枝汤')?.type).toBe('formula');
    expect(byText.has('桂枝')).toBe(false);

    // Acupoints
    expect(byText.get('足三里')?.type).toBe('acupoint');
    expect(byText.get('关元')?.type).toBe('acupoint');

    // Bencao herbs (including classical processed alias 生附子 -> 附子)
    expect(byText.get('生附子')?.type).toBe('bencao');
    expect(byText.get('生附子')?.id).toBe(bencaoHerbsData.find(h => h.name.includes('附子'))?.id);
    expect(byText.get('山药')?.type).toBe('bencao');

    // Zhongjing pulse diagnostics (both inverted 脉浮 and standard 弦脉)
    expect(byText.get('脉浮')?.type).toBe('diagnostic');
    expect(byText.get('弦脉')?.type).toBe('diagnostic');
  });

  test('generates >= 50 real blinded Han-Tang simulator questions with zero formula leakage and tracks streaks', () => {
    const rawJson = readFileSync(
      join(import.meta.dir, '../src/data/cases_full.json'),
      'utf8'
    );
    const parsedCases = JSON.parse(rawJson) as MergedCase[];
    const pool = buildSimulatorPool(parsedCases);

    expect(pool.length).toBeGreaterThanOrEqual(50);

    // Validate structure, distractor uniqueness, 3 progressive hints, and strict redaction
    for (const q of pool.slice(0, 60)) {
      expect(q.options).toHaveLength(4);
      const optIds = new Set(q.options.map(o => o.id));
      expect(optIds.size).toBe(4);
      expect(optIds.has(q.correctFormula.id)).toBe(true);
      expect(q.hints).toHaveLength(3);

      const cleanName = q.correctFormula.name.replace(/[（(][^）)]*[）)]/g, '').trim();
      const normPathology = normalizeTraditionalText(q.blindedPathology);
      const normDiag = normalizeTraditionalText(q.blindedDiagnosis);
      expect(normPathology.includes(cleanName)).toBe(false);
      expect(normDiag.includes(cleanName)).toBe(false);
    }

    // Verify streak, accuracy, masteredUids, and wrongUids tracking
    const first = pool[0];
    const second = pool[1];
    recordSimulatorAttempt(first.uid, false);
    let stats = getSimulatorStats();
    expect(stats.totalAttempted).toBe(1);
    expect(stats.totalCorrect).toBe(0);
    expect(stats.currentStreak).toBe(0);
    expect(stats.wrongUids).toContain(first.uid);

    recordSimulatorAttempt(first.uid, true);
    recordSimulatorAttempt(second.uid, true);
    stats = getSimulatorStats();
    expect(stats.totalAttempted).toBe(3);
    expect(stats.totalCorrect).toBe(2);
    expect(stats.currentStreak).toBe(2);
    expect(stats.bestStreak).toBe(2);
    expect(stats.masteredUids).toContain(first.uid);
    expect(stats.wrongUids).not.toContain(first.uid);
  });
});

describe('11. Formula Differential Studio, Timed Duel Engine & NI-SYNC-V1 Mastery Sync', () => {
  beforeEach(() => {
    mockLocalStorage.clear();
  });

  test('validates all 12 sibling formula groups, 36 duel scenarios, and formula ID references against formulasData', () => {
    const formulaMap = new Map(formulasData.map(f => [f.id, f]));
    expect(FORMULA_DIFFERENTIAL_GROUPS).toHaveLength(12);
    expect(TOTAL_DIFFERENTIAL_SCENARIOS).toBe(36);

    const seenScenarioIds = new Set<string>();
    for (const group of FORMULA_DIFFERENTIAL_GROUPS) {
      expect(group.formulaIds.length).toBeGreaterThanOrEqual(2);
      expect(group.pivotPoints.length).toBeGreaterThanOrEqual(2);
      expect(group.duelScenarios.length).toBeGreaterThanOrEqual(2);

      for (const fid of group.formulaIds) {
        expect(formulaMap.has(fid)).toBe(true);
      }
      for (const s of group.duelScenarios) {
        expect(seenScenarioIds.has(s.id)).toBe(false);
        seenScenarioIds.add(s.id);
        expect(formulaMap.has(s.correctFormulaId)).toBe(true);
        expect(formulaMap.has(s.trapFormulaId)).toBe(true);
        expect(s.correctFormulaId).not.toBe(s.trapFormulaId);
        expect(group.formulaIds).toContain(s.correctFormulaId);
        expect(group.formulaIds).toContain(s.trapFormulaId);
      }
    }
  });

  test('computes accurate herb-by-herb pairwise diff between 桂枝汤 and 麻黄汤', () => {
    const diff = buildPairwiseHerbDiff(['f-guizhi', 'f-mahuang']);
    expect(diff.formulas).toHaveLength(2);
    const sharedNames = diff.rows.filter(r => r.presence === 'all').map(r => r.baseHerb);
    const mahuangUnique = diff.rows
      .filter(r => r.presence === 'unique' && Boolean(r.dosageByFormulaId['f-mahuang']))
      .map(r => r.baseHerb);
    const guizhiUnique = diff.rows
      .filter(r => r.presence === 'unique' && Boolean(r.dosageByFormulaId['f-guizhi']))
      .map(r => r.baseHerb);

    expect(sharedNames).toContain('桂枝');
    expect(sharedNames).toContain('甘草');
    expect(mahuangUnique).toContain('麻黄');
    expect(mahuangUnique).toContain('杏仁');
    expect(guizhiUnique).toContain('芍药');
    expect(guizhiUnique).toContain('生姜');
    expect(guizhiUnique).toContain('大枣');
    expect(diff.sharedAllCount).toBe(sharedNames.length);
    // Shared core herbs sort before unique distinguishing herbs
    expect(diff.rows[0].presence).toBe('all');
  });

  test('builds filtered duel decks, tracks streaks/scores/mastery, and round-trips Simulator + Differential stats via NI-SYNC-V1', () => {
    const allDeck = buildDifferentialDuelDeck();
    expect(allDeck).toHaveLength(36);
    for (const q of allDeck) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.options.some(o => o.id === q.scenario.correctFormulaId)).toBe(true);
      expect(q.options.some(o => o.id === q.scenario.trapFormulaId)).toBe(true);
    }

    const chengqiDeck = buildDifferentialDuelDeck({ groupId: 'diff-chengqi-trio' });
    expect(chengqiDeck).toHaveLength(3);

    // Simulate wrong attempt then two correct timed attempts
    recordDifferentialAttempt(chengqiDeck[0].scenario.id, chengqiDeck[0].group.id, false, 0);
    const wrongOnlyDeck = buildDifferentialDuelDeck({ onlyWrong: true });
    expect(wrongOnlyDeck.map(q => q.scenario.id)).toEqual([chengqiDeck[0].scenario.id]);

    recordDifferentialAttempt(chengqiDeck[0].scenario.id, chengqiDeck[0].group.id, true, 100);
    recordDifferentialAttempt(chengqiDeck[1].scenario.id, chengqiDeck[1].group.id, true, 220);

    const diffStats = getDifferentialStats();
    expect(diffStats.totalAttempted).toBe(3);
    expect(diffStats.totalCorrect).toBe(2);
    expect(diffStats.currentStreak).toBe(2);
    expect(diffStats.bestStreak).toBe(2);
    expect(diffStats.bestTimedScore).toBe(220);
    expect(diffStats.masteredScenarioIds).toContain(chengqiDeck[0].scenario.id);
    expect(diffStats.masteredScenarioIds).toContain(chengqiDeck[1].scenario.id);
    expect(diffStats.wrongScenarioIds).not.toContain(chengqiDeck[0].scenario.id);

    // Record Blinded Case Simulator attempts too
    recordSimulatorAttempt('case-sim-001', true);
    recordSimulatorAttempt('case-sim-002', true);
    recordSimulatorAttempt('case-sim-003', false);

    // Check backup stats summary
    const beforeStats = getStudyBackupStats();
    expect(beforeStats.simulatorMasteredCount).toBe(2);
    expect(beforeStats.simulatorBestStreak).toBe(2);
    expect(beforeStats.differentialMasteredCount).toBe(2);
    expect(beforeStats.differentialBestScore).toBe(220);

    // Round-trip through NI-SYNC-V1 sync code
    const syncCode = encodeSyncCode();
    expect(syncCode.startsWith('NI-SYNC-V1::')).toBe(true);
    mockLocalStorage.clear();

    expect(getSimulatorStats().totalAttempted).toBe(0);
    expect(getDifferentialStats().totalAttempted).toBe(0);

    const imported = importSyncCode(syncCode);
    expect(imported.ok).toBe(true);

    const restoredSim = getSimulatorStats();
    expect(restoredSim.totalAttempted).toBe(3);
    expect(restoredSim.totalCorrect).toBe(2);
    expect(restoredSim.bestStreak).toBe(2);
    expect(restoredSim.masteredUids).toEqual(['case-sim-001', 'case-sim-002']);
    expect(restoredSim.wrongUids).toEqual(['case-sim-003']);

    const restoredDiff = getDifferentialStats();
    expect(restoredDiff.totalAttempted).toBe(3);
    expect(restoredDiff.totalCorrect).toBe(2);
    expect(restoredDiff.bestTimedScore).toBe(220);
    expect(restoredDiff.masteredScenarioIds).toContain(chengqiDeck[0].scenario.id);
    expect(restoredDiff.masteredScenarioIds).toContain(chengqiDeck[1].scenario.id);
  });
});





