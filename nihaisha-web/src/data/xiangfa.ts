// 天纪相法与望诊气色同参台数据
// 涵盖：1. 面相十二宫与五官望诊  2. 五色入五脏与病色真脏色  3. 手诊掌纹与额掌温差辨阴阳  4. 测字外应拆字心法

export interface FaceZoneItem {
  id: string;
  palaceName: string;
  siteName: string;
  svgPos: { x: number; y: number };
  organLink: string;
  xiangfaReading: string; // 天纪相法运势象
  medicalInspection: string; // 气色望诊病机
  auspiciousSign: string;
  warningSign: string;
  formulas: string[];
  acupoints: string[];
}

export interface FiveColorDiagnostic {
  color: string;
  element: string;
  organ: string;
  normalGlow: string; // 常色（明润含蓄）
  diseaseSign: string; // 病色
  deadTrueOrganSign: string; // 真脏色（枯槁死色）
  niClinicalRule: string;
  formulas: string[];
}

export interface PalmAndTempRule {
  id: string;
  title: string;
  category: '额掌温差辨阴阳' | '掌纹气色望诊' | '指甲半月与指节诊';
  normalState: string;
  abnormalState: string;
  niExplanation: string;
  formulas: string[];
  acupoints: string[];
}

export interface CeziCase {
  id: string;
  character: string;
  method: '加字法' | '减字法' | '拆字会意法' | '测字外应法';
  questionContext: string;
  breakdown: string;
  niReading: string;
  principle: string;
}

export const FACE_ZONES: FaceZoneItem[] = [
  {
    id: 'face-yintang',
    palaceName: '命宫（印堂）',
    siteName: '两眉之间 · 肺与心神之窗',
    svgPos: { x: 150, y: 112 },
    organLink: '肺脏 · 心神 · 一生总运气象',
    xiangfaReading: '印堂以宽广平满（容二指）、明润如黄玉为上格，主心胸宽阔、贵人多助、诸事顺遂。',
    medicalInspection: '印堂主肺气与心神安危！发青主惊恐或肝风；发暗黑如烟熏乃肺阳极衰或横祸近身大警兆；悬针纹直破印堂多主劳心克己、易患心肺郁疾。',
    auspiciousSign: '明黄透红、光润饱满如明镜，百病易愈、流年得助。',
    warningSign: '青黑晦暗无光，如蒙尘土，须急查肺心阳气并谨防意外。',
    formulas: ['桂枝汤', '小青龙汤', '甘麦大枣汤'],
    acupoints: ['印堂', '肺俞', '百会'],
  },
  {
    id: 'face-shangen',
    palaceName: '疾厄宫（山根）',
    siteName: '两眼内眦之间鼻梁起点',
    svgPos: { x: 150, y: 138 },
    organLink: '心脏 · 督脉阳气 · 先天寿元根基',
    xiangfaReading: '山根为连接额头与鼻梁之桥梁，宜挺直丰隆不断折，主中年（41–43岁）运势承接有力、祖荫健康兼得。',
    medicalInspection: '山根直应心脏与胃肠！小儿山根横青筋多为脾胃受寒、惊风易病；成人山根发青暗或现横纹深陷，提示心血管隐疾或中焦脾胃阳虚！',
    auspiciousSign: '丰隆直起、色泽明润无横纹青暗，心气健旺。',
    warningSign: '青筋浮现、焦黑晦滞，须查第五胸椎压痛与心阳寒热。',
    formulas: ['瓜蒌薤白半夏汤', '理中汤 (人参汤)', '小建中汤'],
    acupoints: ['巨阙', '心俞', '中脘'],
  },
  {
    id: 'face-zhuntou',
    palaceName: '财帛宫（准头鼻尖）',
    siteName: '鼻准与左右鼻翼（兰台廷尉）',
    svgPos: { x: 150, y: 184 },
    organLink: '脾胃（面王） · 土星聚财之库',
    xiangfaReading: '鼻准圆厚有肉、鼻翼包收不露孔，为土星得地，主正财丰足、中年积蓄厚实；鼻梁起节削露则劳碌守财不易。',
    medicalInspection: '《灵枢》称鼻头为“面王”，直属脾土！鼻头发黄明润为胃气充足、重病可救；鼻头青冷主腹痛寒疝；鼻头赤红酒糟主肺胃郁热；鼻头枯黑为脾肾水气凌土危象！',
    auspiciousSign: '黄润光泽如鹅脂，胃气健旺，纵有大病亦主生机勃勃。',
    warningSign: '青冷或暗黑无光，脾阳衰败、水湿内停。',
    formulas: ['理中汤 (人参汤)', '苓桂术甘汤', '五苓散'],
    acupoints: ['足三里', '中脘', '太白'],
  },
  {
    id: 'face-eyes',
    palaceName: '监察官（双眼眸神）',
    siteName: '黑睛白睛 · 眼神藏露',
    svgPos: { x: 108, y: 136 },
    organLink: '肝开窍于目 · 五脏精气之总汇',
    xiangfaReading: '“问贵在眼！”眼以黑白分明、眼神清澈内敛不浮露为大贵；三白眼/四白眼露煞则性烈多灾，眼神涣散无神主精气耗竭。',
    medicalInspection: '五轮对应五脏：瞳仁属肾水、黑睛属肝木、白睛属肺金、内外眦属心火、眼睑属脾土！白睛发黄如橘乃阳黄（茵陈蒿汤），眼睑浮肿乃风水脾湿，眼袋晦黑乃肾水寒瘀！',
    auspiciousSign: '目光炯炯、黑白分明、视物清晰，肝血充沛、神气内守。',
    warningSign: '目睛发黄、眼神呆滞失神、两目黯黑（干血劳）。',
    formulas: ['茵陈蒿汤', '酸枣仁汤', '大黄蛰虫丸'],
    acupoints: ['太冲', '光明', '风池'],
  },
  {
    id: 'face-yuwei',
    palaceName: '夫妻宫（奸门鱼尾）',
    siteName: '两眼外眦外侧太阳穴凹陷处',
    svgPos: { x: 74, y: 136 },
    organLink: '胆经少阳循行 · 夫妻缘与气血荣枯',
    xiangfaReading: '奸门饱满明润主婚姻和睦、配偶得力；若塌陷枯黑或青筋乱纹交错，主情志耗伤、婚恋波折。',
    medicalInspection: '足少阳胆经起于瞳子髎循行于此！偏头痛反复发作、口苦眩晕者此处常现青暗血管怒张，属少阳肝胆郁热或寒饮上冲。',
    auspiciousSign: '平满光润无青筋暗斑。',
    warningSign: '青筋浮暴或塌陷晦暗，多兼偏头痛失眠。',
    formulas: ['小柴胡汤', '吴茱萸汤', '柴胡桂枝干姜汤'],
    acupoints: ['阳陵泉', '足临泣', '外关'],
  },
  {
    id: 'face-quangu',
    palaceName: '权力部（两颧）',
    siteName: '双颊颧骨丰隆处',
    svgPos: { x: 96, y: 176 },
    organLink: '小肠 · 肾阴虚火 · 掌权格局',
    xiangfaReading: '双颧有肉包裹、与鼻相配高耸得位，主统御掌权得众人拥戴；颧骨尖削无肉或颧高鼻陷则孤克少助。',
    medicalInspection: '午后两颧潮红如涂胭脂（戴阳证或阴虚火旺）！若伴手足厥冷、脉微欲绝而两颧嫩红如妆，乃“阴盛格阳”虚阳浮越危候，急投通脉四逆汤不可误认实热！',
    auspiciousSign: '红黄隐隐、饱满润泽。',
    warningSign: '午后潮红如妆或暗黑如炭（肾病色泛颧部）。',
    formulas: ['通脉四逆汤', '黄连阿胶汤', '白虎加人参汤'],
    acupoints: ['太溪', '关元', '涌泉'],
  },
  {
    id: 'face-ears',
    palaceName: '采听官（双耳）',
    siteName: '耳廓轮廓 · 耳垂珠厚薄',
    svgPos: { x: 46, y: 162 },
    organLink: '肾开窍于耳 · 先天肾精盛衰',
    xiangfaReading: '耳高过眉、轮廓分明、贴脑厚实、色白于面为大贵长寿之象；耳薄如纸、招风反廓则早年劳碌、肾气偏薄。',
    medicalInspection: '“肾气通于耳！”耳垂厚润红亮主肾精充沛；耳轮焦黑干枯（耳焦）乃肾精枯竭重症；耳鸣如蝉（虚）或如潮（实）须分补肾或泻胆。',
    auspiciousSign: '色白明润、厚实有弹性、耳轮舒展。',
    warningSign: '耳廓焦枯发黑萎缩，提示肾衰或下焦阴实深重。',
    formulas: ['金匮肾气丸 (八味肾气丸)', '真武汤', '苓桂术甘汤'],
    acupoints: ['肾俞', '太溪', '复溜', '听宫'],
  },
  {
    id: 'face-renzhong',
    palaceName: '子女宫 / 寿关（人中）',
    siteName: '鼻下上唇正中沟洫',
    svgPos: { x: 150, y: 214 },
    organLink: '任督交会 · 子宫冲任与生殖气机',
    xiangfaReading: '人中宜深长宽阔、上窄下宽如破竹，主子嗣贤孝、寿元绵长；平满浅短则晚景须多养精蓄锐。',
    medicalInspection: '人中直应冲任与子宫前列腺！昏迷休克急刺人中醒神；人中青紫主下焦寒凝痛经瘀血；人中翻卷发黑乃督脉阳气欲绝之急救危候！',
    auspiciousSign: '沟深分明、红润光泽。',
    warningSign: '青紫暗沉或干瘪翻卷，急察下焦寒瘀与心肾阳气。',
    formulas: ['温经汤', '桂枝茯苓丸', '四逆汤'],
    acupoints: ['人中', '关元', '三阴交'],
  },
  {
    id: 'face-dige',
    palaceName: '奴仆宫与地阁（下巴腮颐）',
    siteName: '下颌地阁与承浆部位',
    svgPos: { x: 150, y: 258 },
    organLink: '肾与膀胱 · 晚年福禄与下焦承托',
    xiangfaReading: '“天庭饱满、地阁方圆！”下巴圆厚朝拱主晚运安康、得部属子孙拥戴；尖削歪斜则晚年宜守成养身。',
    medicalInspection: '地阁对应下焦肾与膀胱水府！下巴反复长硬结暗疮多为下焦寒湿瘀热夹杂或妇科冲任失调；地阁发黑无光主肾水寒极。',
    auspiciousSign: '方圆厚实、肤色润泽。',
    warningSign: '晦暗发青黑或反复暗红硬结，查下焦寒湿瘀阻。',
    formulas: ['金匮肾气丸 (八味肾气丸)', '当归芍药散', '五苓散'],
    acupoints: ['关元', '中极', '涌泉'],
  },
];

export const FIVE_COLORS_DIAGNOSTICS: FiveColorDiagnostic[] = [
  {
    color: '青色（木）',
    element: '木',
    organ: '肝胆',
    normalGlow: '青而明润如翠羽（生机勃勃）',
    diseaseSign: '主寒证、剧痛、瘀血、惊风（如小儿山根青、剧痛面青）',
    deadTrueOrganSign: '枯青如死草之色（肝气绝，木无生机）',
    niClinicalRule: '面现青黑且两胁胀痛、半夜丑时醒，必查肝积阴实！急以疏肝实脾温阳破瘀截断之。',
    formulas: ['小柴胡汤', '当归四逆汤', '吴茱萸汤'],
  },
  {
    color: '赤色（火）',
    element: '火',
    organ: '心小肠',
    normalGlow: '赤而含蓄如帛裹朱（心血充盈）',
    diseaseSign: '满面通红为实热（白虎/承气）；仅两颧嫩红如妆伴足冷为虚阳戴阳（通脉四逆）！',
    deadTrueOrganSign: '暗赤如衃血（死血凝块之暗紫红，心阳绝）',
    niClinicalRule: '见赤色最要紧分清“满面实热赤”还是“两颧戴阳浮红”！误把戴阳作实热用寒凉，立毙人命！',
    formulas: ['白虎汤', '通脉四逆汤', '黄连阿胶汤'],
  },
  {
    color: '黄色（土）',
    element: '土',
    organ: '脾胃',
    normalGlow: '黄而明润如蟹腹、鹅脂（胃气大旺，百病向愈）',
    diseaseSign: '鲜明如橘子色为阳黄湿热（茵陈蒿汤）；晦暗如烟熏为阴黄寒湿（茵陈四逆/理中）',
    deadTrueOrganSign: '枯黄如枳实枯土（脾胃后天胃气绝）',
    niClinicalRule: '倪师断生死秘诀：只要鼻准印堂仍见一丝明润淡黄色，代表胃气尚存，再重之病皆可救！',
    formulas: ['茵陈蒿汤', '理中汤 (人参汤)', '小建中汤'],
  },
  {
    color: '白色（金）',
    element: '金',
    organ: '肺大肠',
    normalGlow: '白而润泽如猪膏鹅羽（肺气清肃）',
    diseaseSign: '惨白无华主气血大虚、失血亡阳；苍白浮肿主阳虚水泛（真武/防己黄芪）',
    deadTrueOrganSign: '枯白如枯骨白垩（肺金气绝、亡血脱阳）',
    niClinicalRule: '面白畏寒、手足冷、自汗短气者，绝不可再用寒凉清热，必以黄芪建中、理中、四逆温补阳气生血。',
    formulas: ['黄芪建中汤', '防己黄芪汤', '四逆汤'],
  },
  {
    color: '黑色（水）',
    element: '水',
    organ: '肾膀胱',
    normalGlow: '黑而润泽如乌羽（发黑齿固，肾精足）',
    diseaseSign: '眼眶黯黑主肾虚干血瘀阻；面色黧黑伴喘满浮肿主水气凌心肾衰（木防己/真武）',
    deadTrueOrganSign: '枯黑如煤烟炭灰（肾精真阳俱绝，危候）',
    niClinicalRule: '面色黧黑无光泽乃寒水凝滞成阴实之重象！须辨水饮（木防己/真武）与干血（大黄蛰虫丸），温阳化气方能由黑转明。',
    formulas: ['金匮肾气丸 (八味肾气丸)', '木防己汤', '真武汤', '大黄蛰虫丸'],
  },
];

export const PALM_TEMP_RULES: PalmAndTempRule[] = [
  {
    id: 'pt-forehead-feet',
    title: '额凉足温 · 掌心热手背凉（倪师阴阳手诊第一铁律）',
    category: '额掌温差辨阴阳',
    normalState: '健康常人：额头微凉清爽、双足温热、手掌心温暖而手背微凉（水火既济、阳降阴升）。',
    abnormalState: '病态反常：额头滚烫而双脚冰冷（格阳上热下寒）；或手背反比掌心更热（外感发热或阴虚浮阳）。',
    niExplanation: '手诊三秒定阴阳！心脏搏动将阳热下达双足，肺金肃降令头面清凉。凡见双脚常年冰冷至膝，无论西医体检指标多正常，皆已埋下阳虚阴实伏笔！',
    formulas: ['四逆汤', '当归四逆汤', '金匮肾气丸 (八味肾气丸)'],
    acupoints: ['关元', '涌泉', '太溪'],
  },
  {
    id: 'pt-palms-color',
    title: '大小鱼际赤白与掌心潮红（肝掌 / 虚劳掌热）',
    category: '掌纹气色望诊',
    normalState: '全掌红黄隐隐、肌肉丰满有弹性、干湿适中不粘腻。',
    abnormalState: '大鱼际（肺胃区）青筋怒张主胃寒痰饮；大小鱼际朱砂红斑主肝郁血热（肝掌）；手掌烦热唇口干燥为《金匮》温经汤正证！',
    niExplanation: '伸手看掌即知脏腑虚实：手掌干燥脱皮龟裂伴月经不调→温经汤；手心汗出粘腻潮热→泻心/柴胡剂；手指青紫厥冷→当归四逆汤。',
    formulas: ['温经汤', '小柴胡汤', '当归四逆汤'],
    acupoints: ['劳宫', '鱼际', '合谷'],
  },
  {
    id: 'pt-lines',
    title: '生命线（地纹）、智慧线（人纹）与感情线（天纹）',
    category: '掌纹气色望诊',
    normalState: '三主纹深长清晰、无杂乱岛纹断口，掌丘饱满，主精力充沛、心志澄明。',
    abnormalState: '生命线尾端分叉发暗主下焦肾阳偏弱；感情线下岛纹杂乱提示心血郁滞；横穿健康线直切生命线须警惕脾胃肝胆慢病预警。',
    niExplanation: '倪师《天纪》观掌诀：掌纹会随气血调养与心性修持而变！经方扶阳调理数月后，晦暗断裂纹常转为红润衔接，此即“相由心生、亦随气血而改”。',
    formulas: ['小建中汤', '炙甘草汤 (复脉汤)', '酸枣仁汤'],
    acupoints: ['内关', '神门', '足三里'],
  },
  {
    id: 'pt-nails',
    title: '十指指甲半月痕（气血寒热晴雨表）',
    category: '指甲半月与指节诊',
    normalState: '双手拇指、食指、中指（至少6–8指）有乳白清晰半月痕，甲面红润平滑无纵棱凹陷。',
    abnormalState: '十指全无半月痕或仅拇指微存、甲面苍白暗紫纵棱密布：主下焦极寒、肝血不足、新陈代谢极度低下！',
    niExplanation: '“肝主筋，其华在爪！”指甲是阳气达于四末的最后终端。大病经方调治见效时，原本消失的指甲月牙会肉眼可见地重新长出！',
    formulas: ['当归四逆汤', '炙甘草汤 (复脉汤)', '温经汤'],
    acupoints: ['太冲', '三阴交', '关元'],
  },
];

export const CEZI_CASES: CeziCase[] = [
  {
    id: 'cz-1',
    character: '問',
    method: '拆字会意法',
    questionContext: '求测仕途前程与君子处世（《天纪》经典拆字范例）',
    breakdown: '外为「門」，内为「口」；门中有口，左看是君，右看是君。',
    niReading: '若门户端正、口字居中，主开口得贵人赏识、登门入室之吉象；若问官司诉讼，则「口在门内」须谨言慎行，防闭门生怨。',
    principle: '观字之结构重心与书写气势，合当下时辰方位外应参断。',
  },
  {
    id: 'cz-2',
    character: '春',
    method: '加字法',
    questionContext: '问病体何时康愈或事业何时转机',
    breakdown: '「春」由「三」「人」「日」组成，或「秦」头「日」底；去头为日（阳气复明），加「木」为椿（高寿）。',
    niReading: '春主东方震木生发，问病见「春」且下有「日」托底，主阳气升发、春令或寅卯月日转安之大吉象！',
    principle: '测字首重“生机”与“时令”，得日得木得水火既济者皆主吉转。',
  },
  {
    id: 'cz-3',
    character: '明',
    method: '拆字会意法',
    questionContext: '问合伙共事、夫妻关系或投资前景',
    breakdown: '左「日」（阳·男·夫）右「月」（阴·女·妻），日月并明、阴阳和合。',
    niReading: '问婚姻合伙见「明」，主坦诚相见、阴阳各司其职；若书者将「月」写得远大于「日」，则提示女方/阴方主导权偏强，须知进退协调。',
    principle: '字如其局，笔画偏重、大小、断续皆直接映照当下阴阳力量消长。',
  },
  {
    id: 'cz-4',
    character: '困',
    method: '减字法',
    questionContext: '问当前困局能否破局而出',
    breakdown: '「木」困于「囗」（四面围墙）之中；欲脱困必「破口而出」或「移木就水/火」。',
    niReading: '《天纪》解困心法：木在框中不可硬撞四壁（愈撞愈伤），当顺时借势——或换方位（动阳宅名位），或待亥子水旺、巳午火明之运破框而出，转「困」为「杏/呆/东」！',
    principle: '测字不为宿命定死，乃借象明理，指出破局改运之方位与时机。',
  },
];
