export interface CorpusSection {
  id: string;
  title: string;
  startPage: number;
  endPage: number;
  content: string;
}

type CorpusModuleLoader = () => Promise<{ default: unknown }>;

const corpusLoaders: Record<string, CorpusModuleLoader> = {
  'shanghan': () => import('./corpus/shanghan_full.json'),
  'jingui': () => import('./corpus/jingui_full.json'),
  'neijing': () => import('./corpus/neijing_full.json'),
  'bencao': () => import('./corpus/bencao_full.json'),
  'zhenjiu': () => import('./corpus/zhenjiu_full.json'),
  'tianji-tianji': () => import('./corpus/tianji_tianji_full.json'),
  'tianji-renjian': () => import('./corpus/tianji_renjian_full.json'),
  'tianji-dimai': () => import('./corpus/tianji_dimai_full.json'),
  'zhongjing-xinfa': () => import('./corpus/zhongjing_xinfan_full.json'),
  'stanford-lecture': () => import('./corpus/hantang_fangji_full.json'),
};

const corpusCache = new Map<string, CorpusSection[]>();

export function hasFullCorpus(bookId: string): boolean {
  return Object.prototype.hasOwnProperty.call(corpusLoaders, bookId);
}

export async function loadBookCorpus(bookId: string): Promise<CorpusSection[]> {
  if (corpusCache.has(bookId)) {
    return corpusCache.get(bookId)!;
  }

  const loader = corpusLoaders[bookId];
  if (!loader) {
    return [];
  }

  const mod = await loader();
  const sections = (mod.default as CorpusSection[]) || [];
  corpusCache.set(bookId, sections);
  return sections;
}
