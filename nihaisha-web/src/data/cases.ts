export interface MergedCase {
  id: number;
  date: string;
  patient: string;
  diagnosis: string;
  pathology: string;
  westernBackground: string;
  formula: string;
  acupuncture: string;
  principles: string;
  outcome: string;
  lifestyleAdvice: string;
  insights: string;
  category: string;
}

export interface ClinicalCase {
  id: string;
  title: string;
  source: string; // 案例真实出处
  category: '肿瘤癌症' | '心脑血管' | '代谢与坏疽' | '免疫与难治' | '妇科与杂病';
  patient: string;
  symptoms: string;
  fourExams: string;
  niPathogenesis: string;
  prescription: { herb: string; dose: string }[];
  usage: string;
  results: string;
  keyInsights: string;
}

let cachedMergedCases: MergedCase[] | null = null;

export async function loadAllMergedCases(): Promise<MergedCase[]> {
  if (cachedMergedCases) {
    return cachedMergedCases;
  }
  const mod = await import('./cases_full.json');
  cachedMergedCases = (mod.default as MergedCase[]) || [];
  return cachedMergedCases;
}

export const clinicalCasesData: ClinicalCase[] = [
  // 1. 肿瘤癌症类
  {
    id: 'c-liver-cancer',
    title: '晚期肝癌腹水重度黄疸案（去阴实法）',
    source: '美国佛州汉唐中医诊所临证日志 / 《人纪·金匮要略》讲义',
    category: '肿瘤癌症',
    patient: '男，52岁，原发性巨块型肝癌晚期伴重度腹水，西医预计生存期1个月。',
    symptoms: '全身皮肤黏膜晦暗金黄色，腹部膨隆如鼓青筋暴露，腹痛彻夜难眠，夜间1~3点必醒，食入即吐，小便赤黑如浓茶，大便数日不行。',
    fourExams: '脉沉细弦紧，舌质紫暗苔黑厚干裂，四肢厥冷如冰，掌心发黑。',
    niPathogenesis: '倪师剖析：肝为阴脏，阴实死血水饮胶结于中焦。木不生火，心火不能下达小肠，水火失济。治法当先退阴黄，破阴结，温命门真火以化水饮。',
    prescription: [
      { herb: '生附子', dose: '15g (先煎)' },
      { herb: '干姜', dose: '15g' },
      { herb: '炙甘草', dose: '15g' },
      { herb: '茵陈', dose: '30g' },
      { herb: '栀子', dose: '12g' },
      { herb: '生大黄', dose: '9g' },
      { herb: '生半夏', dose: '15g' },
      { herb: '柴胡', dose: '15g' },
      { herb: '黄芩', dose: '9g' },
      { herb: '茯苓', dose: '30g' },
      { herb: '桂枝', dose: '15g' }
    ],
    usage: '水煎温服，每日一剂，配合汉唐方剂 HT-68 护肝丸调服。',
    results: '服药3剂后，排出大量黑臭胶黏宿便与恶臭汗液，腹胀骤减；服药2周后腹水退去大半，能进米粥；调理3个月后复查肿瘤缩小50%，黄疸全退，能下地劳作。',
    keyInsights: '倪师心法：治肝癌见肝之病，知肝传脾，当先实脾。见腹水不可单纯利水，必须大剂四逆温阳化水，配茵陈蒿汤开通胆道，大黄攻下宿垢，阳气一通，阴实自化。'
  },
  {
    id: 'c-breast-cancer',
    title: '乳腺癌转移骨癌重痛案（通阳化坚法）',
    source: '美国佛州汉唐诊所实录 / 《人纪·伤寒论》跟诊日志',
    category: '肿瘤癌症',
    patient: '女，48岁，左侧乳房硬块溃烂流臭水，已转移至腰椎与骨盆，剧痛难忍需打吗啡。',
    symptoms: '乳头内陷溃烂，胸肋灼痛，腰背如刀割，四肢冰冷，畏寒彻骨，经闭2年。',
    fourExams: '脉弦细尺脉欲绝，舌淡胖大有齿痕，苔白厚腻。',
    niPathogenesis: '倪师剖析：乳头属足厥阴肝经，乳房属足阳明胃经。女子奶水即月经，奶水不下反逆流入乳房与骨髓，日久化为阴实岩肿。治当温补心阳、转动肝阳，引奶水下行化为经血。',
    prescription: [
      { herb: '生附子', dose: '20g (先煎)' },
      { herb: '干姜', dose: '15g' },
      { herb: '炙甘草', dose: '15g' },
      { herb: '桂枝', dose: '20g' },
      { herb: '白芍', dose: '20g' },
      { herb: '大黄', dose: '9g' },
      { herb: '阳起石', dose: '30g' },
      { herb: '紫石英', dose: '30g' },
      { herb: '当归', dose: '15g' },
      { herb: '牡蛎', dose: '30g' }
    ],
    usage: '大剂浓煎，配合外敷汉唐生肌拔毒散，兼服 HT-2 固本丸。',
    results: '连服1周后停用吗啡，骨痛减轻七成；服药1个月后乳房疮口生新肉收敛，停经2年后月经再度来潮（色黑红有块），精神大振。',
    keyInsights: '倪师心法：乳癌实为“奶水逆流”。心阳不足则奶水不能化赤下行，积于乳房成硬块。温通心阳（桂枝配附子）加重剂软坚散结（牡蛎/紫石英），月经一通，乳癌必退。'
  },
  {
    id: 'c-brain-tumor',
    title: '恶性脑胶质瘤视物模糊呕吐案（通窍攻坚法）',
    source: '佛州汉唐中医诊所经典医案 / 汉唐方剂 HT-48 原型',
    category: '肿瘤癌症',
    patient: '男，38岁，西医诊断脑胶质母细胞瘤，剧烈喷射性头痛，双眼视物重影。',
    symptoms: '清晨喷射性呕吐，前额与颠顶如斧劈，手足麻木，耳鸣失眠。',
    fourExams: '脉弦硬而滑，舌红绛苔黄厚燥，眼底视神经乳头重度水肿。',
    niPathogenesis: '倪师剖析：头为诸阳之会，浊阴痰火夹瘀血逆冲巅顶，阻塞清窍。治当通阳开窍、逐痰破瘀，配合足厥阴引经药。',
    prescription: [
      { herb: '生半夏', dose: '20g' },
      { herb: '天麻', dose: '15g' },
      { herb: '白术', dose: '20g' },
      { herb: '茯苓', dose: '30g' },
      { herb: '川芎', dose: '15g' },
      { herb: '生附子', dose: '10g (先煎)' },
      { herb: '细辛', dose: '6g' },
      { herb: '全蝎', dose: '6g' },
      { herb: '蜈蚣', dose: '2条' }
    ],
    usage: '配合每日服用 HT-48 脑瘤丸（含水蛭、虻虫、麝香类化坚开窍药）。',
    results: '服药5剂后喷射性呕吐完全停止，头痛缓解过半；调治4个月后MRI复查，脑部瘤体钙化缩小，视力恢复正常。',
    keyInsights: '倪师心法：脑瘤多属“痰瘀交阻于巅顶”。半夏白术天麻汤化痰熄风，附子细辛引药入脑，虫类药搜剔顽痰死血，方能力透脑膜。'
  },

  // 2. 心脑血管类
  {
    id: 'c-angina',
    title: '重度冠心病心绞痛彻背案（通阳宣痹法）',
    source: '《人纪·金匮要略》第九篇胸痹实战病例',
    category: '心脑血管',
    patient: '男，65岁，冠心病三支血管重度狭窄（>85%），拒绝心脏支架搭桥。',
    symptoms: '胸骨后绞痛彻背，每遇寒冷或活动即发，胸闷如巨石压顶，动则气喘，夜卧不能平枕。',
    fourExams: '脉沉紧而结代，舌质紫暗有瘀斑，苔白滑腻，左手中指发麻。',
    niPathogenesis: '倪师剖析：胸阳不振，阴寒水饮痰浊上犯心胸，痹阻胸中阳气。治当温通胸阳，行气化饮，活血化瘀。',
    prescription: [
      { herb: '瓜蒌实', dose: '20g' },
      { herb: '薤白', dose: '15g' },
      { herb: '半夏', dose: '15g' },
      { herb: '枳实', dose: '12g' },
      { herb: '厚朴', dose: '10g' },
      { herb: '桂枝', dose: '15g' },
      { herb: '炙甘草', dose: '15g' },
      { herb: '丹参', dose: '20g' },
      { herb: '三七粉', dose: '6g (冲服)' }
    ],
    usage: '以黄酒同煎，温服，配合急救时含服 HT-84 冠心丸。',
    results: '服药第一晚即能平卧入睡，心前区压迫感大减；连服1个月后心绞痛未再发作，能快步行走3公里无气喘。',
    keyInsights: '倪师心法：胸痹心痛不可只知活血化瘀，根本在于“通胸阳”。瓜蒌薤白半夏汤以通阳化饮为君，加桂枝助心阳下达小肠，心包瘀血自然化解。'
  },
  {
    id: 'c-stroke',
    title: '中风偏瘫口眼歪斜失语案（大续命汤法）',
    source: '佛州汉唐带教日记 / 《人纪·金匮要略》中风篇',
    category: '心脑血管',
    patient: '男，58岁，突发脑梗塞半身不遂3天，右侧肢体完全不能动弹，不能言语。',
    symptoms: '口眼右偏，流涎不止，右侧上下肢肌力0级，小便失禁，烦躁恶风。',
    fourExams: '脉浮大而弦，舌苔白厚微黄，面色赤黑。',
    niPathogenesis: '倪师剖析：风中五脏六腑，营卫失和，内虚外邪乘虚而入。千古名方大续命汤专治中风初起，开关利窍。',
    prescription: [
      { herb: '麻黄', dose: '12g' },
      { herb: '桂枝', dose: '15g' },
      { herb: '当归', dose: '15g' },
      { herb: '人参', dose: '10g' },
      { herb: '石膏', dose: '30g' },
      { herb: '干姜', dose: '10g' },
      { herb: '炙甘草', dose: '10g' },
      { herb: '川芎', dose: '15g' },
      { herb: '杏仁', dose: '12g' }
    ],
    usage: '水煎温服，覆被微取汗，同时针刺百会、风池、曲池、足三里、合谷透太冲。',
    results: '服药汗出后当晚即能开口发音，右手指微动；针药并用2周后能在家属搀扶下行走，口角歪斜基本复原。',
    keyInsights: '倪师心法：孙思邈云“治中风首选大续命汤”。现代中医见脑梗不敢用麻黄桂枝，实属大谬！麻黄开表解外风，石膏清内热，当归人参固根本，汗出一身轻。'
  },

  // 3. 代谢与坏疽类
  {
    id: 'c-gangrene',
    title: '重度糖尿病足坏疽骨髓炎（免截肢生肌案）',
    source: '美国佛州汉唐中医诊所 / 《人纪·伤寒论》经典回阳案',
    category: '代谢与坏疽',
    patient: '男，60岁，重度2型糖尿病伴右足大拇趾及脚掌溃烂发黑流脓，西医专科建议立即小腿截肢。',
    symptoms: '右足冰凉麻木如木头，创口恶臭难闻，骨质裸露，血糖居高不下（空腹220mg/dL），全身畏寒怕冷。',
    fourExams: '足背动脉搏动消失，脉微细欲绝，舌淡紫苔白厚水滑。',
    niPathogenesis: '倪师剖析：心火不能下达足底，下焦阴寒过盛，血脉凝滞不通而化为疽烂。治当大剂破阴回阳，温通厥阴四肢血脉。',
    prescription: [
      { herb: '生附子', dose: '30g (先煎2小时)' },
      { herb: '干姜', dose: '20g' },
      { herb: '炙甘草', dose: '20g' },
      { herb: '桂枝', dose: '20g' },
      { herb: '当归', dose: '20g' },
      { herb: '细辛', dose: '6g' },
      { herb: '生石膏', dose: '30g' },
      { herb: '知母', dose: '15g' },
      { herb: '木通', dose: '10g' }
    ],
    usage: '内服四逆汤合当归四逆汤，外用汉唐白术散生肌拔毒，禁忌任何西药消炎水浸泡。',
    results: '服药3天后右脚冰凉感大退，足底开始发热；服药2周后黑死腐肉脱落，鲜红新肉萌生；调理2个月后创口完全愈合，保全小腿免于截肢！',
    keyInsights: '倪师心法：糖尿病并非胰脏问题，实乃下焦命门火衰！心阳充足则脚底温热，血脉自通。重用生附子当归生肌活血，脚热则血糖自降、腐肉自去。'
  },
  {
    id: 'c-gout',
    title: '痛风性关节炎伴尿酸结晶石重症案（桂枝芍药知母汤）',
    source: '《人纪·金匮要略》第五篇中风历节病',
    category: '代谢与坏疽',
    patient: '男，45岁，双足第一跖趾关节及踝关节红肿热痛，形成巨大痛风石，行走艰难。',
    symptoms: '关节灼热如火烧，夜间剧痛不可近衣被，体瘦脚肿，头晕口苦。',
    fourExams: '脉沉弱而滑数，舌红苔黄腻，尿酸值高达 680 μmol/L。',
    niPathogenesis: '倪师剖析：历节病风湿寒夹杂，郁而化热。外受风湿，内有痰饮死血，经络气血不通。仲景桂枝芍药知母汤为历节病专方。',
    prescription: [
      { herb: '桂枝', dose: '20g' },
      { herb: '白芍', dose: '15g' },
      { herb: '甘草', dose: '10g' },
      { herb: '麻黄', dose: '10g' },
      { herb: '生姜', dose: '20g' },
      { herb: '白术', dose: '25g' },
      { herb: '知母', dose: '20g' },
      { herb: '防风', dose: '15g' },
      { herb: '炮附子', dose: '15g' }
    ],
    usage: '水煎温服，配合服食 HT-18 痛风丸。',
    results: '服药3剂后红肿剧痛消退八成，能下床穿鞋自如行走；连服1个月后尿酸降至 390 μmol/L 正常区间。',
    keyInsights: '倪师心法：桂枝温阳通络，知母清热滋阴，附子搜逐深层阴寒水饮，白术防风驱表里风湿。寒热并用、攻守兼备，此乃治痛风神剂。'
  },

  // 4. 免疫与难治类
  {
    id: 'c-sle',
    title: '系统性红斑狼疮重度蛋白尿案（温经回阳散寒法）',
    source: '美国佛州汉唐诊所临证实录 / HT-2 红斑狼疮丸原型',
    category: '免疫与难治',
    patient: '女，32岁，确诊红斑性狼疮（SLE）5年，长期依赖大剂量激素导致满月脸、水牛背、尿蛋白(+++)。',
    symptoms: '面颊典型蝶形红斑，四肢关节酸痛，低热不退，下肢重度水肿，落发严重，极度畏寒。',
    fourExams: '脉沉细无力如丝，舌淡暗胖大苔水滑。',
    niPathogenesis: '倪师剖析：此病西医称自身免疫病，中医视之全系“真阳衰微，里寒太甚，虚阳外越”之假热证。若用凉药必速其死。治当大剂温阳利水，引火归元。',
    prescription: [
      { herb: '生附子', dose: '20g (先煎)' },
      { herb: '白术', dose: '30g' },
      { herb: '茯苓', dose: '30g' },
      { herb: '白芍', dose: '20g' },
      { herb: '生姜', dose: '15g' },
      { herb: '黄芪', dose: '30g' },
      { herb: '当归', dose: '15g' },
      { herb: '桂枝', dose: '15g' }
    ],
    usage: '真武汤加减煎服，配合汉唐方剂 HT-2 红斑狼疮丸，逐步递减西药激素。',
    results: '服药1个月后低热全退，水肿消退，尿蛋白转为阴性；3个月后激素彻底撤除，面部红斑全消，抗核抗体转阴。',
    keyInsights: '倪师心法：红斑狼疮面部红斑是真寒假热、虚火上浮！真武汤温肾水、固命门，附子驱逐三焦寒毒，阳气归位，红斑自然隐退。'
  },
  {
    id: 'c-uremia',
    title: '慢性肾衰竭尿毒症少尿重度水肿案（温阳化气水神法）',
    source: '佛州汉唐临床带教案例 / 《人纪·伤寒论》少阴篇',
    category: '免疫与难治',
    patient: '男，56岁，慢性肾小球肾炎发展为尿毒症期，肌酐 680 μmol/L，24小时尿量仅 300ml。',
    symptoms: '全身高度浮肿，胸闷恶心干呕，呼气有尿味，畏寒倦怠，不能平卧。',
    fourExams: '脉极沉细欲绝，舌淡紫苔白厚腻。',
    niPathogenesis: '倪师剖析：少阴病，阴寒极盛，肾阳衰微无力气化水饮。水毒内攻胃土则呕，上凌心火则喘。急当温肾回阳、化气行水。',
    prescription: [
      { herb: '生附子', dose: '25g (先煎2小时)' },
      { herb: '干姜', dose: '15g' },
      { herb: '炙甘草', dose: '15g' },
      { herb: '生半夏', dose: '20g' },
      { herb: '生姜', dose: '20g' },
      { herb: '茯苓', dose: '40g' },
      { herb: '白术', dose: '30g' },
      { herb: '泽泻', dose: '30g' },
      { herb: '猪苓', dose: '20g' }
    ],
    usage: '四逆汤合五苓散加半夏温服，大灸关元、命门、水分穴各50壮。',
    results: '服药次日尿量激增至 1800ml，水肿骤消；连服2周肌酐降至 210 μmol/L，恶心干呕全消，避免了血液透析。',
    keyInsights: '倪师心法：肾阳如釜底之薪。无火则水冷成冰，水毒上泛。四逆汤温命门之火，五苓散化水气，配合隔姜大灸水分与关元，水气一化，尿路自通。'
  },

  // 5. 妇科与杂病类
  {
    id: 'c-uterine-fibroid',
    title: '多发性巨大子宫肌瘤案（桂枝茯苓丸加味法）',
    source: '《人纪·金匮要略》妇人杂病篇临床实战',
    category: '妇科与杂病',
    patient: '女，42岁，多发性子宫肌瘤最大者约 8.5cm×6.2cm，经期大出血伴血块。',
    symptoms: '小腹坠胀坚硬如石，经期持续10余天，经色暗紫大块，面部黄褐斑重，便秘。',
    fourExams: '脉沉涩而弦，小腹压痛明显，舌暗紫有瘀斑。',
    niPathogenesis: '倪师剖析：此乃宿有癥痼，妇人素有阴寒瘀血停积少腹胞宫。治当活血化瘀、消癥化坚而不伤正气。',
    prescription: [
      { herb: '桂枝', dose: '15g' },
      { herb: '茯苓', dose: '20g' },
      { herb: '牡丹皮', dose: '15g' },
      { herb: '赤芍', dose: '15g' },
      { herb: '桃仁', dose: '12g' },
      { herb: '炮附子', dose: '10g' },
      { herb: '生大黄', dose: '6g' },
      { herb: '瓦楞子', dose: '30g' }
    ],
    usage: '蜜丸或汤剂调服，经期加重生蒲黄15g止崩漏。',
    results: '服药2个月后经期排出大量黑色腐败血块；B超复查肌瘤缩小至 3.0cm，再服2个月肌瘤完全消失，子宫平滑如初。',
    keyInsights: '倪师心法：桂枝茯苓丸为消癥化瘤第一祖方！桂枝温通胞宫，茯苓淡渗利湿，丹皮桃仁破下焦死血，加附子温命门，使胞宫如冬雪遇骄阳，自然消融。'
  },
  {
    id: 'c-insomnia',
    title: '顽固性重度失眠伴焦虑案（酸枣仁汤合黄连阿胶汤）',
    source: '佛州汉唐医案 / 《人纪·金匮要略》血痹虚劳篇',
    category: '妇科与杂病',
    patient: '女，50岁，更年期重度失眠5年，整夜无法合眼，依赖安眠药亦仅能睡2小时。',
    symptoms: '心烦易怒，五心烦热，盗汗口干，头晕健忘，神情恍惚悲伤欲哭。',
    fourExams: '脉细数无力，舌红少苔，舌尖有点刺。',
    niPathogenesis: '倪师剖析：虚劳虚烦不得眠，乃肝血不足、心火偏旺、心肾不交之候。治当滋阴降火、养血安神、交通心肾。',
    prescription: [
      { herb: '酸枣仁', dose: '30g (捣碎先煎)' },
      { herb: '知母', dose: '12g' },
      { herb: '茯苓', dose: '20g' },
      { herb: '川芎', dose: '10g' },
      { herb: '黄连', dose: '6g' },
      { herb: '黄芩', dose: '9g' },
      { herb: '白芍', dose: '15g' },
      { herb: '阿胶', dose: '10g (烊化)' },
      { herb: '鸡子黄', dose: '2枚 (生搅入药)' }
    ],
    usage: '文火煎取药汁，临睡前冲入阿胶与生鸡子黄温服。',
    results: '当晚服药后未服西药安眠药，熟睡6小时；连服1周后夜夜安寝，盗汗心烦全消，精神焕发。',
    keyInsights: '倪师心法：黄连清心火，阿胶补肾水，生鸡子黄交通心肾如离火下交坎水。神得所养，魂归于肝，失眠顽疾一剂知、二剂已！'
  }
];
