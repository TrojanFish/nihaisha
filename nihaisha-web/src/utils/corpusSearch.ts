import { booksData } from '../data/books';
import { loadBookCorpus, hasFullCorpus } from '../data/corpusLoader';

export interface CorpusSearchHit {
  uid: string;
  bookId: string;
  bookTitle: string;
  sectionIdx: number;
  sectionTitle: string;
  pageLabel: string;
  snippet: string;
  matchText: string;
}

export const FULL_CORPUS_BOOK_IDS: string[] = booksData
  .filter(b => hasFullCorpus(b.id))
  .map(b => b.id);

function buildSnippet(content: string, matchIdx: number, queryLen: number): string {
  const clean = content.replace(/\s+/g, ' ');
  // Re-locate in normalized text if needed
  const safeStart = Math.max(0, matchIdx - 34);
  const safeEnd = Math.min(clean.length, matchIdx + queryLen + 48);
  const prefix = safeStart > 0 ? '…' : '';
  const suffix = safeEnd < clean.length ? '…' : '';
  return `${prefix}${clean.slice(safeStart, safeEnd).trim()}${suffix}`;
}

export async function searchAllFullCorpus(
  rawQuery: string,
  options?: {
    maxTotalHits?: number;
    maxHitsPerBook?: number;
    onProgress?: (loadedBooks: number, totalBooks: number, hitsSoFar: CorpusSearchHit[]) => void;
    isCancelled?: () => boolean;
  }
): Promise<CorpusSearchHit[]> {
  const q = rawQuery.trim();
  if (q.length < 2) return [];

  const qLower = q.toLowerCase();
  const maxTotal = options?.maxTotalHits ?? 36;
  const maxPerBook = options?.maxHitsPerBook ?? 5;
  const bookMap = new Map(booksData.map(b => [b.id, b.title]));
  const totalBooks = FULL_CORPUS_BOOK_IDS.length;
  const results: CorpusSearchHit[] = [];

  for (let bIdx = 0; bIdx < totalBooks; bIdx++) {
    if (options?.isCancelled?.()) return results;
    const bookId = FULL_CORPUS_BOOK_IDS[bIdx];
    const bookTitle = bookMap.get(bookId) || bookId;
    try {
      const sections = await loadBookCorpus(bookId);
      if (options?.isCancelled?.()) return results;

      let bookHits = 0;
      for (let sIdx = 0; sIdx < sections.length; sIdx++) {
        if (bookHits >= maxPerBook || results.length >= maxTotal) break;
        const sec = sections[sIdx];
        const titleLower = (sec.title || '').toLowerCase();
        const normalizedContent = (sec.content || '').replace(/\s+/g, ' ');
        const contentLower = normalizedContent.toLowerCase();

        const contentMatch = contentLower.indexOf(qLower);
        const titleMatch = titleLower.indexOf(qLower);

        if (contentMatch !== -1 || titleMatch !== -1) {
          const snippet =
            contentMatch !== -1
              ? buildSnippet(normalizedContent, contentMatch, q.length)
              : normalizedContent.slice(0, 88).trim() + (normalizedContent.length > 88 ? '…' : '');
          const pageLabel =
            sec.startPage && sec.endPage
              ? sec.startPage === sec.endPage
                ? `P.${sec.startPage}`
                : `P.${sec.startPage}–${sec.endPage}`
              : `第 ${sIdx + 1} 节`;

          results.push({
            uid: `corpus-${bookId}-${sIdx}`,
            bookId,
            bookTitle,
            sectionIdx: sIdx,
            sectionTitle: sec.title || `第 ${sIdx + 1} 节`,
            pageLabel,
            snippet,
            matchText: q,
          });
          bookHits += 1;
        }
      }
    } catch {
      // Skip any book that fails to load
    }
    options?.onProgress?.(bIdx + 1, totalBooks, [...results]);
    if (results.length >= maxTotal) break;
  }

  return results;
}
