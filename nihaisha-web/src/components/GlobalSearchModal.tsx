import React, { useState, useEffect, useMemo, useRef } from 'react';
import { formulasData } from '../data/formulas';
import { bencaoHerbsData, CLASSIC_HERB_PAIRS } from '../data/bencaoHerbs';
import { HERB_PHARMACOLOGY_MAP } from '../data/herbPharmacology';
import {
  ZHONGJING_PULSES,
  ABDOMINAL_ZONES,
  TENDER_POINT_DIAGNOSTICS,
} from '../data/diagnostics';
import { hantangData } from '../data/hantangFormulas';
import { acupunctureData } from '../data/acupuncture';
import { hexagramsData } from '../data/hexagrams';
import { loadAllMergedCases, MergedCase } from '../data/cases';
import { booksData } from '../data/books';
import { FORMULA_DIFFERENTIAL_GROUPS } from '../data/formulaDifferentials';
import { SOLAR_TERM_NAMES_BY_JAN } from '../utils/ziweiEngine';
import { getAllChapterNotes } from '../utils/studyProgress';
import { matchPinyinQuery } from '../utils/pinyin';
import { RecentStudyItem, TabId } from '../utils/navigation';
import type { ReferenceTarget } from './ReferenceDrawer';
import {
  searchAllFullCorpus,
  CorpusSearchHit,
  CorpusBookCount,
  FULL_CORPUS_BOOK_IDS,
} from '../utils/corpusSearch';
import { useBodyScrollLock } from '../utils/useBodyScrollLock';
import {
  Search,
  X,
  FlaskConical,
  Pill,
  Activity,
  Compass,
  FileText,
  ChevronRight,
  BookOpen,
  Sun,
  PenTool,
  Layers,
  ScrollText,
  Sprout,
  Stethoscope,
  Columns2,
} from 'lucide-react';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: TabId, itemId?: string, meta?: Omit<RecentStudyItem, 'timestamp'>) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
}

type SearchSection =
  | 'tools'
  | 'notes'
  | 'corpus'
  | 'solar'
  | 'formulas'
  | 'bencao'
  | 'herbPairs'
  | 'pharmacology'
  | 'diagnostics'
  | 'hantang'
  | 'acupoints'
  | 'hexagrams'
  | 'cases'
  | 'books';

type FilterScope = 'all' | 'corpus' | 'formulas' | 'diagnostics' | 'cases' | 'acupoints' | 'tianji' | 'personal';

interface SearchHit {
  uid: string;
  section: SearchSection;
  tab: TabId;
  itemId?: string;
  badge?: string;
  title: string;
  subtitle: string;
  refTarget?: ReferenceTarget;
  meta: Omit<RecentStudyItem, 'timestamp'>;
}

const WORKSPACE_SHORTCUTS: Array<{
  id: string;
  tab: TabId;
  title: string;
  subtitle: string;
  keywords: string;
}> = [
  {
    id: 'ws-tianji',
    tab: 'tianji_calc',
    title: '紫微斗数与四柱干支排盘',
    subtitle: '真太阳历转农历 · 十二宫星曜 · 生年四化 · 三方四正连线',
    keywords: '紫微 斗数 八字 四柱 排盘 命宫 四化 天纪',
  },
  {
    id: 'ws-fengshui',
    tab: 'fengshui',
    title: '阳宅风水罗盘与八宅推演台',
    subtitle: '八宅全向 · 本命卦宅命合参 · 天纪长幼名位 · 卧灶厕书房格局自查',
    keywords: '阳宅 风水 罗盘 八宅 九宫 本命卦 火烧天门 卧室 厨房',
  },
  {
    id: 'ws-meridian',
    tab: 'meridian_clock',
    title: '子午流注 · 纳甲法与灵龟八法开穴',
    subtitle: '实时干支演算 · 徐氏六十六穴 · 奇经八脉交会开穴 · 十二经纳支',
    keywords: '子午流注 纳甲 灵龟八法 开穴 时辰 五输穴 子母补泻',
  },
  {
    id: 'ws-converter',
    tab: 'converter',
    title: '汉制剂量换算与自由合方配伍台',
    subtitle: '1两=3g直换 · 十五经方 · 自由合方自动累加 · 十八反十九畏实时扫描 · 宣纸笺',
    keywords: '剂量 换算 汉制 合方 配伍 十八反 十九畏 煎药 加水 处方',
  },
  {
    id: 'ws-solar',
    tab: 'solar_terms',
    title: '二十四节气天时养生罗盘',
    subtitle: '七十二候 · 十二辟卦 · 当令节气经方与穴位指南',
    keywords: '节气 二十四节气 辟卦 七十二候 养生 天时',
  },
  {
    id: 'ws-health',
    tab: 'health',
    title: '倪师十问歌与六大健康金标准自测',
    subtitle: '六维阳气雷达图 · 历史趋势追踪 · 体质对应经方',
    keywords: '健康 自测 十问 睡眠 手脚冰凉 体质 雷达',
  },
  {
    id: 'ws-bencao',
    tab: 'bencao',
    title: '《神农本草经》药典与16组经典药对台',
    subtitle: '上品中品下品气味归经 · 炮制剂量禁忌 · 倪师药理心法与药对配伍',
    keywords: '神农本草经 本草 药典 药对 生附子 生石膏 桂枝 麻黄 炮制',
  },
  {
    id: 'ws-transmission',
    tab: 'transmission',
    title: '六经传变 · 五行治未病 · 汉唐危重决策树',
    subtitle: '六经传变路径图 · 见肝之病知肝传脾截断轮 · 阴虚→阳虚→阴实危重辨治',
    keywords: '六经 传变 五行 治未病 阴实 癌症 胸痹 消渴 肾衰 决策树',
  },
  {
    id: 'ws-diagnostics',
    tab: 'diagnostics',
    title: '仲景脉诊 · 腹诊九区 · 胸椎与奇穴压痛诊察台',
    subtitle: '12大脉象波形图 · 心下痞/结胸/胸胁苦满/蓄血/肠痈腹诊 · T3-T10/胆囊点/阑尾穴',
    keywords: '脉诊 腹诊 压痛点 胸椎 第五椎 胆囊点 阑尾穴 心下痞 结胸 少腹急结',
  },
  {
    id: 'ws-xiangfa',
    tab: 'xiangfa',
    title: '天纪相法与望诊气色同参台',
    subtitle: '面相十二宫望诊 · 五色入五脏辨生死 · 额凉足温阴阳手诊 · 天纪测字拆字',
    keywords: '相法 面相 望诊 气色 五色 真脏色 手诊 掌纹 半月痕 测字 拆字 印堂 山根',
  },
  {
    id: 'ws-differentials',
    tab: 'differentials',
    title: '经方类方鉴别与限时对决台（12大家族）',
    subtitle: '桂枝/麻黄、三承气、三柴胡、四逆/真武等并列方证对照、药味自动差异与60秒限时对决',
    keywords: '类方 鉴别 对决 比较 对比 区别 承气 柴胡 泻心 四逆 青龙 陷胸 限时',
  },
  {
    id: 'ws-flashcards',
    tab: 'flashcards',
    title: '经方与分卷朱批 SM-2 记忆复习卡',
    subtitle: '间隔重复排程 · 近84日研习功课图 · 书签与划词转卡',
    keywords: '闪卡 复习 记忆 背诵 卡片 朱批 间隔重复',
  },
];

const SECTION_META: Record<
  SearchSection,
  { label: string; icon: React.ComponentType<{ className?: string }>; iconColor: string }
> = {
  tools: { label: '功能案台直达', icon: Layers, iconColor: 'text-[var(--accent)]' },
  notes: { label: '我的分卷朱批笔记', icon: PenTool, iconColor: 'text-[var(--accent)]' },
  corpus: { label: '全本原著正文（穿透检索）', icon: ScrollText, iconColor: 'text-[var(--accent)]' },
  solar: { label: '二十四节气', icon: Sun, iconColor: 'text-[var(--gold)]' },
  formulas: { label: '伤寒金匮经方', icon: FlaskConical, iconColor: 'text-[var(--accent)]' },
  bencao: { label: '神农本草单味药典', icon: Sprout, iconColor: 'text-[var(--jade)]' },
  herbPairs: { label: '十六组经方黄金药对', icon: Columns2, iconColor: 'text-[var(--accent)]' },
  pharmacology: { label: '现代药理活性成分与引证', icon: FlaskConical, iconColor: 'text-[var(--jade)]' },
  diagnostics: { label: '仲景脉诊 · 腹诊 · 压痛点', icon: Stethoscope, iconColor: 'text-[var(--accent)]' },
  hantang: { label: '汉唐方剂（HT 系列）', icon: Pill, iconColor: 'text-[var(--accent)]' },
  acupoints: { label: '针灸核心穴位', icon: Activity, iconColor: 'text-[var(--jade)]' },
  hexagrams: { label: '天纪六十四卦', icon: Compass, iconColor: 'text-[var(--gold)]' },
  cases: { label: '1,257 医案库条目', icon: FileText, iconColor: 'text-[var(--accent)]' },
  books: { label: '典籍与专论讲义', icon: BookOpen, iconColor: 'text-[var(--text-muted)]' },
};

const SECTION_ORDER: SearchSection[] = [
  'tools',
  'notes',
  'formulas',
  'bencao',
  'herbPairs',
  'pharmacology',
  'diagnostics',
  'hantang',
  'acupoints',
  'cases',
  'corpus',
  'hexagrams',
  'solar',
  'books',
];

const SCOPE_TABS: Array<{ id: FilterScope; label: string }> = [
  { id: 'all', label: '全库十三维' },
  { id: 'corpus', label: '全本经文' },
  { id: 'formulas', label: '经方/本草/药理' },
  { id: 'diagnostics', label: '脉腹/压痛' },
  { id: 'cases', label: '1257医案' },
  { id: 'acupoints', label: '针灸穴位' },
  { id: 'tianji', label: '卦象/节气' },
  { id: 'personal', label: '朱批/案台' },
];

function matchScope(section: SearchSection, scope: FilterScope): boolean {
  if (scope === 'all') return true;
  if (scope === 'corpus') return section === 'corpus' || section === 'books';
  if (scope === 'formulas')
    return (
      section === 'formulas' ||
      section === 'bencao' ||
      section === 'herbPairs' ||
      section === 'pharmacology' ||
      section === 'hantang'
    );
  if (scope === 'diagnostics') return section === 'diagnostics';
  if (scope === 'cases') return section === 'cases';
  if (scope === 'acupoints') return section === 'acupoints';
  if (scope === 'tianji') return section === 'hexagrams' || section === 'solar';
  if (scope === 'personal') return section === 'notes' || section === 'tools';
  return true;
}

function renderHighlightedText(text: string, query: string): React.ReactNode {
  const q = query.trim();
  if (!q || !text) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-[var(--accent-light)] text-[var(--accent)] font-bold px-0.5">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenReference,
}) => {
  useBodyScrollLock(isOpen);

  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<FilterScope>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [mergedCases, setMergedCases] = useState<MergedCase[]>([]);
  const [casesLoading, setCasesLoading] = useState(false);

  // Full-text 10-book corpus search state
  const [corpusEnabled, setCorpusEnabled] = useState(false);
  const [corpusHits, setCorpusHits] = useState<CorpusSearchHit[]>([]);
  const [corpusBookCounts, setCorpusBookCounts] = useState<CorpusBookCount[]>([]);
  const [selectedCorpusBook, setSelectedCorpusBook] = useState<string>('__all__');
  const [corpusProgress, setCorpusProgress] = useState<{
    scanning: boolean;
    done: number;
    total: number;
  }>({ scanning: false, done: 0, total: FULL_CORPUS_BOOK_IDS.length });
  const searchRunRef = useRef(0);

  useEffect(() => {
    if (!isOpen || mergedCases.length > 0) return;
    let cancelled = false;
    setCasesLoading(true);
    loadAllMergedCases()
      .then(data => {
        if (!cancelled) setMergedCases(data);
      })
      .finally(() => {
        if (!cancelled) setCasesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, mergedCases.length]);

  const q = query.trim();

  // Trigger full-text corpus scan when enabled or when user explicitly selects 'corpus' scope
  useEffect(() => {
    if (!isOpen) return;
    const shouldScan = (corpusEnabled || scope === 'corpus') && q.length >= 2;
    if (!shouldScan) {
      setCorpusHits([]);
      setCorpusBookCounts([]);
      setSelectedCorpusBook('__all__');
      setCorpusProgress(prev => ({ ...prev, scanning: false, done: 0 }));
      return;
    }

    const runId = ++searchRunRef.current;
    let cancelled = false;
    setSelectedCorpusBook('__all__');
    setCorpusProgress({ scanning: true, done: 0, total: FULL_CORPUS_BOOK_IDS.length });

    const timer = setTimeout(() => {
      searchAllFullCorpus(q, {
        maxTotalHits: scope === 'corpus' ? 60 : 24,
        maxHitsPerBook: scope === 'corpus' ? 6 : 3,
        isCancelled: () => cancelled || searchRunRef.current !== runId,
        onProgress: (done, total, hitsSoFar, bookCountsSoFar) => {
          if (cancelled || searchRunRef.current !== runId) return;
          setCorpusProgress({ scanning: done < total, done, total });
          setCorpusHits(hitsSoFar);
          setCorpusBookCounts(bookCountsSoFar);
        },
      }).then(({ hits, bookCounts }) => {
        if (cancelled || searchRunRef.current !== runId) return;
        setCorpusHits(hits);
        setCorpusBookCounts(bookCounts);
        setCorpusProgress(prev => ({ ...prev, scanning: false }));
      });
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isOpen, q, corpusEnabled, scope]);

  const flatResults = useMemo<SearchHit[]>(() => {
    if (!q) return [];
    const hits: SearchHit[] = [];

    // 1. Workspace shortcuts
    if (matchScope('tools', scope)) {
      WORKSPACE_SHORTCUTS.filter(
        w =>
          matchPinyinQuery(w.title, q) ||
          matchPinyinQuery(w.subtitle, q) ||
          matchPinyinQuery(w.keywords, q)
      )
        .slice(0, scope === 'personal' ? 6 : 2)
        .forEach(w => {
          hits.push({
            uid: w.id,
            section: 'tools',
            tab: w.tab,
            badge: '案台',
            title: w.title,
            subtitle: w.subtitle,
            meta: {
              tab: w.tab,
              title: w.title,
              subtitle: w.subtitle,
              categoryLabel: '功能案台',
            },
          });
        });

      FORMULA_DIFFERENTIAL_GROUPS.filter(
        g =>
          matchPinyinQuery(g.title, q) ||
          matchPinyinQuery(g.subtitle, q) ||
          matchPinyinQuery(g.niDifferentiationMantra, q) ||
          matchPinyinQuery(g.meridian, q)
      )
        .slice(0, 3)
        .forEach(g => {
          hits.push({
            uid: `diff-${g.id}`,
            section: 'tools',
            tab: 'differentials',
            itemId: g.id,
            badge: '类方鉴别',
            title: `${g.title} · ${g.subtitle}`,
            subtitle: g.niDifferentiationMantra,
            meta: {
              tab: 'differentials',
              itemId: g.id,
              title: g.title,
              subtitle: g.subtitle,
              categoryLabel: '类方鉴别',
            },
          });
        });
    }

    // 2. Personal Chapter Marginalia Notes
    if (matchScope('notes', scope)) {
      const allNotes = Object.values(getAllChapterNotes());
      allNotes
        .filter(
          n =>
            n.content.trim().length > 0 &&
            (matchPinyinQuery(n.content, q) ||
              matchPinyinQuery(n.chapterTitle, q) ||
              matchPinyinQuery(n.bookTitle, q))
        )
        .slice(0, scope === 'personal' ? 12 : 3)
        .forEach(n => {
          hits.push({
            uid: `note-${n.key}`,
            section: 'notes',
            tab: 'reader',
            itemId: n.chapterId || n.bookId,
            badge: n.bookTitle,
            title: `朱批 · ${n.chapterTitle}`,
            subtitle: n.content,
            meta: {
              tab: 'reader',
              itemId: n.chapterId || n.bookId,
              title: `${n.bookTitle} · ${n.chapterTitle}`,
              subtitle: n.content,
              categoryLabel: '分卷朱批',
            },
          });
        });
    }

    // 3. Formulas
    if (matchScope('formulas', scope)) {
      formulasData
        .filter(
          f =>
            matchPinyinQuery(f.name, q) ||
            matchPinyinQuery(f.indications, q) ||
            f.symptoms.some(s => matchPinyinQuery(s, q)) ||
            f.ingredients.some(ing => matchPinyinQuery(ing.herb, q))
        )
        .slice(0, scope === 'formulas' ? 12 : 4)
        .forEach(f => {
          hits.push({
            uid: `formula-${f.id}`,
            section: 'formulas',
            tab: 'matcher',
            itemId: f.id,
            badge: f.meridian,
            title: f.name,
            subtitle: f.indications,
            refTarget: { type: 'formula', id: f.id },
            meta: {
              tab: 'matcher',
              itemId: f.id,
              title: f.name,
              subtitle: f.indications,
              categoryLabel: '经方辨证',
            },
          });
        });
    }

    // 3b. Shennong Bencao Herbs
    if (matchScope('bencao', scope)) {
      bencaoHerbsData
        .filter(
          h =>
            matchPinyinQuery(h.name, q) ||
            (h.alias && matchPinyinQuery(h.alias, q)) ||
            matchPinyinQuery(h.niCommentary, q) ||
            matchPinyinQuery(h.shennongOriginal, q) ||
            h.meridians.some(m => matchPinyinQuery(m, q))
        )
        .slice(0, scope === 'formulas' ? 10 : 4)
        .forEach(h => {
          hits.push({
            uid: `bencao-${h.id}`,
            section: 'bencao',
            tab: 'bencao',
            itemId: h.id,
            badge: `${h.grade} · ${h.nature}`,
            title: h.name,
            subtitle: h.niCommentary,
            refTarget: { type: 'bencao', id: h.id },
            meta: {
              tab: 'bencao',
              itemId: h.id,
              title: `${h.name} · 神农本草经`,
              subtitle: h.niCommentary,
              categoryLabel: '神农本草',
            },
          });
        });
    }

    // 3c. Classic Herb Pairs
    if (matchScope('herbPairs', scope)) {
      CLASSIC_HERB_PAIRS.filter(
        p =>
          matchPinyinQuery(p.title, q) ||
          matchPinyinQuery(p.herbA, q) ||
          matchPinyinQuery(p.herbB, q) ||
          matchPinyinQuery(p.mechanism, q) ||
          matchPinyinQuery(p.niInsight, q)
      )
        .slice(0, scope === 'formulas' ? 8 : 3)
        .forEach(p => {
          hits.push({
            uid: `pair-${p.id}`,
            section: 'herbPairs',
            tab: 'bencao',
            itemId: 'pairs',
            badge: `${p.herbA}+${p.herbB}`,
            title: p.title,
            subtitle: p.mechanism,
            refTarget: { type: 'herbPair', id: p.id },
            meta: {
              tab: 'bencao',
              itemId: 'pairs',
              title: `${p.title} · 经方药对`,
              subtitle: p.mechanism,
              categoryLabel: '经方药对',
            },
          });
        });
    }

    // 3d. Modern Pharmacology Active Compounds & Mechanisms
    if (matchScope('pharmacology', scope)) {
      const qLower = q.toLowerCase();
      Object.entries(HERB_PHARMACOLOGY_MAP)
        .filter(([herbName, entry]) => {
          const compoundMatch = entry.activeCompounds.some(
            c =>
              c.name.toLowerCase().includes(qLower) ||
              (c.english || '').toLowerCase().includes(qLower)
          );
          const mechMatch = entry.mechanisms.some(m => m.toLowerCase().includes(qLower));
          return (
            compoundMatch ||
            mechMatch ||
            entry.latinName.toLowerCase().includes(qLower) ||
            entry.chemicalClass.toLowerCase().includes(qLower) ||
            matchPinyinQuery(herbName, q)
          );
        })
        .slice(0, scope === 'formulas' ? 8 : 3)
        .forEach(([herbName, entry]) => {
          const compoundsStr = entry.activeCompounds
            .map(c => (c.english ? `${c.name}(${c.english})` : c.name))
            .join('、');
          hits.push({
            uid: `pharm-${herbName}`,
            section: 'pharmacology',
            tab: 'bencao',
            itemId: herbName,
            badge: entry.chemicalClass.split('、')[0],
            title: `${herbName} · 现代药理成分`,
            subtitle: `${compoundsStr} — ${entry.mechanisms[0] || ''}`,
            refTarget: { type: 'bencao', id: herbName },
            meta: {
              tab: 'bencao',
              itemId: herbName,
              title: `${herbName} · 现代药理引证`,
              subtitle: compoundsStr,
              categoryLabel: '现代药理',
            },
          });
        });
    }

    // 3e. Diagnostics (Zhongjing Pulses + Abdominal Zones + Tender Points)
    if (matchScope('diagnostics', scope)) {
      const diagHits: SearchHit[] = [];
      ZHONGJING_PULSES.filter(
        p =>
          matchPinyinQuery(p.name, q) ||
          matchPinyinQuery(p.tactileDesc, q) ||
          matchPinyinQuery(p.niCommentary, q)
      ).forEach(p => {
        diagHits.push({
          uid: `diag-p-${p.id}`,
          section: 'diagnostics',
          tab: 'diagnostics',
          itemId: p.id,
          badge: `脉诊·${p.group}`,
          title: p.name,
          subtitle: p.niCommentary,
          refTarget: { type: 'diagnostic', id: `pulse:${p.id}` },
          meta: {
            tab: 'diagnostics',
            itemId: p.id,
            title: `${p.name} · 仲景脉诊`,
            subtitle: p.tactileDesc,
            categoryLabel: '脉腹诊法',
          },
        });
      });
      ABDOMINAL_ZONES.filter(
        z =>
          matchPinyinQuery(z.name, q) ||
          matchPinyinQuery(z.regionLabel, q) ||
          matchPinyinQuery(z.palpationSign, q) ||
          matchPinyinQuery(z.differentialNotes, q)
      ).forEach(z => {
        diagHits.push({
          uid: `diag-a-${z.id}`,
          section: 'diagnostics',
          tab: 'diagnostics',
          itemId: z.id,
          badge: `腹诊·${z.regionLabel}`,
          title: z.name,
          subtitle: z.palpationSign,
          refTarget: { type: 'diagnostic', id: `abdomen:${z.id}` },
          meta: {
            tab: 'diagnostics',
            itemId: z.id,
            title: `${z.name} · 腹诊九区`,
            subtitle: z.palpationSign,
            categoryLabel: '脉腹诊法',
          },
        });
      });
      TENDER_POINT_DIAGNOSTICS.filter(
        t =>
          matchPinyinQuery(t.vertebraOrSite, q) ||
          matchPinyinQuery(t.organOrDisease, q) ||
          matchPinyinQuery(t.location, q) ||
          matchPinyinQuery(t.niClinicalRule, q)
      ).forEach(t => {
        diagHits.push({
          uid: `diag-t-${t.id}`,
          section: 'diagnostics',
          tab: 'diagnostics',
          itemId: t.id,
          badge: '压痛铁证',
          title: `${t.vertebraOrSite} · ${t.organOrDisease}`,
          subtitle: t.niClinicalRule,
          refTarget: { type: 'diagnostic', id: `tender:${t.id}` },
          meta: {
            tab: 'diagnostics',
            itemId: t.id,
            title: `${t.vertebraOrSite} · ${t.organOrDisease}`,
            subtitle: t.inspectionMethod,
            categoryLabel: '压痛诊法',
          },
        });
      });
      hits.push(...diagHits.slice(0, scope === 'diagnostics' ? 14 : 4));
    }

    // 4. HanTang 100
    if (matchScope('hantang', scope)) {
      hantangData
        .filter(
          h =>
            matchPinyinQuery(h.code, q) ||
            matchPinyinQuery(h.name, q) ||
            matchPinyinQuery(h.indications, q)
        )
        .slice(0, scope === 'formulas' ? 10 : 3)
        .forEach(h => {
          hits.push({
            uid: `ht-${h.code}`,
            section: 'hantang',
            tab: 'hantang',
            itemId: h.code,
            badge: h.code,
            title: h.name,
            subtitle: h.indications,
            refTarget: { type: 'hantang', id: h.code },
            meta: {
              tab: 'hantang',
              itemId: h.code,
              title: `${h.code} · ${h.name}`,
              subtitle: h.indications,
              categoryLabel: '汉唐方剂',
            },
          });
        });
    }

    // 5. Acupoints
    if (matchScope('acupoints', scope)) {
      acupunctureData
        .filter(a => matchPinyinQuery(a.name, q) || matchPinyinQuery(a.indications, q))
        .slice(0, scope === 'acupoints' ? 14 : 3)
        .forEach(a => {
          hits.push({
            uid: `acu-${a.name}`,
            section: 'acupoints',
            tab: 'acupuncture',
            itemId: a.name,
            badge: a.meridian,
            title: a.name,
            subtitle: a.indications,
            refTarget: { type: 'acupoint', id: a.name },
            meta: {
              tab: 'acupuncture',
              itemId: a.name,
              title: `${a.name} · ${a.meridian}`,
              subtitle: a.indications,
              categoryLabel: '针灸图鉴',
            },
          });
        });
    }

    // 6. 1,257 Cases
    if (matchScope('cases', scope)) {
      mergedCases
        .filter(
          c =>
            matchPinyinQuery(c.diagnosis, q) ||
            matchPinyinQuery(c.formula, q) ||
            matchPinyinQuery(c.pathology, q) ||
            matchPinyinQuery(c.patient, q) ||
            String(c.id) === q
        )
        .slice(0, scope === 'cases' ? 16 : 4)
        .forEach(c => {
          hits.push({
            uid: `case-${c.id}`,
            section: 'cases',
            tab: 'cases',
            itemId: String(c.id),
            badge: `#${c.id}`,
            title: c.diagnosis || '临床辨证施治',
            subtitle: c.formula || c.pathology,
            meta: {
              tab: 'cases',
              itemId: String(c.id),
              title: `医案 #${c.id} · ${c.diagnosis || '临床辨证施治'}`,
              subtitle: c.formula || c.pathology,
              categoryLabel: '1257医案',
            },
          });
        });
    }

    // 7. Full-Text 10-Book Corpus Hits (直达原著全本章节)
    if (matchScope('corpus', scope) && corpusHits.length > 0) {
      const filteredCorpus =
        selectedCorpusBook === '__all__'
          ? corpusHits
          : corpusHits.filter(ch => ch.bookId === selectedCorpusBook);
      filteredCorpus.forEach(ch => {
        const deepId = `corpus::${ch.bookId}::${ch.sectionIdx}`;
        hits.push({
          uid: ch.uid,
          section: 'corpus',
          tab: 'reader',
          itemId: deepId,
          badge: `${ch.bookTitle} · ${ch.pageLabel}`,
          title: ch.sectionTitle,
          subtitle: ch.snippet,
          meta: {
            tab: 'reader',
            itemId: deepId,
            title: `${ch.bookTitle} · ${ch.sectionTitle}`,
            subtitle: ch.snippet,
            categoryLabel: '全本原文',
          },
        });
      });
    }

    // 8. 64 Hexagrams
    if (matchScope('hexagrams', scope)) {
      hexagramsData
        .filter(
          hx =>
            matchPinyinQuery(hx.name, q) ||
            matchPinyinQuery(hx.image, q) ||
            matchPinyinQuery(hx.niTianjiInsights, q) ||
            matchPinyinQuery(hx.divinationKey, q)
        )
        .slice(0, scope === 'tianji' ? 12 : 3)
        .forEach(hx => {
          hits.push({
            uid: `hex-${hx.num}`,
            section: 'hexagrams',
            tab: 'hexagrams',
            itemId: String(hx.num),
            badge: `第${hx.num}卦`,
            title: `${hx.symbol} ${hx.name}`,
            subtitle: hx.niTianjiInsights,
            refTarget: { type: 'hexagram', id: String(hx.num) },
            meta: {
              tab: 'hexagrams',
              itemId: String(hx.num),
              title: `${hx.symbol} ${hx.name}`,
              subtitle: hx.niTianjiInsights,
              categoryLabel: '天纪易经',
            },
          });
        });
    }

    // 9. 24 Solar Terms
    if (matchScope('solar', scope)) {
      SOLAR_TERM_NAMES_BY_JAN.filter(term => matchPinyinQuery(term, q))
        .slice(0, scope === 'tianji' ? 10 : 3)
        .forEach(term => {
          hits.push({
            uid: `solar-${term}`,
            section: 'solar',
            tab: 'solar_terms',
            itemId: term,
            badge: '节气',
            title: `${term} · 二十四节气天时养生`,
            subtitle: '查看七十二候、十二辟卦、当令经方与调理穴位',
            meta: {
              tab: 'solar_terms',
              itemId: term,
              title: `${term} · 节气养生`,
              subtitle: '二十四节气天时经方指南',
              categoryLabel: '二十四节气',
            },
          });
        });
    }

    // 10. Books
    if (matchScope('books', scope)) {
      booksData
        .filter(
          b =>
            matchPinyinQuery(b.title, q) ||
            matchPinyinQuery(b.desc, q) ||
            matchPinyinQuery(b.subtitle, q)
        )
        .slice(0, scope === 'corpus' ? 6 : 2)
        .forEach(b => {
          hits.push({
            uid: `book-${b.id}`,
            section: 'books',
            tab: 'reader',
            itemId: b.id,
            title: b.title,
            subtitle: b.subtitle,
            meta: {
              tab: 'reader',
              itemId: b.id,
              title: b.title,
              subtitle: b.subtitle,
              categoryLabel: '典籍经阁',
            },
          });
        });
    }

    return hits;
  }, [q, scope, mergedCases, corpusHits, selectedCorpusBook]);

  useEffect(() => {
    setActiveIndex(0);
  }, [q, scope, flatResults.length]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (flatResults.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(prev => (prev + 1) % flatResults.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(prev => (prev - 1 + flatResults.length) % flatResults.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, flatResults.length]);

  if (!isOpen) return null;

  const triggerHit = (hit: SearchHit) => {
    onNavigate(hit.tab, hit.itemId, hit.meta);
  };

  const handleEnterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = flatResults[activeIndex] || flatResults[0];
    if (target) triggerHit(target);
  };

  const groupedSections = SECTION_ORDER.map(sec => ({
    section: sec,
    items: flatResults
      .map((hit, flatIdx) => ({ hit, flatIdx }))
      .filter(entry => entry.hit.section === sec),
  })).filter(g => g.items.length > 0);

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl song-sheet shadow-2xl overflow-hidden flex flex-col max-h-[86vh]">
        {/* Search Input Bar */}
        <form
          onSubmit={handleEnterSubmit}
          className="px-5 py-4 border-b border-[var(--card-border)] flex items-center gap-3 bg-[var(--bg-surface-soft)]"
        >
          <Search className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="全库十维索引（经方/药味/汉唐/穴位/医案/十部全本原文/64卦/朱批）..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm sm:text-base font-serif text-[var(--text-main)] placeholder-[var(--text-subtle)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-[11px] font-serif text-[var(--text-subtle)] hover:text-[var(--accent)] px-1.5"
            >
              清空
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
            aria-label="关闭搜索弹窗"
          >
            <X className="w-4 h-4" />
          </button>
        </form>

        {/* Scope Filter Bar + Full-Text Corpus Toggle */}
        <div className="px-5 py-2 border-b border-[var(--card-border-subtle)] bg-[var(--card-bg)] flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
            {SCOPE_TABS.map(tab => {
              const active = scope === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScope(tab.id)}
                  className={`py-1 text-xs font-serif whitespace-nowrap transition-colors border-b-2 ${
                    active
                      ? 'border-[var(--accent)] text-[var(--accent)] font-bold'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setCorpusEnabled(v => !v)}
            className={`px-2 py-0.5 border text-[11px] font-serif inline-flex items-center gap-1 transition-colors shrink-0 ${
              corpusEnabled || scope === 'corpus'
                ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                : 'border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
            }`}
            title="开启后将实时扫描十部全本典籍原著与倪师讲稿正文"
          >
            <ScrollText className="w-3 h-3" />
            <span>
              {corpusProgress.scanning
                ? `扫描全本 ${corpusProgress.done}/${corpusProgress.total}`
                : corpusEnabled || scope === 'corpus'
                ? '全本正文检索：开'
                : '穿透搜十部全本'}
            </span>
          </button>
        </div>

        {/* Results List */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {!query ? (
            <div className="py-8 text-center text-xs text-[var(--text-muted)] space-y-3.5">
              <span className="vermilion-stamp px-2 py-0.5 text-[11px]">全库十三维索引</span>
              <p className="font-serif">
                支持拼音、首字母与药理成分速搜：经方、本草药对、活性成分、脉腹压痛、医案、全本原著、穴位、64 卦与个人朱批
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                {[
                  '桂枝汤 (GZT)',
                  '小檗碱',
                  '第五椎',
                  '心下痞',
                  '生附子',
                  'HT-48 脑瘤丸',
                  '足三里 (ZSL)',
                  '太阳之为病',
                ].map(k => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      const val = k.split(' ')[0];
                      setQuery(val);
                      if (val === '太阳之为病') {
                        setCorpusEnabled(true);
                      }
                    }}
                    className="px-2.5 py-1 bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-[11px] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
          ) : flatResults.length === 0 ? (
            <div className="py-10 text-center text-xs font-serif text-[var(--text-muted)] space-y-3">
              <div>
                {casesLoading || corpusProgress.scanning
                  ? corpusProgress.scanning
                    ? `正在穿透检索十部全本典籍原著（${corpusProgress.done}/${corpusProgress.total} 卷）...`
                    : '正在加载 1,257 例医案索引并检索...'
                  : `未在当前范围检索到与「${query}」相关的条目`}
              </div>
              {!corpusEnabled && scope !== 'corpus' && q.length >= 2 && (
                <button
                  type="button"
                  onClick={() => {
                    setCorpusEnabled(true);
                    setScope('corpus');
                  }}
                  className="px-3.5 py-1.5 border border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] transition-colors inline-flex items-center gap-1.5"
                >
                  <ScrollText className="w-3.5 h-3.5" />
                  <span>穿透检索十部全本原著与讲稿正文</span>
                </button>
              )}
            </div>
          ) : (
            <>
              {!corpusEnabled && scope === 'all' && q.length >= 2 && (
                <div className="px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] flex items-center justify-between gap-2 text-xs font-serif">
                  <span className="text-[var(--text-muted)]">
                    需要查找《伤寒》《金匮》《人纪》《天纪》十部原著正文段落？
                  </span>
                  <button
                    type="button"
                    onClick={() => setCorpusEnabled(true)}
                    className="text-[var(--accent)] font-bold hover:underline underline-offset-4 shrink-0"
                  >
                    立即穿透搜全本 →
                  </button>
                </div>
              )}

              {(corpusEnabled || scope === 'corpus') && corpusBookCounts.length > 0 && (
                <div className="p-3 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-serif">
                    <span className="font-bold text-[var(--text-main)] tracking-[0.06em]">
                      十部典籍命中频次分布（点击筛选单部经书）
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-subtle)] tabular-nums">
                      共 {corpusBookCounts.length} 部 ·{' '}
                      {corpusBookCounts.reduce((s, b) => s + b.count, 0)} 节命中
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedCorpusBook('__all__')}
                      className={`px-2 py-0.5 border text-[11px] font-serif transition-colors ${
                        selectedCorpusBook === '__all__'
                          ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                          : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)]'
                      }`}
                    >
                      全部典籍
                    </button>
                    {corpusBookCounts.map(item => {
                      const active = selectedCorpusBook === item.bookId;
                      return (
                        <button
                          key={item.bookId}
                          type="button"
                          onClick={() => {
                            setSelectedCorpusBook(active ? '__all__' : item.bookId);
                            if (scope !== 'corpus') setScope('corpus');
                          }}
                          className={`px-2 py-0.5 border text-[11px] font-serif transition-colors inline-flex items-center gap-1.5 ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                              : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                          }`}
                        >
                          <span>{item.bookTitle}</span>
                          <span
                            className={`font-mono text-[10px] tabular-nums ${
                              active ? 'text-[var(--accent-on-solid)]' : 'text-[var(--accent)] font-bold'
                            }`}
                          >
                            {item.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {groupedSections.map(group => {
                const secMeta = SECTION_META[group.section];
                const SecIcon = secMeta.icon;
                return (
                  <div key={group.section} className="space-y-1.5">
                    <div className="text-xs font-serif font-bold text-[var(--text-muted)] pb-1.5 border-b border-[var(--card-border)] flex items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1.5">
                        <SecIcon className={`w-3.5 h-3.5 ${secMeta.iconColor}`} />
                        <span>{secMeta.label}</span>
                      </span>
                      <span className="font-mono text-[10px] text-[var(--text-subtle)]">
                        {group.items.length} 条
                      </span>
                    </div>
                    <div className="divide-y divide-[var(--card-border-subtle)]">
                      {group.items.map(({ hit, flatIdx }) => {
                        const isActive = flatIdx === activeIndex;
                        return (
                          <div
                            key={hit.uid}
                            onMouseEnter={() => setActiveIndex(flatIdx)}
                            className={`w-full py-2.5 px-2.5 flex items-center justify-between gap-2.5 transition-colors border-l-2 ${
                              isActive
                                ? 'bg-[var(--bg-surface-hover)] border-l-[var(--accent)]'
                                : 'border-l-transparent hover:bg-[var(--bg-surface-soft)]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => triggerHit(hit)}
                              className="text-left min-w-0 flex-1"
                            >
                              <div className="flex items-center gap-2 flex-wrap">
                                {hit.badge && (
                                  <span className="vermilion-stamp px-1 py-0.5 text-[10px] font-mono">
                                    {hit.badge}
                                  </span>
                                )}
                                <span className="font-serif font-bold text-sm text-[var(--text-main)]">
                                  {renderHighlightedText(hit.title, q)}
                                </span>
                              </div>
                              <div className="text-xs text-[var(--text-muted)] line-clamp-2 mt-0.5 leading-relaxed">
                                {renderHighlightedText(hit.subtitle, q)}
                              </div>
                            </button>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {hit.refTarget && onOpenReference && (
                                <button
                                  type="button"
                                  onClick={() => onOpenReference(hit.refTarget!)}
                                  className="px-2 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-[11px] font-serif font-bold text-[var(--accent)] whitespace-nowrap transition-colors"
                                >
                                  朱批速览
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => triggerHit(hit)}
                                aria-label={`前往 ${hit.title}`}
                                className="p-1 text-[var(--text-subtle)] hover:text-[var(--accent)]"
                              >
                                <ChevronRight
                                  className={`w-4 h-4 ${
                                    isActive ? 'text-[var(--accent)]' : 'text-[var(--text-subtle)]'
                                  }`}
                                />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-[var(--bg-surface-soft)] border-t border-[var(--card-border)] text-[11px] font-serif text-[var(--text-muted)] flex items-center justify-between flex-wrap gap-2">
          <span>↑ / ↓ 上下切换条目 · 回车直达 · ESC 关闭</span>
          {flatResults.length > 0 && (
            <span className="font-mono tabular-nums text-[var(--text-subtle)]">
              共命中 {flatResults.length} 条
              {corpusProgress.scanning && `（全本扫描 ${corpusProgress.done}/${corpusProgress.total}）`}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
