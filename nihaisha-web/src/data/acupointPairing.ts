// 倪海厦《人纪·针灸学》五大配穴心法推演数据结构与算法引擎
// 1. 俞募治疗法  2. 原络配穴法  3. 五输穴母子补泻推演器  4. 会郄治疗法  5. 对称针法与经外奇穴

export type FiveElement = '木' | '火' | '土' | '金' | '水';

export interface ShuMuPair {
  organ: string;
  meridian: string;
  shuPoint: string; // 背俞穴
  muPoint: string;  // 腹募穴
  niMethod: string;
  indications: string;
}

export interface YuanLuoPair {
  yinMeridian: string;
  yangMeridian: string;
  yinYuan: string;
  yinLuo: string;
  yangYuan: string;
  yangLuo: string;
  niNote: string;
}

export interface WuShuMeridianRow {
  meridian: string;
  shortName: string;
  polarity: '阴经' | '阳经';
  element: FiveElement;
  // 阴经：井木、荥火、输土、经金、合水
  // 阳经：井金、荥水、输木、经火、合土
  jing: string;
  ying: string;
  shu: string;
  jingRiver: string;
  he: string;
  motherPoint: string; // 本经母穴（虚则补其母）
  childPoint: string;  // 本经子穴（实则泻其子）
  benPoint: string;    // 本穴（五行同属本经）
  motherMeridian: string;
  childMeridian: string;
  flowTip: string;     // 顺经补、逆经泻针刺方向
}

export interface HuiXiPair {
  category: string;
  huiPoint: string;
  huiDesc: string;
  xiPoints: Array<{ point: string; meridian: string; emergencyUse: string }>;
  niComboNote: string;
}

export interface SymmetryExtraRule {
  title: string;
  principle: string;
  points: string[];
  clinicalApplication: string;
  niTip: string;
}

export const SHU_MU_PAIRS: ShuMuPair[] = [
  { organ: '肺', meridian: '手太阴肺经', shuPoint: '肺俞', muPoint: '中府', niMethod: '咳嗽气喘、肺积水、皮肤过敏，必取肺俞配中府，兼诊第三椎压痛。', indications: '久咳哮喘、胸满支饮、肺阴实、鼻渊' },
  { organ: '大肠', meridian: '手阳明大肠经', shuPoint: '大肠俞', muPoint: '天枢', niMethod: '便秘腹泻双向调节！天枢配大肠俞，再加支沟照海通大便如神。', indications: '顽固便秘、肠鸣泄泻、大肠炎、腹胀' },
  { organ: '胃', meridian: '足阳明胃经', shuPoint: '胃俞', muPoint: '中脘', niMethod: '一切胃病胃痛胃溃疡、胃癌初期，中脘配胃俞加足三里，胃气立复。', indications: '胃脘剧痛、反酸吞酸、纳差呕吐、胃下垂' },
  { organ: '脾', meridian: '足太阴脾经', shuPoint: '脾俞', muPoint: '章门', niMethod: '章门为脏会兼脾募，配脾俞治糖尿病消渴、水肿、肌肉萎缩与四肢沉重。', indications: '水肿腹胀、肌肉无力、思虑伤脾、血糖失衡' },
  { organ: '心', meridian: '手少阴心经', shuPoint: '心俞', muPoint: '巨阙', niMethod: '倪师治心脏病冠心病核心铁三角：巨阙、关元配心俞（加公孙内关），胸痛立解！', indications: '心绞痛、心悸失眠、心阳衰微、健忘癫狂' },
  { organ: '小肠', meridian: '手太阳小肠经', shuPoint: '小肠俞', muPoint: '关元', niMethod: '心与小肠相表里！大灸关元温小肠火，配小肠俞治下焦虚寒、前列腺与痛经。', indications: '小腹冷痛、尿频遗尿、妇人宫寒、下焦阴实' },
  { organ: '膀胱', meridian: '足太阳膀胱经', shuPoint: '膀胱俞', muPoint: '中极', niMethod: '前列腺肥大、尿潴留、膀胱结石，中极配膀胱俞加三阴交，一针水道通利。', indications: '小便不利、淋浊血尿、遗尿、腰骶酸痛' },
  { organ: '肾', meridian: '足少阴肾经', shuPoint: '肾俞', muPoint: '京门', niMethod: '肾主骨生髓开窍于耳，耳鸣脱发、腰膝冷痛、肾衰水肿必用肾俞配京门加复溜。', indications: '腰酸背痛、耳鸣耳聋、水肿尿毒、性功能减退' },
  { organ: '心包', meridian: '手厥阴心包经', shuPoint: '厥阴俞', muPoint: '膻中', niMethod: '膻中为气会兼心包募，郁闷叹气、乳腺硬块、心胸闷堵必取膻中配厥阴俞。', indications: '胸闷短气、乳痈乳癌预防、心律不齐、焦虑抑郁' },
  { organ: '三焦', meridian: '手少阳三焦经', shuPoint: '三焦俞', muPoint: '石门', niMethod: '三焦决渎水道油网，通调全身水液与淋巴系统（注：石门古称妇人慎灸，针刺宜审）。', indications: '三焦水肿、淋巴结节、水谷不化、腹水' },
  { organ: '胆', meridian: '足少阳胆经', shuPoint: '胆俞', muPoint: '日月', niMethod: '胆结石绞痛、口苦胁痛，日月配胆俞加阳陵泉下胆囊点，常立止胆绞痛。', indications: '胆结石、胆囊炎、口苦偏头痛、黄疸' },
  { organ: '肝', meridian: '足厥阴肝经', shuPoint: '肝俞', muPoint: '期门', niMethod: '期门为肝募，配肝俞疏肝解郁破肝积！半夜1–3点醒来或肝炎肝硬化必用俞募配穴。', indications: '胁肋胀痛、半夜丑时醒、肝炎脂肪肝、目赤肿痛' },
];

export const YUAN_LUO_PAIRS: YuanLuoPair[] = [
  { yinMeridian: '手太阴肺经', yangMeridian: '手阳明大肠经', yinYuan: '太渊', yinLuo: '列缺', yangYuan: '合谷', yangLuo: '偏历', niNote: '肺实咳喘取太渊(主)配偏历(客)；大肠牙痛便秘取合谷(主)配列缺(客)。' },
  { yinMeridian: '足太阴脾经', yangMeridian: '足阳明胃经', yinYuan: '太白', yinLuo: '公孙', yangYuan: '冲阳', yangLuo: '丰隆', niNote: '胃病痰多取冲阳配公孙，或丰隆配太白；脾胃虚胀公孙冲阳相须最妙。' },
  { yinMeridian: '手少阴心经', yangMeridian: '手太阳小肠经', yinYuan: '神门', yinLuo: '通里', yangYuan: '腕骨', yangLuo: '支正', niNote: '心悸失眠惊恐取神门配支正；小肠颈肩痛取腕骨配通里。' },
  { yinMeridian: '足少阴肾经', yangMeridian: '足太阳膀胱经', yinYuan: '太溪', yinLuo: '大钟', yangYuan: '京骨', yangLuo: '飞扬', niNote: '肾虚腰痛耳鸣取太溪配飞扬；膀胱经背痛头痛取京骨配大钟。' },
  { yinMeridian: '手厥阴心包经', yangMeridian: '手少阳三焦经', yinYuan: '大陵', yinLuo: '内关', yangYuan: '阳池', yangLuo: '外关', niNote: '心包胸痛烦闷取大陵配外关；三焦偏头痛耳鸣取阳池配内关。' },
  { yinMeridian: '足厥阴肝经', yangMeridian: '足少阳胆经', yinYuan: '太冲', yinLuo: '蠡沟', yangYuan: '丘墟', yangLuo: '光明', niNote: '肝郁目疾痛经取太冲配光明；胆经偏头痛胁痛取丘墟配蠡沟。' },
];

export const WUSHU_MERIDIANS: WuShuMeridianRow[] = [
  {
    meridian: '手太阴肺经',
    shortName: '肺经 (阴金)',
    polarity: '阴经',
    element: '金',
    jing: '少商',
    ying: '鱼际',
    shu: '太渊',
    jingRiver: '经渠',
    he: '尺泽',
    motherPoint: '太渊',
    childPoint: '尺泽',
    benPoint: '经渠',
    motherMeridian: '足太阴脾经 (土)',
    childMeridian: '足少阴肾经 (水)',
    flowTip: '肺经气血从胸走手：顺经向指尖斜刺为补，逆经向肘肩斜刺为泻。',
  },
  {
    meridian: '手阳明大肠经',
    shortName: '大肠经 (阳金)',
    polarity: '阳经',
    element: '金',
    jing: '商阳',
    ying: '二间',
    shu: '三间',
    jingRiver: '阳溪',
    he: '曲池',
    motherPoint: '曲池',
    childPoint: '二间',
    benPoint: '商阳',
    motherMeridian: '足阳明胃经 (土)',
    childMeridian: '足太阳膀胱经 (水)',
    flowTip: '大肠经从手走头：顺经向肩头方向斜刺为补，逆经向手指斜刺为泻。',
  },
  {
    meridian: '足阳明胃经',
    shortName: '胃经 (阳土)',
    polarity: '阳经',
    element: '土',
    jing: '厉兑',
    ying: '内庭',
    shu: '陷谷',
    jingRiver: '解溪',
    he: '足三里',
    motherPoint: '解溪',
    childPoint: '厉兑',
    benPoint: '足三里',
    motherMeridian: '手太阳小肠经 (火)',
    childMeridian: '手阳明大肠经 (金)',
    flowTip: '胃经从头走足：顺经向脚趾方向斜刺为补，逆经向膝上斜刺为泻。',
  },
  {
    meridian: '足太阴脾经',
    shortName: '脾经 (阴土)',
    polarity: '阴经',
    element: '土',
    jing: '隐白',
    ying: '大都',
    shu: '太白',
    jingRiver: '商丘',
    he: '阴陵泉',
    motherPoint: '大都',
    childPoint: '商丘',
    benPoint: '太白',
    motherMeridian: '手少阴心经 (火)',
    childMeridian: '手太阴肺经 (金)',
    flowTip: '脾经从足走腹：顺经向膝腹方向斜刺为补，逆经向足趾斜刺为泻。',
  },
  {
    meridian: '手少阴心经',
    shortName: '心经 (阴火)',
    polarity: '阴经',
    element: '火',
    jing: '少冲',
    ying: '少府',
    shu: '神门',
    jingRiver: '灵道',
    he: '少海',
    motherPoint: '少冲',
    childPoint: '神门',
    benPoint: '少府',
    motherMeridian: '足厥阴肝经 (木)',
    childMeridian: '足太阴脾经 (土)',
    flowTip: '心经从胸走手：顺经向小指斜刺为补，逆经向肘腋斜刺为泻。',
  },
  {
    meridian: '手太阳小肠经',
    shortName: '小肠经 (阳火)',
    polarity: '阳经',
    element: '火',
    jing: '少泽',
    ying: '前谷',
    shu: '后溪',
    jingRiver: '阳谷',
    he: '小海',
    motherPoint: '后溪',
    childPoint: '小海',
    benPoint: '阳谷',
    motherMeridian: '足少阳胆经 (木)',
    childMeridian: '足阳明胃经 (土)',
    flowTip: '小肠经从手走头：顺经向肘肩斜刺为补，逆经向小指斜刺为泻。',
  },
  {
    meridian: '足太阳膀胱经',
    shortName: '膀胱经 (阳水)',
    polarity: '阳经',
    element: '水',
    jing: '至阴',
    ying: '足通谷',
    shu: '束骨',
    jingRiver: '昆仑',
    he: '委中',
    motherPoint: '至阴',
    childPoint: '束骨',
    benPoint: '足通谷',
    motherMeridian: '手阳明大肠经 (金)',
    childMeridian: '足少阳胆经 (木)',
    flowTip: '膀胱经从头走足：顺经向足外侧斜刺为补，逆经向腘窝上行斜刺为泻。',
  },
  {
    meridian: '足少阴肾经',
    shortName: '肾经 (阴水)',
    polarity: '阴经',
    element: '水',
    jing: '涌泉',
    ying: '然谷',
    shu: '太溪',
    jingRiver: '复溜',
    he: '阴谷',
    motherPoint: '复溜',
    childPoint: '涌泉',
    benPoint: '阴谷',
    motherMeridian: '手太阴肺经 (金)',
    childMeridian: '足厥阴肝经 (木)',
    flowTip: '肾经从足走胸：顺经向膝腹斜刺为补（如补复溜针尖微向上），逆经向足底斜刺为泻。',
  },
  {
    meridian: '手厥阴心包经',
    shortName: '心包经 (相火)',
    polarity: '阴经',
    element: '火',
    jing: '中冲',
    ying: '劳宫',
    shu: '大陵',
    jingRiver: '间使',
    he: '曲泽',
    motherPoint: '中冲',
    childPoint: '大陵',
    benPoint: '劳宫',
    motherMeridian: '足厥阴肝经 (木)',
    childMeridian: '足太阴脾经 (土)',
    flowTip: '心包经从胸走手：顺经向中指斜刺为补，逆经向肘臂斜刺为泻。',
  },
  {
    meridian: '手少阳三焦经',
    shortName: '三焦经 (相火)',
    polarity: '阳经',
    element: '火',
    jing: '关冲',
    ying: '液门',
    shu: '中渚',
    jingRiver: '支沟',
    he: '天井',
    motherPoint: '中渚',
    childPoint: '天井',
    benPoint: '支沟',
    motherMeridian: '足少阳胆经 (木)',
    childMeridian: '足阳明胃经 (土)',
    flowTip: '三焦经从手走头：顺经向肘肩斜刺为补，逆经向无名指斜刺为泻。',
  },
  {
    meridian: '足少阳胆经',
    shortName: '胆经 (阳木)',
    polarity: '阳经',
    element: '木',
    jing: '足窍阴',
    ying: '侠溪',
    shu: '足临泣',
    jingRiver: '阳辅',
    he: '阳陵泉',
    motherPoint: '侠溪',
    childPoint: '阳辅',
    benPoint: '足临泣',
    motherMeridian: '足太阳膀胱经 (水)',
    childMeridian: '手太阳小肠经 (火)',
    flowTip: '胆经从头走足：顺经向足外侧斜刺为补，逆经向膝胯斜刺为泻。',
  },
  {
    meridian: '足厥阴肝经',
    shortName: '肝经 (阴木)',
    polarity: '阴经',
    element: '木',
    jing: '大敦',
    ying: '行间',
    shu: '太冲',
    jingRiver: '中封',
    he: '曲泉',
    motherPoint: '曲泉',
    childPoint: '行间',
    benPoint: '大敦',
    motherMeridian: '足少阴肾经 (水)',
    childMeridian: '手少阴心经 (火)',
    flowTip: '肝经从足走胸：顺经向大腿腹胁斜刺为补，逆经向足大趾斜刺为泻。',
  },
];

export interface WuShuDeductionResult {
  meridianRow: WuShuMeridianRow;
  condition: 'deficiency' | 'excess';
  primaryPoint: string;
  primaryRole: string;
  crossMeridianPoint: string;
  crossMeridianName: string;
  crossRole: string;
  yuanPoint?: string;
  needleGuidance: string;
}

export function deduceWuShuMotherChild(
  meridianName: string,
  condition: 'deficiency' | 'excess'
): WuShuDeductionResult {
  const row = WUSHU_MERIDIANS.find(m => m.meridian === meridianName) || WUSHU_MERIDIANS[0];
  const isDef = condition === 'deficiency';

  const targetCrossMeridianName = isDef
    ? row.motherMeridian.split(' ')[0]
    : row.childMeridian.split(' ')[0];
  const crossRow =
    WUSHU_MERIDIANS.find(m => m.meridian === targetCrossMeridianName) || WUSHU_MERIDIANS[0];

  const yuanPair = YUAN_LUO_PAIRS.find(
    p => p.yinMeridian === row.meridian || p.yangMeridian === row.meridian
  );
  const yuanPoint = yuanPair
    ? yuanPair.yinMeridian === row.meridian
      ? yuanPair.yinYuan
      : yuanPair.yangYuan
    : undefined;

  return {
    meridianRow: row,
    condition,
    primaryPoint: isDef ? row.motherPoint : row.childPoint,
    primaryRole: isDef ? '本经母穴（虚则补其母）' : '本经子穴（实则泻其子）',
    crossMeridianPoint: isDef ? crossRow.motherPoint : crossRow.childPoint,
    crossMeridianName: isDef ? row.motherMeridian : row.childMeridian,
    crossRole: isDef ? '他经母经母穴（久虚大补）' : '他经子经子穴（暴实峻泻）',
    yuanPoint,
    needleGuidance: isDef
      ? `虚证（多见病久、喜按、酸软无力）：先补本经母穴「${row.motherPoint}」，兼可辅以原穴或母经母穴「${crossRow.motherPoint}」。${row.flowTip}`
      : `实证（多见新病、拒按、胀痛剧烈）：先泻本经子穴「${row.childPoint}」，急实大痛可配子经子穴「${crossRow.childPoint}」并用提插捻转泻法。${row.flowTip}`,
  };
}

export const HUI_XI_PAIRS: HuiXiPair[] = [
  {
    category: '脏会 · 血会 · 急痛止血',
    huiPoint: '膈俞 (血会) / 章门 (脏会)',
    huiDesc: '血会膈俞治一切出血、贫血、瘀血；脏会章门统领五脏慢性阴积。',
    xiPoints: [
      { point: '孔最', meridian: '肺经郄穴', emergencyUse: '急性咳血、哮喘突发、痔疮出血' },
      { point: '地机', meridian: '脾经郄穴', emergencyUse: '急性痛经、崩漏、水肿急胀' },
      { point: '阴郄', meridian: '心经郄穴', emergencyUse: '心绞痛突发、盗汗心悸惊恐' },
      { point: '水泉', meridian: '肾经郄穴', emergencyUse: '肾结石绞痛、闭经尿闭' },
      { point: '中都', meridian: '肝经郄穴', emergencyUse: '急性胁痛、崩漏、疝气剧痛' },
    ],
    niComboNote: '倪师会郄治痛法：凡脏腑突发剧痛或出血（如咳血、痛经、胃痉挛），取对应“八会穴”配“本经郄穴”，止痛止血快如闪电！',
  },
  {
    category: '腑会 · 气会 · 胸胃急痛',
    huiPoint: '中脘 (腑会) / 膻中 (气会)',
    huiDesc: '腑会中脘统调六腑急性绞痛；气会膻中总司胸膈气逆喘憋。',
    xiPoints: [
      { point: '梁丘', meridian: '胃经郄穴', emergencyUse: '急性胃痉挛、胃痛如刀割、急性乳腺炎' },
      { point: '温溜', meridian: '大肠经郄穴', emergencyUse: '急性牙痛、肠绞痛、面肿咽痛' },
      { point: '郄门', meridian: '心包经郄穴', emergencyUse: '心绞痛急救、心悸气短、咯血' },
      { point: '外丘', meridian: '胆经郄穴', emergencyUse: '急性胆绞痛、下肢剧痛' },
      { point: '金门', meridian: '膀胱经郄穴', emergencyUse: '急性腰痛、癫痫惊风' },
    ],
    niComboNote: '急性胃痛必用中脘（腑会）配梁丘（胃郄）；心痛胸闷必用膻中（气会）配郄门（心包郄）！',
  },
  {
    category: '筋会 · 骨会 · 髓会 · 脉会',
    huiPoint: '阳陵泉(筋) / 大杼(骨) / 绝骨(髓) / 太渊(脉)',
    huiDesc: '筋痉抽筋取阳陵泉，骨折关节痛取大杼，中风髓海不足取绝骨(悬钟)，无脉脉结代取太渊。',
    xiPoints: [
      { point: '养老', meridian: '小肠经郄穴', emergencyUse: '急性落枕、肩背剧痛扭伤、视物模糊' },
      { point: '会宗', meridian: '三焦经郄穴', emergencyUse: '耳聋耳鸣突发、偏头痛、臂痛' },
      { point: '跗阳', meridian: '阳跷脉郄穴', emergencyUse: '腰腿沉重剧痛、脚踝扭伤' },
      { point: '交信', meridian: '阴跷脉郄穴', emergencyUse: '崩漏阴挺、少腹急痛' },
    ],
    niComboNote: '骨折外伤必取骨会大杼、髓会绝骨（悬钟）促骨愈合；肌肉筋膜抽筋必取筋会阳陵泉配承山！',
  },
];

export const SYMMETRY_EXTRA_RULES: SymmetryExtraRule[] = [
  {
    title: '对称针法（左病右治 · 上病下取）',
    principle: '《黄帝内经》巨刺、缪刺大法：经络左右交错、手足同名经上下呼应（手阳明对足阳明，手太阴对足太阴）。',
    points: ['合谷', '太冲', '曲池', '足三里', '阳陵泉', '养老'],
    clinicalApplication: '左膝痛针右肘曲池/尺泽；右脚踝扭伤针左腕养老/阳溪；左肩周炎针右小腿条口透承山；面瘫口眼歪斜健侧患侧透刺。',
    niTip: '倪师屡试不爽：痛处局部正肿胀发炎不可直接下针时，在健侧对称对应关节落针并让患者活动患肢，往往一针痛减七成！',
  },
  {
    title: '倪师急救九针与醒脑开窍',
    principle: '急救先醒神、通窍、泄热、回阳，为重症中风、晕厥、高热惊厥争取黄金生机。',
    points: ['人中', '百会', '涌泉', '合谷', '太冲', '委中', '足三里', '关元', '中脘'],
    clinicalApplication: '昏迷不醒掐针人中配十宣放血；高血压中风先刺十宣/耳尖/百会泄压，再开四关（双合谷+双太冲）；大汗亡阳休克急灸神阙、关元。',
    niTip: '十宣（十指尖）放血治中风闭证、高热惊厥立效；委中青筋刺血泄腰背瘀热与皮肤顽癣。',
  },
  {
    title: '临床诊断与特效经外奇穴',
    principle: '脏腑病变必在体表特定经外奇穴呈现显著压痛，既可“以痛为诊”，亦可“即穴而治”。',
    points: ['阳陵泉', '足三里', '三阴交', '印堂', '大椎'],
    clinicalApplication: '胆囊点（阳陵泉下1寸压痛诊胆结石）、阑尾穴（足三里下2寸压痛诊肠痈）、三阴交上瘀血点（诊妇科肌瘤瘀血）、印堂（鼻炎失眠）、夹脊穴（对应脏腑脊柱压痛）。',
    niTip: '诊断胆结石不必等B超：轻按右阳陵泉下一寸若有钻心压痛即确有胆石，直接下针胆囊点往往当场绞痛立止！',
  },
];
