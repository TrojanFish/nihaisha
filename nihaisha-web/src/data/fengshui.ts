export interface PalaceZone {
  direction: '西北 (乾)' | '西南 (坤)' | '正东 (震)' | '东南 (巽)' | '正北 (坎)' | '正南 (离)' | '东北 (艮)' | '正西 (兑)' | '中央 (中宫)';
  trigram: string;
  member: string;
  element: string;
  goodRooms: string[];
  badRooms: string[];
  kitchenImpact: string;
  toiletImpact: string;
  masterBedImpact: string;
  niAdvice: string;
}

export const fengshuiPalaces: PalaceZone[] = [
  {
    direction: '西北 (乾)',
    trigram: '乾卦 ☰ (天)',
    member: '父亲 / 男主人 / 一家之长',
    element: '阳金',
    goodRooms: ['主卧 (男主人大吉)', '书房 (运筹帷幄)', '客厅'],
    badRooms: ['厨房 (火烧天门大凶)', '卫生间 (水泄金气)'],
    kitchenImpact: '【火烧天门】：火克金。主男主人易患高血压、脑中风、偏头痛或肺脑恶疾，事业多波折受阻。',
    toiletImpact: '【污秽乾位】：金水相生但污秽下泄。主男主人易有下焦泌尿疾患、事业财运漏财。',
    masterBedImpact: '【正位大吉】：男主人居西北乾位，名位合一，身体安康、威严果断、事业蒸蒸日上。',
    niAdvice: '西北为一家之柱石，切忌设置厨房灶台与卫生间！若已有灶台，当设法以黄色陶土/生旺土气化解火克金。'
  },
  {
    direction: '西南 (坤)',
    trigram: '坤卦 ☷ (地)',
    member: '母亲 / 女主人',
    element: '阴土',
    goodRooms: ['主卧 (女主人居之健旺)', '储藏室', '客厅'],
    badRooms: ['卫生间 (湿土伤脾)', '厨房过于燥烈'],
    kitchenImpact: '【火生土】：虽为相生，但火燥过盛主女主人脾胃燥热、面部长斑暗疮、情绪急躁。',
    toiletImpact: '【湿土污秽】：主女主人易患妇科肌瘤、卵巢囊肿、盆腔积液、常年慢性下痢便溏。',
    masterBedImpact: '【厚德载物】：女主人居西南位，性情温良、气血充盈、母仪全家。',
    niAdvice: '西南为坤土，宜干燥整洁，不可阴暗潮湿堆积杂物。'
  },
  {
    direction: '正东 (震)',
    trigram: '震卦 ☳ (雷)',
    member: '长子 (大儿子)',
    element: '阳木',
    goodRooms: ['长子卧室 (奋发图强)', '书房'],
    badRooms: ['卫生间 (水多木漂)', '厨房 (木生火泄气)'],
    kitchenImpact: '木生火泄气过盛，长子性格暴躁、注意力不集中、学业难以专心。',
    toiletImpact: '长子易患足踝关节疼痛、肝胆气滞、意志消沉。',
    masterBedImpact: '若父母居正东，则性格如长子般冲动活跃；长子居正东则如雷声发动，开拓进取。',
    niAdvice: '家有长男，必安排其睡正东方震位，阳气生发，自然积极上进、学业有成。'
  },
  {
    direction: '东南 (巽)',
    trigram: '巽卦 ☴ (风)',
    member: '长女 (大女儿)',
    element: '阴木',
    goodRooms: ['长女卧室', '书房', '雅室'],
    badRooms: ['卫生间', '杂物间'],
    kitchenImpact: '大女儿易上火焦躁、咽喉发炎或经期不稳。',
    toiletImpact: '大女儿易患股癣、妇科带下、情绪多忧虑。',
    masterBedImpact: '若女主人居东南，灵巧多谋；长女居东南文昌大旺、品貌出众。',
    niAdvice: '东南为文昌风木之位，适合作为女孩子卧室或全家书房，利于升学考试。'
  },
  {
    direction: '正北 (坎)',
    trigram: '坎卦 ☵ (水)',
    member: '中男 (二儿子)',
    element: '阳水',
    goodRooms: ['二儿子卧室', '浴室 (需通风洁净)'],
    badRooms: ['厨房 (水火未济交战)'],
    kitchenImpact: '【水火相冲】：正北为坎水，设厨房火炉，主家人易患心肾不交、心肌梗塞、失眠或糖尿病。',
    toiletImpact: '正北设厕所虽为水归水，但需防污秽下渗导致耳鸣、腰痛。',
    masterBedImpact: '二儿子居正北沉稳多智、善于思考。',
    niAdvice: '正北万不可设厨房！水火直冲必伤心肾两经。'
  },
  {
    direction: '正南 (离)',
    trigram: '离卦 ☲ (火)',
    member: '中女 (二女儿)',
    element: '阴火',
    goodRooms: ['二女儿卧室', '客厅 (采光充沛)'],
    badRooms: ['卫生间 (水克火大凶)'],
    kitchenImpact: '火上加火，家人易心火亢盛、口舌生疮、目赤肿痛。',
    toiletImpact: '【水克火】：主二女儿或全家人眼睛视力受损、心脏早搏、突发心悸。',
    masterBedImpact: '二女儿居正南热情明亮、才华洋溢。',
    niAdvice: '正南离火主心与眼睛，不可阴湿污秽，宜明亮通透。'
  }
];
