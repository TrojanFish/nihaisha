import { TabId, RecentStudyItem, replaceRecentStudyItems } from './navigation';

export const PRESET_ARCHIVE_TAGS = [
  '经方重点',
  '临床实战',
  '脉证鉴别',
  '必背条文',
  '针灸要穴',
  '待深研',
] as const;

export interface SavedBookmark {
  key: string;
  tab: TabId;
  itemId: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  savedAt: number;
  tags?: string[];
}

export interface BookReadingProgress {
  bookId: string;
  bookTitle: string;
  readMode: 'curated' | 'full';
  chapterId?: string;
  sectionIdx?: number;
  chapterTitle: string;
  updatedAt: number;
}

export interface ChapterMarginaliaNote {
  key: string;
  bookId: string;
  bookTitle: string;
  readMode: 'curated' | 'full';
  chapterId?: string;
  sectionIdx?: number;
  chapterTitle: string;
  content: string;
  updatedAt: number;
}

export interface CustomFlashcard {
  id: string;
  frontTitle: string;
  frontSubtitle: string;
  frontContent: string;
  backTitle: string;
  backAnalysis: string;
  niInsights: string;
  tags: string[];
  sourceKey?: string;
  createdAt: number;
}

export type CaseDrillStatus = 'mastered' | 'review';

export type SrsGrade = 1 | 2 | 3 | 4; // 1: 重来(Again), 2: 困难(Hard), 3: 良好(Good), 4: 轻松(Easy)

export interface FlashcardSrsState {
  cardId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueAt: number;
  lastReviewedAt: number;
  lapses: number;
}

export type StudyActivityLog = Record<string, number>; // YYYY-MM-DD -> count

export interface SavedPrescriptionHerb {
  herb: string;
  grams: number;
  prep: string;
  sourceTag: string;
}

export interface SavedPrescription {
  id: string;
  name: string;
  herbs: SavedPrescriptionHerb[];
  notes: string;
  updatedAt: number;
}

export interface DivinationRecord {
  id: string;
  question: string;
  method: 'coins' | 'meihua_time' | 'meihua_num';
  sourceLabel: string;
  baseHexNum: number;
  baseHexName: string;
  changedHexName?: string;
  movingYaos: number[];
  verdictSummary?: string;
  createdAt: number;
}

export interface StudyBackupPayload {
  version: 1;
  exportedAt: string;
  bookmarks: SavedBookmark[];
  bookProgress: Record<string, BookReadingProgress>;
  recentStudy: unknown[];
  readerNote: string;
  chapterNotes?: Record<string, ChapterMarginaliaNote>;
  customFlashcards?: CustomFlashcard[];
  savedPrescriptions?: SavedPrescription[];
  divinationRecords?: DivinationRecord[];
  caseDrillMap?: Record<string, CaseDrillStatus>;
  masteredCards: unknown[];
  flashcardSrs?: Record<string, FlashcardSrsState>;
  studyActivity?: StudyActivityLog;
  healthHistory: unknown[];
}

const BOOKMARKS_KEY = 'nihaixia_bookmarks_v1';
const BOOK_PROGRESS_KEY = 'nihaixia_book_progress_v1';
const RECENT_STUDY_KEY = 'nihaixia_recent_study_v1';
const READER_NOTE_KEY = 'nihaixia_reader_note';
const CHAPTER_NOTES_KEY = 'nihaixia_chapter_notes_v1';
const CUSTOM_FLASHCARDS_KEY = 'nihaixia_custom_flashcards_v1';
const SAVED_PRESCRIPTIONS_KEY = 'nihaixia_saved_prescriptions_v1';
const DIVINATION_RECORDS_KEY = 'nihaixia_divination_records_v1';
const CASE_DRILL_KEY = 'nihaixia_case_drill_v1';
const MASTERED_CARDS_KEY = 'nihaixia_mastered_cards';
const FLASHCARD_SRS_KEY = 'nihaixia_flashcard_srs_v1';
const STUDY_ACTIVITY_KEY = 'nihaixia_study_activity_v1';
const HEALTH_HISTORY_KEY = 'nihaixia_health_history';
const BOOKMARKS_EVENT = 'nihaixia-bookmarks-updated';
const CHAPTER_NOTES_EVENT = 'nihaixia-chapter-notes-updated';
const CUSTOM_FLASHCARDS_EVENT = 'nihaixia-custom-flashcards-updated';
const SAVED_PRESCRIPTIONS_EVENT = 'nihaixia-saved-prescriptions-updated';
const DIVINATION_RECORDS_EVENT = 'nihaixia-divination-records-updated';
const FLASHCARD_SRS_EVENT = 'nihaixia-flashcard-srs-updated';
const STUDY_ACTIVITY_EVENT = 'nihaixia-study-activity-updated';

export function buildBookmarkKey(tab: TabId, itemId: string): string {
  return `${tab}::${itemId}`;
}

function normalizeTags(tags?: unknown): string[] {
  if (!Array.isArray(tags)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of tags) {
    if (typeof raw !== 'string') continue;
    const cleaned = raw.trim().replace(/^#+/, '').slice(0, 16);
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    out.push(cleaned);
    if (out.length >= 8) break;
  }
  return out;
}

function persistBookmarks(next: SavedBookmark[]): SavedBookmark[] {
  const sliced = next.slice(0, 120);
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(sliced));
  } catch {
    // ignore quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(BOOKMARKS_EVENT, { detail: sliced }));
  }
  return sliced;
}

export function getBookmarks(): SavedBookmark[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(item => ({
      ...item,
      tags: normalizeTags(item?.tags),
    }));
  } catch {
    return [];
  }
}

export function isItemBookmarked(tab: TabId, itemId: string): boolean {
  const key = buildBookmarkKey(tab, itemId);
  return getBookmarks().some(b => b.key === key);
}

export function toggleBookmark(
  item: Omit<SavedBookmark, 'key' | 'savedAt'>
): { saved: boolean; bookmarks: SavedBookmark[] } {
  const key = buildBookmarkKey(item.tab, item.itemId);
  const existing = getBookmarks();
  const exists = existing.some(b => b.key === key);
  const next = exists
    ? existing.filter(b => b.key !== key)
    : [{ ...item, tags: normalizeTags(item.tags), key, savedAt: Date.now() }, ...existing];

  const savedList = persistBookmarks(next);
  return { saved: !exists, bookmarks: savedList };
}

export function updateBookmarkTags(key: string, tags: string[]): SavedBookmark[] {
  const normalized = normalizeTags(tags);
  const next = getBookmarks().map(b =>
    b.key === key ? { ...b, tags: normalized } : b
  );
  return persistBookmarks(next);
}

export function addTagToBookmark(key: string, tag: string): SavedBookmark[] {
  const target = getBookmarks().find(b => b.key === key);
  if (!target) return getBookmarks();
  return updateBookmarkTags(key, [...(target.tags || []), tag]);
}

export function removeTagFromBookmark(key: string, tag: string): SavedBookmark[] {
  const target = getBookmarks().find(b => b.key === key);
  if (!target) return getBookmarks();
  return updateBookmarkTags(
    key,
    (target.tags || []).filter(t => t !== tag)
  );
}

export function subscribeBookmarks(listener: (bookmarks: SavedBookmark[]) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<SavedBookmark[]>;
    listener(Array.isArray(custom.detail) ? custom.detail : getBookmarks());
  };
  window.addEventListener(BOOKMARKS_EVENT, handler);
  return () => window.removeEventListener(BOOKMARKS_EVENT, handler);
}

export function getAllBookProgress(): Record<string, BookReadingProgress> {
  try {
    const raw = localStorage.getItem(BOOK_PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getBookProgress(bookId: string): BookReadingProgress | null {
  const all = getAllBookProgress();
  return all[bookId] || null;
}

export function saveBookProgress(progress: Omit<BookReadingProgress, 'updatedAt'>): void {
  const all = getAllBookProgress();
  all[progress.bookId] = {
    ...progress,
    updatedAt: Date.now(),
  };
  try {
    localStorage.setItem(BOOK_PROGRESS_KEY, JSON.stringify(all));
  } catch {
    // ignore quota errors
  }
}

// --- Per-Book / Per-Chapter Marginalia Notes ---

export function buildChapterNoteKey(
  bookId: string,
  readMode: 'curated' | 'full',
  chapterId?: string,
  sectionIdx?: number
): string {
  return readMode === 'curated'
    ? `${bookId}::curated::${chapterId || '0'}`
    : `${bookId}::full::${sectionIdx ?? 0}`;
}

export function getAllChapterNotes(): Record<string, ChapterMarginaliaNote> {
  try {
    const raw = localStorage.getItem(CHAPTER_NOTES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, ChapterMarginaliaNote>;
      }
    }
    // Graceful one-time read of legacy flat note so no prior user writing is lost
    const legacy = (localStorage.getItem(READER_NOTE_KEY) || '').trim();
    if (legacy) {
      const migratedKey = 'legacy::general';
      return {
        [migratedKey]: {
          key: migratedKey,
          bookId: 'shanghan',
          bookTitle: '往昔读书总笺',
          readMode: 'curated',
          chapterTitle: '旧版随笔归档',
          content: legacy,
          updatedAt: Date.now(),
        },
      };
    }
    return {};
  } catch {
    return {};
  }
}

export function saveChapterNote(
  note: Omit<ChapterMarginaliaNote, 'updatedAt'>
): Record<string, ChapterMarginaliaNote> {
  const all = getAllChapterNotes();
  const trimmed = note.content.trim();
  if (!trimmed) {
    delete all[note.key];
  } else {
    all[note.key] = {
      ...note,
      content: note.content,
      updatedAt: Date.now(),
    };
  }
  try {
    localStorage.setItem(CHAPTER_NOTES_KEY, JSON.stringify(all));
  } catch {
    // ignore quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CHAPTER_NOTES_EVENT, { detail: all }));
  }
  return all;
}

export function deleteChapterNote(key: string): Record<string, ChapterMarginaliaNote> {
  const all = getAllChapterNotes();
  delete all[key];
  try {
    localStorage.setItem(CHAPTER_NOTES_KEY, JSON.stringify(all));
    if (key === 'legacy::general') {
      localStorage.removeItem(READER_NOTE_KEY);
    }
  } catch {
    // ignore quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CHAPTER_NOTES_EVENT, { detail: all }));
  }
  return all;
}

export function subscribeChapterNotes(
  listener: (notes: Record<string, ChapterMarginaliaNote>) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<Record<string, ChapterMarginaliaNote>>;
    listener(custom.detail && typeof custom.detail === 'object' ? custom.detail : getAllChapterNotes());
  };
  window.addEventListener(CHAPTER_NOTES_EVENT, handler);
  return () => window.removeEventListener(CHAPTER_NOTES_EVENT, handler);
}

// --- Custom Flashcards (generated from Reader Marginalia) ---

export function getCustomFlashcards(): CustomFlashcard[] {
  try {
    const raw = localStorage.getItem(CUSTOM_FLASHCARDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CustomFlashcard[]) : [];
  } catch {
    return [];
  }
}

export function addCustomFlashcard(
  card: Omit<CustomFlashcard, 'id' | 'createdAt'>
): { card: CustomFlashcard; cards: CustomFlashcard[]; updatedExisting: boolean } {
  const existing = getCustomFlashcards();
  const matchIdx = card.sourceKey
    ? existing.findIndex(c => c.sourceKey === card.sourceKey)
    : -1;
  const now = Date.now();
  let savedCard: CustomFlashcard;
  let next: CustomFlashcard[];

  if (matchIdx >= 0) {
    savedCard = { ...existing[matchIdx], ...card, createdAt: now };
    next = [savedCard, ...existing.filter((_, i) => i !== matchIdx)];
  } else {
    savedCard = {
      ...card,
      id: `note-card-${now}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
    };
    next = [savedCard, ...existing].slice(0, 120);
  }

  try {
    localStorage.setItem(CUSTOM_FLASHCARDS_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CUSTOM_FLASHCARDS_EVENT, { detail: next }));
  }
  return { card: savedCard, cards: next, updatedExisting: matchIdx >= 0 };
}

export function deleteCustomFlashcard(id: string): CustomFlashcard[] {
  const next = getCustomFlashcards().filter(c => c.id !== id);
  try {
    localStorage.setItem(CUSTOM_FLASHCARDS_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CUSTOM_FLASHCARDS_EVENT, { detail: next }));
  }
  return next;
}

export function subscribeCustomFlashcards(
  listener: (cards: CustomFlashcard[]) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<CustomFlashcard[]>;
    listener(Array.isArray(custom.detail) ? custom.detail : getCustomFlashcards());
  };
  window.addEventListener(CUSTOM_FLASHCARDS_EVENT, handler);
  return () => window.removeEventListener(CUSTOM_FLASHCARDS_EVENT, handler);
}

// --- Personal Compound Prescriptions (个人验方集) ---

export function getSavedPrescriptions(): SavedPrescription[] {
  try {
    const raw = localStorage.getItem(SAVED_PRESCRIPTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedPrescription[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomPrescription(
  input: Omit<SavedPrescription, 'id' | 'updatedAt'> & { id?: string }
): { item: SavedPrescription; list: SavedPrescription[] } {
  const existing = getSavedPrescriptions();
  const now = Date.now();
  const cleanName = input.name.trim() || `未命名验方 · ${new Date(now).toLocaleDateString('zh-CN')}`;
  const cleanHerbs = input.herbs
    .filter(h => h && h.herb.trim().length > 0 && Number.isFinite(h.grams) && h.grams > 0)
    .map(h => ({
      herb: h.herb.trim(),
      grams: Math.round(h.grams * 10) / 10,
      prep: h.prep || '常规',
      sourceTag: h.sourceTag || '自定',
    }));

  const matchIdx = input.id
    ? existing.findIndex(p => p.id === input.id)
    : existing.findIndex(p => p.name === cleanName);

  const savedItem: SavedPrescription = {
    id:
      matchIdx >= 0
        ? existing[matchIdx].id
        : input.id || `rx-${now}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    herbs: cleanHerbs,
    notes: input.notes.trim(),
    updatedAt: now,
  };

  const next =
    matchIdx >= 0
      ? [savedItem, ...existing.filter((_, i) => i !== matchIdx)]
      : [savedItem, ...existing].slice(0, 60);

  try {
    localStorage.setItem(SAVED_PRESCRIPTIONS_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SAVED_PRESCRIPTIONS_EVENT, { detail: next }));
  }
  return { item: savedItem, list: next };
}

export function deleteSavedPrescription(id: string): SavedPrescription[] {
  const next = getSavedPrescriptions().filter(p => p.id !== id);
  try {
    localStorage.setItem(SAVED_PRESCRIPTIONS_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SAVED_PRESCRIPTIONS_EVENT, { detail: next }));
  }
  return next;
}

export function subscribeSavedPrescriptions(
  listener: (list: SavedPrescription[]) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<SavedPrescription[]>;
    listener(Array.isArray(custom.detail) ? custom.detail : getSavedPrescriptions());
  };
  window.addEventListener(SAVED_PRESCRIPTIONS_EVENT, handler);
  return () => window.removeEventListener(SAVED_PRESCRIPTIONS_EVENT, handler);
}

// --- I-Ching Divination History Records (易经占例档案簿) ---

export function getDivinationRecords(): DivinationRecord[] {
  try {
    const raw = localStorage.getItem(DIVINATION_RECORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DivinationRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveDivinationRecord(
  input: Omit<DivinationRecord, 'id' | 'createdAt'>
): { record: DivinationRecord; list: DivinationRecord[] } {
  const existing = getDivinationRecords();
  const now = Date.now();
  const record: DivinationRecord = {
    ...input,
    id: `div-${now}-${Math.random().toString(36).slice(2, 6)}`,
    question: input.question.trim() || '静心自占 · 观象明理',
    createdAt: now,
  };
  const next = [record, ...existing].slice(0, 40);
  try {
    localStorage.setItem(DIVINATION_RECORDS_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(DIVINATION_RECORDS_EVENT, { detail: next }));
  }
  return { record, list: next };
}

export function deleteDivinationRecord(id: string): DivinationRecord[] {
  const next = getDivinationRecords().filter(r => r.id !== id);
  try {
    localStorage.setItem(DIVINATION_RECORDS_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(DIVINATION_RECORDS_EVENT, { detail: next }));
  }
  return next;
}

export function subscribeDivinationRecords(
  listener: (list: DivinationRecord[]) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<DivinationRecord[]>;
    listener(Array.isArray(custom.detail) ? custom.detail : getDivinationRecords());
  };
  window.addEventListener(DIVINATION_RECORDS_EVENT, handler);
  return () => window.removeEventListener(DIVINATION_RECORDS_EVENT, handler);
}

// --- Clinical Case Blind-Prescription Drill Status ---

export function getCaseDrillMap(): Record<string, CaseDrillStatus> {
  try {
    const raw = localStorage.getItem(CASE_DRILL_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, CaseDrillStatus>)
      : {};
  } catch {
    return {};
  }
}

export function setCaseDrillStatus(
  caseKey: string,
  status: CaseDrillStatus | null
): Record<string, CaseDrillStatus> {
  const all = getCaseDrillMap();
  if (status === null) {
    delete all[caseKey];
  } else {
    all[caseKey] = status;
  }
  try {
    localStorage.setItem(CASE_DRILL_KEY, JSON.stringify(all));
  } catch {
    // ignore quota errors
  }
  return all;
}

export function getMasteredCardIds(): string[] {
  return safeParseArray(MASTERED_CARDS_KEY).filter((x): x is string => typeof x === 'string');
}

function safeParseArray(key: string): unknown[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getStudyActivityLog(): StudyActivityLog {
  try {
    const raw = localStorage.getItem(STUDY_ACTIVITY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function recordStudyActivity(amount = 1): StudyActivityLog {
  const log = getStudyActivityLog();
  const key = getLocalDateKey();
  log[key] = (log[key] || 0) + amount;
  // Retain up to 365 most recent days
  const keys = Object.keys(log).sort();
  if (keys.length > 365) {
    for (const oldKey of keys.slice(0, keys.length - 365)) {
      delete log[oldKey];
    }
  }
  try {
    localStorage.setItem(STUDY_ACTIVITY_KEY, JSON.stringify(log));
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(STUDY_ACTIVITY_EVENT, { detail: log }));
  }
  return log;
}

export function subscribeStudyActivity(callback: (log: StudyActivityLog) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback(getStudyActivityLog());
  window.addEventListener(STUDY_ACTIVITY_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(STUDY_ACTIVITY_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

export function getStudyStreak(log: StudyActivityLog = getStudyActivityLog()): {
  currentStreak: number;
  totalReviews: number;
  todayCount: number;
  activeDays: number;
} {
  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const todayCount = log[todayKey] || 0;
  let totalReviews = 0;
  let activeDays = 0;
  for (const val of Object.values(log)) {
    if (typeof val === 'number' && val > 0) {
      totalReviews += val;
      activeDays += 1;
    }
  }

  let streak = 0;
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  // If user hasn't reviewed today yet, allow streak to count from yesterday
  if (!log[getLocalDateKey(cursor)]) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (log[getLocalDateKey(cursor)] && log[getLocalDateKey(cursor)] > 0) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return { currentStreak: streak, totalReviews, todayCount, activeDays };
}

export function getFlashcardSrsMap(): Record<string, FlashcardSrsState> {
  try {
    const raw = localStorage.getItem(FLASHCARD_SRS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function subscribeFlashcardSrs(
  callback: (map: Record<string, FlashcardSrsState>) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback(getFlashcardSrsMap());
  window.addEventListener(FLASHCARD_SRS_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(FLASHCARD_SRS_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

export function computeSm2NextState(
  cardId: string,
  prev: FlashcardSrsState | undefined,
  grade: SrsGrade,
  now = Date.now()
): FlashcardSrsState {
  const prevEase = prev?.easeFactor ?? 2.5;
  const prevReps = prev?.repetitions ?? 0;
  const prevInterval = prev?.intervalDays ?? 0;
  const prevLapses = prev?.lapses ?? 0;

  let easeFactor = prevEase;
  let repetitions = prevReps;
  let intervalDays = prevInterval;
  let lapses = prevLapses;

  if (grade === 1) {
    // Again: reset repetition, re-queue in 10 minutes
    repetitions = 0;
    intervalDays = 0;
    lapses = prevLapses + 1;
    easeFactor = Math.max(1.3, prevEase - 0.2);
    return {
      cardId,
      easeFactor: Number(easeFactor.toFixed(2)),
      intervalDays: 0,
      repetitions,
      dueAt: now + 10 * 60 * 1000,
      lastReviewedAt: now,
      lapses,
    };
  }

  if (grade === 2) {
    // Hard
    easeFactor = Math.max(1.3, prevEase - 0.15);
    if (prevReps === 0) {
      intervalDays = 1;
      repetitions = 1;
    } else if (prevReps === 1) {
      intervalDays = 3;
      repetitions = 2;
    } else {
      intervalDays = Math.max(2, Math.round(prevInterval * 1.2));
      repetitions = prevReps + 1;
    }
  } else if (grade === 3) {
    // Good (standard SM-2)
    if (prevReps === 0) {
      intervalDays = 1;
    } else if (prevReps === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.max(2, Math.round(prevInterval * easeFactor));
    }
    repetitions = prevReps + 1;
  } else {
    // Easy (grade === 4)
    easeFactor = Math.min(3.0, prevEase + 0.15);
    if (prevReps === 0) {
      intervalDays = 4;
    } else if (prevReps === 1) {
      intervalDays = 10;
    } else {
      intervalDays = Math.max(4, Math.round(prevInterval * easeFactor * 1.3));
    }
    repetitions = prevReps + 1;
  }

  return {
    cardId,
    easeFactor: Number(easeFactor.toFixed(2)),
    intervalDays,
    repetitions,
    dueAt: now + intervalDays * DAY_MS,
    lastReviewedAt: now,
    lapses,
  };
}

export function formatIntervalLabel(intervalDays: number): string {
  if (intervalDays <= 0) return '10分钟后';
  if (intervalDays === 1) return '1天后';
  if (intervalDays < 30) return `${intervalDays}天后`;
  const months = Math.round((intervalDays / 30) * 10) / 10;
  return `${months}月后`;
}

export function previewSm2Intervals(
  cardId: string,
  prev: FlashcardSrsState | undefined
): Record<SrsGrade, string> {
  return {
    1: formatIntervalLabel(computeSm2NextState(cardId, prev, 1).intervalDays),
    2: formatIntervalLabel(computeSm2NextState(cardId, prev, 2).intervalDays),
    3: formatIntervalLabel(computeSm2NextState(cardId, prev, 3).intervalDays),
    4: formatIntervalLabel(computeSm2NextState(cardId, prev, 4).intervalDays),
  };
}

export function isCardDueForReview(
  cardId: string,
  srsMap: Record<string, FlashcardSrsState>,
  now = Date.now()
): boolean {
  const state = srsMap[cardId];
  if (!state) return true; // Never reviewed -> due
  return state.dueAt <= now;
}

export function rateFlashcardSrs(
  cardId: string,
  grade: SrsGrade
): Record<string, FlashcardSrsState> {
  const map = getFlashcardSrsMap();
  const nextState = computeSm2NextState(cardId, map[cardId], grade);
  map[cardId] = nextState;
  try {
    localStorage.setItem(FLASHCARD_SRS_KEY, JSON.stringify(map));
  } catch {}

  // Keep legacy mastered list synchronized (grade >= 3 counts as mastered, grade 1 removes)
  try {
    const mastered = new Set<string>(
      safeParseArray(MASTERED_CARDS_KEY).filter((x): x is string => typeof x === 'string')
    );
    if (grade >= 3) {
      mastered.add(cardId);
    } else if (grade === 1) {
      mastered.delete(cardId);
    }
    localStorage.setItem(MASTERED_CARDS_KEY, JSON.stringify(Array.from(mastered)));
  } catch {}

  recordStudyActivity(1);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(FLASHCARD_SRS_EVENT, { detail: map }));
  }
  return map;
}

export function resetFlashcardSrsForIds(cardIds: string[]): Record<string, FlashcardSrsState> {
  const map = getFlashcardSrsMap();
  for (const id of cardIds) {
    delete map[id];
  }
  try {
    localStorage.setItem(FLASHCARD_SRS_KEY, JSON.stringify(map));
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(FLASHCARD_SRS_EVENT, { detail: map }));
  }
  return map;
}

export function encodeSyncCode(): string {
  const json = JSON.stringify(buildStudyBackup());
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `NI-SYNC-V1::${btoa(binary)}`;
}

export function importSyncCode(rawCode: string): { ok: boolean; message: string } {
  const trimmed = rawCode.trim();
  if (!trimmed) {
    return { ok: false, message: '请先粘贴从其他设备复制的研习口令或 JSON 内容。' };
  }
  if (trimmed.startsWith('{')) {
    return importStudyBackup(trimmed);
  }
  if (!trimmed.startsWith('NI-SYNC-V1::')) {
    return { ok: false, message: '口令格式不正确，请确认完整复制了 NI-SYNC-V1:: 开头的同步口令。' };
  }
  try {
    const b64 = trimmed.slice('NI-SYNC-V1::'.length).replace(/\s+/g, '');
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    return importStudyBackup(json);
  } catch {
    return { ok: false, message: '同步口令解码失败，请确认粘贴完整未被截断。' };
  }
}

export function getStudyBackupStats() {
  const bookmarks = getBookmarks();
  const bookProgress = getAllBookProgress();
  const masteredCards = safeParseArray(MASTERED_CARDS_KEY);
  const healthHistory = safeParseArray(HEALTH_HISTORY_KEY);
  const chapterNotes = getAllChapterNotes();
  const customFlashcards = getCustomFlashcards();
  const savedPrescriptions = getSavedPrescriptions();
  const caseDrillMap = getCaseDrillMap();
  const flashcardSrs = getFlashcardSrsMap();
  const streak = getStudyStreak();

  let readerNoteLength = 0;
  const chapterChars = Object.values(chapterNotes).reduce(
    (sum, item) => sum + (item.content || '').trim().length,
    0
  );
  try {
    const legacyLen = (localStorage.getItem(READER_NOTE_KEY) || '').trim().length;
    readerNoteLength = Math.max(chapterChars, legacyLen);
  } catch {
    readerNoteLength = chapterChars;
  }
  return {
    bookmarksCount: bookmarks.length,
    booksTrackedCount: Object.keys(bookProgress).length,
    masteredCardsCount: masteredCards.length,
    srsReviewedCount: Object.keys(flashcardSrs).length,
    studyStreakDays: streak.currentStreak,
    healthRecordsCount: healthHistory.length,
    readerNoteLength,
    chapterNotesCount: Object.keys(chapterNotes).length,
    customFlashcardsCount: customFlashcards.length,
    savedPrescriptionsCount: savedPrescriptions.length,
    caseDrilledCount: Object.keys(caseDrillMap).length,
  };
}

export function buildStudyBackup(): StudyBackupPayload {
  let readerNote = '';
  try {
    readerNote = localStorage.getItem(READER_NOTE_KEY) || '';
  } catch {
    readerNote = '';
  }

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    bookmarks: getBookmarks(),
    bookProgress: getAllBookProgress(),
    recentStudy: safeParseArray(RECENT_STUDY_KEY),
    readerNote,
    chapterNotes: getAllChapterNotes(),
    customFlashcards: getCustomFlashcards(),
    savedPrescriptions: getSavedPrescriptions(),
    divinationRecords: getDivinationRecords(),
    caseDrillMap: getCaseDrillMap(),
    masteredCards: safeParseArray(MASTERED_CARDS_KEY),
    flashcardSrs: getFlashcardSrsMap(),
    studyActivity: getStudyActivityLog(),
    healthHistory: safeParseArray(HEALTH_HISTORY_KEY),
  };
}

export function importStudyBackup(rawJson: string): {
  ok: boolean;
  message: string;
} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<StudyBackupPayload>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, message: '备份文件格式无效，请选择本系统导出的 JSON 文件。' };
    }

    const hasRecognizedField =
      Array.isArray(parsed.bookmarks) ||
      (parsed.bookProgress && typeof parsed.bookProgress === 'object') ||
      typeof parsed.readerNote === 'string' ||
      (parsed.chapterNotes && typeof parsed.chapterNotes === 'object') ||
      Array.isArray(parsed.customFlashcards) ||
      Array.isArray(parsed.savedPrescriptions) ||
      Array.isArray(parsed.divinationRecords) ||
      (parsed.caseDrillMap && typeof parsed.caseDrillMap === 'object') ||
      Array.isArray(parsed.masteredCards) ||
      Array.isArray(parsed.healthHistory) ||
      Array.isArray(parsed.recentStudy);

    if (!hasRecognizedField) {
      return { ok: false, message: '未检测到可识别的研习数据字段，请检查文件内容。' };
    }

    if (Array.isArray(parsed.bookmarks)) {
      const sanitizedBookmarks: SavedBookmark[] = parsed.bookmarks
        .filter((b): b is SavedBookmark => Boolean(b && typeof b.key === 'string' && typeof b.title === 'string'))
        .map(b => ({
          ...b,
          tags: normalizeTags(b.tags),
        }));
      persistBookmarks(sanitizedBookmarks);
    }

    if (parsed.bookProgress && typeof parsed.bookProgress === 'object') {
      localStorage.setItem(BOOK_PROGRESS_KEY, JSON.stringify(parsed.bookProgress));
    }

    if (Array.isArray(parsed.recentStudy)) {
      replaceRecentStudyItems(parsed.recentStudy as RecentStudyItem[]);
    }

    if (typeof parsed.readerNote === 'string') {
      localStorage.setItem(READER_NOTE_KEY, parsed.readerNote);
    }

    if (parsed.chapterNotes && typeof parsed.chapterNotes === 'object' && !Array.isArray(parsed.chapterNotes)) {
      localStorage.setItem(CHAPTER_NOTES_KEY, JSON.stringify(parsed.chapterNotes));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(CHAPTER_NOTES_EVENT, { detail: parsed.chapterNotes }));
      }
    }

    if (Array.isArray(parsed.customFlashcards)) {
      const slicedCards = parsed.customFlashcards.slice(0, 120);
      localStorage.setItem(CUSTOM_FLASHCARDS_KEY, JSON.stringify(slicedCards));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(CUSTOM_FLASHCARDS_EVENT, { detail: slicedCards }));
      }
    }

    if (Array.isArray(parsed.savedPrescriptions)) {
      const slicedRx = parsed.savedPrescriptions.slice(0, 60);
      localStorage.setItem(SAVED_PRESCRIPTIONS_KEY, JSON.stringify(slicedRx));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(SAVED_PRESCRIPTIONS_EVENT, { detail: slicedRx }));
      }
    }

    if (Array.isArray(parsed.divinationRecords)) {
      const slicedDiv = parsed.divinationRecords.slice(0, 40);
      localStorage.setItem(DIVINATION_RECORDS_KEY, JSON.stringify(slicedDiv));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(DIVINATION_RECORDS_EVENT, { detail: slicedDiv }));
      }
    }

    if (parsed.caseDrillMap && typeof parsed.caseDrillMap === 'object' && !Array.isArray(parsed.caseDrillMap)) {
      localStorage.setItem(CASE_DRILL_KEY, JSON.stringify(parsed.caseDrillMap));
    }

    if (Array.isArray(parsed.masteredCards)) {
      localStorage.setItem(MASTERED_CARDS_KEY, JSON.stringify(parsed.masteredCards));
    }

    if (parsed.flashcardSrs && typeof parsed.flashcardSrs === 'object' && !Array.isArray(parsed.flashcardSrs)) {
      localStorage.setItem(FLASHCARD_SRS_KEY, JSON.stringify(parsed.flashcardSrs));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(FLASHCARD_SRS_EVENT, { detail: parsed.flashcardSrs }));
      }
    }

    if (parsed.studyActivity && typeof parsed.studyActivity === 'object' && !Array.isArray(parsed.studyActivity)) {
      localStorage.setItem(STUDY_ACTIVITY_KEY, JSON.stringify(parsed.studyActivity));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(STUDY_ACTIVITY_EVENT, { detail: parsed.studyActivity }));
      }
    }

    if (Array.isArray(parsed.healthHistory)) {
      localStorage.setItem(HEALTH_HISTORY_KEY, JSON.stringify(parsed.healthHistory));
    }

    const bmCount = Array.isArray(parsed.bookmarks) ? parsed.bookmarks.length : 0;
    const bookCount =
      parsed.bookProgress && typeof parsed.bookProgress === 'object'
        ? Object.keys(parsed.bookProgress).length
        : 0;
    const noteCount =
      parsed.chapterNotes && typeof parsed.chapterNotes === 'object'
        ? Object.keys(parsed.chapterNotes).length
        : 0;
    return {
      ok: true,
      message: `恢复成功：已导入 ${bmCount} 条收藏、${bookCount} 部典籍进度、${noteCount} 篇分卷朱批，以及闪卡、医案考校与健康记录。`,
    };
  } catch {
    return { ok: false, message: 'JSON 解析失败，请确认文件完整未损坏。' };
  }
}
