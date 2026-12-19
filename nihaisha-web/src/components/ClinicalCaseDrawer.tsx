import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  ClipboardList,
  ShieldAlert,
  Scale,
  Save,
  Printer,
  Trash2,
  Plus,
  RotateCcw,
  ArrowUpRight,
  Check,
  Stethoscope,
  FlaskConical,
  Crosshair,
  Archive,
} from 'lucide-react';
import {
  ClinicalCaseDraft,
  SavedClinicalRecord,
  CASE_DECOCTION_PREPS,
  CaseDecoctionPrep,
  getClinicalCaseDraft,
  getClinicalCaseDraftCount,
  updateClinicalCaseDraft,
  clearClinicalCaseDraft,
  removeFindingFromCase,
  removeFormulaFromCase,
  pinHerbToCase,
  updateCaseHerb,
  removeCaseHerb,
  removeAcupointFromCase,
  subscribeClinicalCaseDraft,
  getSavedClinicalRecords,
  saveCurrentClinicalCase,
  deleteSavedClinicalRecord,
  loadSavedClinicalRecordToDraft,
  subscribeSavedClinicalRecords,
  queueCaseHerbsForDosageAbacus,
} from '../utils/clinicalCaseSession';
import { checkHerbConflicts } from '../utils/herbSafetyEngine';
import { useBodyScrollLock } from '../utils/useBodyScrollLock';
import { TabId } from '../utils/navigation';
import type { ReferenceTarget } from './ReferenceDrawer';
import { HerbPharmacologyTooltip } from './HerbPharmacologyTooltip';
import { ExportCardModal } from './ExportCardModal';

interface ClinicalCaseDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: TabId, itemId?: string) => void;
  onOpenReference: (target: ReferenceTarget) => void;
  onOpenSafetyModal: () => void;
}

const FINDING_CATEGORY_LABEL: Record<string, string> = {
  pulse: '脉象',
  abdomen: '腹诊',
  tender: '压痛',
  symptom: '主症',
  xiangfa: '望诊',
};

function formatCaseExportContent(record: ClinicalCaseDraft): string {
  const lines: string[] = [];
  if (record.chiefComplaint.trim()) {
    lines.push(`【主诉与病机】\n${record.chiefComplaint.trim()}`);
  }
  if (record.findings.length > 0) {
    lines.push(
      `【四诊脉腹与压痛所见】\n${record.findings
        .map(f => `· [${FINDING_CATEGORY_LABEL[f.category] || '诊察'}] ${f.title}：${f.summary}`)
        .join('\n')}`
    );
  }
  if (record.formulas.length > 0) {
    lines.push(
      `【拟用经方】\n${record.formulas.map(f => `· ${f.name}`).join('\n')}`
    );
  }
  if (record.herbs.length > 0) {
    const totalGrams = record.herbs.reduce((acc, h) => acc + h.grams, 0);
    lines.push(
      `【合并药味与煎法（共 ${record.herbs.length} 味 · 总计 ${totalGrams}g）】\n${record.herbs
        .map(h => `· ${h.displayHerb} ${h.grams}g（${h.prep}）`)
        .join('\n')}`
    );
  }
  if (record.acupoints.length > 0) {
    lines.push(
      `【针药合参配穴】\n${record.acupoints
        .map(a => `· ${a.name}${a.meridian ? `（${a.meridian}）` : ''}${a.methodNote ? ` — ${a.methodNote}` : ''}`)
        .join('\n')}`
    );
  }
  if (record.notes.trim()) {
    lines.push(`【临证按语】\n${record.notes.trim()}`);
  }
  return lines.join('\n\n') || '（案笺尚无记录内容）';
}

export const ClinicalCaseDrawer: React.FC<ClinicalCaseDrawerProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenReference,
  onOpenSafetyModal,
}) => {
  useBodyScrollLock(isOpen);

  const [draft, setDraft] = useState<ClinicalCaseDraft>(() => getClinicalCaseDraft());
  const [savedRecords, setSavedRecords] = useState<SavedClinicalRecord[]>(() =>
    getSavedClinicalRecords()
  );
  const [drawerTab, setDrawerTab] = useState<'draft' | 'saved'>('draft');
  const [newHerbName, setNewHerbName] = useState('');
  const [newHerbGrams, setNewHerbGrams] = useState('9');
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [exportRecord, setExportRecord] = useState<ClinicalCaseDraft | null>(null);

  useEffect(() => {
    const u1 = subscribeClinicalCaseDraft(setDraft);
    const u2 = subscribeSavedClinicalRecords(setSavedRecords);
    return () => {
      u1();
      u2();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setConfirmClear(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !exportRecord) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, exportRecord]);

  const conflicts = useMemo(
    () => checkHerbConflicts(draft.herbs.map(h => h.displayHerb)),
    [draft.herbs]
  );

  const totalGrams = useMemo(
    () => draft.herbs.reduce((sum, h) => sum + h.grams, 0),
    [draft.herbs]
  );

  const itemCount = getClinicalCaseDraftCount(draft);

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => setStatusNotice(null), 2600);
  };

  const handleAddHerb = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newHerbName.trim();
    if (!cleaned) return;
    const grams = Math.max(1, Math.min(250, Number(newHerbGrams) || 9));
    pinHerbToCase(cleaned, grams, '临证加味');
    setNewHerbName('');
    setNewHerbGrams('9');
  };

  const handleSaveCase = () => {
    if (itemCount === 0 && !draft.chiefComplaint.trim() && !draft.notes.trim()) {
      showNotice('请先纳入脉腹所见、经方或配穴后再归档');
      return;
    }
    const { record } = saveCurrentClinicalCase();
    showNotice(`已归档「${record.title}」至本地案笺库`);
  };

  const handleSendToDosage = () => {
    if (draft.herbs.length === 0) {
      showNotice('当前案笺尚未包含药味，请先纳入经方或单味药');
      return;
    }
    queueCaseHerbsForDosageAbacus(draft);
    onClose();
    onNavigate('converter', 'compound');
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex justify-end bg-black/45"
        role="dialog"
        aria-modal="true"
        aria-label="临证合参案笺工作台"
        onClick={e => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="w-full max-w-2xl h-full bg-[var(--card-bg)] border-l border-[var(--card-border)] flex flex-col shadow-2xl">
          {/* Top Header */}
          <div className="px-5 py-4 border-b border-[var(--card-border)] bg-[var(--bg-surface-soft)] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">临证案笺</span>
                <h2 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] truncate">
                  跨卷合参工作台
                </h2>
              </div>
              <p className="text-xs font-serif text-[var(--text-subtle)] mt-1">
                诊法所见 · 选方并药 · 十八反监测 · 药理引证 · 针药合参一笺贯通
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭临证案笺"
              className="p-2 border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mode Tabs */}
          <div className="px-5 pt-3 border-b border-[var(--card-border)] bg-[var(--card-bg)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setDrawerTab('draft')}
                className={`pb-2.5 text-xs sm:text-sm font-serif font-bold border-b-2 transition-colors whitespace-nowrap ${
                  drawerTab === 'draft'
                    ? 'border-[var(--accent)] text-[var(--text-main)]'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                当前合参草稿 ({itemCount})
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('saved')}
                className={`pb-2.5 text-xs sm:text-sm font-serif font-bold border-b-2 transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                  drawerTab === 'saved'
                    ? 'border-[var(--accent)] text-[var(--text-main)]'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                <Archive className="w-3.5 h-3.5" />
                <span>已归档案笺 ({savedRecords.length})</span>
              </button>
            </div>
            {statusNotice && (
              <span className="text-xs font-serif font-bold text-[var(--jade)] inline-flex items-center gap-1 pb-2">
                <Check className="w-3.5 h-3.5" />
                <span>{statusNotice}</span>
              </span>
            )}
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
            {drawerTab === 'draft' ? (
              <>
                {/* Live 18/19 Safety Banner */}
                {conflicts.length > 0 && (
                  <div className="p-3.5 border border-[var(--accent)] bg-[var(--accent-light)] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-serif font-bold text-[var(--accent)]">
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                        <span>实时配伍禁忌提示：检出 {conflicts.length} 处传统禁忌组合</span>
                      </div>
                      <button
                        type="button"
                        onClick={onOpenSafetyModal}
                        className="text-[11px] font-serif font-bold text-[var(--accent)] underline underline-offset-4 whitespace-nowrap"
                      >
                        核查仲景例外
                      </button>
                    </div>
                    <div className="space-y-1">
                      {conflicts.map(c => (
                        <div key={c.id} className="text-xs font-serif text-[var(--text-main)]">
                          · [{c.category}] {c.herbA} 与 {c.herbB}：{c.explanation}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Title & Chief Complaint */}
                <section className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-serif font-bold text-[var(--text-subtle)] mb-1">
                        案笺标题
                      </label>
                      <input
                        type="text"
                        value={draft.title}
                        onChange={e => updateClinicalCaseDraft({ title: e.target.value })}
                        placeholder="如：太阳少阳合病 · 柴胡桂枝案"
                        className="w-full px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs sm:text-sm font-serif text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-serif font-bold text-[var(--text-subtle)] mb-1">
                        主诉与核心症状
                      </label>
                      <input
                        type="text"
                        value={draft.chiefComplaint}
                        onChange={e => updateClinicalCaseDraft({ chiefComplaint: e.target.value })}
                        placeholder="如：往来寒热、胸胁苦满、凌晨1-3点醒"
                        className="w-full px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs sm:text-sm font-serif text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                  </div>
                </section>

                {/* 1. Findings */}
                <section className="space-y-2.5 pt-2 border-t border-[var(--card-border-subtle)]">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif font-bold text-sm text-[var(--text-main)] inline-flex items-center gap-1.5">
                      <Stethoscope className="w-4 h-4 text-[var(--accent)]" />
                      <span>壹 · 脉腹与压痛所见 ({draft.findings.length})</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate('diagnostics');
                      }}
                      className="text-xs font-serif text-[var(--accent)] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <span>去诊察台添加</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {draft.findings.length === 0 ? (
                    <div className="p-3.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif text-[var(--text-subtle)]">
                      尚未纳入脉象、腹诊或胸椎压痛点。可在「脉诊与腹诊」页点击「加入案笺」自动收集。
                    </div>
                  ) : (
                    <div className="divide-y divide-[var(--card-border-subtle)] border border-[var(--card-border)]">
                      {draft.findings.map(f => (
                        <div
                          key={f.id}
                          className="px-3.5 py-2.5 bg-[var(--card-bg)] flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 text-xs font-serif">
                              <span className="text-[var(--accent)] font-bold shrink-0">
                                {FINDING_CATEGORY_LABEL[f.category] || '诊察'}
                              </span>
                              <span aria-hidden="true" className="text-[var(--card-border)]">·</span>
                              {f.diagnosticRefId ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenReference({ type: 'diagnostic', id: f.diagnosticRefId! })
                                  }
                                  className="font-bold text-[var(--text-main)] hover:text-[var(--accent)] hover:underline text-left"
                                >
                                  {f.title}
                                </button>
                              ) : (
                                <span className="font-bold text-[var(--text-main)]">{f.title}</span>
                              )}
                            </div>
                            <p className="text-xs font-serif text-[var(--text-muted)] mt-1 leading-relaxed">
                              {f.summary}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFindingFromCase(f.id)}
                            aria-label={`移除 ${f.title}`}
                            className="p-1 text-[var(--text-subtle)] hover:text-[var(--accent)] shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* 2. Selected Formulas & Merged Herbs */}
                <section className="space-y-3 pt-2 border-t border-[var(--card-border-subtle)]">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif font-bold text-sm text-[var(--text-main)] inline-flex items-center gap-1.5">
                      <FlaskConical className="w-4 h-4 text-[var(--accent)]" />
                      <span>
                        贰 · 拟用经方与合并药味 ({draft.formulas.length} 方 · {draft.herbs.length} 味 ·{' '}
                        <span className="font-mono tabular-nums">{totalGrams}g</span>)
                      </span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate('matcher');
                      }}
                      className="text-xs font-serif text-[var(--accent)] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <span>去辨证选方</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {draft.formulas.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-xs font-serif">
                      {draft.formulas.map(f => (
                        <div
                          key={`${f.sourceType}-${f.id}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)]"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              onOpenReference({
                                type: f.sourceType === 'hantang' ? 'hantang' : 'formula',
                                id: f.id,
                              })
                            }
                            className="font-bold text-[var(--text-main)] hover:text-[var(--accent)]"
                          >
                            {f.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFormulaFromCase(f.id)}
                            aria-label={`移除 ${f.name}`}
                            className="text-[var(--text-subtle)] hover:text-[var(--accent)]"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {draft.herbs.length === 0 ? (
                    <div className="p-3.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif text-[var(--text-subtle)]">
                      尚未纳入经方或单味药。纳入多个经方时，系统将自动合并重复药味并实时核验十八反十九畏与现代药理引证。
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-[var(--card-border)]">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[var(--bg-surface-soft)] border-b border-[var(--card-border)] text-[var(--text-subtle)] font-serif">
                            <th className="px-3 py-2 font-bold">药味 / 药理引证</th>
                            <th className="px-2.5 py-2 font-bold w-24">克重 (g)</th>
                            <th className="px-2.5 py-2 font-bold w-32">煎法</th>
                            <th className="px-2 py-2 w-8" />
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--card-border-subtle)]">
                          {draft.herbs.map(h => (
                            <tr key={h.baseHerb} className="bg-[var(--card-bg)]">
                              <td className="px-3 py-2 align-middle">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onOpenReference({ type: 'bencao', id: h.baseHerb })
                                    }
                                    className="font-serif font-bold text-[var(--text-main)] hover:text-[var(--accent)] hover:underline"
                                  >
                                    {h.displayHerb}
                                  </button>
                                  <HerbPharmacologyTooltip herbName={h.baseHerb} compact />
                                </div>
                                <div className="text-[11px] font-serif text-[var(--text-subtle)] mt-0.5 truncate max-w-[200px]">
                                  {h.sources.join(' · ')}
                                </div>
                              </td>
                              <td className="px-2.5 py-2 align-middle">
                                <input
                                  type="number"
                                  min={1}
                                  max={250}
                                  value={h.grams}
                                  onChange={e =>
                                    updateCaseHerb(h.baseHerb, {
                                      grams: Number(e.target.value) || 3,
                                    })
                                  }
                                  className="w-16 px-2 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] font-mono tabular-nums text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                                />
                              </td>
                              <td className="px-2.5 py-2 align-middle">
                                <select
                                  value={h.prep}
                                  onChange={e =>
                                    updateCaseHerb(h.baseHerb, {
                                      prep: e.target.value as CaseDecoctionPrep,
                                    })
                                  }
                                  className="w-full px-1.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] font-serif text-[11px] text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                                >
                                  {CASE_DECOCTION_PREPS.map(prep => (
                                    <option key={prep} value={prep}>
                                      {prep}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="px-2 py-2 align-middle text-right">
                                <button
                                  type="button"
                                  onClick={() => removeCaseHerb(h.baseHerb)}
                                  aria-label={`移除 ${h.displayHerb}`}
                                  className="p-1 text-[var(--text-subtle)] hover:text-[var(--accent)]"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Quick Inline Add Single Herb */}
                  <form onSubmit={handleAddHerb} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newHerbName}
                      onChange={e => setNewHerbName(e.target.value)}
                      placeholder="临证加味单药（如：生附子 / 茯苓 / 丹皮）"
                      className="flex-1 px-3 py-1.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif text-[var(--text-main)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)]"
                    />
                    <input
                      type="number"
                      min={1}
                      max={250}
                      value={newHerbGrams}
                      onChange={e => setNewHerbGrams(e.target.value)}
                      aria-label="克重"
                      className="w-16 px-2 py-1.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] font-mono tabular-nums text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>加味</span>
                    </button>
                  </form>
                </section>

                {/* 3. Paired Acupoints */}
                <section className="space-y-2.5 pt-2 border-t border-[var(--card-border-subtle)]">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif font-bold text-sm text-[var(--text-main)] inline-flex items-center gap-1.5">
                      <Crosshair className="w-4 h-4 text-[var(--jade)]" />
                      <span>叁 · 针药合参配穴 ({draft.acupoints.length})</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate('acupuncture', 'pairing');
                      }}
                      className="text-xs font-serif text-[var(--jade)] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <span>去配穴台选穴</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {draft.acupoints.length === 0 ? (
                    <div className="p-3.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif text-[var(--text-subtle)]">
                      尚未纳入配穴。可在「经络与配穴」或朱批浮笺中点击「加入案笺」一键联动。
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {draft.acupoints.map(pt => (
                        <div
                          key={pt.name}
                          className="px-3 py-2 border border-[var(--card-border)] bg-[var(--card-bg)] flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onOpenReference({ type: 'acupoint', id: pt.name })}
                              className="font-serif font-bold text-xs sm:text-sm text-[var(--text-main)] hover:text-[var(--jade)] hover:underline"
                            >
                              {pt.name}
                            </button>
                            <div className="text-[11px] font-serif text-[var(--text-subtle)] mt-0.5 truncate">
                              {[pt.meridian, pt.methodNote].filter(Boolean).join(' · ') || '针灸配穴'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeAcupointFromCase(pt.name)}
                            aria-label={`移除 ${pt.name}`}
                            className="p-1 text-[var(--text-subtle)] hover:text-[var(--accent)] shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* 4. Notes */}
                <section className="space-y-2 pt-2 border-t border-[var(--card-border-subtle)]">
                  <label className="block text-xs font-serif font-bold text-[var(--text-main)]">
                    肆 · 临证按语与病机推演
                  </label>
                  <textarea
                    rows={3}
                    value={draft.notes}
                    onChange={e => updateClinicalCaseDraft({ notes: e.target.value })}
                    placeholder="记录六经传变判断、煎服法叮嘱或复诊观察要点..."
                    className="w-full px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs sm:text-sm font-serif text-[var(--text-main)] placeholder:text-[var(--text-subtle)] leading-relaxed focus:outline-none focus:border-[var(--accent)]"
                  />
                </section>
              </>
            ) : (
              /* Saved Records Archive Tab */
              <div className="space-y-3">
                {savedRecords.length === 0 ? (
                  <div className="p-8 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-center space-y-2">
                    <div className="font-serif font-bold text-sm text-[var(--text-main)]">
                      尚无已归档的临证案笺
                    </div>
                    <p className="text-xs font-serif text-[var(--text-subtle)]">
                      在「当前合参草稿」中整理脉腹诊法、经方与配穴后，点击「归档保存」即可长期保存在本地并纳入 NI-SYNC-V1 同步备份。
                    </p>
                  </div>
                ) : (
                  savedRecords.map(rec => (
                    <div
                      key={rec.id}
                      className="p-4 border border-[var(--card-border)] bg-[var(--card-bg)] space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-serif font-bold text-sm text-[var(--text-main)]">
                            {rec.title}
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-[var(--text-subtle)] mt-0.5">
                            {new Date(rec.createdAt).toLocaleDateString()} · {rec.findings.length} 诊法 ·{' '}
                            {rec.formulas.length} 经方 · {rec.herbs.length} 药味 · {rec.acupoints.length} 穴
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              loadSavedClinicalRecordToDraft(rec.id);
                              setDrawerTab('draft');
                              showNotice('已载入草稿继续编辑');
                            }}
                            className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-[11px] font-serif font-bold text-[var(--text-main)]"
                          >
                            载入草稿
                          </button>
                          <button
                            type="button"
                            onClick={() => setExportRecord(rec)}
                            aria-label="打印此案笺"
                            className="p-1.5 border border-[var(--card-border)] text-[var(--text-muted)] hover:text-[var(--accent)] hover:border-[var(--accent)]"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSavedClinicalRecord(rec.id)}
                            aria-label="删除此案笺"
                            className="p-1.5 border border-[var(--card-border)] text-[var(--text-subtle)] hover:text-[var(--accent)] hover:border-[var(--accent)]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      {rec.chiefComplaint && (
                        <p className="text-xs font-serif text-[var(--text-muted)]">
                          主诉：{rec.chiefComplaint}
                        </p>
                      )}
                      {rec.herbs.length > 0 && (
                        <p className="text-xs font-serif text-[var(--text-subtle)] leading-relaxed">
                          药味：{rec.herbs.map(h => `${h.displayHerb}${h.grams}g`).join('、')}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Sticky Footer Actions */}
          {drawerTab === 'draft' && (
            <div className="px-5 py-3.5 border-t border-[var(--card-border)] bg-[var(--bg-surface-soft)] flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleSendToDosage}
                  disabled={draft.herbs.length === 0}
                  className="px-3.5 py-2 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] disabled:opacity-45 text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>送入剂量合方算盘</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveCase}
                  className="px-3 py-2 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--jade)] hover:text-[var(--jade)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>归档保存</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExportRecord(draft)}
                  className="px-3 py-2 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>宣纸笺打印</span>
                </button>
              </div>

              {confirmClear ? (
                <div className="inline-flex items-center gap-1.5 text-xs font-serif">
                  <span className="text-[var(--accent)] font-bold">确认清空？</span>
                  <button
                    type="button"
                    onClick={() => {
                      clearClinicalCaseDraft();
                      setConfirmClear(false);
                      showNotice('已清空当前案笺草稿');
                    }}
                    className="px-2 py-1 bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold"
                  >
                    确认
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-2 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)]"
                  >
                    取消
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  disabled={itemCount === 0 && !draft.title && !draft.chiefComplaint && !draft.notes}
                  className="px-2.5 py-2 text-xs font-serif text-[var(--text-subtle)] hover:text-[var(--accent)] disabled:opacity-40 inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>清空草稿</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {exportRecord && (
        <ExportCardModal
          isOpen={Boolean(exportRecord)}
          onClose={() => setExportRecord(null)}
          title={exportRecord.title || '临证合参案笺'}
          subtitle={exportRecord.chiefComplaint || '人纪经方与针灸合参记录'}
          source="倪海厦经方书房 · 临证案笺工作台"
          content={formatCaseExportContent(exportRecord)}
          tags={exportRecord.formulas.map(f => f.name).slice(0, 4)}
        />
      )}
    </>
  );
};

interface ClinicalCaseDockButtonProps {
  onOpen: () => void;
}

export const ClinicalCaseDockButton: React.FC<ClinicalCaseDockButtonProps> = ({ onOpen }) => {
  const [draft, setDraft] = useState<ClinicalCaseDraft>(() => getClinicalCaseDraft());

  useEffect(() => {
    return subscribeClinicalCaseDraft(setDraft);
  }, []);

  const count = getClinicalCaseDraftCount(draft);
  const conflictCount = useMemo(
    () => checkHerbConflicts(draft.herbs.map(h => h.displayHerb)).length,
    [draft.herbs]
  );

  if (count === 0) return null;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="打开当前临证案笺"
      className="fixed bottom-4 right-4 z-40 px-3.5 py-2.5 border border-[var(--accent)] bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-main)] shadow-lg hidden md:inline-flex items-center gap-2.5 transition-colors"
    >
      <ClipboardList className="w-4 h-4 text-[var(--accent)] shrink-0" />
      <span className="font-serif font-bold text-xs whitespace-nowrap">
        当前案笺
      </span>
      <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)] whitespace-nowrap">
        {draft.findings.length}诊 · {draft.formulas.length}方 · {draft.herbs.length}药 · {draft.acupoints.length}穴
      </span>
      {conflictCount > 0 && (
        <span className="text-[11px] font-serif font-bold text-[var(--accent)] whitespace-nowrap">
          禁忌{conflictCount}
        </span>
      )}
    </button>
  );
};
