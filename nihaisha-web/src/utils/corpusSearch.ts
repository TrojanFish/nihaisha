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

export interface CorpusBookCount {
  bookId: string;
  bookTitle: string;
  count: number;
}

export interface CorpusSearchResult {
  hits: CorpusSearchHit[];
  bookCounts: CorpusBookCount[];
}

export const FULL_CORPUS_BOOK_IDS: string[] = booksData
  .filter(b => hasFullCorpus(b.id))
  .map(b => b.id);

function buildSnippet(content: string, matchIdx: number, queryLen: number): string {
  const clean = content.replace(/\s+/g, ' ');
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
    onProgress?: (
      loadedBooks: number,
      totalBooks: number,
      hitsSoFar: CorpusSearchHit[],
      bookCountsSoFar: CorpusBookCount[]
    ) => void;
    isCancelled?: () => boolean;
  }
): Promise<CorpusSearchResult> {
  const q = rawQuery.trim();
  if (q.length < 2) return { hits: [], bookCounts: [] };

  const qLower = q.toLowerCase();
  const maxTotal = options?.maxTotalHits ?? 48;
  const maxPerBook = options?.maxHitsPerBook ?? 6;
  const bookMap = new Map(booksData.map(b => [b.id, b.title]));
  const totalBooks = FULL_CORPUS_BOOK_IDS.length;
  const results: CorpusSearchHit[] = [];
  const bookCounts: CorpusBookCount[] = [];

  for (let bIdx = 0; bIdx < totalBooks; bIdx++) {
    if (options?.isCancelled?.()) return { hits: results, bookCounts };
    const bookId = FULL_CORPUS_BOOK_IDS[bIdx];
    const bookTitle = bookMap.get(bookId) || bookId;
    let totalMatchedSectionsInBook = 0;
    try {
      const sections = await loadBookCorpus(bookId);
      if (options?.isCancelled?.()) return { hits: results, bookCounts };

      let collectedInBook = 0;
      for (let sIdx = 0; sIdx < sections.length; sIdx++) {
        const sec = sections[sIdx];
        const titleLower = (sec.title || '').toLowerCase();
        const normalizedContent = (sec.content || '').replace(/\s+/g, ' ');
        const contentLower = normalizedContent.toLowerCase();

        const contentMatch = contentLower.indexOf(qLower);
        const titleMatch = titleLower.indexOf(qLower);

        if (contentMatch !== -1 || titleMatch !== -1) {
          totalMatchedSectionsInBook += 1;
          if (collectedInBook < maxPerBook && results.length < maxTotal) {
            const snippet =
              contentMatch !== -1
                ? buildSnippet(normalizedContent, contentMatch, q.length)
                : normalizedContent.slice(0, 88).trim() +
                  (normalizedContent.length > 88 ? '…' : '');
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
            collectedInBook += 1;
          }
        }
      }
    } catch {
      // Skip any book that fails to load
    }

    if (totalMatchedSectionsInBook > 0) {
      bookCounts.push({
        bookId,
        bookTitle,
        count: totalMatchedSectionsInBook,
      });
    }

    options?.onProgress?.(bIdx + 1, totalBooks, [...results], [...bookCounts]);
  }

  bookCounts.sort((a, b) => b.count - a.count);
  return { hits: results, bookCounts };
}
