// 伤寒六经传变图谱 + 五行生克治未病截断图 + 汉唐危重症辨证决策路径

export type SixMeridianId = 'taiyang' | 'yangming' | 'shaoyang' | 'taiyin' | 'shaoyin' | 'jueyin';

export interface SixMeridianNode {
  id: SixMeridianId;
  name: string;
  polarity: '三阳 · 实热表半' | '三阴 · 虚寒里脏';
  stageOrder: number;
  organs: string;
  classicOutline: string; // 提纲原文
  coreSymptoms: string[];
  pulse: string;
  pathogenesis: string;
  nextPaths: Array<{ target: SixMeridianId; label: string; condition: string }>;
  interceptionStrategy: string; // 截断传变要诀
  mistreatmentWarning: string;  // 误汗误下坏病警语
  formulas: string[];
  acupoints: string[];
  svgPos: { x: number; y: number };
}

export const SIX_MERIDIANS_GRAPH: SixMeridianNode[] = [
  {
    id: 'taiyang',
    name: '太阳经',
    polarity: '三阳 · 实热表半',
    stageOrder: 1,
    organs: '足太阳膀胱 · 手太阳小肠（一身之表）',
    classicOutline: '太阳之为病，脉浮，头项强痛而恶寒。',
    coreSymptoms: ['恶寒恶风', '发热', '头项强痛', '身疼腰痛', '有汗(中风)或无汗(伤寒)'],
    pulse: '脉浮缓（中风）/ 脉浮紧（伤寒）',
    pathogenesis: '外邪初袭人体最外层防线（表阳卫气）。卫气抗邪于皮毛腠理，故脉浮恶寒。',
    nextPaths: [
      { target: 'yangming', label: '循经传阳明', condition: '正盛邪实，化热入胃肠（不恶寒反恶热）' },
      { target: 'shaoyang', label: '转入少阳枢机', condition: '邪入半表半里（往来寒热、胸胁苦满）' },
      { target: 'taiyin', label: '误下内陷太阴', condition: '太阳未解反用攻下，伤脾阳致下利腹满' },
      { target: 'shaoyin', label: '表里传少阴', condition: '素体心肾阳虚，发汗太过亡阳入少阴' },
    ],
    interceptionStrategy: '太阳阶段最易一剂而愈！有汗解肌用桂枝汤啜热稀粥，无汗开表用麻黄汤，项强用葛根汤，内热烦躁用大青龙，切莫任其久留传里。',
    mistreatmentWarning: '太阳表证未解严禁早下（误下则作结胸、心下痞或协热利）；亡血、疮家、淋家、尺脉微者严禁峻汗！',
    formulas: ['桂枝汤', '麻黄汤', '大青龙汤', '小青龙汤', '葛根汤', '五苓散'],
    acupoints: ['大椎', '风池', '合谷', '列缺', '后溪'],
    svgPos: { x: 100, y: 120 },
  },
  {
    id: 'yangming',
    name: '阳明经',
    polarity: '三阳 · 实热表半',
    stageOrder: 2,
    organs: '足阳明胃 · 手阳明大肠（多气多血）',
    classicOutline: '阳明之为病，胃家实是也。身热，汗自出，不恶寒，反恶热也。',
    coreSymptoms: ['但热不寒', '大汗大渴', '日晡潮热', '腹满痛拒按', '数日不大便', '谵语'],
    pulse: '脉洪大（经证）/ 脉沉实有力（腑证）',
    pathogenesis: '正邪交争于阳明胃肠极盛之境！分无形气分大热（阳明经证）与有形燥屎热结（阳明腑证）。',
    nextPaths: [
      { target: 'taiyin', label: '苦寒过度伤脾', condition: '过用寒凉败胃气，由实转虚入太阴' },
    ],
    interceptionStrategy: '倪师铁律：“阳明无死证！”病邪入阳明乃正气强盛、止而不传三阴之大局。经证大热大渴投白虎汤；腑证痞满燥实坚急下三承气汤，釜底抽薪、急下存阴！',
    mistreatmentWarning: '阳明经证（白虎证）不可早下，阳明腑证（大承气证）不可发汗（汗则津竭发狂）！',
    formulas: ['白虎汤', '白虎加人参汤', '大承气汤', '小承气汤', '调胃承气汤', '茵陈蒿汤'],
    acupoints: ['足三里', '曲池', '合谷', '内庭', '天枢'],
    svgPos: { x: 270, y: 55 },
  },
  {
    id: 'shaoyang',
    name: '少阳经',
    polarity: '三阳 · 实热表半',
    stageOrder: 3,
    organs: '足少阳胆 · 手少阳三焦（半表半里枢机）',
    classicOutline: '少阳之为病，口苦，咽干，目眩也。往来寒热，胸胁苦满，嘿嘿不欲饮食，心烦喜呕。',
    coreSymptoms: ['往来寒热', '胸胁苦满', '口苦咽干目眩', '心烦喜呕', '默默不欲饮食'],
    pulse: '脉弦细',
    pathogenesis: '病邪居于表里之间（三焦淋巴网膜与胆腑），正气与邪气拉锯进退，故寒热往来。',
    nextPaths: [
      { target: 'yangming', label: '并入阳明实证', condition: '兼大便秘结心下急痛（大柴胡汤截断）' },
      { target: 'taiyin', label: '失治传太阴', condition: '脾胃虚弱者，少阳不解易直入太阴腹满下利' },
    ],
    interceptionStrategy: '“伤寒中风，有柴胡证，但见一证便是，不必悉具！”立投小柴胡汤转动三焦枢机，扶胃气拒邪于三阴之外，乃防病入阴脏之关键阀门！',
    mistreatmentWarning: '少阳禁汗、禁吐、禁下！三禁违之则变生惊悸谵语、结胸坏病。',
    formulas: ['小柴胡汤', '大柴胡汤', '柴胡桂枝汤', '柴胡桂枝干姜汤', '四逆散'],
    acupoints: ['阳陵泉', '支沟', '外关', '足临泣', '期门'],
    svgPos: { x: 270, y: 185 },
  },
  {
    id: 'taiyin',
    name: '太阴经',
    polarity: '三阴 · 虚寒里脏',
    stageOrder: 4,
    organs: '足太阴脾 · 手太阴肺（中焦后天之本）',
    classicOutline: '太阴之为病，腹满而吐，食不下，自利益甚，时腹自痛。若下之，必胸下结硬。',
    coreSymptoms: ['腹满食不下', '吐利清稀', '时腹自痛喜温按', '口不渴', '倦怠乏力'],
    pulse: '脉浮弱或沉缓无力',
    pathogenesis: '三阳失守，病邪首入三阴之门户——中焦脾胃阳虚寒湿停聚，运化失司。',
    nextPaths: [
      { target: 'shaoyin', label: '中阳崩陷少阴', condition: '脾虚下利不止，由脾及肾，转为少阴亡阳' },
      { target: 'yangming', label: '阳复转出阳明', condition: '温中后脾阳来复、大便转硬，乃由阴出阳吉兆！' },
    ],
    interceptionStrategy: '《伤寒》明示：“自利不渴者，属太阴，以其脏有寒故也，当温之，宜服四逆辈。”急以理中汤、小建中汤、大建中汤温复中土，脾阳一旺即截断传肾之路！',
    mistreatmentWarning: '太阴腹满属虚寒，绝不可误作阳明实满而投大黄承气下之，误下必致胸下结硬不治！',
    formulas: ['理中汤 (人参汤)', '小建中汤', '大建中汤', '黄芪建中汤', '桂枝人参汤'],
    acupoints: ['中脘', '足三里', '太白', '公孙', '三阴交'],
    svgPos: { x: 455, y: 120 },
  },
  {
    id: 'shaoyin',
    name: '少阴经',
    polarity: '三阴 · 虚寒里脏',
    stageOrder: 5,
    organs: '足少阴肾 · 手少阴心（水火生命根基）',
    classicOutline: '少阴之为病，脉微细，但欲寐也。',
    coreSymptoms: ['脉微细欲绝', '但欲寐(嗜睡神萎)', '四肢厥冷', '下利清谷', '恶寒蜷卧', '或阴虚心烦不眠'],
    pulse: '脉微细 / 沉微',
    pathogenesis: '心肾真阳衰微，生命之君火相火将熄（寒化为主）；少数素体阴亏者呈水亏火亢（热化黄连阿胶汤证）。',
    nextPaths: [
      { target: 'jueyin', label: '阳绝转入厥阴', condition: '心肾极衰，阴阳格拒，寒热错杂入最后关口' },
      { target: 'taiyang', label: '回阳转出太阳', condition: '投四逆后手足转温、脉出微汗，乃起死回生之象' },
    ],
    interceptionStrategy: '分秒必争回阳救逆！寒化亡阳立投四逆汤、通脉四逆汤、白通汤、真武汤，重灸关元神阙；热化心烦不寐投黄连阿胶汤交通心肾。',
    mistreatmentWarning: '少阴寒化最忌误发大汗（动经亡阳）与滥用寒凉输液降温，极易瞬间阳脱！',
    formulas: ['四逆汤', '真武汤', '通脉四逆汤', '白通汤', '麻黄附子细辛汤', '黄连阿胶汤'],
    acupoints: ['关元', '神阙', '太溪', '复溜', '涌泉'],
    svgPos: { x: 635, y: 120 },
  },
  {
    id: 'jueyin',
    name: '厥阴经',
    polarity: '三阴 · 虚寒里脏',
    stageOrder: 6,
    organs: '足厥阴肝 · 手厥阴心包（两阴交尽 · 阴极阳生）',
    classicOutline: '厥阴之为病，消渴，气上撞心，心中疼热，饥而不欲食，食则吐蛔，下之利不止。',
    coreSymptoms: ['上热下寒错杂', '消渴气上撞心', '手足厥寒与发热交替', '巅顶头痛吐涎沫', '脏厥烦躁'],
    pulse: '脉微细弦紧或沉伏',
    pathogenesis: '六经最后关隘，阴寒至极而微阳欲复未复，呈现“上热下寒、寒热错杂、厥热胜复”之极复杂格局。',
    nextPaths: [
      { target: 'taiyang', label: '厥回阳复出表', condition: '发热日数多于厥冷日数，病退向愈！' },
    ],
    interceptionStrategy: '寒热并调、攻补兼施！上热下寒消渴久痢用乌梅丸；血虚寒凝手足紫冷用当归四逆汤；肝胃极寒巅顶痛用吴茱萸汤；热利脓血用白头翁汤。',
    mistreatmentWarning: '厥阴病热多厥少为阳气来复（可愈），厥多热少为阴进阳退（危候）；切忌见上热而单用苦寒伤尽下焦孤阳！',
    formulas: ['乌梅丸', '当归四逆汤', '吴茱萸汤', '白头翁汤', '干姜黄芩黄连人参汤'],
    acupoints: ['太冲', '期门', '内关', '行间', '关元'],
    svgPos: { x: 810, y: 120 },
  },
];

// ================= 五行生克「治未病」截断图 =================
export type FiveOrganId = 'wood' | 'fire' | 'earth' | 'metal' | 'water';

export interface FiveElementOrganNode {
  id: FiveOrganId;
  element: '木' | '火' | '土' | '金' | '水';
  organ: string;
  zangfu: string;
  shichenWarning: string; // 子午流注早醒预警
  motherId: FiveOrganId;
  childId: FiveOrganId;
  overactsId: FiveOrganId; // 所克之脏（相乘传变第一靶标！）
  overactedById: FiveOrganId;
  classicQuote: string;
  niPreventionStrategy: string;
  interceptFormulas: string[];
  interceptAcupoints: string[];
  svgPos: { x: number; y: number };
}

export const FIVE_ELEMENT_PREVENTION: FiveElementOrganNode[] = [
  {
    id: 'wood',
    element: '木',
    organ: '肝',
    zangfu: '肝胆（将军之官）',
    shichenWarning: '丑时 01:00–03:00 准时醒来',
    motherId: 'water',
    childId: 'fire',
    overactsId: 'earth',
    overactedById: 'metal',
    classicQuote: '《金匮要略》开篇第一句：见肝之病，知肝传脾，当先实脾！',
    niPreventionStrategy: '肝病最易木克脾土（致腹胀、纳差、肝硬化腹水）！未传脾前先强壮脾胃（实脾），并疏通肝胆气机、固护肾水涵木，使病止于肝而绝不传脾伤胃气。',
    interceptFormulas: ['小柴胡汤', '小建中汤', '当归芍药散', '柴胡桂枝干姜汤'],
    interceptAcupoints: ['足三里', '太冲', '期门', '章门', '三阴交'],
    svgPos: { x: 105, y: 135 },
  },
  {
    id: 'fire',
    element: '火',
    organ: '心',
    zangfu: '心小肠（君主之官）',
    shichenWarning: '午时心悸胸闷 / 夜半难眠',
    motherId: 'wood',
    childId: 'earth',
    overactsId: 'metal',
    overactedById: 'water',
    classicQuote: '心火亢盛或心阳不降，必刑克肺金（火克金），致咳喘胸痛、奶水逆流入肺。',
    niPreventionStrategy: '心为主火，与小肠相表里！治心必先保肺金不被火刑、同时温通心阳令心火下达小肠（心肾相交），则手足温、睡眠沉、绝无心衰与乳肺阴实。',
    interceptFormulas: ['瓜蒌薤白半夏汤', '炙甘草汤 (复脉汤)', '黄连阿胶汤', '桂枝甘草汤'],
    interceptAcupoints: ['巨阙', '关元', '心俞', '内关', '公孙'],
    svgPos: { x: 250, y: 42 },
  },
  {
    id: 'earth',
    element: '土',
    organ: '脾',
    zangfu: '脾胃（后天之本）',
    shichenWarning: '辰巳时纳呆腹胀 / 四肢沉重',
    motherId: 'fire',
    childId: 'metal',
    overactsId: 'water',
    overactedById: 'wood',
    classicQuote: '四季脾旺不受邪！脾土失运则土壅克水（脾病传肾，致糖尿病下消、水肿尿毒）。',
    niPreventionStrategy: '脾统血、主肌肉四肢运化水湿！治脾必先固护肾水不被浊湿所困，以甘温健脾燥湿（理中、建中、茯苓白术），同时温心火生脾土（火生土），防由消渴传肾衰。',
    interceptFormulas: ['理中汤 (人参汤)', '苓桂术甘汤', '真武汤', '肾着汤 (甘姜苓术汤)'],
    interceptAcupoints: ['中脘', '足三里', '阴陵泉', '太白', '脾俞'],
    svgPos: { x: 395, y: 135 },
  },
  {
    id: 'metal',
    element: '金',
    organ: '肺',
    zangfu: '肺大肠（相傅之官）',
    shichenWarning: '寅时 03:00–05:00 准时醒来',
    motherId: 'earth',
    childId: 'water',
    overactsId: 'wood',
    overactedById: 'fire',
    classicQuote: '肺金燥郁肃杀太过则金克木（传肝）；肺寒停饮则水冷金寒不能生肾水。',
    niPreventionStrategy: '肺为水之上源，与大肠相表里！宣畅肺气同时必须保持大便每日通畅、培土生金（健脾胃）并舒缓肝木防金刑木，咳喘白痰温化之、热痰清宣之。',
    interceptFormulas: ['小青龙汤', '麻杏石甘汤', '麦门冬汤', '射干麻黄汤'],
    interceptAcupoints: ['中府', '肺俞', '列缺', '尺泽', '太渊'],
    svgPos: { x: 340, y: 270 },
  },
  {
    id: 'water',
    element: '水',
    organ: '肾',
    zangfu: '肾膀胱（先天作强之官）',
    shichenWarning: '酉时畏寒耳鸣 / 夜间尿频',
    motherId: 'metal',
    childId: 'wood',
    overactsId: 'fire',
    overactedById: 'earth',
    classicQuote: '肾水寒泛则水克火（水气凌心，致心悸喘脱、心肾衰竭）！',
    niPreventionStrategy: '肾藏真阴真阳！治肾病最怕水寒射肺凌心，必以温阳化气行水（真武汤、金匮肾气丸、四逆汤）先护心阳不被寒水克伤，并畅通肺金上源（金生水）。',
    interceptFormulas: ['金匮肾气丸 (八味肾气丸)', '真武汤', '四逆汤', '五苓散'],
    interceptAcupoints: ['关元', '肾俞', '太溪', '复溜', '涌泉'],
    svgPos: { x: 160, y: 270 },
  },
];

// ================= 汉唐危重症（阴虚→阳虚→阴实）临床决策路径 =================
export interface SevereDiseasePathway {
  id: string;
  title: string;
  subtitle: string;
  niCoreThesis: string;
  progressionChain: [string, string, string]; // 阴虚 -> 阳虚 -> 阴实
  keyInspectionSigns: string[];
  treatmentSteps: Array<{ stage: string; strategy: string; formulas: string[]; acupoints: string[] }>;
  goodPrognosisSignals: string[]; // 倪师转归吉兆
}

export const SEVERE_DISEASE_PATHWAYS: SevereDiseasePathway[] = [
  {
    id: 'cancer-seven',
    title: '阴实肿瘤与「七癌同源」攻坚路径',
    subtitle: '乳癌 · 血癌 · 肺癌 · 肝癌 · 脑瘤 · 卵巢癌 · 淋巴癌',
    niCoreThesis: '《内经》云“阳化气，阴成形”。一切肿瘤皆属阳气极虚、寒湿死血凝聚而成的“阴实”。女子奶水即月经，心阳不降则奶水滞留乳房成乳癌、逆入肺成肺癌、入骨髓成血癌、冲颠顶成脑瘤、滞肝成肝癌，此七癌同源之本！',
    progressionChain: [
      '初期·阴虚：夜寐易醒、手足心热、口干微渴、经期渐乱（失治耗津）',
      '中期·阳虚：双足冰冷、畏寒倦怠、大便溏或冷秘、经水滞留乳房胀痛',
      '极期·阴实：寒湿凝结成坚硬肿块、腹水积液、丑时/寅时剧醒、极度消瘦',
    ],
    keyInspectionSigns: [
      '背部督脉压痛点：T3肺、T5心、T7血、T9肝、T10胆（压之剧痛即定位）',
      '足温与额温：额烫足冷乃阳格于上、阴实于下之明证',
      '睡眠断点：半夜1–3点醒查肝，3–5点醒查肺，彻夜不眠查心阳',
    ],
    treatmentSteps: [
      {
        stage: '第一步：强心阳、开郁结、导奶水下行',
        strategy: '心阳壮则小肠热，奶水化经水顺下；绝不滥用苦寒清热解毒药败胃气。',
        formulas: ['桂枝汤', '小柴胡汤', '温经汤'],
        acupoints: ['膻中', '天应穴(阿是)', '肩井', '足三里', '三阴交'],
      },
      {
        stage: '第二步：扶阳破阴实、攻坚散结',
        strategy: '以生附子、干姜、生牡蛎、鳖甲、虫类药破除坚冰死血，同时死守中焦胃气。',
        formulas: ['四逆汤', '鳖甲煎丸', '大黄蛰虫丸', '桂枝茯苓丸'],
        acupoints: ['关元', '中脘', '期门', '肝俞', '膈俞'],
      },
      {
        stage: '第三步：胸腹积水峻逐与固本善后',
        strategy: '遇顽固胸水腹水，体尚实者以十枣汤或己椒苈黄丸峻逐之，水去急以建中理中养胃气。',
        formulas: ['十枣汤', '己椒苈黄丸', '木防己汤', '小建中汤'],
        acupoints: ['水分', '水道', '阴陵泉', '肺俞'],
      },
    ],
    goodPrognosisSignals: [
      '原本冰冷如铁的双脚开始转温出微汗（阳气达四末）',
      '胃口大开、极度想吃热食（后天胃气来复，生机重现）',
      '大便排出黑臭如柏油之陈年宿便与死血（阴实松动外排）',
      '半夜1–3点或3–5点不再醒来，能一觉深睡至天亮',
    ],
  },
  {
    id: 'heart-failure',
    title: '胸痹心痛、心律失常与心衰急救路径',
    subtitle: '冠心病 · 心绞痛 · 房颤早搏 · 肺心病喘满',
    niCoreThesis: '心为君主之官，胸中乃纯阳清旷之府。饮冷过多、寒痰瘀血痹阻心脉则心痛彻背；下焦寒水上冲凌心则心悸喘不得卧。治心必温通胸阳、涤痰化瘀、导心火下行温小肠。',
    progressionChain: [
      '初期·气滞痰阻：偶发胸闷气短、喜叹气、睡眠多梦、T5心椎轻压痛',
      '中期·胸痹心痛：心痛彻背、左臂内侧酸麻、大便不畅、脉沉弦或结代',
      '极期·心衰水凌：喘息不能平卧、下肢凹陷浮肿、四肢厥逆、大汗脉微欲绝',
    ],
    keyInspectionSigns: [
      '第五胸椎（神道穴附近）压痛显著，耳穴心点压痛',
      '手脚冰冷伴大便干燥（心与小肠相表里，心火不降致小肠寒滞）',
      '脉见结代（停跳）或微细欲绝',
    ],
    treatmentSteps: [
      {
        stage: '胸痹痰阻心绞痛（通阳涤痰宽胸）',
        strategy: '以瓜蒌薤白直扫胸中阴寒浊痰，气滞胁下抢心加枳实厚朴桂枝。',
        formulas: ['瓜蒌薤白半夏汤', '枳实薤白桂枝汤'],
        acupoints: ['巨阙', '关元', '膻中', '内关', '公孙'],
      },
      {
        stage: '心律不齐脉结代（复脉阴阳双补）',
        strategy: '重用炙甘草与生地黄，配阿胶麦冬人参桂枝复心脉之节律。',
        formulas: ['炙甘草汤 (复脉汤)', '桂枝甘草汤'],
        acupoints: ['心俞', '神门', '郄门', '太渊'],
      },
      {
        stage: '心衰水肿喘满濒危（回阳镇水）',
        strategy: '心肾阳衰水饮凌心用真武汤、木防己汤；四肢厥冷大汗脉绝急投四逆汤、茯苓四逆汤！',
        formulas: ['真武汤', '木防己汤', '四逆汤', '茯苓四逆汤'],
        acupoints: ['关元', '神阙', '气海', '涌泉'],
      },
    ],
    goodPrognosisSignals: [
      '第五椎压痛明显减轻或消失',
      '夜间能平躺安睡、不再憋醒咳喘',
      '手足转温、大便每日通畅、脉律转齐有力',
    ],
  },
  {
    id: 'diabetes-xiaoke',
    title: '消渴（糖尿病）上中下三消与截肢防变路径',
    subtitle: '上消肺热 · 中消胃火 · 下消肾寒 · 足冷青紫防坏疽',
    niCoreThesis: '糖尿病本质绝非单纯血糖偏高，而是脾胃运化失司与下焦真阳不足，致营养（甜味）无法化气输布肌肉，反停滞于血液与下肢。长期强降血糖反令下肢血脉寒凝坏死。',
    progressionChain: [
      '上消·肺胃燥热：口渴引饮无度、喜喝冰水、舌干红、脉洪大',
      '中消·脾虚胃热：多食善饥却形体消瘦、乏力、大便燥结',
      '下消·肾阳虚寒：饮一溲一、夜尿频多、双足冰冷麻木、伤口难愈',
    ],
    keyInspectionSigns: [
      '口渴喜冷饮（白虎热证）还是喜热饮不甚渴（肾气丸寒证）',
      '双足背动脉搏动强弱与足趾皮肤温度、色泽（防坏疽关键）',
      '小便是否有甜味泡沫及夜尿次数',
    ],
    treatmentSteps: [
      {
        stage: '上中消·阳明气分燥热',
        strategy: '重用生石膏、知母清胃肺燥热，人参大补耗伤之津液。',
        formulas: ['白虎加人参汤', '白虎汤'],
        acupoints: ['中脘', '足三里', '内庭', '鱼际'],
      },
      {
        stage: '下消·肾阳不足水不化气',
        strategy: '以金匮肾气丸水中补火，令下焦冷水气化蒸腾上济口舌，饮一溲一自止。',
        formulas: ['金匮肾气丸 (八味肾气丸)', '真武汤'],
        acupoints: ['关元', '肾俞', '太溪', '复溜', '地机'],
      },
      {
        stage: '厥阴寒热错杂 / 足冷麻木防坏疽',
        strategy: '久病寒热错杂用乌梅丸；下肢血寒青紫麻木重用当归四逆汤、芍药甘草附子汤温通足脉！',
        formulas: ['乌梅丸', '当归四逆汤', '芍药甘草汤 (去杖汤)'],
        acupoints: ['三阴交', '涌泉', '太冲', '委中'],
      },
    ],
    goodPrognosisSignals: [
      '双足由冰冷麻木转为温暖红润，足底微小创口快速愈合',
      '口干极渴缓解，不再夜尿频频，体力精神明显回升',
    ],
  },
  {
    id: 'kidney-water',
    title: '水气病、肾衰尿毒症前后分消路径',
    subtitle: '风水 · 皮水 · 正水 · 阴虚水热互结 · 尿毒逆呕',
    niCoreThesis: '水液代谢全赖“肺为上源、脾为中堤、肾为下关、三焦膀胱为水道”。肾衰尿毒绝非一味利尿，必须辨明表实发汗（越婢）、表虚固表（防己黄芪）、阳虚化气（真武/肾气）与二便分消（己椒苈黄）。',
    progressionChain: [
      '表水·风水皮水：眼睑面目先肿、恶风有汗或无汗、四肢沉重',
      '里水·脾肾阳虚：下肢按之没指、头晕心悸、小便短少、腰冷如坐水中',
      '浊毒·关格尿毒：小便点滴不通、恶心呕吐、口臭、喘满腹水、面色黧黑',
    ],
    keyInspectionSigns: [
      '眼睑浮肿先起（表水）vs 下肢胫骨凹陷先起（里水）',
      '脉浮（当发汗越婢/防己黄芪）vs 脉沉（当温阳利水真武/四逆）',
      '是否伴恶心呕吐氨味（浊阴上逆关格危象）',
    ],
    treatmentSteps: [
      {
        stage: '急性表水（发汗利水开鬼门）',
        strategy: '表实无汗面肿如泥用越婢汤；表虚自汗身重用防己黄芪汤、防己茯苓汤。',
        formulas: ['越婢汤', '防己黄芪汤', '防己茯苓汤'],
        acupoints: ['列缺', '合谷', '肺俞', '阴陵泉'],
      },
      {
        stage: '慢性脾肾阳虚水泛（温阳化气）',
        strategy: '炮附子/生附子配茯苓白术生姜白芍温肾化水，或五苓散通膀胱气化。',
        formulas: ['真武汤', '五苓散', '金匮肾气丸 (八味肾气丸)', '肾着汤 (甘姜苓术汤)'],
        acupoints: ['水分', '关元', '肾俞', '复溜', '中极'],
      },
      {
        stage: '顽固腹水与浊毒上逆（前后分消）',
        strategy: '肠间实水便秘者用己椒苈黄丸前后分消；浊阴犯胃呕吐者配生姜半夏吴茱萸降逆护胃。',
        formulas: ['己椒苈黄丸', '吴茱萸汤', '十枣汤'],
        acupoints: ['中脘', '天枢', '足三里', '内关'],
      },
    ],
    goodPrognosisSignals: [
      '小便量显著增多、尿色转清且泡沫减少',
      '下肢水肿消退、恶心呕吐停止、面色由黧黑转明润',
    ],
  },
];
