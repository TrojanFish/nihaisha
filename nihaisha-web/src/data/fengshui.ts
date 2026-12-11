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
  },
  {
    direction: '东北 (艮)',
    trigram: '艮卦 ☶ (山)',
    member: '少男 (三儿子 / 幼子)',
    element: '阳土',
    goodRooms: ['三儿子卧室 (稳重笃实)', '书房 (定心研学)', '藏书室'],
    badRooms: ['卫生间 (湿秽压山)', '厨房 (火炎土燥)'],
    kitchenImpact: '火炎土燥，少男易脾胃燥结、皮肤过敏或性情固执难通。',
    toiletImpact: '【污秽艮山】：主少男或家人易患脾胃虚寒、手指关节肿痛、鼻炎及腰背僵硬。',
    masterBedImpact: '三儿子居东北艮位沉稳踏实、知止有度；若长子或父母久居，则易偏于保守不喜变动。',
    niAdvice: '东北艮山主稳重与承传，宜端正明亮、切忌缺角或堆积潮湿杂物。'
  },
  {
    direction: '正西 (兑)',
    trigram: '兑卦 ☱ (泽)',
    member: '少女 (三女儿 / 幼女)',
    element: '阴金',
    goodRooms: ['三女儿卧室 (和悦灵秀)', '客厅会客', '书房'],
    badRooms: ['厨房 (火克兑金)', '卫生间 (污泽败气)'],
    kitchenImpact: '【火克兑金】：主少女或家人易患咽喉肺疾、口腔溃疡、皮肤干痒及口舌是非。',
    toiletImpact: '正西兑泽见污秽，主家人易有呼吸系统敏弱、口齿不利或偏财损耗。',
    masterBedImpact: '少女居正西兑位性情开朗喜悦、善言辞交际；若夫妻无子而居之则多添千金。',
    niAdvice: '正西兑金对应肺与口舌，切忌火炉炙烤，宜清爽素雅、空气流通。'
  },
  {
    direction: '中央 (中宫)',
    trigram: '太极立极 ☯ (皇极中土)',
    member: '全家心脏 / 气机总枢',
    element: '中土',
    goodRooms: ['开阔明堂中厅', '洁净过道', '太极气眼'],
    badRooms: ['卫生间 (厕占中宫大凶)', '厨房灶台 (火烧心肺)', '螺旋楼梯压心'],
    kitchenImpact: '【火烧中宫】：灶火正居中堂，燥热直冲八宫，主全家人心浮气躁、心血管负担加重。',
    toiletImpact: '【厕占中宫】：阳宅第一大忌！污秽从宅心向八方渗透，主全家人气血晦暗、久病难愈、家运滞塞。',
    masterBedImpact: '中宫乃全宅太极立极枢纽，宜空明通透以聚气分流，不宜堆砌重物压制。',
    niAdvice: '「中宫立极，四象乃分。」全宅正中央务必保持开阔、明亮、洁净，绝不可设厕所或堆积腐朽杂物。'
  }
];

export type HouseOrientationId =
  | 'south'
  | 'north'
  | 'west'
  | 'east'
  | 'southeast'
  | 'northwest'
  | 'northeast'
  | 'southwest';

export interface BazhaiStarInfo {
  star: '伏位' | '生气' | '天医' | '延年' | '祸害' | '六煞' | '五鬼' | '绝命' | '太极中枢';
  auspicious: '吉' | '凶' | '中';
  brief: string;
  guidance: string;
}

const STAR_META: Record<BazhaiStarInfo['star'], Omit<BazhaiStarInfo, 'star'>> = {
  生气: { auspicious: '吉', brief: '贪狼大吉 · 旺丁旺业', guidance: '本宅第一大吉方，最宜安放主卧、书房或明堂，生发之气最盛。' },
  延年: { auspicious: '吉', brief: '武曲大吉 · 寿考和睦', guidance: '主健康长寿与夫妻家庭和睦，宜作长辈卧室或夫妻主卧。' },
  天医: { auspicious: '吉', brief: '巨门大吉 · 祛病安康', guidance: '最利调养身心与病后康复，体弱者卧室或煎药静养宜取此方。' },
  伏位: { auspicious: '吉', brief: '辅弼小吉 · 平稳守成', guidance: '本宅坐山归位之方，气场平稳安定，宜静修读书或作稳健居室。' },
  祸害: { auspicious: '凶', brief: '禄存小凶 · 口舌耗损', guidance: '易招琐碎是非与小疾，宜作储藏室、过道，或以炉灶口朝吉方压煞。' },
  六煞: { auspicious: '凶', brief: '文曲次凶 · 桃花纷扰', guidance: '气场浮散易生情绪波动与是非，不宜作夫妻主卧，可作浴室或库房。' },
  五鬼: { auspicious: '凶', brief: '廉贞大凶 · 火燥焦郁', guidance: '易致失眠多梦、口舌争执与意外虚惊，切忌作卧室书房，宜作卫生间压制。' },
  绝命: { auspicious: '凶', brief: '破军至凶 · 伤身破气', guidance: '本宅最凶之位，绝不可安床或长坐，传统八宅法多以此位设厕所或库房镇煞。' },
  太极中枢: { auspicious: '中', brief: '皇极立极 · 气运之心', guidance: '全宅太极中心，宜虚明洁净以贯通八宫吉气，忌厕灶压心。' },
};

const BAZHAI_MAP: Record<HouseOrientationId, Partial<Record<PalaceZone['direction'], BazhaiStarInfo['star']>>> = {
  // 坐北朝南 · 坎宅（东四宅）
  south: {
    '正北 (坎)': '伏位',
    '东南 (巽)': '生气',
    '正东 (震)': '天医',
    '正南 (离)': '延年',
    '正西 (兑)': '祸害',
    '西北 (乾)': '六煞',
    '东北 (艮)': '五鬼',
    '西南 (坤)': '绝命',
  },
  // 坐南朝北 · 离宅（东四宅）
  north: {
    '正南 (离)': '伏位',
    '正东 (震)': '生气',
    '东南 (巽)': '天医',
    '正北 (坎)': '延年',
    '东北 (艮)': '祸害',
    '西南 (坤)': '六煞',
    '正西 (兑)': '五鬼',
    '西北 (乾)': '绝命',
  },
  // 坐东朝西 · 震宅（东四宅）
  west: {
    '正东 (震)': '伏位',
    '正南 (离)': '生气',
    '正北 (坎)': '天医',
    '东南 (巽)': '延年',
    '西南 (坤)': '祸害',
    '东北 (艮)': '六煞',
    '西北 (乾)': '五鬼',
    '正西 (兑)': '绝命',
  },
  // 坐东南朝西北 · 巽宅（东四宅）
  northwest: {
    '东南 (巽)': '伏位',
    '正北 (坎)': '生气',
    '正南 (离)': '天医',
    '正东 (震)': '延年',
    '西北 (乾)': '祸害',
    '正西 (兑)': '六煞',
    '西南 (坤)': '五鬼',
    '东北 (艮)': '绝命',
  },
  // 坐西朝东 · 兑宅（西四宅）
  east: {
    '正西 (兑)': '伏位',
    '西北 (乾)': '生气',
    '西南 (坤)': '天医',
    '东北 (艮)': '延年',
    '正北 (坎)': '祸害',
    '东南 (巽)': '六煞',
    '正南 (离)': '五鬼',
    '正东 (震)': '绝命',
  },
  // 坐西北朝东南 · 乾宅（西四宅）
  southeast: {
    '西北 (乾)': '伏位',
    '正西 (兑)': '生气',
    '东北 (艮)': '天医',
    '西南 (坤)': '延年',
    '东南 (巽)': '祸害',
    '正北 (坎)': '六煞',
    '正东 (震)': '五鬼',
    '正南 (离)': '绝命',
  },
  // 坐西南朝东北 · 坤宅（西四宅）
  northeast: {
    '西南 (坤)': '伏位',
    '东北 (艮)': '生气',
    '正西 (兑)': '天医',
    '西北 (乾)': '延年',
    '正东 (震)': '祸害',
    '正南 (离)': '六煞',
    '东南 (巽)': '五鬼',
    '正北 (坎)': '绝命',
  },
  // 坐东北朝西南 · 艮宅（西四宅）
  southwest: {
    '东北 (艮)': '伏位',
    '西南 (坤)': '生气',
    '西北 (乾)': '天医',
    '正西 (兑)': '延年',
    '正南 (离)': '祸害',
    '正东 (震)': '六煞',
    '正北 (坎)': '五鬼',
    '东南 (巽)': '绝命',
  },
};

export function getBazhaiStarForPalace(
  orientation: HouseOrientationId,
  direction: PalaceZone['direction']
): BazhaiStarInfo {
  if (direction === '中央 (中宫)') {
    return { star: '太极中枢', ...STAR_META['太极中枢'] };
  }
  const star = BAZHAI_MAP[orientation][direction] || '伏位';
  return { star, ...STAR_META[star] };
}

export interface MingGuaResult {
  guaNum: number;
  guaName: '坎' | '坤' | '震' | '巽' | '乾' | '兑' | '艮' | '离';
  guaGlyph: string;
  element: string;
  group: '东四命' | '西四命';
  homeOrientationId: HouseOrientationId;
  auspiciousDirections: PalaceZone['direction'][];
  summary: string;
}

const MING_GUA_TABLE: Record<number, MingGuaResult> = {
  1: {
    guaNum: 1,
    guaName: '坎',
    guaGlyph: '☵',
    element: '水',
    group: '东四命',
    homeOrientationId: 'south',
    auspiciousDirections: ['东南 (巽)', '正东 (震)', '正南 (离)', '正北 (坎)'],
    summary: '一白坎命属东四命，宜居东四宅（坐北、坐南、坐东、坐东南），最喜东南生气、正东天医。',
  },
  2: {
    guaNum: 2,
    guaName: '坤',
    guaGlyph: '☷',
    element: '土',
    group: '西四命',
    homeOrientationId: 'northeast',
    auspiciousDirections: ['东北 (艮)', '正西 (兑)', '西北 (乾)', '西南 (坤)'],
    summary: '二黑坤命属西四命，宜居西四宅（坐西、坐西北、坐西南、坐东北），最喜东北生气、正西天医。',
  },
  3: {
    guaNum: 3,
    guaName: '震',
    guaGlyph: '☳',
    element: '木',
    group: '东四命',
    homeOrientationId: 'west',
    auspiciousDirections: ['正南 (离)', '正北 (坎)', '东南 (巽)', '正东 (震)'],
    summary: '三碧震命属东四命，宜居东四宅，最喜正南生气、正北天医、东南延年。',
  },
  4: {
    guaNum: 4,
    guaName: '巽',
    guaGlyph: '☴',
    element: '木',
    group: '东四命',
    homeOrientationId: 'northwest',
    auspiciousDirections: ['正北 (坎)', '正南 (离)', '正东 (震)', '东南 (巽)'],
    summary: '四绿巽命属东四命，宜居东四宅，最喜正北生气、正南天医、正东延年。',
  },
  6: {
    guaNum: 6,
    guaName: '乾',
    guaGlyph: '☰',
    element: '金',
    group: '西四命',
    homeOrientationId: 'southeast',
    auspiciousDirections: ['正西 (兑)', '东北 (艮)', '西南 (坤)', '西北 (乾)'],
    summary: '六白乾命属西四命，宜居西四宅，最喜正西生气、东北天医、西南延年。',
  },
  7: {
    guaNum: 7,
    guaName: '兑',
    guaGlyph: '☱',
    element: '金',
    group: '西四命',
    homeOrientationId: 'east',
    auspiciousDirections: ['西北 (乾)', '西南 (坤)', '东北 (艮)', '正西 (兑)'],
    summary: '七赤兑命属西四命，宜居西四宅，最喜西北生气、西南天医、东北延年。',
  },
  8: {
    guaNum: 8,
    guaName: '艮',
    guaGlyph: '☶',
    element: '土',
    group: '西四命',
    homeOrientationId: 'southwest',
    auspiciousDirections: ['西南 (坤)', '西北 (乾)', '正西 (兑)', '东北 (艮)'],
    summary: '八白艮命属西四命，宜居西四宅，最喜西南生气、西北天医、正西延年。',
  },
  9: {
    guaNum: 9,
    guaName: '离',
    guaGlyph: '☲',
    element: '火',
    group: '东四命',
    homeOrientationId: 'north',
    auspiciousDirections: ['正东 (震)', '东南 (巽)', '正北 (坎)', '正南 (离)'],
    summary: '九紫离命属东四命，宜居东四宅，最喜正东生气、东南天医、正北延年。',
  },
};

export function calculateMingGua(birthYear: number, gender: 'male' | 'female'): MingGuaResult {
  const y = Math.max(1900, Math.min(2099, Math.round(birthYear)));
  const digitRoot = ((y - 1) % 9) + 1;
  let num = gender === 'male' ? (11 - digitRoot) % 9 : (digitRoot + 4) % 9;
  if (num === 0) num = 9;
  // Five Yellow (五黄) defaults to Kun (2) for male, Gen (8) for female
  if (num === 5) num = gender === 'male' ? 2 : 8;
  return MING_GUA_TABLE[num] || MING_GUA_TABLE[1];
}

export interface FamilyRoleSpec {
  id: string;
  label: string;
  properDirection: PalaceZone['direction'];
  trigram: string;
  note: string;
}

export const TIANJI_FAMILY_ROLES: FamilyRoleSpec[] = [
  { id: 'father', label: '父亲 / 男主人', properDirection: '西北 (乾)', trigram: '乾 ☰', note: '乾为天、为父，居西北则名实相符，威严健旺。' },
  { id: 'mother', label: '母亲 / 女主人', properDirection: '西南 (坤)', trigram: '坤 ☷', note: '坤为地、为母，居西南则温厚载物、气血调畅。' },
  { id: 'eldest_son', label: '长子', properDirection: '正东 (震)', trigram: '震 ☳', note: '震为雷、为长男，居正东则奋发上进、敢作敢当。' },
  { id: 'eldest_daughter', label: '长女', properDirection: '东南 (巽)', trigram: '巽 ☴', note: '巽为风、为长女，居东南则文昌通达、灵秀明理。' },
  { id: 'second_son', label: '次子（中男）', properDirection: '正北 (坎)', trigram: '坎 ☵', note: '坎为水、为中男，居正北则沉静多智、深思熟虑。' },
  { id: 'second_daughter', label: '次女（中女）', properDirection: '正南 (离)', trigram: '离 ☲', note: '离为火、为中女，居正南则明朗果决、才情舒展。' },
  { id: 'youngest_son', label: '幼子（少男）', properDirection: '东北 (艮)', trigram: '艮 ☶', note: '艮为山、为少男，居东北则笃实稳重、知止守成。' },
  { id: 'youngest_daughter', label: '幼女（少女）', properDirection: '正西 (兑)', trigram: '兑 ☱', note: '兑为泽、为少女，居正西则和悦开朗、口才伶俐。' },
];


