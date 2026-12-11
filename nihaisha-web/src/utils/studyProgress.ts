import { TabId, recordRecentStudyItem } from './navigation';

export interface SavedBookmark {
  key: string;
  tab: TabId;
  itemId: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  savedAt: number;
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

export interface StudyBackupPayload {
  version: 1;
  exportedAt: string;
  bookmarks: SavedBookmark[];
  bookProgress: Record<string, BookReadingProgress>;
  recentStudy: unknown[];
  readerNote: string;
  chapterNotes?: Record<string, ChapterMarginaliaNote>;
  customFlashcards?: CustomFlashcard[];
  caseDrillMap?: Record<string, CaseDrillStatus>;
  masteredCards: unknown[];
  healthHistory: unknown[];
}

const BOOKMARKS_KEY = 'nihaixia_bookmarks_v1';
const BOOK_PROGRESS_KEY = 'nihaixia_book_progress_v1';
const RECENT_STUDY_KEY = 'nihaixia_recent_study_v1';
const READER_NOTE_KEY = 'nihaixia_reader_note';
const CHAPTER_NOTES_KEY = 'nihaixia_chapter_notes_v1';
const CUSTOM_FLASHCARDS_KEY = 'nihaixia_custom_flashcards_v1';
const CASE_DRILL_KEY = 'nihaixia_case_drill_v1';
const MASTERED_CARDS_KEY = 'nihaixia_mastered_cards';
const HEALTH_HISTORY_KEY = 'nihaixia_health_history';
const BOOKMARKS_EVENT = 'nihaixia-bookmarks-updated';
const CHAPTER_NOTES_EVENT = 'nihaixia-chapter-notes-updated';
const CUSTOM_FLASHCARDS_EVENT = 'nihaixia-custom-flashcards-updated';

export function buildBookmarkKey(tab: TabId, itemId: string): string {
  return `${tab}::${itemId}`;
}

export function getBookmarks(): SavedBookmark[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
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
    : [{ ...item, key, savedAt: Date.now() }, ...existing].slice(0, 80);

  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(BOOKMARKS_EVENT, { detail: next }));
  }

  return { saved: !exists, bookmarks: next };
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

export function getStudyBackupStats() {
  const bookmarks = getBookmarks();
  const bookProgress = getAllBookProgress();
  const masteredCards = safeParseArray(MASTERED_CARDS_KEY);
  const healthHistory = safeParseArray(HEALTH_HISTORY_KEY);
  const chapterNotes = getAllChapterNotes();
  const customFlashcards = getCustomFlashcards();
  const caseDrillMap = getCaseDrillMap();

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
    healthRecordsCount: healthHistory.length,
    readerNoteLength,
    chapterNotesCount: Object.keys(chapterNotes).length,
    customFlashcardsCount: customFlashcards.length,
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
    caseDrillMap: getCaseDrillMap(),
    masteredCards: safeParseArray(MASTERED_CARDS_KEY),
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
      (parsed.caseDrillMap && typeof parsed.caseDrillMap === 'object') ||
      Array.isArray(parsed.masteredCards) ||
      Array.isArray(parsed.healthHistory) ||
      Array.isArray(parsed.recentStudy);

    if (!hasRecognizedField) {
      return { ok: false, message: '未检测到可识别的研习数据字段，请检查文件内容。' };
    }

    if (Array.isArray(parsed.bookmarks)) {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(parsed.bookmarks.slice(0, 80)));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(BOOKMARKS_EVENT, { detail: parsed.bookmarks.slice(0, 80) }));
      }
    }

    if (parsed.bookProgress && typeof parsed.bookProgress === 'object') {
      localStorage.setItem(BOOK_PROGRESS_KEY, JSON.stringify(parsed.bookProgress));
    }

    if (Array.isArray(parsed.recentStudy)) {
      const sliced = parsed.recentStudy.slice(0, 6);
      localStorage.setItem(RECENT_STUDY_KEY, JSON.stringify(sliced));
      if (sliced.length > 0 && typeof sliced[0] === 'object' && sliced[0] !== null) {
        const first = sliced[0] as { tab?: TabId; itemId?: string; title?: string; subtitle?: string; categoryLabel?: string };
        if (first.tab && first.title) {
          recordRecentStudyItem({
            tab: first.tab,
            itemId: first.itemId,
            title: first.title,
            subtitle: first.subtitle || '',
            categoryLabel: first.categoryLabel || '研习记录',
          });
        }
      }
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

    if (parsed.caseDrillMap && typeof parsed.caseDrillMap === 'object' && !Array.isArray(parsed.caseDrillMap)) {
      localStorage.setItem(CASE_DRILL_KEY, JSON.stringify(parsed.caseDrillMap));
    }

    if (Array.isArray(parsed.masteredCards)) {
      localStorage.setItem(MASTERED_CARDS_KEY, JSON.stringify(parsed.masteredCards));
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
