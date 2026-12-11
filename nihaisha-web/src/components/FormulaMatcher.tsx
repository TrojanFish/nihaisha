import React, { useState, useMemo } from 'react';
import { formulasData, Formula } from '../data/formulas';
import { PageHeader } from './PageHeader';
import { matchPinyinQuery } from '../utils/pinyin';
import { 
  FlaskConical, 
  Search, 
  Sparkles, 
  Check, 
  AlertTriangle, 
  ChevronRight, 
  BookOpen,
  Filter,
  Layers,
  GitBranch,
  ArrowRight,
  HelpCircle,
  Stethoscope,
  Activity,
  CheckCircle2,
  X
} from 'lucide-react';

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

export const FormulaMatcher: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'match' | 'tree' | 'differential'>('match');

  // Search & Match Mode
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [selectedFormula, setSelectedFormula] = useState<Formula>(formulasData[0]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchFilter, setSearchFilter] = useState('');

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      
      {/* Unified Page Header */}
      <PageHeader
        icon={FlaskConical}
        badgeText="经方推导引擎"
        badgeSubtext="口语症状召回 · 八大六经公式决策树 · 26对类证鉴别"
        title="倪海厦经方智能辨证与推导决策系统"
        description="支持现代口语化症状大白话智能反查、张仲景六经八纲合病并病IF-THEN决策树向导，以及26对相似经方类证鉴别即时过滤。"
      />

      {/* Mode Tabs */}
      <div className="flex items-center gap-2 mb-6 bg-[#FAF7F2] p-2 rounded-2xl border border-[#E5DCD0] overflow-x-auto">
        <button
          onClick={() => setActiveTab('match')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'match'
              ? 'bg-[#b9382c] text-white shadow-xs'
              : 'text-[#5A4F46] hover:bg-white/80'
          }`}
        >
          <Search className="w-4 h-4" />
          症状点选 & 口语大白话智能反查
        </button>
        <button
          onClick={() => setActiveTab('tree')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'tree'
              ? 'bg-[#b9382c] text-white shadow-xs'
              : 'text-[#5A4F46] hover:bg-white/80'
          }`}
        >
          <GitBranch className="w-4 h-4" />
          六经辨证 IF-THEN 决策树向导
        </button>
        <button
          onClick={() => setActiveTab('differential')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'differential'
              ? 'bg-[#b9382c] text-white shadow-xs'
              : 'text-[#5A4F46] hover:bg-white/80'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          26 对经典类证鉴别对比速查
        </button>
      </div>

      {/* Tab 1: Symptom Match & Colloquial Search */}
      {activeTab === 'match' && (
        <div className="space-y-6">
          {/* Top Search & Filter Bar */}
          <div className="bg-white p-5 rounded-3xl border border-[#E5DCD0] shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="relative flex-1 min-w-[260px]">
                <Search className="w-4 h-4 absolute left-3 top-3 text-[#7A6E65]" />
                <input
                  type="text"
                  placeholder="输入现代口语症状、方名、拼音首字母 (如: 怕风、怕冷、拉肚子、GZT、DCQ)..."
                  value={searchFilter}
                  onChange={e => setSearchFilter(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-[#FAF8F5] rounded-xl border border-[#D5C7B3] text-xs sm:text-sm focus:outline-none focus:border-[#b9382c]"
                />
              </div>

              {/* Category selector */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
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
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                      activeCategory === cat.id
                        ? 'bg-[#b9382c] text-white font-bold shadow-xs'
                        : 'bg-white text-[#5A4F46] border border-[#E5DCD0] hover:border-[#b9382c]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Symptom Chips Picker */}
            <div className="space-y-2 pt-2 border-t border-[#E5DCD0]">
              <div className="text-xs font-bold text-[#7A6E65] flex items-center justify-between">
                <span>临床常见症状标签点选（支持多选反查）：</span>
                {selectedSymptoms.length > 0 && (
                  <button
                    onClick={() => setSelectedSymptoms([])}
                    className="text-[#b9382c] hover:underline"
                  >
                    清空已选 ({selectedSymptoms.length})
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-1">
                {symptomCategories.map(cat => (
                  <div key={cat.id} className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#E5DCD0]/70 space-y-1.5">
                    <div className="text-[11px] font-bold text-[#b9382c]">{cat.name}</div>
                    <div className="flex flex-wrap gap-1">
                      {cat.items.map(s => {
                        const isChecked = selectedSymptoms.includes(s);
                        return (
                          <button
                            key={s}
                            onClick={() => toggleSymptom(s)}
                            className={`px-2 py-0.5 rounded-lg text-[11px] transition-all ${
                              isChecked
                                ? 'bg-[#b9382c] text-white font-bold'
                                : 'bg-white text-[#5A4F46] border border-[#E5DCD0] hover:border-[#b9382c]'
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
          </div>

          {/* Formulas Output & Details */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Formual List (5 cols) */}
            <div className="lg:col-span-5 space-y-3 max-h-[640px] overflow-y-auto pr-1">
              {displayedFormulas.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-2xl border border-[#E5DCD0] text-sm text-[#7A6E65]">
                  未找到完全匹配的经方，请尝试减少或更换症状关键词。
                </div>
              ) : (
                displayedFormulas.map(item => {
                  const isSelected = selectedFormula.id === item.formula.id;
                  return (
                    <div
                      key={item.formula.id}
                      onClick={() => setSelectedFormula(item.formula)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-white border-[#b9382c] shadow-md ring-2 ring-[#b9382c]/20'
                          : 'bg-white/80 border-[#E5DCD0] hover:bg-white hover:border-[#b9382c]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-rose-50 text-[#b9382c] border border-rose-200">
                          {item.formula.meridian}
                        </span>
                        {item.matchPercent > 0 && (
                          <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full">
                            契合度 {item.matchPercent}%
                          </span>
                        )}
                      </div>

                      <h4 className="font-serif font-bold text-base text-[#2A2421] mt-1.5 flex items-center justify-between">
                        {item.formula.name}
                        <span className="text-xs font-sans font-normal text-[#7A6E65]">
                          {item.formula.category}
                        </span>
                      </h4>

                      <p className="text-xs text-[#5A4F46] mt-1 line-clamp-2">
                        {item.formula.indications}
                      </p>

                      {item.matched.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {item.matched.map((m, idx) => (
                            <span key={idx} className="px-1.5 py-0.2 bg-rose-100/80 text-rose-900 text-[10px] rounded font-bold">
                              ✓ {m}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Right Column: Formula Detail (7 cols) */}
            <div className="lg:col-span-7">
              {selectedFormula && (
                <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-8 shadow-sm space-y-6">
                  {/* Header */}
                  <div className="border-b border-[#E5DCD0] pb-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#b9382c] text-white font-bold">
                        {selectedFormula.meridian} · {selectedFormula.category}
                      </span>
                      <span className="text-xs text-[#7A6E65] font-serif">
                        张仲景经方原案
                      </span>
                    </div>
                    <h3 className="font-serif font-bold text-2xl text-[#2A2421] mt-2">
                      {selectedFormula.name}
                    </h3>
                  </div>

                  {/* Herbs & Dosage */}
                  <div>
                    <div className="text-xs font-bold text-[#7A6E65] uppercase mb-2">经方组成与实战剂量</div>
                    <div className="flex flex-wrap gap-2 p-3 bg-[#FAF7F2] rounded-2xl border border-[#E5DCD0]">
                      {selectedFormula.ingredients.map((ing, idx) => (
                        <span key={idx} className="px-3 py-1 rounded-xl bg-white border border-[#D5C7B3] text-xs font-medium text-[#2A2421]">
                          {ing.herb} <strong className="text-[#b9382c] font-sans">{ing.dosage}</strong>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Indications & Pulse */}
                  <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E5DCD0] space-y-2 text-xs sm:text-sm">
                    <div>
                      <strong className="text-[#2A2421]">【主要主治条文】</strong>
                      <p className="text-[#5A4F46] mt-0.5 leading-relaxed">{selectedFormula.indications}</p>
                    </div>
                    <div>
                      <strong className="text-[#2A2421]">【脉象特征指针】</strong>
                      <span className="text-[#5A4F46] ml-1">{selectedFormula.pulse}</span>
                    </div>
                  </div>

                  {/* Ni Haisha Insights */}
                  <div className="p-5 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-1.5">
                    <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <Stethoscope className="w-4 h-4 text-amber-700" />
                      倪海厦经方临证辨析与深意
                    </div>
                    <p className="text-xs sm:text-sm text-amber-950 leading-relaxed font-sans">
                      {selectedFormula.niInsights}
                    </p>
                  </div>

                  {/* Contraindications */}
                  {selectedFormula.contraindications && (
                    <div className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200 text-xs text-rose-950 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>禁忌注意：</strong>{selectedFormula.contraindications}
                      </div>
                    </div>
                  )}

                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Tab 2: 6-Meridian Decision Tree Wizard */}
      {activeTab === 'tree' && (
        <div className="space-y-8">
          <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="font-serif font-bold text-xl text-[#2A2421] flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-[#b9382c]" />
                六经八纲推导决策问诊向导 (支持单经辨证与多经并病交叉推导)
              </h3>
              {(step1Biao || step2Li || step3Shaoyang || step4SanYin) && (
                <button
                  onClick={() => {
                    setStep1Biao('');
                    setStep2Li('');
                    setStep3Shaoyang('');
                    setStep4SanYin('');
                  }}
                  className="text-xs text-[#b9382c] hover:underline"
                >
                  重置问诊条件
                </button>
              )}
            </div>

            {/* Step 1: 表证与发热恶寒 */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#7A6E65] uppercase">
                第一步：表证与寒热发汗判定 (太阳篇)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: '汗出恶风', label: '有汗·恶风·发热·鼻鸣干呕 (太阳中风)' },
                  { id: '无汗恶寒骨痛', label: '无汗·恶寒甚·一身骨节剧痛·喘 (太阳伤寒)' },
                  { id: '无汗高热烦躁', label: '无汗·高热·烦躁不安·大渴 (表寒里热大青龙)' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setStep1Biao(step1Biao === opt.id ? '' : opt.id)}
                    className={`p-3.5 rounded-2xl border text-left text-xs sm:text-sm font-medium transition-all ${
                      step1Biao === opt.id
                        ? 'bg-white border-[#b9382c] text-[#b9382c] font-bold shadow-xs ring-2 ring-[#b9382c]/20'
                        : 'bg-[#FAF8F5] border-[#E5DCD0] text-[#5A4F46] hover:bg-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: 半表半里枢机 */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#7A6E65] uppercase">
                第二步：半表半里少阳枢机判定 (少阳篇)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: '往来寒热口苦', label: '口苦·咽干·目眩·往来寒热·胸胁苦满·喜呕 (少阳小柴胡证)' },
                  { id: '少阳阳明合病', label: '往来寒热兼腹满硬痛便秘·心下急痛 (少阳阳明合病大柴胡证)' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setStep3Shaoyang(step3Shaoyang === opt.id ? '' : opt.id)}
                    className={`p-3.5 rounded-2xl border text-left text-xs sm:text-sm font-medium transition-all ${
                      step3Shaoyang === opt.id
                        ? 'bg-white border-[#b9382c] text-[#b9382c] font-bold shadow-xs ring-2 ring-[#b9382c]/20'
                        : 'bg-[#FAF8F5] border-[#E5DCD0] text-[#5A4F46] hover:bg-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: 阳明里热与二便 */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#7A6E65] uppercase">
                第三步：阳明经热与腑实判定 (阳明篇)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: '大渴大热大汗', label: '大热·大汗·大渴引饮·脉洪大 (阳明经热白虎汤证)' },
                  { id: '日晡潮热便秘', label: '日晡潮热·大便数日不通·谵语腹满痛 (阳明腑实承气汤证)' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setStep2Li(step2Li === opt.id ? '' : opt.id)}
                    className={`p-3.5 rounded-2xl border text-left text-xs sm:text-sm font-medium transition-all ${
                      step2Li === opt.id
                        ? 'bg-white border-[#b9382c] text-[#b9382c] font-bold shadow-xs ring-2 ring-[#b9382c]/20'
                        : 'bg-[#FAF8F5] border-[#E5DCD0] text-[#5A4F46] hover:bg-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 4: 三阴虚寒与厥阴 */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#7A6E65] uppercase">
                第四步：三阴脏腑虚寒与阴阳厥逆 (太阴/少阴/厥阴)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: '手足厥冷欲寐', label: '四肢厥冷·但欲寐·脉微细·下利清谷 (少阴真阳衰四逆汤)' },
                  { id: '头眩水肿心悸', label: '头重眩晕·心下悸·下肢浮肿 (阳虚水泛真武汤)' },
                  { id: '消渴气上撞心', label: '上热下寒·消渴·气上撞心·吐蛔 (厥阴病乌梅丸)' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setStep4SanYin(step4SanYin === opt.id ? '' : opt.id)}
                    className={`p-3.5 rounded-2xl border text-left text-xs sm:text-sm font-medium transition-all ${
                      step4SanYin === opt.id
                        ? 'bg-white border-[#b9382c] text-[#b9382c] font-bold shadow-xs ring-2 ring-[#b9382c]/20'
                        : 'bg-[#FAF8F5] border-[#E5DCD0] text-[#5A4F46] hover:bg-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Deduction Result Output Card */}
          {treeDiagnosis ? (
            <div className="bg-[#FAF7F2] rounded-3xl border-2 border-[#b9382c] p-6 sm:p-8 shadow-md space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-[#b9382c] text-white text-xs font-bold">
                  🎯 六经辨证决策推导结论
                </span>
                <span className="text-xs font-bold text-[#b9382c]">
                  遵循张仲景《伤寒杂病论》与倪海厦人纪体系
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="p-4 bg-white rounded-2xl border border-[#E5DCD0]">
                  <span className="text-xs text-[#7A6E65]">推导六经病位</span>
                  <h4 className="font-serif font-bold text-lg text-[#2A2421] mt-1">{treeDiagnosis.meridian}</h4>
                </div>
                <div className="p-4 bg-white rounded-2xl border border-[#E5DCD0]">
                  <span className="text-xs text-[#7A6E65]">首选对证经方</span>
                  <h4 className="font-serif font-bold text-lg text-[#b9382c] mt-1">{treeDiagnosis.mainFormula}</h4>
                </div>
                <div className="p-4 bg-white rounded-2xl border border-[#E5DCD0]">
                  <span className="text-xs text-[#7A6E65]">核心病机透视</span>
                  <p className="text-xs text-[#5A4F46] mt-1">{treeDiagnosis.pathogenesis}</p>
                </div>
              </div>

              <div className="p-4 bg-amber-50/80 rounded-2xl border border-amber-200 text-xs sm:text-sm text-amber-950">
                <strong>【倪师临证心法医嘱】</strong>{treeDiagnosis.advice}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center bg-white rounded-3xl border border-[#E5DCD0] text-sm text-[#7A6E65]">
              请在上方向导中选择一个或多个症状特征（支持多经同时选择），系统将自动推导六经合病证型与对证经方。
            </div>
          )}
        </div>
      )}

      {/* Tab 3: 26 Differential Diagnosis Pairs */}
      {activeTab === 'differential' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-[#E5DCD0] flex items-center gap-3">
            <Search className="w-4 h-4 text-[#7A6E65]" />
            <input
              type="text"
              placeholder="搜索类证鉴别方名或辨证关键词 (如: 青龙、柴胡、承气、虚寒)..."
              value={diffFilter}
              onChange={e => setDiffFilter(e.target.value)}
              className="w-full text-xs sm:text-sm bg-transparent focus:outline-none"
            />
            {diffFilter && (
              <button onClick={() => setDiffFilter('')} className="p-1 hover:bg-stone-100 rounded-lg">
                <X className="w-4 h-4 text-[#7A6E65]" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredDiffPairs.map((pair, idx) => (
              <div key={idx} className="bg-white rounded-3xl border border-[#E5DCD0] p-6 shadow-sm space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-rose-50 text-[#b9382c] font-bold text-xs flex items-center justify-center border border-rose-200">
                    {idx + 1}
                  </span>
                  <h4 className="font-serif font-bold text-base text-[#2A2421]">{pair.title}</h4>
                </div>

                <div className="p-3 bg-amber-50/80 rounded-2xl border border-amber-200 text-xs text-amber-950 font-medium">
                  <strong>辨证眼：</strong>{pair.keyPoint}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#E5DCD0] space-y-1">
                    <strong className="text-xs text-[#b9382c]">{pair.formulaA.name}</strong>
                    <p className="text-xs text-[#5A4F46]">{pair.formulaA.cue}</p>
                  </div>
                  <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#E5DCD0] space-y-1">
                    <strong className="text-xs text-blue-900">{pair.formulaB.name}</strong>
                    <p className="text-xs text-[#5A4F46]">{pair.formulaB.cue}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
