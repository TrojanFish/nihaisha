import { formulasData } from '../data/formulas';
import { hantangData } from '../data/hantangFormulas';
import { normalizeBaseHerbName } from './herbIndex';

export type ClinicalFindingCategory = 'pulse' | 'abdomen' | 'tender' | 'symptom' | 'xiangfa';

export interface ClinicalCaseFinding {
  id: string;
  category: ClinicalFindingCategory;
  title: string;
  summary: string;
  diagnosticRefId?: string;
}

export interface ClinicalCaseFormula {
  id: string;
  name: string;
  sourceType: 'formula' | 'hantang';
  herbsSummary?: string;
}

export type CaseDecoctionPrep =
  | '常规同煎'
  | '先煎1~2小时'
  | '先煎30分'
  | '先煮去沫'
  | '后下5分'
  | '冲服/烊化'
  | '包煎';

export interface ClinicalCaseHerb {
  baseHerb: string;
  displayHerb: string;
  grams: number;
  prep: CaseDecoctionPrep;
  sources: string[];
}

export interface ClinicalCaseAcupoint {
  name: string;
  meridian?: string;
  methodNote?: string;
}

export interface ClinicalCaseDraft {
  title: string;
  chiefComplaint: string;
  findings: ClinicalCaseFinding[];
  formulas: ClinicalCaseFormula[];
  herbs: ClinicalCaseHerb[];
  acupoints: ClinicalCaseAcupoint[];
  notes: string;
  updatedAt: number;
}

export interface SavedClinicalRecord extends ClinicalCaseDraft {
  id: string;
  createdAt: number;
}

export interface DosageHandoffPayload {
  title: string;
  notes: string;
  herbs: Array<{
    herb: string;
    grams: number;
    prep: CaseDecoctionPrep;
    sourceTag: string;
  }>;
  createdAt: number;
}

const CASE_DRAFT_KEY = 'nihaisha_clinical_case_draft_v1';
const SAVED_CLINICAL_RECORDS_KEY = 'nihaisha_saved_clinical_records_v1';
const DOSAGE_HANDOFF_KEY = 'nihaisha_dosage_handoff_v1';

const CASE_DRAFT_EVENT = 'nihaisha-clinical-draft-updated';
const SAVED_RECORDS_EVENT = 'nihaisha-saved-clinical-records-updated';

export const CASE_DECOCTION_PREPS: CaseDecoctionPrep[] = [
  '常规同煎',
  '先煎1~2小时',
  '先煎30分',
  '先煮去沫',
  '后下5分',
  '冲服/烊化',
  '包煎',
];

export function inferCaseDecoctionPrep(herbName: string): CaseDecoctionPrep {
  if (/附子|乌头/.test(herbName)) return '先煎1~2小时';
  if (/麻黄/.test(herbName)) return '先煮去沫';
  if (/石膏|牡蛎|龙骨|代赭石|滑石|磁石/.test(herbName)) return '先煎30分';
  if (/芒硝|阿胶|饴糖|蜂蜜|竹沥/.test(herbName)) return '冲服/烊化';
  if (/大黄|薄荷|砂仁|豆蔻|钩藤/.test(herbName)) return '后下5分';
  if (/旋覆花|车前子|葶苈子|赤石脂/.test(herbName)) return '包煎';
  return '常规同煎';
}

const CN_DIGIT: Record<string, number> = {
  半: 0.5,
  一: 1,
  二: 2,
  两: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
  十: 10,
};

function parseChineseAmount(raw: string): number | null {
  const arabic = raw.match(/(\d+(?:\.\d+)?)/);
  if (arabic) return Number(arabic[1]);
  const s = raw.trim();
  if (!s) return null;
  if (s === '半') return 0.5;
  if (s.includes('十')) {
    const [left, right] = s.split('十');
    const tens = left ? (CN_DIGIT[left] ?? 1) * 10 : 10;
    const ones = right ? (CN_DIGIT[right] ?? 0) : 0;
    return tens + ones;
  }
  return CN_DIGIT[s] ?? null;
}

export function estimateClinicalGramsFromToken(token: string): number {
  const gMatch = token.match(/(\d+(?:\.\d+)?)\s*(?:g|克)/i);
  if (gMatch) return Math.max(1, Math.round(Number(gMatch[1])));

  const qianMatch = token.match(/([半一二两三四五六七八九十\d.]+)\s*钱/);
  if (qianMatch) {
    const val = parseChineseAmount(qianMatch[1]);
    if (val) return Math.max(3, Math.round(val * 3));
  }

  const liangMatch = token.match(/([半一二两三四五六七八九十\d.]+)\s*两/);
  if (liangMatch) {
    const val = parseChineseAmount(liangMatch[1]);
    if (val) return Math.max(3, Math.round(val * 3));
  }

  const jinMatch = token.match(/([半一二两三四五\d.]+)\s*斤/);
  if (jinMatch) {
    const val = parseChineseAmount(jinMatch[1]);
    if (val) return Math.max(12, Math.round(val * 48));
  }

  const shengMatch = token.match(/([半一二两三四五\d.]+)\s*升/);
  if (shengMatch) {
    const val = parseChineseAmount(shengMatch[1]);
    if (val) return Math.max(6, Math.round(val * 18));
  }

  const meiMatch = token.match(/([半一二两三四五六七八九十\d.]+)\s*枚/);
  if (meiMatch) {
    const val = parseChineseAmount(meiMatch[1]);
    if (val) return token.includes('附子') ? Math.max(6, Math.round(val * 9)) : Math.min(24, Math.max(6, Math.round(val * 1.5)));
  }

  return 9;
}

export function createEmptyClinicalCaseDraft(): ClinicalCaseDraft {
  return {
    title: '',
    chiefComplaint: '',
    findings: [],
    formulas: [],
    herbs: [],
    acupoints: [],
    notes: '',
    updatedAt: 0,
  };
}

export function getClinicalCaseDraftCount(draft: ClinicalCaseDraft): number {
  return (
    draft.findings.length +
    draft.formulas.length +
    draft.herbs.length +
    draft.acupoints.length
  );
}

export function getClinicalCaseDraft(): ClinicalCaseDraft {
  try {
    const raw = localStorage.getItem(CASE_DRAFT_KEY);
    if (!raw) return createEmptyClinicalCaseDraft();
    const parsed = JSON.parse(raw) as Partial<ClinicalCaseDraft>;
    if (!parsed || typeof parsed !== 'object') return createEmptyClinicalCaseDraft();
    return {
      title: typeof parsed.title === 'string' ? parsed.title : '',
      chiefComplaint: typeof parsed.chiefComplaint === 'string' ? parsed.chiefComplaint : '',
      findings: Array.isArray(parsed.findings) ? parsed.findings : [],
      formulas: Array.isArray(parsed.formulas) ? parsed.formulas : [],
      herbs: Array.isArray(parsed.herbs) ? parsed.herbs : [],
      acupoints: Array.isArray(parsed.acupoints) ? parsed.acupoints : [],
      notes: typeof parsed.notes === 'string' ? parsed.notes : '',
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return createEmptyClinicalCaseDraft();
  }
}

function persistClinicalCaseDraft(draft: ClinicalCaseDraft): ClinicalCaseDraft {
  const next: ClinicalCaseDraft = {
    ...draft,
    updatedAt: Date.now(),
  };
  try {
    localStorage.setItem(CASE_DRAFT_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CASE_DRAFT_EVENT, { detail: next }));
  }
  return next;
}

export function updateClinicalCaseDraft(
  patch: Partial<Pick<ClinicalCaseDraft, 'title' | 'chiefComplaint' | 'notes'>>
): ClinicalCaseDraft {
  const current = getClinicalCaseDraft();
  return persistClinicalCaseDraft({
    ...current,
    ...patch,
  });
}

export function clearClinicalCaseDraft(): ClinicalCaseDraft {
  return persistClinicalCaseDraft(createEmptyClinicalCaseDraft());
}

export function pinFindingToCase(finding: ClinicalCaseFinding): {
  draft: ClinicalCaseDraft;
  added: boolean;
} {
  const current = getClinicalCaseDraft();
  if (current.findings.some(item => item.id === finding.id)) {
    return { draft: current, added: false };
  }
  const next = persistClinicalCaseDraft({
    ...current,
    findings: [...current.findings, finding],
  });
  return { draft: next, added: true };
}

export function removeFindingFromCase(findingId: string): ClinicalCaseDraft {
  const current = getClinicalCaseDraft();
  return persistClinicalCaseDraft({
    ...current,
    findings: current.findings.filter(f => f.id !== findingId),
  });
}

function mergeHerbIntoList(
  herbs: ClinicalCaseHerb[],
  rawToken: string,
  sourceLabel: string,
  explicitGrams?: number
): ClinicalCaseHerb[] {
  const displayClean = rawToken
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/[一二两三四五六七八九十半\d.]+\s*(?:两|钱|分|铢|升|合|枚|斤|片|把|条|尺|g|克).*$/i, '')
    .trim();
  const baseHerb = normalizeBaseHerbName(rawToken);
  if (!baseHerb || baseHerb.length > 10) return herbs;

  const estimatedGrams = explicitGrams ?? estimateClinicalGramsFromToken(rawToken);
  const displayHerb = displayClean && displayClean.length <= 8 ? displayClean : baseHerb;
  const idx = herbs.findIndex(h => h.baseHerb === baseHerb);
  if (idx === -1) {
    return [
      ...herbs,
      {
        baseHerb,
        displayHerb,
        grams: estimatedGrams,
        prep: inferCaseDecoctionPrep(displayHerb),
        sources: [sourceLabel],
      },
    ];
  }

  const existing = herbs[idx];
  const nextSources = existing.sources.includes(sourceLabel)
    ? existing.sources
    : [...existing.sources, sourceLabel];
  const updated: ClinicalCaseHerb = {
    ...existing,
    grams: Math.max(existing.grams, estimatedGrams),
    sources: nextSources,
  };
  const copy = [...herbs];
  copy[idx] = updated;
  return copy;
}

export function pinFormulaToCase(
  formulaId: string,
  sourceType: 'formula' | 'hantang' = 'formula'
): { draft: ClinicalCaseDraft; added: boolean } {
  const current = getClinicalCaseDraft();
  const alreadyPinned = current.formulas.some(
    f => f.id === formulaId && f.sourceType === sourceType
  );
  if (alreadyPinned) {
    return { draft: current, added: false };
  }

  if (sourceType === 'hantang') {
    const ht = hantangData.find(h => h.code === formulaId || h.name === formulaId);
    if (!ht) return { draft: current, added: false };
    const next = persistClinicalCaseDraft({
      ...current,
      title: current.title || `${ht.code} ${ht.name} 临证案笺`,
      formulas: [
        ...current.formulas,
        {
          id: ht.code,
          name: `${ht.code} · ${ht.name}`,
          sourceType: 'hantang',
          herbsSummary: `${ht.prototype} · ${ht.notes}`,
        },
      ],
    });
    return { draft: next, added: true };
  }

  const formula = formulasData.find(f => f.id === formulaId || f.name === formulaId);
  if (!formula) return { draft: current, added: false };

  let mergedHerbs = [...current.herbs];
  for (const ing of formula.ingredients) {
    mergedHerbs = mergeHerbIntoList(mergedHerbs, `${ing.herb} ${ing.dosage}`, formula.name);
  }

  const next = persistClinicalCaseDraft({
    ...current,
    title: current.title || `${formula.name} 辨证案笺`,
    formulas: [
      ...current.formulas,
      {
        id: formula.id,
        name: formula.name,
        sourceType: 'formula',
        herbsSummary: formula.ingredients.map(i => `${i.herb}${i.dosage ? `(${i.dosage})` : ''}`).join('、'),
      },
    ],
    herbs: mergedHerbs,
  });
  return { draft: next, added: true };
}

export function removeFormulaFromCase(formulaId: string): ClinicalCaseDraft {
  const current = getClinicalCaseDraft();
  const target = current.formulas.find(f => f.id === formulaId);
  const nextFormulas = current.formulas.filter(f => f.id !== formulaId);
  const nextHerbs = target
    ? current.herbs
        .map(h => ({
          ...h,
          sources: h.sources.filter(s => s !== target.name),
        }))
        .filter(h => h.sources.length > 0)
    : current.herbs;

  return persistClinicalCaseDraft({
    ...current,
    formulas: nextFormulas,
    herbs: nextHerbs,
  });
}

export function pinHerbToCase(
  herbName: string,
  defaultGrams = 9,
  sourceLabel = '临证加味'
): { draft: ClinicalCaseDraft; added: boolean } {
  const current = getClinicalCaseDraft();
  const baseHerb = normalizeBaseHerbName(herbName);
  const existed = current.herbs.some(
    h => h.baseHerb === baseHerb && h.sources.includes(sourceLabel)
  );
  if (existed) return { draft: current, added: false };

  const merged = mergeHerbIntoList(current.herbs, herbName, sourceLabel, defaultGrams);
  const next = persistClinicalCaseDraft({
    ...current,
    herbs: merged,
  });
  return { draft: next, added: true };
}

export function updateCaseHerb(
  baseHerb: string,
  patch: Partial<Pick<ClinicalCaseHerb, 'grams' | 'prep' | 'displayHerb'>>
): ClinicalCaseDraft {
  const current = getClinicalCaseDraft();
  return persistClinicalCaseDraft({
    ...current,
    herbs: current.herbs.map(h =>
      h.baseHerb === baseHerb
        ? {
            ...h,
            ...patch,
            grams:
              typeof patch.grams === 'number'
                ? Math.max(1, Math.min(250, Math.round(patch.grams)))
                : h.grams,
          }
        : h
    ),
  });
}

export function removeCaseHerb(baseHerb: string): ClinicalCaseDraft {
  const current = getClinicalCaseDraft();
  return persistClinicalCaseDraft({
    ...current,
    herbs: current.herbs.filter(h => h.baseHerb !== baseHerb),
  });
}

export function pinAcupointToCase(point: ClinicalCaseAcupoint): {
  draft: ClinicalCaseDraft;
  added: boolean;
} {
  const current = getClinicalCaseDraft();
  const cleanName = point.name.trim();
  if (!cleanName) return { draft: current, added: false };
  const idx = current.acupoints.findIndex(a => a.name === cleanName);
  if (idx !== -1) {
    if (point.methodNote && !current.acupoints[idx].methodNote) {
      const updated = [...current.acupoints];
      updated[idx] = { ...updated[idx], methodNote: point.methodNote };
      return {
        draft: persistClinicalCaseDraft({ ...current, acupoints: updated }),
        added: true,
      };
    }
    return { draft: current, added: false };
  }
  const next = persistClinicalCaseDraft({
    ...current,
    acupoints: [...current.acupoints, { ...point, name: cleanName }],
  });
  return { draft: next, added: true };
}

export function removeAcupointFromCase(name: string): ClinicalCaseDraft {
  const current = getClinicalCaseDraft();
  return persistClinicalCaseDraft({
    ...current,
    acupoints: current.acupoints.filter(a => a.name !== name),
  });
}

export function subscribeClinicalCaseDraft(
  listener: (draft: ClinicalCaseDraft) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<ClinicalCaseDraft>;
    listener(custom.detail ?? getClinicalCaseDraft());
  };
  window.addEventListener(CASE_DRAFT_EVENT, handler);
  return () => window.removeEventListener(CASE_DRAFT_EVENT, handler);
}

// ---------- Saved Clinical Case Records ----------

export function getSavedClinicalRecords(): SavedClinicalRecord[] {
  try {
    const raw = localStorage.getItem(SAVED_CLINICAL_RECORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedClinicalRecords(
  records: SavedClinicalRecord[]
): SavedClinicalRecord[] {
  const sliced = records.slice(0, 60);
  try {
    localStorage.setItem(SAVED_CLINICAL_RECORDS_KEY, JSON.stringify(sliced));
  } catch {
    // ignore quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SAVED_RECORDS_EVENT, { detail: sliced }));
  }
  return sliced;
}

export function saveCurrentClinicalCase(): {
  record: SavedClinicalRecord;
  records: SavedClinicalRecord[];
} {
  const draft = getClinicalCaseDraft();
  const now = Date.now();
  const dateLabel = new Date(now).toISOString().slice(0, 10);
  const autoTitle =
    draft.title.trim() ||
    (draft.formulas.length > 0
      ? `${draft.formulas.map(f => f.name).slice(0, 2).join(' 合 ')} · ${dateLabel}`
      : `临证合参案笺 · ${dateLabel}`);

  const record: SavedClinicalRecord = {
    ...draft,
    title: autoTitle,
    id: `case-rec-${now}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: now,
    updatedAt: now,
  };
  const existing = getSavedClinicalRecords();
  const records = persistSavedClinicalRecords([record, ...existing]);
  return { record, records };
}

export function deleteSavedClinicalRecord(id: string): SavedClinicalRecord[] {
  const existing = getSavedClinicalRecords();
  return persistSavedClinicalRecords(existing.filter(r => r.id !== id));
}

export function loadSavedClinicalRecordToDraft(id: string): ClinicalCaseDraft | null {
  const found = getSavedClinicalRecords().find(r => r.id === id);
  if (!found) return null;
  return persistClinicalCaseDraft({
    title: found.title,
    chiefComplaint: found.chiefComplaint,
    findings: found.findings,
    formulas: found.formulas,
    herbs: found.herbs,
    acupoints: found.acupoints,
    notes: found.notes,
    updatedAt: Date.now(),
  });
}

export function subscribeSavedClinicalRecords(
  listener: (records: SavedClinicalRecord[]) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<SavedClinicalRecord[]>;
    listener(Array.isArray(custom.detail) ? custom.detail : getSavedClinicalRecords());
  };
  window.addEventListener(SAVED_RECORDS_EVENT, handler);
  return () => window.removeEventListener(SAVED_RECORDS_EVENT, handler);
}

// ---------- Handoff to Dosage Abacus ----------

export function queueCaseHerbsForDosageAbacus(draft: ClinicalCaseDraft): void {
  if (draft.herbs.length === 0) return;
  const payload: DosageHandoffPayload = {
    title: draft.title || draft.formulas.map(f => f.name).join(' + ') || '临证案笺合方',
    notes: [
      draft.chiefComplaint ? `主诉：${draft.chiefComplaint}` : '',
      draft.findings.length > 0
        ? `四诊：${draft.findings.map(f => f.title).join('、')}`
        : '',
      draft.notes || '',
    ]
      .filter(Boolean)
      .join('；'),
    herbs: draft.herbs.map(h => ({
      herb: h.displayHerb,
      grams: h.grams,
      prep: h.prep,
      sourceTag: h.sources.join(' / '),
    })),
    createdAt: Date.now(),
  };
  try {
    localStorage.setItem(DOSAGE_HANDOFF_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

export function consumeQueuedDosageHandoff(): DosageHandoffPayload | null {
  try {
    const raw = localStorage.getItem(DOSAGE_HANDOFF_KEY);
    if (!raw) return null;
    localStorage.removeItem(DOSAGE_HANDOFF_KEY);
    const parsed = JSON.parse(raw) as DosageHandoffPayload;
    if (!parsed || !Array.isArray(parsed.herbs) || parsed.herbs.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
