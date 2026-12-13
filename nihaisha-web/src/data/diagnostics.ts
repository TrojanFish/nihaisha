// 仲景脉诊图谱 + 伤寒金匮腹诊九区 + 倪师临床压痛点诊法

export interface PulseItem {
  id: string;
  name: string;
  group: '浮脉类' | '沉脉类' | '迟数类' | '虚实弦滑类' | '危候律动类';
  depth: '浮取即得' | '中取始见' | '重按至骨' | '浮中沉俱变';
  tactileDesc: string;
  svgPath: string; // viewBox 0 0 220 52
  meridianLink: string;
  niCommentary: string;
  formulas: string[];
}

export interface AbdominalZone {
  id: string;
  name: string;
  regionLabel: string;
  svgRect: { x: number; y: number; w: number; h: number };
  palpationSign: string;
  classicQuote: string;
  differentialNotes: string;
  formulas: string[];
  acupoints: string[];
}

export interface TenderPointDiagnostic {
  id: string;
  location: string;
  vertebraOrSite: string;
  organOrDisease: string;
  inspectionMethod: string;
  niClinicalRule: string;
  formulas: string[];
  acupoints: string[];
}

export const ZHONGJING_PULSES: PulseItem[] = [
  {
    id: 'p-fu',
    name: '浮脉（浮缓 / 浮紧）',
    group: '浮脉类',
    depth: '浮取即得',
    tactileDesc: '轻手即得，如水漂木；重按稍减而不空。浮缓主中风表虚，浮紧主伤寒表实。',
    svgPath: 'M 4 22 Q 22 6, 40 22 T 76 22 T 112 22 T 148 22 T 184 22 T 216 22',
    meridianLink: '太阳经表证（若重按全无根须防虚阳外越）',
    niCommentary: '脉浮乃人体免疫阳气集合于体表抗邪之象！浮而缓有汗投桂枝汤，浮而紧无汗投麻黄汤，切不可见脉浮即妄用寒凉。',
    formulas: ['桂枝汤', '麻黄汤', '葛根汤'],
  },
  {
    id: 'p-chen',
    name: '沉脉（沉紧 / 沉微）',
    group: '沉脉类',
    depth: '重按至骨',
    tactileDesc: '轻取不应，重按至筋骨始得，如石投水。沉而有力为里实，沉而无力为里虚阳衰。',
    svgPath: 'M 4 40 Q 22 31, 40 40 T 76 40 T 112 40 T 148 40 T 184 40 T 216 40',
    meridianLink: '太阴 / 少阴里证 · 水饮结实',
    niCommentary: '病邪不在表而在里！若反发热而脉沉，乃太少两感（麻黄附子细辛汤）；沉实有力便秘潮热则属阳明腑实（大承气汤）。',
    formulas: ['麻黄附子细辛汤', '四逆汤', '大承气汤'],
  },
  {
    id: 'p-chi',
    name: '迟脉',
    group: '迟数类',
    depth: '中取始见',
    tactileDesc: '一息不足四至（约<60次/分），脉来缓慢。迟而无力为寒虚，迟而有力兼腹满为寒实。',
    svgPath: 'M 4 30 Q 34 12, 64 30 T 124 30 T 184 30 L 216 30',
    meridianLink: '太阴 / 少阴里寒（营血不足亦见迟）',
    niCommentary: '脉迟代表生命炉火温度不足、血行流速减慢！《伤寒论》凡见脉迟皆不可发汗（亡血虚寒故也），宜以建中、理中、四逆温补阳气。',
    formulas: ['理中汤 (人参汤)', '四逆汤', '小建中汤'],
  },
  {
    id: 'p-shuo',
    name: '数脉',
    group: '迟数类',
    depth: '浮中沉俱变',
    tactileDesc: '一息六至以上（约>90次/分），脉来急促。数而有力为实热，细数无力为阴虚火旺。',
    svgPath: 'M 4 26 Q 13 8, 22 26 T 40 26 T 58 26 T 76 26 T 94 26 T 112 26 T 130 26 T 148 26 T 166 26 T 184 26 T 202 26',
    meridianLink: '阳明实热 / 少阴热化 / 内痈成脓',
    niCommentary: '数脉主热，亦主气血急剧代偿。肠痈脉迟紧为脓未成（大黄牡丹汤），脉数则脓已成（薏苡附子败酱散）；细数不眠用黄连阿胶汤！',
    formulas: ['白虎汤', '黄连阿胶汤', '薏苡附子败酱散'],
  },
  {
    id: 'p-xian',
    name: '弦脉',
    group: '虚实弦滑类',
    depth: '中取始见',
    tactileDesc: '端直以长，如按琴弦，挺然指下。主肝胆少阳病、痛证、痰饮、疟疾。',
    svgPath: 'M 4 22 L 32 10 L 60 22 L 88 10 L 116 22 L 144 10 L 172 22 L 200 10 L 216 22',
    meridianLink: '少阳胆经 · 厥阴肝经 · 悬饮痛证',
    niCommentary: '脉象绷紧如弓弦！见弦脉十有八九病在少阳肝胆或体内有水饮结痛。小柴胡汤、四逆散、十枣汤皆以弦脉为重要铁证！',
    formulas: ['小柴胡汤', '大柴胡汤', '四逆散', '十枣汤'],
  },
  {
    id: 'p-jin',
    name: '紧脉',
    group: '虚实弦滑类',
    depth: '浮取即得',
    tactileDesc: '紧张有力，如牵绳转索，左右弹指。主寒邪闭束、剧痛、宿食。',
    svgPath: 'M 4 26 L 18 8 L 32 38 L 46 8 L 60 38 L 74 8 L 88 38 L 102 8 L 116 38 L 130 8 L 144 38 L 158 8 L 172 38 L 186 8 L 200 38 L 216 26',
    meridianLink: '太阳伤寒表实 · 阴寒内痛',
    niCommentary: '寒主收引，血管受寒骤缩故脉紧如拧紧之麻绳！浮紧必用麻黄汤大青龙开表散寒，沉紧剧痛用乌头汤、大建中汤、大黄附子汤破寒结。',
    formulas: ['麻黄汤', '大青龙汤', '乌头汤', '大建中汤'],
  },
  {
    id: 'p-hua',
    name: '滑脉',
    group: '虚实弦滑类',
    depth: '中取始见',
    tactileDesc: '往来流利，应指圆滑，如盘走珠。主痰饮、食积、实热，妇人平脉见滑主孕。',
    svgPath: 'M 4 28 C 18 6, 30 6, 44 28 C 58 6, 70 6, 84 28 C 98 6, 110 6, 124 28 C 138 6, 150 6, 164 28 C 178 6, 190 6, 204 28',
    meridianLink: '阳明气分热 · 痰热结胸 · 妊娠常脉',
    niCommentary: '浮滑主表无寒里有热（白虎汤、小陷胸汤）；若妇人经停而尺脉滑利如滚珠，乃喜脉（妊娠气血旺盛），下针用药当严守安胎之戒！',
    formulas: ['白虎汤', '小陷胸汤', '半夏泻心汤'],
  },
  {
    id: 'p-se',
    name: '涩脉',
    group: '虚实弦滑类',
    depth: '重按至骨',
    tactileDesc: '细迟短涩，往来艰涩不畅，如轻刀刮竹。主亡血伤精、瘀血阻滞、津液枯竭。',
    svgPath: 'M 4 34 L 22 30 L 28 36 L 48 28 L 56 35 L 82 29 L 92 36 L 122 28 L 132 35 L 160 30 L 172 36 L 216 32',
    meridianLink: '血痹虚劳 · 干血瘀阻 · 脾约津枯',
    niCommentary: '血管中血液黏稠或津血大亏致血流涩滞！趺阳脉浮而涩用麻子仁丸，沉涩干血肌肤甲错用大黄蛰虫丸，血虚寒凝用温经汤、当归四逆汤。',
    formulas: ['大黄蛰虫丸', '麻子仁丸 (脾约丸)', '温经汤'],
  },
  {
    id: 'p-hong',
    name: '洪大脉',
    group: '浮脉类',
    depth: '浮取即得',
    tactileDesc: '脉体宽大，来盛去衰，如波涛汹涌拍岸。主阳明气分大热炽盛。',
    svgPath: 'M 4 36 C 14 4, 28 4, 46 36 C 56 4, 70 4, 88 36 C 98 4, 112 4, 130 36 C 140 4, 154 4, 172 36 C 182 4, 196 4, 214 36',
    meridianLink: '阳明经证（大热大汗大渴脉洪大）',
    niCommentary: '四大主证齐备直投白虎汤！惟须鉴别“芤大无根”之虚阳浮越：洪脉重按仍有实势，虚大重按中空无力。',
    formulas: ['白虎汤', '白虎加人参汤'],
  },
  {
    id: 'p-weixi',
    name: '微细脉',
    group: '沉脉类',
    depth: '重按至骨',
    tactileDesc: '极细极软，按之欲绝，若有若无，如蛛丝游水。主少阴心肾真阳衰微、气血大虚。',
    svgPath: 'M 4 42 Q 24 39, 44 42 T 84 42 T 124 42 T 164 42 T 216 42',
    meridianLink: '少阴经本脉 · 厥阴血寒脉绝',
    niCommentary: '“少阴之为病，脉微细，但欲寐也！”此乃生命灯火微弱之急迫警钟！四肢厥冷立投四逆汤、通脉四逆汤；手足紫冷脉细欲绝投当归四逆汤！',
    formulas: ['四逆汤', '通脉四逆汤', '当归四逆汤'],
  },
  {
    id: 'p-jiedai',
    name: '结脉 / 代脉 / 促脉',
    group: '危候律动类',
    depth: '浮中沉俱变',
    tactileDesc: '脉来时见停跳：迟而偶停无定数为结，规律停跳（如三动一止）为代，数而偶停为促。',
    svgPath: 'M 4 28 Q 16 10, 28 28 T 52 28 L 92 28 Q 104 10, 116 28 T 140 28 L 180 28 Q 192 10, 204 28',
    meridianLink: '心阴阳两虚心律失常（炙甘草汤铁证）',
    niCommentary: '“伤寒脉结代，心动悸，炙甘草汤主之！”促脉见于太阳误下胸满则用桂枝去芍药汤，或协热下利用葛根芩连汤；真脏代脉停跳久而不回乃心脏大衰危象！',
    formulas: ['炙甘草汤 (复脉汤)', '桂枝去芍药汤', '葛根芩连汤'],
  },
  {
    id: 'p-kouge',
    name: '芤脉 / 革脉',
    group: '危候律动类',
    depth: '浮取即得',
    tactileDesc: '浮大中空如按葱管为芤（大失血）；弦大中空如按鼓皮为革（亡血失精半产漏下）。',
    svgPath: 'M 4 30 Q 20 8, 36 30 M 4 38 Q 20 34, 36 38 M 50 30 Q 66 8, 82 30 M 50 38 Q 66 34, 82 38 M 96 30 Q 112 8, 128 30 M 142 30 Q 158 8, 174 30',
    meridianLink: '失血亡精 · 虚劳崩漏',
    niCommentary: '外呈刚强假象而内里精血已空！男子见之主失精虚劳（桂枝加龙骨牡蛎汤），女子见之主崩漏半产（芎归胶艾汤、温经汤），严禁再行攻伐发汗！',
    formulas: ['桂枝加龙骨牡蛎汤', '芎归胶艾汤', '温经汤'],
  },
];

export const ABDOMINAL_ZONES: AbdominalZone[] = [
  {
    id: 'abd-xinxia-pi',
    name: '心下痞（剑突下濡满）',
    regionLabel: '上腹正中 · 胃脘',
    svgRect: { x: 112, y: 42, w: 76, h: 48 },
    palpationSign: '但满而不痛，按之柔软（濡）或微硬，伴干呕肠鸣。',
    classicQuote: '但满而不痛者，此为痞，柴胡不中与之，宜半夏泻心汤；心下痞，按之濡，大黄黄连泻心汤主之。',
    differentialNotes: '寒热错杂伴肠鸣呕吐→半夏/生姜/甘草泻心汤；纯热关脉浮→大黄黄连泻心汤；兼恶寒汗出→附子泻心汤；嗳气不除→旋覆代赭汤。',
    formulas: ['半夏泻心汤', '大黄黄连泻心汤', '附子泻心汤', '生姜泻心汤', '旋覆代赭汤'],
    acupoints: ['中脘', '公孙', '内关'],
  },
  {
    id: 'abd-jiexiong',
    name: '结胸（心下按痛 / 石硬）',
    regionLabel: '心下至中腹剧痛拒按',
    svgRect: { x: 112, y: 94, w: 76, h: 46 },
    palpationSign: '小结胸：正在心下，不按不痛，按之则痛；大结胸：从心下至少腹硬满如石，痛不可近！',
    classicQuote: '小结胸病，正在心下，按之则痛，脉浮滑者，小陷胸汤主之；硬满而痛不可近者，大陷胸汤主之。',
    differentialNotes: '一按就痛而范围小、脉浮滑→小陷胸汤；连及全腹石硬拒按、潮热便秘→大陷胸汤；与“但满不痛”之痞证一字之差、方药迥异！',
    formulas: ['小陷胸汤', '大陷胸汤', '木防己汤'],
    acupoints: ['巨阙', '膻中', '足三里'],
  },
  {
    id: 'abd-xiongxie',
    name: '胸胁苦满（左右肋弓下抵抗）',
    regionLabel: '左右季肋下缘',
    svgRect: { x: 34, y: 44, w: 72, h: 52 },
    palpationSign: '手指沿两侧肋骨下缘向上探按，有明显硬满抵抗感与胀痛（右侧尤见于肝胆病）。',
    classicQuote: '胸胁苦满，嘿嘿不欲饮食，心烦喜呕，小柴胡汤主之；心下急，郁郁微烦，大柴胡汤主之。',
    differentialNotes: '纯少阳证→小柴胡汤；大便秘结心下急痛（胆结石/胰腺炎）→大柴胡汤；肋下结块如盘（肝脾肿大）→鳖甲煎丸；腹痛手足微凉→四逆散。',
    formulas: ['小柴胡汤', '大柴胡汤', '柴胡桂枝干姜汤', '鳖甲煎丸', '四逆散'],
    acupoints: ['期门', '日月', '阳陵泉', '支沟'],
  },
  {
    id: 'abd-fuman-shi',
    name: '绕脐腹满痛拒按（阳明燥屎 / 虚寒）',
    regionLabel: '脐周中腹区',
    svgRect: { x: 112, y: 144, w: 76, h: 52 },
    palpationSign: '实满：腹胀坚满、按之剧痛拒按、矢气频臭；虚满：腹满时减、按之濡软喜温按。',
    classicQuote: '腹满不减，减不足言，当下之，宜大承气汤；腹满时减，复如故，此为寒，当与温药。',
    differentialNotes: '拒按潮热便秘→大承气汤；喜温喜按便溏→理中汤/小建中汤；腹皮见肠型蠕动剧痛如冰→大建中汤！',
    formulas: ['大承气汤', '小承气汤', '理中汤 (人参汤)', '小建中汤', '大建中汤'],
    acupoints: ['天枢', '中脘', '足三里', '支沟'],
  },
  {
    id: 'abd-qixia-ji',
    name: '脐下悸动 / 奔豚气冲',
    regionLabel: '脐下一至二寸正中',
    svgRect: { x: 112, y: 200, w: 76, h: 36 },
    palpationSign: '指按脐下（气海附近）觉动脉跳动明显，或觉有一股寒气从少腹直冲咽喉心胸。',
    classicQuote: '发汗后，其人脐下悸者，欲作奔豚，茯苓桂枝甘草大枣汤主之。',
    differentialNotes: '心阳不足致下焦水气欲上冲凌心！重用茯苓桂枝降冲镇水；伴眩晕用苓桂术甘汤，伴四肢沉重水肿用真武汤。',
    formulas: ['苓桂术甘汤', '真武汤', '五苓散'],
    acupoints: ['气海', '水分', '关元'],
  },
  {
    id: 'abd-shaofu-jijie',
    name: '左下少腹急结 / 瘀血抵抗',
    regionLabel: '左下腹（蓄血铁证区）',
    svgRect: { x: 194, y: 196, w: 72, h: 66 },
    palpationSign: '按压左侧髂窝少腹部，患者立刻抽缩剧痛（少腹急结），或摸及条索硬满块，且小便自利。',
    classicQuote: '外解已，但少腹急结者，乃可攻之，宜桃核承气汤；少腹硬满、发狂喜忘，抵当汤主之。',
    differentialNotes: '热结急痛如狂→桃核承气汤；深层死血发狂黑便→抵当汤；妇人慢病肌瘤血块→桂枝茯苓丸、温经汤。',
    formulas: ['桃核承气汤', '抵当汤', '桂枝茯苓丸', '温经汤'],
    acupoints: ['血海', '三阴交', '中极'],
  },
  {
    id: 'abd-changyong',
    name: '右下少腹肿痞拒按（肠痈阑尾区）',
    regionLabel: '右下腹（盲肠阑尾区）',
    svgRect: { x: 34, y: 196, w: 72, h: 66 },
    palpationSign: '右下腹肿痞按之剧痛如淋、右腿屈而不伸，兼见足三里下二寸阑尾点钻心压痛！',
    classicQuote: '肠痈者，少腹肿痞，按之即痛如淋，小便自调……大黄牡丹汤主之；身甲错腹皮急按之濡，薏苡附子败酱散主之。',
    differentialNotes: '急性发热脉迟紧未成脓→大黄牡丹汤急下消痈；慢性久病身无热脉数已成脓→薏苡附子败酱散排脓托毒！',
    formulas: ['大黄牡丹汤', '薏苡附子败酱散'],
    acupoints: ['足三里', '天枢', '上巨虚'],
  },
  {
    id: 'abd-shaofu-buren',
    name: '少腹拘急不仁（下腹正中空软麻木）',
    regionLabel: '脐下三至四寸 · 关元中极',
    svgRect: { x: 112, y: 240, w: 76, h: 42 },
    palpationSign: '按压脐下至耻骨联合上方，腹肌全无弹性（空软凹陷）或发紧麻木无知觉（小腹不仁）。',
    classicQuote: '虚劳腰痛，少腹拘急，小便不利者，八味肾气丸主之。',
    differentialNotes: '肾气丸绝对腹证！下焦命门真阳衰微、水气不化，伴夜尿频多、双足冰冷或消渴饮一溲一，必以金匮肾气丸温化之！',
    formulas: ['金匮肾气丸 (八味肾气丸)', '四逆汤', '桂枝加龙骨牡蛎汤'],
    acupoints: ['关元', '中极', '肾俞', '复溜'],
  },
  {
    id: 'abd-xie-right',
    name: '右胁下积块硬痛（肝胆实质区）',
    regionLabel: '右季肋下肝胆区',
    svgRect: { x: 194, y: 44, w: 72, h: 52 },
    palpationSign: '右侧肋弓深按硬痛或触及坚硬肿块，伴口苦目黄、半夜1–3点易醒。',
    classicQuote: '病疟不差，结为症瘕，名曰疟母，宜鳖甲煎丸；寒热胁痛口苦，大柴胡汤主之。',
    differentialNotes: '急性胆绞痛结石→大柴胡汤配四逆散；阳黄发黄→茵陈蒿汤；肝硬化肿块阴实→鳖甲煎丸合扶阳破坚！',
    formulas: ['大柴胡汤', '茵陈蒿汤', '鳖甲煎丸', '小柴胡汤'],
    acupoints: ['期门', '胆俞', '肝俞', '阳陵泉'],
  },
];

export const TENDER_POINT_DIAGNOSTICS: TenderPointDiagnostic[] = [
  {
    id: 'tp-t3',
    location: '背部第三胸椎棘突下（身柱穴附近）',
    vertebraOrSite: '督脉 T3 压痛点',
    organOrDisease: '肺脏隐患（肺癌预警 / 肺积水 / 久咳）',
    inspectionMethod: '以大拇指由上而下逐节重按胸椎棘突，若第三椎剧烈压痛且伴寅时（3–5点）早醒。',
    niClinicalRule: '倪师肺病铁证！配合大便干稀、咳痰颜色判断肺寒（小青龙/射干麻黄）或肺热阴虚（麦门冬/麻杏石甘）。',
    formulas: ['小青龙汤', '麻杏石甘汤', '麦门冬汤', '十枣汤'],
    acupoints: ['肺俞', '中府', '尺泽', '太渊'],
  },
  {
    id: 'tp-t5',
    location: '背部第五胸椎棘突下（神道穴附近）',
    vertebraOrSite: '督脉 T5 压痛点',
    organOrDisease: '心脏病预警（冠心病 / 动脉阻塞 / 瓣膜病）',
    inspectionMethod: '重按第五胸椎棘突有针刺样压痛，常伴失眠、手足冷、大便不畅或胸闷。',
    niClinicalRule: '西医心电图尚未查出异常前，第五椎压痛即可提前数年预警心脏危机！治至第五椎压痛全消方为痊愈。',
    formulas: ['瓜蒌薤白半夏汤', '炙甘草汤 (复脉汤)', '四逆汤'],
    acupoints: ['心俞', '巨阙', '关元', '内关'],
  },
  {
    id: 'tp-t7',
    location: '背部第七胸椎棘突下（至阳穴附近 · 平肩胛下角）',
    vertebraOrSite: '督脉 T7 压痛点',
    organOrDisease: '血分大病（血癌白血病 / 严重贫血 / 瘀血）',
    inspectionMethod: '平两肩胛下角连线中点按压至阳穴，剧痛提示血分生变或督脉淤阻。',
    niClinicalRule: '第七椎旁即血会膈俞！治血病必查第七椎，配合桂枝甘草强心阳、生附子破阴寒，使奶水顺下不逆入骨髓。',
    formulas: ['炙甘草汤 (复脉汤)', '小建中汤', '大黄蛰虫丸'],
    acupoints: ['膈俞', '血海', '关元'],
  },
  {
    id: 'tp-t9-t10',
    location: '背部第九、十胸椎棘突下（筋缩 / 中枢）',
    vertebraOrSite: '督脉 T9(肝) · T10(胆)',
    organOrDisease: '肝病（肝炎/肝硬化/肝癌）与胆病（胆结石）',
    inspectionMethod: '第九椎剧痛主肝积，第十椎剧痛主胆石胆囊炎；常伴半夜1–3点（肝）或11–1点（胆）醒来。',
    niClinicalRule: '配合右小腿阳陵泉下一寸「胆囊点」交叉验证：T10痛 + 胆囊点痛 = 百分之百胆结石！',
    formulas: ['小柴胡汤', '大柴胡汤', '四逆散', '鳖甲煎丸'],
    acupoints: ['肝俞', '胆俞', '期门', '阳陵泉'],
  },
  {
    id: 'tp-gallbladder',
    location: '右膝外侧阳陵泉穴直下约 1 寸（经外奇穴）',
    vertebraOrSite: '下肢 · 胆囊点压痛',
    organOrDisease: '胆结石 / 急性胆囊炎确诊点',
    inspectionMethod: '拇指深按右腿阳陵泉下一寸胫腓骨之间，患者痛至缩腿即确诊。',
    niClinicalRule: '既是诊断点又是治疗点！急性胆绞痛立针右侧胆囊点（强刺激捻转），往往一分钟内绞痛顿减！',
    formulas: ['大柴胡汤', '四逆散', '茵陈蒿汤'],
    acupoints: ['阳陵泉', '日月', '胆俞'],
  },
  {
    id: 'tp-appendix',
    location: '右膝下足三里穴直下约 2 寸（经外奇穴）',
    vertebraOrSite: '下肢 · 阑尾穴压痛',
    organOrDisease: '肠痈（急慢性阑尾炎）确诊点',
    inspectionMethod: '按压右足三里与上巨虚之间，见明显钻心压痛且右下腹拒按。',
    niClinicalRule: '一针阑尾穴可迅速止阑尾炎剧痛，内服大黄牡丹汤（急性未化脓）或薏苡附子败酱散（慢性成脓）。',
    formulas: ['大黄牡丹汤', '薏苡附子败酱散'],
    acupoints: ['足三里', '天枢'],
  },
  {
    id: 'tp-sanyinjiao',
    location: '双小腿内侧三阴交穴上 1–2 寸至血海一带',
    vertebraOrSite: '下肢 · 妇科瘀血带压痛',
    organOrDisease: '子宫肌瘤 / 卵巢囊肿 / 盆腔瘀血痛经',
    inspectionMethod: '沿脾经内踝上三寸向上轻推按压，若拒按剧痛甚则有硬结条索，即下焦蓄血明证。',
    niClinicalRule: '妇科症瘕治后是否彻底化瘀消瘤，以三阴交与血海压痛完全消失、经血色鲜无块、双足转温为铁定金标准！',
    formulas: ['桂枝茯苓丸', '温经汤', '当归芍药散', '桃核承气汤'],
    acupoints: ['三阴交', '血海', '中极', '关元'],
  },
];
