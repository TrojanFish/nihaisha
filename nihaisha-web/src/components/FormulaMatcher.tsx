import React, { useState, useMemo, useEffect } from 'react';
import { formulasData, Formula } from '../data/formulas';
import { hantangData } from '../data/hantangFormulas';
import { loadAllMergedCases, MergedCase } from '../data/cases';
import { PageHeader } from './PageHeader';
import { MobileBackBar } from './MobileBackBar';
import { BookmarkButton } from './BookmarkButton';
import { ReferenceTarget } from './ReferenceDrawer';
import { matchPinyinQuery } from '../utils/pinyin';
import { TabId, RecentStudyItem, recordRecentStudyItem } from '../utils/navigation';
import { 
  FlaskConical, 
  Search, 
  Sparkles, 
  Check, 
  AlertTriangle, 
  ChevronRight, 
  ChevronDown,
  BookOpen,
  Filter,
  Layers,
  GitBranch,
  ArrowRight,
  HelpCircle,
  Activity,
  CheckCircle2,
  X,
  Scale,
  Columns2,
  ArrowLeftRight,
  Leaf,
  ClipboardPlus
} from 'lucide-react';
import { HerbMatrixExplorer } from './HerbMatrixExplorer';
import { pinFormulaToCase } from '../utils/clinicalCaseSession';

// 口语化现代症状映射字典
const colloquialMapping: { [key: string]: string[] } = {
  '怕冷': ['恶寒', '恶风', '身微畏寒', '手足冰冷'],
  '怕风': ['恶风', '恶寒'],
  '出虚汗': ['自汗出', '汗出', '盗汗'],
  '爱出汗': ['自汗出', '多汗', '汗出'],
  '不出汗': ['无汗', '毛孔闭塞'],
  '脖子酸痛': ['项背强急', '项背强几几', '颈项僵硬'],
  '脖子发紧': ['项背强急', '项背强几几'],
  '拉肚子': ['下利', '自利', '泄泻', '便溏'],
  '拉稀水': ['下利清谷', '自利益甚', '协热下利'],
  '胃胀': ['心下痞', '心下急', '腹满', '胃脘痞满'],
  '恶心想吐': ['干呕', '喜呕', '恶心干呕', '呕逆'],
  '心慌心跳快': ['心悸', '心动悸', '心慌', '怔忡'],
  '失眠睡不着': ['失眠', '烦躁不得眠', '但欲寐', '虚劳虚烦不得眠'],
  '半夜剧咳': ['咳逆上气', '咳吐白痰', '咳喘', '胸闷咳喘'],
  '手脚冰凉': ['手足厥冷', '手足逆冷', '四肢厥逆', '身冷'],
  '口干口苦': ['口苦', '咽干', '目眩', '口渴引饮'],
  '发高烧': ['发热', '身大热', '日晡潮热', '翕翕发热']
};

// 26 对经典类证鉴别知识库
const differentialPairs = [
  {
    title: '麻黄汤 VS 桂枝汤 (太阳表寒虚实鉴别)',
    keyPoint: '有汗为桂枝汤（表虚营卫不和）；无汗全身痛为麻黄汤（表实寒邪闭表）。',
    formulaA: { name: '麻黄汤', cue: '无汗、恶寒甚、头项强痛、全身骨节酸痛、脉浮紧。' },
    formulaB: { name: '桂枝汤', cue: '有汗、恶风、微发热、鼻鸣干呕、脉浮缓浮弱。' }
  },
  {
    title: '大青龙汤 VS 小青龙汤 (外寒里热 VS 外寒内饮)',
    keyPoint: '里热烦躁用大青龙（重用石膏清内热）；里寒水饮咳白痰用小青龙（细辛干姜温化寒饮）。',
    formulaA: { name: '大青龙汤', cue: '恶寒高热无汗伴烦躁不安、口渴喜冷饮，表寒里热流感重症。' },
    formulaB: { name: '小青龙汤', cue: '恶寒发热、咳喘不能平卧、吐大量白色泡沫清稀痰、遇冷加重。' }
  },
  {
    title: '大承气汤 VS 小承气汤 VS 调胃承气汤 (阳明腑实三承气)',
    keyPoint: '痞满燥实坚全见用大承气；痞满实而无坚燥用小承气；但见燥实无胀满用调胃承气。',
    formulaA: { name: '大承气汤', cue: '大黄+厚朴+枳实+芒硝。日晡潮热、谵语腹满痛拒按、大便数日不通。' },
    formulaB: { name: '小承气汤', cue: '大黄+厚朴+枳实。腹微满、大便硬、无潮热谵语。' }
  },
  {
    title: '小柴胡汤 VS 大柴胡汤 (少阳枢机 VS 少阳阳明合病)',
    keyPoint: '少阳半表半里用小柴胡；兼有阳明内实大便秘结心下急痛用大柴胡（去参草加大黄枳实芍药）。',
    formulaA: { name: '小柴胡汤', cue: '口苦、咽干、目眩、往来寒热、胸胁苦满、嘿嘿不欲饮食、心烦喜呕。' },
    formulaB: { name: '大柴胡汤', cue: '少阳证仍在，加心下急痛、大便干燥、呕不止、郁郁微烦。' }
  },
  {
    title: '理中汤 VS 四逆汤 (太阴脾虚寒 VS 少阴心肾真阳衰)',
    keyPoint: '病在太阴中焦脾胃用理中汤（温中健脾）；病在少阴下焦命门心肾用四逆汤（回阳救逆）。',
    formulaA: { name: '理中汤', cue: '人参+白术+干姜+甘草。腹满食不下、吐利腹痛、手足温或微凉。' },
    formulaB: { name: '四逆汤', cue: '生附子+干姜+炙甘草。四肢厥冷至膝、脉微细欲绝、但欲寐、下利清谷。' }
  },
  {
    title: '真武汤 VS 附子汤 (阳虚水泛 VS 阳虚寒湿身痛)',
    keyPoint: '水饮内停眩晕心悸小便不利头重身晃用真武汤；寒湿深袭骨节剧痛背恶寒用附子汤（倍白术加人参）。',
    formulaA: { name: '真武汤', cue: '茯苓+白芍+白术+生姜+炮附子。头眩、心下悸、身瞤动振振欲擗地、下肢水肿。' },
    formulaB: { name: '附子汤', cue: '附子+茯苓+人参+白术(倍)+白芍。少阴病身体痛、骨节痛、手足寒、背恶寒。' }
  }
];

const INLINE_CN_NUM: Record<string, number> = {
  半: 0.5, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 十二: 12, 十四: 14, 十六: 16,
};

function convertInlineDosage(dosageText: string, liangGrams: number, scale: number): string | null {
  const halfMatch = dosageText.match(/([一二三四五六七八九十])两半/);
  if (halfMatch) {
    const v = (INLINE_CN_NUM[halfMatch[1]] || 1) + 0.5;
    return `${Math.round(v * liangGrams * scale * 10) / 10}g`;
  }
  const liangMatch = dosageText.match(/(十二|十四|十六|[半一二三四五六七八九十])两/);
  if (liangMatch) {
    const v = INLINE_CN_NUM[liangMatch[1]] ?? 1;
    return `${Math.round(v * liangGrams * scale * 10) / 10}g`;
  }
  if (dosageText.includes('半斤')) return `${Math.round(8 * liangGrams * scale * 10) / 10}g`;
  if (dosageText.includes('一斤')) return `${Math.round(16 * liangGrams * scale * 10) / 10}g`;
  const gMatch = dosageText.match(/(\d+(?:\.\d+)?)(?:\s*[~～-]\s*(\d+(?:\.\d+)?))?\s*g/i);
  if (gMatch) {
    const low = parseFloat(gMatch[1]);
    const high = gMatch[2] ? parseFloat(gMatch[2]) : null;
    return high ? `${Math.round(low * scale)}~${Math.round(high * scale)}g` : `${Math.round(low * scale * 10) / 10}g`;
  }
  return null;
}

function normalizeHerbBase(herb: string): string {
  const cleaned = herb
    .replace(/[（(].*?[）)]/g, '')
    .replace(/\s+/g, '')
    .trim();
  const stripped = cleaned.replace(/^(?:生|炙|炮|炒|制|法|清|酒|醋|盐|蜜|焦|姜|熟|干|淡|川|怀|北|南|东|西|广|杭|京)/, '');
  if (stripped === '芍' || cleaned.includes('白芍') || cleaned.includes('芍药')) return '芍药';
  if (cleaned.includes('甘草')) return '甘草';
  if (cleaned.includes('附子')) return '附子';
  if (cleaned.includes('大黄')) return '大黄';
  if (cleaned.includes('半夏')) return '半夏';
  if (cleaned.includes('石膏')) return '石膏';
  if (cleaned.includes('白术') || cleaned.includes('苍术')) return cleaned.includes('苍术') ? '苍术' : '白术';
  if (cleaned.includes('生姜')) return '生姜';
  if (cleaned.includes('干姜')) return '干姜';
  return stripped.length >= 2 ? stripped : cleaned;
}

const CLASSIC_COMPARE_PAIRS: Array<{ label: string; idA: string; idB: string; note: string }> = [
  { label: '桂枝汤 vs 麻黄汤', idA: 'f-guizhi', idB: 'f-mahuang', note: '太阳表虚有汗 vs 表实无汗' },
  { label: '大青龙 vs 小青龙', idA: 'f-daqinglong', idB: 'f-xiaoqinglong', note: '表寒里热烦躁 vs 外寒内饮白痰' },
  { label: '小柴胡 vs 大柴胡', idA: 'f-xiaochaihu', idB: 'f-dachaihu', note: '少阳枢机和解 vs 少阳阳明合病' },
  { label: '大承气 vs 小承气', idA: 'f-dachengqi', idB: 'f-xiaochengqi', note: '痞满燥实坚 vs 痞满实无坚燥' },
  { label: '理中汤 vs 四逆汤', idA: 'f-lizhong', idB: 'f-sinian', note: '太阴中焦脾寒 vs 少阴命门真阳衰' },
  { label: '真武汤 vs 五苓散', idA: 'f-zhenwu', idB: 'f-wuling', note: '少阴阳虚水泛 vs 太阳膀胱蓄水' },
];

interface FormulaMatcherProps {
  initialItemId?: string;
  onNavigate?: (tab: TabId, itemId?: string, meta?: Omit<RecentStudyItem, 'timestamp'>) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
}

export const FormulaMatcher: React.FC<FormulaMatcherProps> = ({
  initialItemId,
  onNavigate,
  onOpenReference,
}) => {
  const [activeTab, setActiveTab] = useState<'match' | 'herb' | 'tree' | 'differential' | 'compare'>('match');
  const [allMergedCases, setAllMergedCases] = useState<MergedCase[]>([]);
  const [liangStandard, setLiangStandard] = useState<3 | 15>(3);
  const [dosageScale, setDosageScale] = useState<number>(1);
  const [compareIdA, setCompareIdA] = useState<string>('f-guizhi');
  const [compareIdB, setCompareIdB] = useState<string>('f-mahuang');

  // Search & Match Mode
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [selectedFormula, setSelectedFormula] = useState<Formula>(() => {
    if (initialItemId) {
      const found = formulasData.find(f => f.id === initialItemId || f.name === initialItemId);
      if (found) return found;
    }
    return formulasData[0];
  });
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [showSymptomPicker, setShowSymptomPicker] = useState(false);
  const [mobilePane, setMobilePane] = useState<'list' | 'detail'>(() =>
    initialItemId ? 'detail' : 'list'
  );
  const [pinnedFormulaId, setPinnedFormulaId] = useState<string | null>(null);

  const handlePinFormulaToCase = (formulaId: string) => {
    pinFormulaToCase(formulaId, 'formula');
    setPinnedFormulaId(formulaId);
    window.setTimeout(() => setPinnedFormulaId(prev => (prev === formulaId ? null : prev)), 2000);
  };

  useEffect(() => {
    if (!initialItemId) return;
    const found = formulasData.find(f => f.id === initialItemId || f.name === initialItemId);
    if (found) {
      setActiveTab('match');
      setSelectedSymptoms([]);
      setActiveCategory('all');
      setSearchFilter('');
      setSelectedFormula(found);
      setMobilePane('detail');
    }
  }, [initialItemId]);

  const selectFormulaAndTrack = (formula: Formula) => {
    setSelectedFormula(formula);
    setActiveTab('match');
    setMobilePane('detail');
    recordRecentStudyItem({
      tab: 'matcher',
      itemId: formula.id,
      title: formula.name,
      subtitle: formula.indications,
      categoryLabel: '经方辨证',
    });
  };

  const jumpToFormulaByName = (formulaName: string) => {
    const clean = formulaName.replace(/[《》\s]/g, '');
    const found = formulasData.find(
      f => f.name === clean || f.name.includes(clean) || clean.includes(f.name)
    );
    if (found) {
      setSelectedSymptoms([]);
      setActiveCategory('all');
      setSearchFilter('');
      selectFormulaAndTrack(found);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const relatedHanTang = useMemo(() => {
    if (!selectedFormula) return [];
    const baseName = selectedFormula.name.replace(/汤|散|丸|饮$/, '');
    return hantangData
      .filter(
        h =>
          h.prototype.includes(selectedFormula.name) ||
          (baseName.length >= 2 && h.prototype.includes(baseName))
      )
      .slice(0, 4);
  }, [selectedFormula]);

  const [matchingCases, setMatchingCases] = useState<MergedCase[]>([]);
  const [casesLoading, setCasesLoading] = useState(false);

  useEffect(() => {
    if (!selectedFormula) return;
    let cancelled = false;
    setCasesLoading(true);
    loadAllMergedCases()
      .then(allCases => {
        if (cancelled) return;
        setAllMergedCases(allCases);
        const name = selectedFormula.name;
        const found = allCases
          .filter(c => (c.formula || '').includes(name) || (c.insights || '').includes(name))
          .slice(0, 3);
        setMatchingCases(found);
      })
      .finally(() => {
        if (!cancelled) setCasesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedFormula]);

  // 6-Meridian Decision Tree Wizard State
  const [step1Biao, setStep1Biao] = useState<string>(''); // 表证选择
  const [step2Li, setStep2Li] = useState<string>(''); // 里热/腑实
  const [step3Shaoyang, setStep3Shaoyang] = useState<string>(''); // 半表半里
  const [step4SanYin, setStep4SanYin] = useState<string>(''); // 三阴寒热
  const [diffFilter, setDiffFilter] = useState<string>(''); // 类证鉴别搜索

  const symptomCategories = [
    {
      id: 'biao',
      name: '表证与寒热',
      items: ['发热', '恶寒', '恶风', '微发热', '往来寒热', '汗出', '无汗', '盗汗', '怕冷', '手足冰冷', '面色黧黑']
    },
    {
      id: 'tou',
      name: '头项五官',
      items: ['头痛', '头晕', '项背强急', '目赤肿痛', '咽痛', '口苦', '口干舌燥', '鼻塞流清涕', '耳鸣']
    },
    {
      id: 'xiong',
      name: '胸肺与咳喘',
      items: ['咳嗽', '喘促气急', '咳吐黄稠痰', '咳吐清稀泡沫白痰', '胸胁苦满', '胸痛彻背', '心悸怔忡', '心烦易怒', '失眠多梦']
    },
    {
      id: 'piwei',
      name: '脾胃与消化',
      items: ['恶心干呕', '喜呕', '胃脘痞闷', '消渴引饮', '不欲饮食', '腹痛', '腹满胀痛', '大便秘结', '下利清谷', '日晡所发潮热', '谵语']
    },
    {
      id: 'shui',
      name: '水饮与二便',
      items: ['小便不利', '水肿', '一身悉肿', '小便短赤', '腰痛重着', '自汗出', '小便频数']
    }
  ];

  const toggleSymptom = (s: string) => {
    if (selectedSymptoms.includes(s)) {
      setSelectedSymptoms(selectedSymptoms.filter(item => item !== s));
    } else {
      setSelectedSymptoms([...selectedSymptoms, s]);
    }
  };

  // Expanded search matching including colloquial mapping
  const matchedFormulas = useMemo(() => {
    const allSearchTerms: string[] = [];
    selectedSymptoms.forEach(sym => {
      allSearchTerms.push(sym);
      if (colloquialMapping[sym]) {
        allSearchTerms.push(...colloquialMapping[sym]);
      }
    });

    return formulasData.map(formula => {
      let score = 0;
      const matched: string[] = [];

      allSearchTerms.forEach(term => {
        if (
          formula.indications.includes(term) ||
          formula.niInsights.includes(term) ||
          formula.pulse.includes(term) ||
          formula.symptoms.some(s => s.includes(term) || term.includes(s))
        ) {
          score += 1;
          if (!matched.includes(term)) matched.push(term);
        }
      });

      const matchPercent = selectedSymptoms.length > 0 
        ? Math.min(100, Math.round((score / (selectedSymptoms.length || 1)) * 100))
        : 0;

      return { formula, score, matched, matchPercent };
    })
    .filter(item => selectedSymptoms.length === 0 ? true : item.score > 0)
    .sort((a, b) => b.score - a.score);
  }, [selectedSymptoms]);

  const displayedFormulas = useMemo(() => {
    return matchedFormulas.filter(item => {
      if (activeCategory !== 'all' && item.formula.meridian !== activeCategory) return false;
      if (searchFilter) {
        const q = searchFilter.trim();
        let expandedWords = [q];
        Object.keys(colloquialMapping).forEach(k => {
          if (q.includes(k) || k.includes(q)) {
            expandedWords.push(...colloquialMapping[k]);
          }
        });

        const matchName = matchPinyinQuery(item.formula.name, q);
        const matchInd = expandedWords.some(w => matchPinyinQuery(item.formula.indications, w));
        const matchHerbs = item.formula.ingredients.some(ing => matchPinyinQuery(ing.herb, q));
        const matchNi = matchPinyinQuery(item.formula.niInsights, q);
        if (!matchName && !matchInd && !matchHerbs && !matchNi) return false;
      }
      return true;
    });
  }, [matchedFormulas, activeCategory, searchFilter]);

  // Enhanced Decision Tree Output Calculation (Including Combined Syndromes)
  const treeDiagnosis = useMemo(() => {
    if (!step1Biao && !step2Li && !step3Shaoyang && !step4SanYin) {
      return null;
    }

    let meridian = '太阳病';
    let pathogenesis = '';
    let mainFormula = '桂枝汤';
    let advice = '';

    // Combined syndrome: 太阳 + 少阳 (柴胡桂枝汤)
    if (step1Biao === '汗出恶风' && step3Shaoyang === '往来寒热口苦') {
      return {
        meridian: '太阳少阳合病并病证',
        pathogenesis: '发热恶寒，肢体烦痛，微呕，心下支结，表证未除而少阳枢机不利。',
        mainFormula: '柴胡桂枝汤',
        advice: '桂枝汤调和营卫以解表，小柴胡汤调达枢机以清半表半里。小儿反复发热、肝胆胃肠综合征特效。'
      };
    }

    // Combined syndrome: 少阳 + 阳明 (大柴胡汤)
    if (step3Shaoyang === '少阳阳明合病' || (step3Shaoyang === '往来寒热口苦' && step2Li === '日晡潮热便秘')) {
      return {
        meridian: '少阳阳明合病内实证',
        pathogenesis: '少阳枢机不利，胆火炽盛，下移阳明，燥屎内结，心下痞硬急痛。',
        mainFormula: '大柴胡汤',
        advice: '去人参甘草以防壅滞，加大黄枳实以通腑泻热，白芍缓急止痛。胆结石、急性胆囊炎、胰腺炎首选。'
      };
    }

    // Combined syndrome: 太阳 + 少阴 (麻黄附子细辛汤)
    if (step4SanYin === '手足厥冷欲寐' && step1Biao === '无汗恶寒骨痛') {
      return {
        meridian: '太阴少阴两感表里双解证',
        pathogenesis: '素体少阴阳虚，复感太阳严寒束表，表里俱病，发热脉沉。',
        mainFormula: '麻黄附子细辛汤',
        advice: '附子温补少阴命门真火，麻黄细辛散太阳之表寒，温阳发汗表里双解之第一圣方。'
      };
    }

    // Single Meridian deductions
    if (step1Biao === '汗出恶风') {
      meridian = '太阳中风表虚证';
      pathogenesis = '营卫不和，腠理疏松，风邪袭表。';
      mainFormula = '桂枝汤';
      advice = '服药后啜热稀粥一升以助胃气，温覆令微汗，不可大汗淋漓。';
    } else if (step1Biao === '无汗恶寒骨痛') {
      meridian = '太阳伤寒表实证';
      pathogenesis = '寒邪束表，卫阳被郁，毛孔紧闭，肺气不宣。';
      mainFormula = '麻黄汤';
      advice = '麻黄开毛孔，杏仁降气。服后微汗即止，不可过汗伤阳。';
    } else if (step1Biao === '无汗高热烦躁') {
      meridian = '太阳阳明合病·表寒里热大青龙汤证';
      pathogenesis = '外有严寒束表闭毛孔，内有阳明郁热烦躁。';
      mainFormula = '大青龙汤';
      advice = '生石膏重用倍于麻黄，清内热发外寒，小儿流感肺炎之圣药。';
    } else if (step3Shaoyang === '往来寒热口苦') {
      meridian = '少阳半表半里证';
      pathogenesis = '邪在半表半里，枢机不利，胆火上炎。';
      mainFormula = '小柴胡汤';
      advice = '柴胡引清气升，黄芩降浊热，半夏生姜降逆止呕。但见一证便是，不必悉具。';
    } else if (step2Li === '日晡潮热便秘') {
      meridian = '阳明腑实大承气汤证';
      pathogenesis = '燥屎阻结大肠，实热内炽，浊气上攻。';
      mainFormula = '大承气汤';
      advice = '痞满燥实坚全见，大承气荡涤热结，得下则止。阳明无死证！';
    } else if (step2Li === '大渴大热大汗') {
      meridian = '阳明经热白虎汤证';
      pathogenesis = '气分大热，津液大伤，火热内蒸。';
      mainFormula = '白虎加人参汤';
      advice = '生石膏一斤清热生津如降甘露，人参固护元气。';
    } else if (step4SanYin === '手足厥冷欲寐') {
      meridian = '少阴真阳衰微·四逆汤证';
      pathogenesis = '心肾阳衰，下焦极寒，阴阳有离决之险。';
      mainFormula = '四逆汤 / 通脉四逆汤';
      advice = '生附子大剂回阳救逆，干姜温中，炙甘草强心阳，手足转温即生。';
    } else if (step4SanYin === '头眩水肿心悸') {
      meridian = '少阴太阴阳虚水泛·真武汤证';
      pathogenesis = '脾肾阳虚，水气内停，不能气化。';
      mainFormula = '真武汤';
      advice = '茯苓白术健脾利水，炮附子壮肾阳，白芍敛阴止腹痛。';
    } else if (step4SanYin === '消渴气上撞心') {
      meridian = '厥阴病寒热错杂证';
      pathogenesis = '阴阳气不相顺接，上热下寒，木火刑金。';
      mainFormula = '乌梅丸 / 当归四逆汤';
      advice = '乌梅酸收安蛔，附子肉桂温下寒，黄连黄柏清上热。';
    }

    return { meridian, pathogenesis, mainFormula, advice };
  }, [step1Biao, step2Li, step3Shaoyang, step4SanYin]);

  const filteredDiffPairs = useMemo(() => {
    if (!diffFilter.trim()) return differentialPairs;
    const q = diffFilter.trim().toLowerCase();
    return differentialPairs.filter(p => 
      p.title.toLowerCase().includes(q) || 
      p.keyPoint.toLowerCase().includes(q) ||
      p.formulaA.name.toLowerCase().includes(q) ||
      p.formulaB.name.toLowerCase().includes(q)
    );
  }, [diffFilter]);

  const compareFormulaA = useMemo(
    () => formulasData.find(f => f.id === compareIdA) || formulasData[0],
    [compareIdA]
  );
  const compareFormulaB = useMemo(
    () => formulasData.find(f => f.id === compareIdB) || formulasData[1] || formulasData[0],
    [compareIdB]
  );

  const herbComparison = useMemo(() => {
    const mapA = new Map<string, { herb: string; dosage: string }>();
    const mapB = new Map<string, { herb: string; dosage: string }>();
    compareFormulaA.ingredients.forEach(ing => {
      const key = normalizeHerbBase(ing.herb);
      if (!mapA.has(key)) mapA.set(key, ing);
    });
    compareFormulaB.ingredients.forEach(ing => {
      const key = normalizeHerbBase(ing.herb);
      if (!mapB.has(key)) mapB.set(key, ing);
    });

    const shared: Array<{
      base: string;
      ingA: { herb: string; dosage: string };
      ingB: { herb: string; dosage: string };
    }> = [];
    const onlyA: Array<{ herb: string; dosage: string }> = [];
    const onlyB: Array<{ herb: string; dosage: string }> = [];

    mapA.forEach((ingA, key) => {
      const ingB = mapB.get(key);
      if (ingB) {
        shared.push({ base: key, ingA, ingB });
      } else {
        onlyA.push(ingA);
      }
    });
    mapB.forEach((ingB, key) => {
      if (!mapA.has(key)) {
        onlyB.push(ingB);
      }
    });

    return { shared, onlyA, onlyB };
  }, [compareFormulaA, compareFormulaB]);

  const openCompareByNames = (nameA: string, nameB?: string) => {
    const findByNameOrId = (q: string) => {
      const clean = q.replace(/[《》\s]/g, '');
      return formulasData.find(
        f => f.id === clean || f.name === clean || f.name.includes(clean) || clean.includes(f.name)
      );
    };
    const fA = findByNameOrId(nameA);
    const fB = nameB ? findByNameOrId(nameB) : undefined;
    if (fA) {
      setCompareIdA(fA.id);
      if (fB && fB.id !== fA.id) {
        setCompareIdB(fB.id);
      } else if (compareIdB === fA.id) {
        const fallback = formulasData.find(f => f.id !== fA.id);
        if (fallback) setCompareIdB(fallback.id);
      }
      setActiveTab('compare');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      
      {/* Unified Page Header */}
      <PageHeader
        icon={FlaskConical}
        badgeText="经方推导"
        badgeSubtext="口语反查 · 六经决策树 · 类证鉴别 · 双方案头对比"
        title="经方智能辨证与推导系统"
        description="支持口语症状反查、张仲景六经八纲合病决策树、经典相似经方类证鉴别，以及任意两首经方药味加减与病机并排对比。"
      />

      {/* Hairlined Editorial Mode Tabs */}
      <div className="flex items-center gap-6 mb-6 border-b border-[var(--card-border)] overflow-x-auto no-scrollbar">
        {[
          { id: 'match', label: '症状与口语反查', icon: Search },
          { id: 'herb', label: '以药反查与三方矩阵', icon: Leaf },
          { id: 'compare', label: '双方案头并排对比', icon: Columns2 },
          { id: 'tree', label: '六经辨证决策树', icon: GitBranch },
          { id: 'differential', label: '类证鉴别速查', icon: Sparkles },
        ].map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'match' | 'herb' | 'tree' | 'differential' | 'compare')}
              className={`py-2.5 text-xs sm:text-sm font-serif transition-colors flex items-center gap-1.5 whitespace-nowrap border-b-2 -mb-[1px] ${
                active
                  ? 'border-[var(--accent)] text-[var(--accent)] font-bold'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Symptom Match & Colloquial Search */}
      {activeTab === 'match' && (
        <div className="space-y-6">
          {/* Open Hairlined Search & Meridian Filter Strip */}
          <div className={`${mobilePane === 'detail' ? 'hidden lg:block' : 'block'} pb-4 border-b border-[var(--card-border)] space-y-3`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-[var(--text-subtle)]" />
                <input
                  type="text"
                  placeholder="输入症状、方名或拼音首字母 (如: 怕风、拉肚子、GZT、DCQ)..."
                  value={searchFilter}
                  onChange={e => setSearchFilter(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-[var(--card-bg)] border border-[var(--card-border)] text-xs sm:text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowSymptomPicker(prev => !prev)}
                className={`px-3.5 py-2 border text-xs font-serif font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  showSymptomPicker || selectedSymptoms.length > 0
                    ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)]'
                    : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)]'
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                <span>症状标签点选</span>
                {selectedSymptoms.length > 0 && (
                  <span className="font-mono tabular-nums">({selectedSymptoms.length})</span>
                )}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showSymptomPicker ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Hairlined Meridian Selector */}
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pt-1">
              {[
                { id: 'all', label: '全部六经' },
                { id: '太阳篇', label: '太阳篇' },
                { id: '阳明篇', label: '阳明篇' },
                { id: '少阳篇', label: '少阳篇' },
                { id: '太阴篇', label: '太阴篇' },
                { id: '少阴篇', label: '少阴篇' },
                { id: '厥阴篇', label: '厥阴篇' },
                { id: '水气病', label: '水气病' },
                { id: '杂病与妇科', label: '杂病妇科' },
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`pb-1 text-xs font-serif whitespace-nowrap transition-colors border-b ${
                    activeCategory === cat.id
                      ? 'border-[var(--accent)] text-[var(--accent)] font-bold'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Selected Symptoms Inline Strip when picker collapsed */}
            {!showSymptomPicker && selectedSymptoms.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--card-border-subtle)]">
                <span className="text-[11px] text-[var(--text-muted)] font-serif">已选症状：</span>
                {selectedSymptoms.map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSymptom(s)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-[var(--accent-solid)] text-[var(--accent-on-solid)] text-[11px] font-medium"
                  >
                    {s}
                    <X className="w-3 h-3" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSelectedSymptoms([])}
                  className="text-[11px] text-[var(--accent)] hover:underline ml-1"
                >
                  清空
                </button>
              </div>
            )}

            {/* Collapsible Symptom Chips Picker */}
            {showSymptomPicker && (
              <div className="space-y-3 pt-3 border-t border-[var(--card-border-subtle)]">
                <div className="text-xs font-serif font-bold text-[var(--text-muted)] flex items-center justify-between">
                  <span>临床常见症状多选反查</span>
                  {selectedSymptoms.length > 0 && (
                    <button
                      onClick={() => setSelectedSymptoms([])}
                      className="text-[var(--accent)] hover:underline"
                    >
                      清空已选 ({selectedSymptoms.length})
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {symptomCategories.map(cat => (
                    <div key={cat.id} className="border-t border-[var(--card-border)] pt-2 space-y-2">
                      <div className="text-[11px] font-bold text-[var(--accent)] font-serif">{cat.name}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {cat.items.map(s => {
                          const isChecked = selectedSymptoms.includes(s);
                          return (
                            <button
                              key={s}
                              onClick={() => toggleSymptom(s)}
                              className={`px-2 py-0.5 text-[11px] transition-colors border ${
                                isChecked
                                  ? 'bg-[var(--accent-solid)] border-[var(--accent)] text-[var(--accent-on-solid)] font-bold'
                                  : 'bg-[var(--card-bg)] text-[var(--text-muted)] border-[var(--card-border)] hover:border-[var(--accent)]'
                              }`}
                            >
                              {s}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Back Bar when inspecting detail */}
          {mobilePane === 'detail' && selectedFormula && (
            <MobileBackBar
              onBack={() => setMobilePane('list')}
              backLabel={`返回经方目录 (${displayedFormulas.length})`}
              currentTitle={selectedFormula.name}
              meta={`${selectedFormula.meridian} · ${selectedFormula.category}`}
            />
          )}

          {/* Formulas Apothecary Ledger & Song-Edition Prescription Sheet */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Hairlined Apothecary Ledger (5 cols) */}
            <aside className={`${mobilePane === 'detail' ? 'hidden lg:block' : 'block'} lg:col-span-5 lg:border-r lg:border-[var(--card-border)] lg:pr-6`}>
              <div className="flex items-center justify-between pb-2 text-[11px] font-serif text-[var(--text-muted)] tracking-widest">
                <span>经方方目索引</span>
                <span className="font-mono tabular-nums">共 {displayedFormulas.length} 方</span>
              </div>

              {displayedFormulas.length === 0 ? (
                <div className="py-10 text-center border-y border-[var(--card-border)] text-sm font-serif text-[var(--text-muted)]">
                  未找到完全匹配的经方，请尝试减少或更换症状关键词。
                </div>
              ) : (
                <div className="border-y border-[var(--card-border)] divide-y divide-[var(--card-border-subtle)] lg:max-h-[680px] lg:overflow-y-auto custom-scrollbar">
                  {displayedFormulas.map(item => {
                    const isSelected = selectedFormula.id === item.formula.id;
                    return (
                      <button
                        key={item.formula.id}
                        type="button"
                        onClick={() => selectFormulaAndTrack(item.formula)}
                        className={`w-full text-left py-3 pr-2 transition-colors block ${
                          isSelected
                            ? 'border-l-2 border-[var(--accent)] pl-3 bg-[var(--card-bg)]'
                            : 'border-l-2 border-transparent pl-2.5 hover:bg-[var(--card-bg)]'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="flex items-baseline gap-2 min-w-0">
                            <h4 className={`font-serif text-base truncate ${isSelected ? 'font-bold text-[var(--accent)]' : 'font-bold text-[var(--text-main)]'}`}>
                              {item.formula.name}
                            </h4>
                            <span className="text-[11px] font-serif text-[var(--text-subtle)] shrink-0">
                              {item.formula.meridian}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {item.matchPercent > 0 ? (
                              <span className="text-[11px] font-mono tabular-nums font-bold text-[var(--jade)]">
                                契合 {item.matchPercent}%
                              </span>
                            ) : (
                              <span className="text-[11px] text-[var(--text-subtle)] truncate max-w-[90px]">
                                {item.formula.category}
                              </span>
                            )}
                            <ChevronRight className="w-3.5 h-3.5 text-[var(--text-subtle)] lg:hidden" />
                          </div>
                        </div>

                        <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-2 leading-relaxed">
                          {item.formula.indications}
                        </p>

                        {item.matched.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {item.matched.map((m, idx) => (
                              <span key={idx} className="text-[10px] font-medium text-[var(--accent)]">
                                ✓ {m}
                              </span>
                            ))}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </aside>

            {/* Right Column: Song-Edition Clinical Prescription Sheet (7 cols) */}
            <div className={`${mobilePane === 'list' ? 'hidden lg:block' : 'block'} lg:col-span-7 lg:sticky lg:top-[76px]`}>
              {selectedFormula && (
                <article className="song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-6">
                  {/* Subtle right-edge vertical stamp */}
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[var(--text-subtle)] opacity-60 select-none pointer-events-none"
                  >
                    汉唐经方处方笺 · {selectedFormula.meridian}
                  </div>

                  {/* Prescription Masthead */}
                  <header className="border-b border-[var(--card-border)] pb-4 flex items-start justify-between flex-wrap gap-3">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="vermilion-stamp">{selectedFormula.meridian}</span>
                        <span className="text-xs text-[var(--text-muted)] font-serif">
                          {selectedFormula.category} · 仲景原方
                        </span>
                      </div>
                      <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] mt-2 tracking-tight leading-snug">
                        {selectedFormula.name}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => handlePinFormulaToCase(selectedFormula.id)}
                        className="px-2.5 py-1.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                      >
                        {pinnedFormulaId === selectedFormula.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[var(--jade)]" />
                            <span className="text-[var(--jade)]">已入案笺</span>
                          </>
                        ) : (
                          <>
                            <ClipboardPlus className="w-3.5 h-3.5 text-[var(--accent)]" />
                            <span>加入案笺</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openCompareByNames(selectedFormula.id)}
                        className="px-2.5 py-1.5 border border-[var(--card-border)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-serif font-medium text-[var(--text-muted)] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                      >
                        <Columns2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>双方案头对比</span>
                      </button>
                      {onOpenReference && (
                        <button
                          type="button"
                          onClick={() => onOpenReference({ type: 'formula', id: selectedFormula.id })}
                          className="px-2.5 py-1.5 border border-[var(--card-border)] hover:border-[var(--accent)] text-xs font-serif font-medium text-[var(--accent)] transition-colors whitespace-nowrap"
                        >
                          朱批浮笺
                        </button>
                      )}
                      <BookmarkButton
                        tab="matcher"
                        itemId={selectedFormula.id}
                        title={selectedFormula.name}
                        subtitle={selectedFormula.indications}
                        categoryLabel="经方辨证"
                      />
                    </div>
                  </header>

                  {/* Precision Tabular Herb & Han-to-Gram Conversion Ledger */}
                  <section className="space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="text-xs font-bold text-[var(--accent)] font-serif tracking-[0.14em] flex items-center gap-1.5">
                        <Scale className="w-3.5 h-3.5" />
                        <span>方药组成与实时汉制克数换算</span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap text-[11px]">
                        <div className="inline-flex border border-[var(--card-border)]">
                          <button
                            type="button"
                            onClick={() => setLiangStandard(3)}
                            className={`px-2 py-0.5 transition-colors ${
                              liangStandard === 3 ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                            }`}
                          >
                            1两=3g
                          </button>
                          <button
                            type="button"
                            onClick={() => setLiangStandard(15)}
                            className={`px-2 py-0.5 transition-colors ${
                              liangStandard === 15 ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                            }`}
                          >
                            1两=15g
                          </button>
                        </div>
                        <div className="inline-flex items-center gap-1">
                          {[0.5, 1, 1.5, 2].map(m => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setDosageScale(m)}
                              className={`px-1.5 py-0.5 border font-mono tabular-nums transition-colors ${
                                dosageScale === m
                                  ? 'border-[var(--accent)] text-[var(--accent)] font-bold'
                                  : 'border-[var(--card-border)] text-[var(--text-muted)] hover:border-[var(--accent)]'
                              }`}
                            >
                              {m}×
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="border-y border-[var(--card-border)] overflow-x-auto">
                      <table className="w-full text-left text-xs sm:text-sm border-collapse">
                        <thead>
                          <tr className="border-b border-[var(--card-border)] text-[11px] font-serif text-[var(--text-subtle)]">
                            <th className="py-2 font-medium">药味</th>
                            <th className="py-2 font-medium">仲景原量</th>
                            <th className="py-2 font-medium text-right">现代折算克数</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--card-border-subtle)]">
                          {selectedFormula.ingredients.map((ing, idx) => {
                            const est = convertInlineDosage(ing.dosage, liangStandard, dosageScale);
                            return (
                              <tr key={idx}>
                                <td className="py-2 font-serif font-bold text-[var(--text-main)]">{ing.herb}</td>
                                <td className="py-2 text-[var(--text-muted)] font-mono tabular-nums">{ing.dosage}</td>
                                <td className="py-2 text-right font-mono tabular-nums font-bold text-[var(--accent)]">
                                  {est ? `≈ ${est}` : '按原法'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </section>

                  {/* Indications & Pulse (Clean Editorial Sections) */}
                  <section className="space-y-4 text-sm sm:text-[15px]">
                    <div>
                      <div className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-[0.14em] mb-2">
                        【主要主治条文】
                      </div>
                      <p className="text-[var(--text-main)] font-serif">{selectedFormula.indications}</p>
                    </div>
                    <div className="pt-3.5 border-t border-[var(--card-border-subtle)] flex flex-wrap items-baseline gap-2">
                      <span className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-[0.12em] shrink-0">【脉象指针】</span>
                      <span className="text-[var(--text-main)] font-serif leading-[1.85] tracking-[0.03em]">{selectedFormula.pulse}</span>
                    </div>
                  </section>

                  {/* Ni Haisha Insights as Vermilion Marginalia */}
                  <section className="song-marginalia-note">
                    <div className="text-xs font-bold text-[var(--accent)] flex items-center gap-2 font-serif tracking-[0.14em]">
                      <span className="song-kicker-mark" aria-hidden="true" />
                      <span>倪海厦经方临证辨析与深意</span>
                    </div>
                    <p className="text-sm sm:text-[15px] text-[var(--text-main)] font-serif">
                      {selectedFormula.niInsights}
                    </p>
                  </section>

                  {/* Contraindications */}
                  {selectedFormula.contraindications && (
                    <section className="border-l-2 border-[var(--accent)] pl-4 py-1.5 text-xs sm:text-sm text-[var(--text-muted)] flex items-start gap-2 leading-[1.82] tracking-[0.025em]">
                      <AlertTriangle className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-1" />
                      <div>
                        <strong className="text-[var(--accent)] font-serif tracking-[0.06em]">禁忌注意：</strong>
                        {selectedFormula.contraindications}
                      </div>
                    </section>
                  )}

                  {/* Embedded Live Florida Clinic Cases matching this formula */}
                  <section className="pt-4 border-t border-[var(--card-border-subtle)] space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-serif">
                      <span className="font-bold text-[var(--text-muted)] tracking-wider">
                        【佛州汉唐同方实战医案】
                      </span>
                      {onNavigate && (
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate('cases', `q:${selectedFormula.name}`, {
                              tab: 'cases',
                              itemId: `q:${selectedFormula.name}`,
                              title: `医案检索 · ${selectedFormula.name}`,
                              subtitle: `检索 1,257 例实战医案中包含「${selectedFormula.name}」的病案`,
                              categoryLabel: '临证医案',
                            })
                          }
                          className="text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                        >
                          <span>检索全部相关医案</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    {casesLoading ? (
                      <div className="text-xs text-[var(--text-subtle)] py-2">正在检索汉唐医案库...</div>
                    ) : matchingCases.length === 0 ? (
                      <div className="text-xs text-[var(--text-subtle)] py-1">
                        医案库中暂无直接以「{selectedFormula.name}」命名的独立条文，可点击右上角检索更多加减化裁案。
                      </div>
                    ) : (
                      <div className="border-y border-[var(--card-border-subtle)] divide-y divide-[var(--card-border-subtle)]">
                        {matchingCases.map(c => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() =>
                              onNavigate &&
                              onNavigate('cases', String(c.id), {
                                tab: 'cases',
                                itemId: String(c.id),
                                title: `医案 #${c.id} · ${c.diagnosis || '临床辨证施治'}`,
                                subtitle: c.formula || c.pathology || '',
                                categoryLabel: '临证医案',
                              })
                            }
                            className="w-full text-left py-2.5 hover:text-[var(--accent)] transition-colors flex items-baseline justify-between gap-3 group"
                          >
                            <div className="min-w-0">
                              <span className="font-mono text-[11px] text-[var(--accent)] mr-2">#{c.id}</span>
                              <span className="font-serif text-xs sm:text-sm font-medium text-[var(--text-main)] group-hover:text-[var(--accent)]">
                                {c.diagnosis || '临床辨证施治案'}
                              </span>
                              {c.outcome && (
                                <p className="text-[11px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                                  转归：{c.outcome}
                                </p>
                              )}
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-[var(--text-subtle)] group-hover:text-[var(--accent)] shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* Cross-Module Archival Links */}
                  {onNavigate && (
                    <footer className="pt-4 border-t border-[var(--card-border-subtle)] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-serif">
                      <button
                        type="button"
                        onClick={() => {
                          const targetBook =
                            selectedFormula.meridian.includes('杂病') || selectedFormula.meridian.includes('水气')
                              ? 'jingui'
                              : 'shanghan';
                          onNavigate('reader', targetBook, {
                            tab: 'reader',
                            itemId: targetBook,
                            title: targetBook === 'jingui' ? '人纪·金匮要略' : '人纪·伤寒论',
                            subtitle: `对照精读「${selectedFormula.name}」相关原著条文`,
                            categoryLabel: '典籍经阁',
                          });
                        }}
                        className="inline-flex items-center gap-1 text-[var(--text-main)] hover:text-[var(--accent)] transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>
                          {selectedFormula.meridian.includes('杂病') || selectedFormula.meridian.includes('水气')
                            ? '精读《金匮要略》'
                            : '精读《伤寒论》'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onNavigate('converter', selectedFormula.id, {
                            tab: 'converter',
                            itemId: selectedFormula.id,
                            title: `${selectedFormula.name} · 合方配伍`,
                            subtitle: '载入汉制剂量与自由合方配伍台',
                            categoryLabel: '剂量配伍',
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--accent-border)] bg-[var(--card-bg)] text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] font-bold transition-colors"
                      >
                        <span>载入合方配伍台</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>

                      {relatedHanTang.map(ht => (
                        <button
                          key={ht.code}
                          type="button"
                          onClick={() =>
                            onNavigate('hantang', ht.code, {
                              tab: 'hantang',
                              itemId: ht.code,
                              title: `${ht.code} · ${ht.name}`,
                              subtitle: ht.indications,
                              categoryLabel: '汉唐方剂',
                            })
                          }
                          className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                        >
                          <span className="font-mono">{ht.code}</span>
                          <span>{ht.name}</span>
                        </button>
                      ))}
                    </footer>
                  )}
                </article>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Tab 2: 6-Meridian Decision Tree Wizard */}
      {activeTab === 'tree' && (
        <div className="space-y-6">
          <div className="song-sheet p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--card-border)] pb-4">
              <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-[var(--accent)]" />
                <span>六经八纲推导问诊案（支持单经与多经并病推导）</span>
              </h3>
              {(step1Biao || step2Li || step3Shaoyang || step4SanYin) && (
                <button
                  onClick={() => {
                    setStep1Biao('');
                    setStep2Li('');
                    setStep3Shaoyang('');
                    setStep4SanYin('');
                  }}
                  className="text-xs font-serif text-[var(--accent)] hover:underline"
                >
                  重置问诊条件
                </button>
              )}
            </div>

            {/* Step 1: 表证与发热恶寒 */}
            <div className="space-y-2.5">
              <label className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-wider block">
                壹 · 表证与寒热发汗判定（太阳篇）
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: '汗出恶风', label: '有汗·恶风·发热·鼻鸣干呕（太阳中风）' },
                  { id: '无汗恶寒骨痛', label: '无汗·恶寒甚·一身骨节剧痛·喘（太阳伤寒）' },
                  { id: '无汗高热烦躁', label: '无汗·高热·烦躁不安·大渴（表寒里热大青龙）' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setStep1Biao(step1Biao === opt.id ? '' : opt.id)}
                    className={`p-3.5 border text-left text-xs sm:text-sm font-serif transition-colors ${
                      step1Biao === opt.id
                        ? 'border-[var(--accent)] border-l-2 bg-[var(--accent-light)] text-[var(--accent)] font-bold'
                        : 'border-[var(--card-border)] text-[var(--text-main)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: 半表半里枢机 */}
            <div className="space-y-2.5 pt-2 border-t border-[var(--card-border-subtle)]">
              <label className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-wider block">
                贰 · 半表半里少阳枢机判定（少阳篇）
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: '往来寒热口苦', label: '口苦·咽干·目眩·往来寒热·胸胁苦满·喜呕（少阳小柴胡证）' },
                  { id: '少阳阳明合病', label: '往来寒热兼腹满硬痛便秘·心下急痛（少阳阳明合病大柴胡证）' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setStep3Shaoyang(step3Shaoyang === opt.id ? '' : opt.id)}
                    className={`p-3.5 border text-left text-xs sm:text-sm font-serif transition-colors ${
                      step3Shaoyang === opt.id
                        ? 'border-[var(--accent)] border-l-2 bg-[var(--accent-light)] text-[var(--accent)] font-bold'
                        : 'border-[var(--card-border)] text-[var(--text-main)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: 阳明里热与二便 */}
            <div className="space-y-2.5 pt-2 border-t border-[var(--card-border-subtle)]">
              <label className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-wider block">
                叁 · 阳明经热与腑实判定（阳明篇）
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: '大渴大热大汗', label: '大热·大汗·大渴引饮·脉洪大（阳明经热白虎汤证）' },
                  { id: '日晡潮热便秘', label: '日晡潮热·大便数日不通·谵语腹满痛（阳明腑实承气汤证）' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setStep2Li(step2Li === opt.id ? '' : opt.id)}
                    className={`p-3.5 border text-left text-xs sm:text-sm font-serif transition-colors ${
                      step2Li === opt.id
                        ? 'border-[var(--accent)] border-l-2 bg-[var(--accent-light)] text-[var(--accent)] font-bold'
                        : 'border-[var(--card-border)] text-[var(--text-main)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 4: 三阴虚寒与厥阴 */}
            <div className="space-y-2.5 pt-2 border-t border-[var(--card-border-subtle)]">
              <label className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-wider block">
                肆 · 三阴脏腑虚寒与阴阳厥逆（太阴 / 少阴 / 厥阴）
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: '手足厥冷欲寐', label: '四肢厥冷·但欲寐·脉微细·下利清谷（少阴真阳衰四逆汤）' },
                  { id: '头眩水肿心悸', label: '头重眩晕·心下悸·下肢浮肿（阳虚水泛真武汤）' },
                  { id: '消渴气上撞心', label: '上热下寒·消渴·气上撞心·吐蛔（厥阴病乌梅丸）' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setStep4SanYin(step4SanYin === opt.id ? '' : opt.id)}
                    className={`p-3.5 border text-left text-xs sm:text-sm font-serif transition-colors ${
                      step4SanYin === opt.id
                        ? 'border-[var(--accent)] border-l-2 bg-[var(--accent-light)] text-[var(--accent)] font-bold'
                        : 'border-[var(--card-border)] text-[var(--text-main)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Deduction Result Output */}
          {treeDiagnosis ? (
            <div className="song-sheet p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--card-border)] pb-3">
                <span className="vermilion-stamp">六经辨证决策推导结论</span>
                <span className="text-xs font-serif text-[var(--text-muted)]">
                  遵循仲景《伤寒杂病论》与倪海厦人纪体系
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-[var(--card-border-subtle)]">
                <div className="pt-2 md:pt-0">
                  <span className="text-[11px] font-serif text-[var(--text-subtle)]">推导六经病位</span>
                  <h4 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug mt-1">{treeDiagnosis.meridian}</h4>
                </div>
                <div className="pt-3 md:pt-0 md:pl-6 flex flex-col justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-serif text-[var(--text-subtle)]">首选对证经方</span>
                    <h4 className="font-serif font-bold text-lg sm:text-xl text-[var(--accent)] tracking-tight leading-snug mt-1">{treeDiagnosis.mainFormula}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => jumpToFormulaByName(treeDiagnosis.mainFormula)}
                    className="inline-flex items-center gap-1 text-xs font-serif font-bold text-[var(--accent)] hover:underline self-start"
                  >
                    <span>打开处方笺与克数换算</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="pt-3 md:pt-0 md:pl-6">
                  <span className="text-[11px] font-serif text-[var(--text-subtle)]">核心病机透视</span>
                  <p className="text-xs sm:text-sm text-[var(--text-main)] mt-1 leading-relaxed">{treeDiagnosis.pathogenesis}</p>
                </div>
              </div>

              <div className="song-marginalia-note text-xs sm:text-sm text-[var(--text-main)] font-serif leading-relaxed">
                <strong className="text-[var(--accent)]">【倪师临证心法医嘱】</strong>{treeDiagnosis.advice}
              </div>
            </div>
          ) : (
            <div className="py-10 text-center border-y border-[var(--card-border)] text-sm font-serif text-[var(--text-muted)]">
              请在上方向导中选择一个或多个症状特征（支持多经同时选择），系统将自动推导六经合病证型与对证经方。
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Differential Diagnosis Pairs */}
      {activeTab === 'differential' && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-[var(--card-border)] pb-3">
            <Search className="w-4 h-4 text-[var(--text-subtle)]" />
            <input
              type="text"
              placeholder="搜索类证鉴别方名或辨证关键词 (如: 青龙、柴胡、承气、虚寒)..."
              value={diffFilter}
              onChange={e => setDiffFilter(e.target.value)}
              className="w-full text-xs sm:text-sm bg-transparent focus:outline-none text-[var(--text-main)]"
            />
            {diffFilter && (
              <button onClick={() => setDiffFilter('')} className="p-1 text-[var(--text-muted)] hover:text-[var(--accent)]">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredDiffPairs.map((pair, idx) => (
              <article key={idx} className="song-sheet p-6 space-y-4">
                <div className="flex items-baseline justify-between gap-2 border-b border-[var(--card-border-subtle)] pb-2.5 flex-wrap">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="font-mono tabular-nums text-xs font-bold text-[var(--accent)]">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <h4 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug">{pair.title}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCompareByNames(pair.formulaA.name, pair.formulaB.name)}
                    className="text-[11px] font-serif text-[var(--accent)] hover:underline inline-flex items-center gap-1 shrink-0"
                  >
                    <Columns2 className="w-3 h-3" />
                    <span>并排比药味</span>
                  </button>
                </div>

                <div className="song-marginalia-note text-xs text-[var(--text-main)] font-serif leading-relaxed">
                  <strong className="text-[var(--accent)]">辨证眼：</strong>{pair.keyPoint}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-[var(--card-border-subtle)]">
                  <button
                    type="button"
                    onClick={() => jumpToFormulaByName(pair.formulaA.name)}
                    className="text-left pt-2 space-y-1 group"
                  >
                    <div className="flex items-center justify-between">
                      <strong className="text-sm text-[var(--accent)] font-serif group-hover:underline">{pair.formulaA.name}</strong>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--text-subtle)] group-hover:text-[var(--accent)]" />
                    </div>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">{pair.formulaA.cue}</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToFormulaByName(pair.formulaB.name)}
                    className="text-left pt-2 sm:border-l sm:border-[var(--card-border-subtle)] sm:pl-4 space-y-1 group"
                  >
                    <div className="flex items-center justify-between">
                      <strong className="text-sm text-[var(--jade)] font-serif group-hover:underline">{pair.formulaB.name}</strong>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--text-subtle)] group-hover:text-[var(--jade)]" />
                    </div>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">{pair.formulaB.cue}</p>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Dual-Formula Side-by-Side Comparison Bench */}
      {activeTab === 'compare' && (
        <div className="space-y-6">
          {/* Classic Pair Presets & Dual Selectors */}
          <section className="song-sheet p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[var(--card-border-subtle)] pb-3">
              <div className="flex items-center gap-2">
                <span className="vermilion-stamp">双方案头</span>
                <span className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)]">
                  仲景类方药味加减与脉证并排对照台
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="font-serif text-[var(--text-subtle)]">折算标准：</span>
                <div className="inline-flex border border-[var(--card-border)]">
                  <button
                    type="button"
                    onClick={() => setLiangStandard(3)}
                    className={`px-2 py-0.5 transition-colors ${
                      liangStandard === 3 ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    1两=3g
                  </button>
                  <button
                    type="button"
                    onClick={() => setLiangStandard(15)}
                    className={`px-2 py-0.5 transition-colors ${
                      liangStandard === 15 ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    1两=15g
                  </button>
                </div>
              </div>
            </div>

            {/* 6 Classic Pair Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-serif text-[var(--text-subtle)] mr-1">经典对照预设：</span>
              {CLASSIC_COMPARE_PAIRS.map(pair => {
                const isActive =
                  (compareIdA === pair.idA && compareIdB === pair.idB) ||
                  (compareIdA === pair.idB && compareIdB === pair.idA);
                return (
                  <button
                    key={pair.label}
                    type="button"
                    onClick={() => {
                      setCompareIdA(pair.idA);
                      setCompareIdB(pair.idB);
                    }}
                    title={pair.note}
                    className={`px-2.5 py-1 border text-xs font-serif transition-colors ${
                      isActive
                        ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                        : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                    }`}
                  >
                    {pair.label}
                  </button>
                );
              })}
            </div>

            {/* Dual Formula Dropdowns + Swap */}
            <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-end pt-1">
              <div className="md:col-span-5 space-y-1">
                <label className="text-[11px] font-serif font-bold text-[var(--accent)] block">
                  甲方（朱砂案）
                </label>
                <select
                  value={compareFormulaA.id}
                  onChange={e => setCompareIdA(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--card-bg)] border border-[var(--accent-border)] text-xs sm:text-sm font-serif font-bold text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                >
                  {formulasData.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.name}（{f.meridian}）
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-1 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    const prevA = compareIdA;
                    setCompareIdA(compareIdB);
                    setCompareIdB(prevA);
                  }}
                  title="互换甲乙两方"
                  className="px-3 py-2 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-[var(--text-muted)] transition-colors inline-flex items-center justify-center"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </button>
              </div>

              <div className="md:col-span-5 space-y-1">
                <label className="text-[11px] font-serif font-bold text-[var(--jade)] block">
                  乙方（青黛案）
                </label>
                <select
                  value={compareFormulaB.id}
                  onChange={e => setCompareIdB(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--card-bg)] border border-[var(--jade-border)] text-xs sm:text-sm font-serif font-bold text-[var(--text-main)] focus:outline-none focus:border-[var(--jade)]"
                >
                  {formulasData.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.name}（{f.meridian}）
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Herb Diff & Dosage Comparison Ledger */}
          <section className="song-sheet p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--card-border)] pb-3">
              <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug flex items-center gap-2">
                <Scale className="w-4 h-4 text-[var(--accent)]" />
                <span>药味加减与剂量同异对照</span>
              </h3>
              <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                <span className="text-[var(--text-main)] font-bold">共有 {herbComparison.shared.length} 味</span>
                <span className="text-[var(--card-border)]">·</span>
                <span className="text-[var(--accent)] font-bold">{compareFormulaA.name}独有 {herbComparison.onlyA.length} 味</span>
                <span className="text-[var(--card-border)]">·</span>
                <span className="text-[var(--jade)] font-bold">{compareFormulaB.name}独有 {herbComparison.onlyB.length} 味</span>
              </div>
            </div>

            {/* Shared Herbs Table */}
            <div className="space-y-2">
              <div className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-wider">
                一、共有药味与用量比例对照
              </div>
              {herbComparison.shared.length === 0 ? (
                <div className="py-4 text-xs font-serif text-[var(--text-subtle)] border-y border-[var(--card-border-subtle)]">
                  此二方无共有药味，立法路数迥异，可直观下方独有组成与脉证分水岭。
                </div>
              ) : (
                <div className="border-y border-[var(--card-border)] overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--card-border)] text-[11px] font-serif text-[var(--text-subtle)]">
                        <th className="py-2 font-medium">共用药味</th>
                        <th className="py-2 font-medium text-[var(--accent)]">{compareFormulaA.name}用量</th>
                        <th className="py-2 font-medium text-[var(--jade)]">{compareFormulaB.name}用量</th>
                        <th className="py-2 font-medium text-right">炮制 / 量差提示</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--card-border-subtle)]">
                      {herbComparison.shared.map(row => {
                        const gramA = convertInlineDosage(row.ingA.dosage, liangStandard, 1);
                        const gramB = convertInlineDosage(row.ingB.dosage, liangStandard, 1);
                        const sameHerbName = row.ingA.herb === row.ingB.herb;
                        const sameDosage = row.ingA.dosage === row.ingB.dosage;
                        return (
                          <tr key={row.base}>
                            <td className="py-2.5 font-serif font-bold text-[var(--text-main)]">
                              {row.base}
                            </td>
                            <td className="py-2.5 font-mono tabular-nums text-[var(--text-main)]">
                              {!sameHerbName && (
                                <span className="font-serif font-bold text-[var(--accent)] mr-1">{row.ingA.herb}</span>
                              )}
                              <span>{row.ingA.dosage}</span>
                              {gramA && <span className="text-[var(--accent)] ml-1.5">≈{gramA}</span>}
                            </td>
                            <td className="py-2.5 font-mono tabular-nums text-[var(--text-main)]">
                              {!sameHerbName && (
                                <span className="font-serif font-bold text-[var(--jade)] mr-1">{row.ingB.herb}</span>
                              )}
                              <span>{row.ingB.dosage}</span>
                              {gramB && <span className="text-[var(--jade)] ml-1.5">≈{gramB}</span>}
                            </td>
                            <td className="py-2.5 text-right text-[11px] font-serif">
                              {sameHerbName && sameDosage ? (
                                <span className="text-[var(--text-subtle)]">药量相同</span>
                              ) : !sameHerbName ? (
                                <span className="text-[var(--gold)] font-bold">炮制/品种有别</span>
                              ) : (
                                <span className="text-[var(--accent)] font-bold">剂量权重变化</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Unique Herbs Side-by-Side */}
            <div className="space-y-2">
              <div className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-wider">
                二、差异加减药味（各方独有组成）
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-y border-[var(--card-border)] py-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-serif">
                    <strong className="text-[var(--accent)]">{compareFormulaA.name} 独有药味</strong>
                    <span className="font-mono text-[var(--text-subtle)]">{herbComparison.onlyA.length} 味</span>
                  </div>
                  {herbComparison.onlyA.length === 0 ? (
                    <p className="text-xs text-[var(--text-subtle)] font-serif">
                      本方药味均含于「{compareFormulaB.name}」之中（为其减味母方）。
                    </p>
                  ) : (
                    <ul className="divide-y divide-[var(--card-border-subtle)] text-xs sm:text-sm">
                      {herbComparison.onlyA.map((ing, idx) => {
                        const g = convertInlineDosage(ing.dosage, liangStandard, 1);
                        return (
                          <li key={idx} className="py-1.5 flex items-baseline justify-between gap-2">
                            <span className="font-serif font-bold text-[var(--accent)]">+ {ing.herb}</span>
                            <span className="font-mono tabular-nums text-[var(--text-muted)]">
                              {ing.dosage}
                              {g && <strong className="text-[var(--accent)] ml-1.5">≈{g}</strong>}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div className="space-y-2 md:border-l md:border-[var(--card-border-subtle)] md:pl-6">
                  <div className="flex items-center justify-between text-xs font-serif">
                    <strong className="text-[var(--jade)]">{compareFormulaB.name} 独有药味</strong>
                    <span className="font-mono text-[var(--text-subtle)]">{herbComparison.onlyB.length} 味</span>
                  </div>
                  {herbComparison.onlyB.length === 0 ? (
                    <p className="text-xs text-[var(--text-subtle)] font-serif">
                      本方药味均含于「{compareFormulaA.name}」之中（为其减味母方）。
                    </p>
                  ) : (
                    <ul className="divide-y divide-[var(--card-border-subtle)] text-xs sm:text-sm">
                      {herbComparison.onlyB.map((ing, idx) => {
                        const g = convertInlineDosage(ing.dosage, liangStandard, 1);
                        return (
                          <li key={idx} className="py-1.5 flex items-baseline justify-between gap-2">
                            <span className="font-serif font-bold text-[var(--jade)]">+ {ing.herb}</span>
                            <span className="font-mono tabular-nums text-[var(--text-muted)]">
                              {ing.dosage}
                              {g && <strong className="text-[var(--jade)] ml-1.5">≈{g}</strong>}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            {/* Side-by-Side Syndrome Watershed & Ni Haisha Marginalia */}
            <div className="space-y-2">
              <div className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-wider">
                三、脉证分水岭与倪师朱批对照
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {[
                  { formula: compareFormulaA, accent: '#A6281D', tag: '甲方' },
                  { formula: compareFormulaB, accent: '#2C6A4F', tag: '乙方' },
                ].map(({ formula, accent, tag }, idx) => (
                  <div
                    key={formula.id + idx}
                    className={`space-y-3.5 ${idx === 1 ? 'md:border-l md:border-[var(--card-border)] md:pl-6' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-[var(--card-border-subtle)] pb-2.5">
                      <div>
                        <div className="flex items-center gap-2 text-[11px] font-serif">
                          <span
                            className="px-1.5 py-0.5 border font-bold"
                            style={{ borderColor: accent, color: accent }}
                          >
                            {tag} · {formula.meridian}
                          </span>
                          <span className="text-[var(--text-subtle)]">{formula.category}</span>
                        </div>
                        <h4 className="font-serif font-bold text-lg sm:text-xl text-[var(--text-main)] tracking-tight leading-snug mt-1.5">
                          {formula.name}
                        </h4>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {onOpenReference && (
                          <button
                            type="button"
                            onClick={() => onOpenReference({ type: 'formula', id: formula.id })}
                            className="px-2 py-1 border border-[var(--card-border)] hover:border-[var(--accent)] text-[11px] font-serif text-[var(--accent)] transition-colors"
                          >
                            朱批浮笺
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => selectFormulaAndTrack(formula)}
                          className="px-2 py-1 border border-[var(--card-border)] hover:border-[var(--text-main)] text-[11px] font-serif text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
                        >
                          单方详笺
                        </button>
                      </div>
                    </div>

                    <div className="text-xs sm:text-sm space-y-2.5">
                      <div>
                        <span className="font-serif font-bold text-[var(--text-muted)]">【脉象指针】</span>
                        <span className="text-[var(--text-main)] font-serif ml-1">{formula.pulse}</span>
                      </div>
                      <div>
                        <div className="font-serif font-bold text-[var(--text-muted)] mb-0.5">【主治条文】</div>
                        <p className="text-[var(--text-main)] leading-relaxed">{formula.indications}</p>
                      </div>
                      <div className="song-marginalia-note space-y-1">
                        <div className="text-[11px] font-serif font-bold text-[var(--accent)]">倪师临证朱批</div>
                        <p className="text-xs sm:text-sm text-[var(--text-main)] font-serif leading-relaxed">
                          {formula.niInsights}
                        </p>
                      </div>
                      {formula.contraindications && (
                        <div className="text-xs text-[var(--text-muted)] border-l-2 border-[var(--accent)] pl-3 py-0.5">
                          <strong className="font-serif text-[var(--accent)]">禁忌：</strong>
                          {formula.contraindications}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Tab 5: Single-Herb Reverse Index & 3-Formula Matrix */}
      {activeTab === 'herb' && (
        <HerbMatrixExplorer
          allCases={allMergedCases}
          onSelectFormula={selectFormulaAndTrack}
          onNavigate={onNavigate}
          onOpenReference={onOpenReference}
        />
      )}

    </div>
  );
};
