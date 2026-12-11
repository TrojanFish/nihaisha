export interface HanTangItem {
  code: string;
  name: string;
  prototype: string;
  category: string;
  indications: string;
  notes: string;
}

export const hantangData: HanTangItem[] = [
  {
    code: 'HT-1',
    name: '控涎丸 (消瘤丹)',
    prototype: '控涎丹/十枣汤化裁',
    category: '痰饮积聚',
    indications: '主治痰涎积聚于胸膈、淋巴结核、甲状腺肿瘤、脑积水及各类阴实痰核。',
    notes: '甘遂、大戟、白芥子等峻药化裁，专门涤除胸膈深层万年老痰。'
  },
  {
    code: 'HT-2',
    name: '红斑狼疮丸',
    prototype: '桂枝芍药知母汤化裁',
    category: '免疫疑难病',
    indications: '主治系统性红斑狼疮(SLE)、面部蝶形红斑、关节灼痛变形、低热不退。',
    notes: '调和营卫气血，清透少阳阳明郁热，温化三焦深层寒湿。'
  },
  {
    code: 'HT-3',
    name: '鼻渊丸',
    prototype: '苍耳子散/辛夷清肺饮',
    category: '五官呼吸',
    indications: '主治过敏性鼻炎、慢性副鼻窦炎、鼻塞流浓涕、头额胀痛不适。',
    notes: '辛夷、苍耳子、白芷通窍散寒，配合清肺热化湿。'
  },
  {
    code: 'HT-4',
    name: '附子理中丸',
    prototype: '金匮理中丸加生附',
    category: '脾胃虚寒',
    indications: '主治中焦虚寒、胃寒胃痛喜温喜按、泛吐清涎、腹胀腹泻清谷。',
    notes: '干姜、白术、人参温中补虚，附子补命门之火温暖脾土。'
  },
  {
    code: 'HT-5',
    name: '石淋丸',
    prototype: '猪苓汤/三金排石汤',
    category: '泌尿结石',
    indications: '主治肾结石、输尿管结石、膀胱结石、小便赤涩刺痛、血尿。',
    notes: '金钱草、海金沙配合猪苓泽泻利湿通淋，滑石通窍排石。'
  },
  {
    code: 'HT-6',
    name: '六味地黄丸',
    prototype: '钱乙地黄丸原方',
    category: '肝肾阴虚',
    indications: '主治肝肾真阴不足、腰膝酸软、头晕耳鸣、骨蒸潮热、盗汗遗精。',
    notes: '熟地、山萸、山药三补配合泽泻、茯苓、丹皮三泻，补而不滞。'
  },
  {
    code: 'HT-7',
    name: '安神丸',
    prototype: '酸枣仁汤加减',
    category: '心神失养',
    indications: '主治虚烦不得眠、心悸怔忡、多梦易醒、惊悸健忘。',
    notes: '炒枣仁、知母、茯苓宁心安神，清虚热除烦。'
  },
  {
    code: 'HT-8',
    name: '养阴生津丸',
    prototype: '增液汤加减',
    category: '津亏阴伤',
    indications: '主治津枯肠燥便秘、口干咽燥、皮肤干燥无光泽。',
    notes: '玄参、麦冬、生地大增胃肠津液，润肠通幽。'
  },
  {
    code: 'HT-9',
    name: '健步丸',
    prototype: '四妙丸加牛膝桑寄生',
    category: '下肢痿痹',
    indications: '主治下肢酸软无力、脚膝红肿疼痛、痿软不能久立步履维艰。',
    notes: '苍术黄柏清下焦湿热，牛膝牛大力强筋壮骨健步。'
  },
  {
    code: 'HT-10',
    name: '天王补心丸',
    prototype: '天王补心丹原方',
    category: '心肾不交',
    indications: '主治心火旺肾水亏、虚烦失眠、心慌心悸、口舌生疮、大便干燥。',
    notes: '滋阴清热、养血安神之圣方。'
  },
  {
    code: 'HT-11',
    name: '平胃散',
    prototype: '古方平胃散',
    category: '湿滞脾胃',
    indications: '主治脘腹胀满、嗳气吞酸、不欲饮食、肢体沉重困倦、苔白腻。',
    notes: '苍术燥湿健脾，厚朴行气消胀，陈皮甘草和中。'
  },
  {
    code: 'HT-12',
    name: '香砂六君子丸',
    prototype: '六君子汤加木香砂仁',
    category: '脾胃气虚',
    indications: '主治脾胃气虚夹湿、食少便溏、嗳气呕吐、腹胀痞满。',
    notes: '人参茯苓白术健脾益气，半夏陈皮木香砂仁化湿理气。'
  },
  {
    code: 'HT-13',
    name: '金匮肾气丸',
    prototype: '金匮八味地黄丸',
    category: '肾阳不足',
    indications: '主治肾阳不足、腰痛腿软、小便不利或夜尿频多、下焦冰冷水肿。',
    notes: '六味地黄加桂枝附子，微火补命门，化气行水。'
  },
  {
    code: 'HT-14',
    name: '半夏厚朴汤丸',
    prototype: '金匮半夏厚朴汤',
    category: '梅核气郁',
    indications: '主治咽中如有炙脔、咯之不出、咽之不下、胸膈痞闷、郁闷不舒。',
    notes: '半夏厚朴行气散结降逆，茯苓生姜紫苏除湿和胃。'
  },
  {
    code: 'HT-15',
    name: '葛根汤丸',
    prototype: '伤寒论葛根汤',
    category: '项背强急',
    indications: '主治太阳伤寒项背僵硬疼痛、感冒恶寒无汗、急慢性落枕。',
    notes: '葛根升津解肌，麻黄桂枝解表发汗通络。'
  },
  {
    code: 'HT-16',
    name: '麻黄汤丸',
    prototype: '伤寒论麻黄汤',
    category: '伤寒表实',
    indications: '主治风寒闭表、恶寒高热无汗、全身骨节酸痛、咳喘气促。',
    notes: '开表发汗、宣肺平喘第一神方。'
  },
  {
    code: 'HT-17',
    name: '大青龙汤丸',
    prototype: '伤寒论大青龙汤',
    category: '表寒里热',
    indications: '主治重型流感高热、恶寒身痛、烦躁不安、口渴喜冷饮。',
    notes: '麻黄开表寒，重用生石膏清肺胃内热，一剂热退。'
  },
  {
    code: 'HT-18',
    name: '痛风风湿丸',
    prototype: '桂枝芍药知母汤',
    category: '风湿痛风',
    indications: '主治痛风急性发作、脚大拇指关节红肿热痛不能触碰、慢性关节变形。',
    notes: '知母防风清热祛风，生附子桂枝芍药温通经络止剧痛。'
  },
  {
    code: 'HT-19',
    name: '小青龙汤丸',
    prototype: '伤寒论小青龙汤',
    category: '外寒内饮',
    indications: '主治急慢性哮喘、咳嗽吐稀白泡沫痰、遇冷剧烈咳喘、过敏性鼻炎。',
    notes: '干姜细辛五味子温肺化饮，麻桂解表。'
  },
  {
    code: 'HT-20',
    name: '越婢加术汤',
    prototype: '金匮越婢加术汤',
    category: '风水湿热',
    indications: '主治急性肾炎水肿、面目浮肿、骨节烦疼、小便不利恶风。',
    notes: '麻黄石膏发汗清内热，白术茯苓健脾除湿。'
  },
  {
    code: 'HT-21',
    name: '甘草泻心汤',
    prototype: '金匮甘草泻心汤',
    category: '狐惑口疮',
    indications: '主治白塞氏病(Behcet)、复发性口腔溃疡、咽喉生疮、前阴后阴溃疡。',
    notes: '重用甘草和中解毒，黄连黄芩清热，干姜半夏温中散结。'
  },
  {
    code: 'HT-22',
    name: '半夏泻心汤',
    prototype: '伤寒论半夏泻心汤',
    category: '心下痞满',
    indications: '主治心下痞满而不痛、肠鸣下利、恶心干呕、胃气不和。',
    notes: '寒热并投、苦辛宣降消中焦痞满之祖方。'
  },
  {
    code: 'HT-23',
    name: '生姜泻心汤',
    prototype: '伤寒论生姜泻心汤',
    category: '水热互结',
    indications: '主治胃中不和、噫气食臭、腹中雷鸣、心下痞闷水气上冲。',
    notes: '重用生姜散水气和胃气。'
  },
  {
    code: 'HT-24',
    name: '旋覆代赭汤',
    prototype: '伤寒论旋覆代赭汤',
    category: '胃气虚逆',
    indications: '主治顽固呃逆打嗝不停、嗳气吞酸、反胃呕吐、心下痞硬。',
    notes: '旋覆花消痰降气，代赭石重镇降逆，人参甘草补胃虚。'
  },
  {
    code: 'HT-25',
    name: '柴胡桂枝汤',
    prototype: '伤寒论柴胡桂枝汤',
    category: '太阳少阳合病',
    indications: '主治发热微恶寒、关节烦痛、微呕心下支结、外证未解。',
    notes: '调和营卫与转动少阳枢机并重。'
  },
  {
    code: 'HT-26',
    name: '小柴胡汤丸',
    prototype: '伤寒论小柴胡汤',
    category: '少阳经证',
    indications: '主治往来寒热、胸胁苦满、口苦咽干、目眩、嘿嘿不欲饮食、心烦喜呕。',
    notes: '少阳半表半里枢纽方，转动三焦气机。'
  },
  {
    code: 'HT-27',
    name: '大柴胡汤丸',
    prototype: '伤寒论大柴胡汤',
    category: '少阳阳明合病',
    indications: '主治胆囊炎、胆结石绞痛、急性胰腺炎、便秘口苦按之满痛。',
    notes: '小柴胡加大黄枳实白芍，通里攻下兼解少阳。'
  },
  {
    code: 'HT-28',
    name: '抑阳丸 (壮阳回元丹)',
    prototype: '四逆汤/真武汤合方',
    category: '命门火衰',
    indications: '主治命门真火衰微、下焦冰冷、男子阳痿早泄、畏寒肢冷、精冷不育。',
    notes: '生附子干姜硫磺大补真阳，引火归元。'
  },
  {
    code: 'HT-29',
    name: '白虎汤丸',
    prototype: '伤寒论白虎汤',
    category: '阳明经证',
    indications: '主治大热、大汗、大渴、脉洪大、肺炎高热、暑温烦渴。',
    notes: '生石膏知母清透阳明大热。'
  },
  {
    code: 'HT-30',
    name: '白虎加人参丸',
    prototype: '金匮白虎加人参汤',
    category: '消渴燥热',
    indications: '主治糖尿病上消大渴引饮、口干咽燥、发热自汗、背微恶寒。',
    notes: '清胃热益气生津，止糖尿病口渴。'
  },
  {
    code: 'HT-31',
    name: '调胃承气汤',
    prototype: '伤寒论调胃承气汤',
    category: '阳明燥实',
    indications: '主治燥热便秘、谵语发狂、心烦蒸热、口燥齿干。',
    notes: '大黄芒硝甘草缓和攻下。'
  },
  {
    code: 'HT-32',
    name: '小承气汤丸',
    prototype: '伤寒论小承气汤',
    category: '轻下热结',
    indications: '主治腹胀满便秘、潮热微烦、不大便轻证。',
    notes: '厚朴枳实大黄行气消积。'
  },
  {
    code: 'HT-33',
    name: '大承气汤丸',
    prototype: '伤寒论大承气汤',
    category: '急下存阴',
    indications: '主治痞满燥实坚全备、数日不大便、腹痛拒按、谵语狂躁、高热惊厥。',
    notes: '荡涤肠胃燥屎，起死回生。'
  },
  {
    code: 'HT-34',
    name: '麻子仁丸',
    prototype: '金匮麻子仁丸',
    category: '脾约便秘',
    indications: '主治习惯性便秘、大便如羊粪、小便频数、胃燥脾弱。',
    notes: '润肠通便而不伤正气。'
  },
  {
    code: 'HT-35',
    name: '茵陈蒿汤丸',
    prototype: '伤寒论茵陈蒿汤',
    category: '湿热阳黄',
    indications: '主治急性黄疸型肝炎、身目发黄如金、小便短赤如浓茶、大便干结。',
    notes: '二便分消退黄圣方。'
  },
  {
    code: 'HT-36',
    name: '栀子豉汤丸',
    prototype: '伤寒论栀子豉汤',
    category: '虚烦郁热',
    indications: '主治发热后虚烦不得眠、心中懊憹、烦热不宁、胸膈窒闷。',
    notes: '栀子豆豉清宣胸膈郁热。'
  },
  {
    code: 'HT-37',
    name: '理中丸',
    prototype: '伤寒论理中丸',
    category: '脾胃虚寒',
    indications: '主治中焦虚寒腹痛泄泻、手足不温、呕吐纳呆、小儿慢惊风。',
    notes: '干姜人参白术甘草温补脾阳。'
  },
  {
    code: 'HT-38',
    name: '四逆汤丸',
    prototype: '伤寒论四逆汤',
    category: '回阳救逆',
    indications: '主治心肾阳衰、四肢厥逆、下利清谷、脉微欲绝、心衰休克危候。',
    notes: '生附子干姜甘草挽救生命真阳。'
  },
  {
    code: 'HT-39',
    name: '通脉四逆汤丸',
    prototype: '伤寒论通脉四逆汤',
    category: '格阳阴盛',
    indications: '主治极度阴盛格阳、手足冰冷而面赤反热、下利无度、脉微欲绝。',
    notes: '重剂干姜附子破除下焦寒冰。'
  },
  {
    code: 'HT-40',
    name: '白通汤丸',
    prototype: '伤寒论白通汤',
    category: '戴阳虚浮',
    indications: '主治少阴下利、面赤干呕、四肢逆冷、阴盛于下格阳于上。',
    notes: '葱白通阳引附子干姜入血分。'
  },
  {
    code: 'HT-41',
    name: '真武汤丸',
    prototype: '伤寒论真武汤',
    category: '脾肾阳虚水饮',
    indications: '主治心衰水肿、头晕心悸、小便不利、畏寒肢厥、身瞤动振振欲擗地。',
    notes: '附子温肾，茯苓白术健脾利水。'
  },
  {
    code: 'HT-42',
    name: '附子汤丸',
    prototype: '伤寒论附子汤',
    category: '少阴寒湿身痛',
    indications: '主治少阴病身体痛、手足寒、骨节痛、恶寒、脉沉弱。',
    notes: '重用附子人参白术温经补虚散寒。'
  },
  {
    code: 'HT-43',
    name: '黄连阿胶丸',
    prototype: '伤寒论黄连阿胶汤',
    category: '阴虚火旺失眠',
    indications: '主治心肾不交失眠、心烦不得眠、舌红口渴、手足心热、神经衰弱。',
    notes: '降心火滋肾水，交通水火。'
  },
  {
    code: 'HT-44',
    name: '乌梅丸',
    prototype: '伤寒论乌梅丸',
    category: '寒热错杂厥阴',
    indications: '主治消渴、胃脘灼痛嘈杂、顽固泄泻便溏、蛔厥腹痛。',
    notes: '调和极阴极阳，糖尿病与肠炎要方。'
  },
  {
    code: 'HT-45',
    name: '当归四逆汤丸',
    prototype: '伤寒论当归四逆汤',
    category: '血虚寒凝经脉',
    indications: '主治雷诺氏发紫发凉、手足冰冷、冻疮痛经、少腹冷痛。',
    notes: '当归芍药养血，细辛通草温经通络。'
  },
  {
    code: 'HT-46',
    name: '白头翁汤丸',
    prototype: '伤寒论白头翁汤',
    category: '热毒血痢',
    indications: '主治阿米巴痢疾、细菌性痢疾、下痢脓血、里急后重、肛门灼热。',
    notes: '白头翁黄连黄柏秦皮清热解毒止痢。'
  },
  {
    code: 'HT-47',
    name: '吴茱萸汤丸',
    prototype: '伤寒论吴茱萸汤',
    category: '虚寒头痛剧吐',
    indications: '主治偏头痛、巅顶头痛、干呕吐涎沫、食入即吐、少阴吐利。',
    notes: '吴茱萸人参生姜温中降逆止痛。'
  },
  {
    code: 'HT-48',
    name: '脑瘤丸 (开窍破积丹)',
    prototype: '生附/生半夏/白芥子',
    category: '颅内肿瘤',
    indications: '主治脑部良恶性胶质瘤、颅内占位性病变、喷射性呕吐、视物模糊剧烈头痛。',
    notes: '生半夏生附子破顽痰阴实，石菖蒲麝香开通脑窍。'
  },
  {
    code: 'HT-49',
    name: '胃癌丸 (降逆消积丹)',
    prototype: '旋覆代赭汤合附子大黄',
    category: '胃部阴实',
    indications: '主治胃癌、胃喷门肿瘤、食入即吐、心下硬满如石、形体消瘦。',
    notes: '温补脾阳破除坚积，通降胃气。'
  },
  {
    code: 'HT-50',
    name: '肠癌丸 (化积通幽丹)',
    prototype: '大黄䗪虫丸合附子大黄',
    category: '结肠直肠肿瘤',
    indications: '主治结肠癌、直肠癌、大便秘结带有黑血脓液、下腹绞痛积块。',
    notes: '活血破瘀消积坚，温阳通腑。'
  },
  {
    code: 'HT-51',
    name: '淋巴癌丸 (软坚散结丹)',
    prototype: '消瘰丸合控涎丹化裁',
    category: '淋巴恶疾',
    indications: '主治淋巴瘤、颈部腋下腹股沟淋巴结肿大坚硬如石、低热盗汗。',
    notes: '海藻昆布生半夏软坚散结，攻逐深层痰核。'
  },
  {
    code: 'HT-52',
    name: '骨癌丸 (补骨通络丹)',
    prototype: '阳和汤合真武汤生附',
    category: '骨部阴实',
    indications: '主治骨肉瘤、骨癌转移、骨质破坏剧痛夜甚、畏寒肢冷。',
    notes: '大补肾阳壮骨填髓，生附熟地温通破坚。'
  },
  {
    code: 'HT-53',
    name: '肺癌丸 (开胸涤痰丹)',
    prototype: '千金苇茎汤合三物白散',
    category: '肺部恶疾',
    indications: '主治肺癌、胸水胸痛、咳吐脓血痰、呼吸困难喘促气急。',
    notes: '生石膏麻黄破阴寒，苇茎冬瓜仁排脓涤痰。'
  },
  {
    code: 'HT-54',
    name: '肝硬化丸 (软肝利水丹)',
    prototype: '鳖甲煎丸合茵陈五苓散',
    category: '肝硬化腹水',
    indications: '主治肝硬化晚期、重度腹水腹胀如鼓、青筋暴露、下肢浮肿。',
    notes: '鳖甲丹参消肝内纤维阴实，生附茯苓利下焦死水。'
  },
  {
    code: 'HT-55',
    name: '肾衰丸 (回阳固肾丹)',
    prototype: '济生肾气丸合温脾汤',
    category: '尿毒症水肿',
    indications: '主治慢性肾功能衰竭、尿毒症、小便无尿少尿、恶心水肿。',
    notes: '大补命门真火气化肾水，大黄排出体内毒素。'
  },
  {
    code: 'HT-56',
    name: '白血病丸 (解毒生髓丹)',
    prototype: '当归补血汤合犀角地黄',
    category: '血液系统恶疾',
    indications: '主治白血病、异常贫血面黄无华、骨髓造血失常、紫斑发热。',
    notes: '补骨髓生新血，清透伏热温补本元。'
  },
  {
    code: 'HT-57',
    name: '前列腺丸 (化浊利水丹)',
    prototype: '桂枝茯苓丸加牛膝生附',
    category: '前列腺增生肥大',
    indications: '主治前列腺增生肥大、小便点滴难出、尿线细夜尿多、少腹胀痛。',
    notes: '活血化瘀消前列腺死血，温阳通窍化气行水。'
  },
  {
    code: 'HT-58',
    name: '子宫肌瘤丸',
    prototype: '桂枝茯苓丸加生半夏瓦楞',
    category: '妇科包块',
    indications: '主治子宫肌瘤、多发性肌瘤、经期大量血块小腹坠痛。',
    notes: '消散胞宫积聚死血与痰湿，肌瘤自然缩小融化。'
  },
  {
    code: 'HT-59',
    name: '卵巢囊肿丸',
    prototype: '少腹逐瘀汤合五苓散',
    category: '附件囊肿',
    indications: '主治卵巢囊肿、畸胎瘤、盆腔积液、下腹隐痛胀满。',
    notes: '活血行水利湿散结。'
  },
  {
    code: 'HT-60',
    name: '乳腺增生丸',
    prototype: '逍遥散合橘核丸',
    category: '乳癖乳核',
    indications: '主治乳腺增生、乳房硬块结节、经前胀痛窜痛。',
    notes: '疏肝解郁调畅气机，软坚化痰消散结节。'
  },
  {
    code: 'HT-61',
    name: '甲状腺瘤丸 (消瘿丹)',
    prototype: '四海舒郁丸合昆布海藻',
    category: '瘿瘤瘰疬',
    indications: '主治甲状腺腺瘤、结节性甲状腺肿、甲亢甲减肿大、颈前结块。',
    notes: '理气化痰，软坚散结消瘿。'
  },
  {
    code: 'HT-62',
    name: '胰腺丸 (疏利消炎丹)',
    prototype: '小柴胡合茵陈蒿汤加大黄',
    category: '胰腺炎胰腺病',
    indications: '主治慢性胰腺炎、胰腺囊肿、上腹剧痛向背部放射、消化不良。',
    notes: '疏导肝胆脾胃枢机，清热利湿排积滞。'
  },
  {
    code: 'HT-63',
    name: '食道癌丸 (通噎启膈丹)',
    prototype: '启膈散合旋覆代赭汤',
    category: '食道吞咽困难',
    indications: '主治食道癌、贲门失弛缓症、吞咽困难水饮难下、胸骨后疼痛。',
    notes: '润燥通噎降逆，化解食道阻滞。'
  },
  {
    code: 'HT-64',
    name: '膀胱癌丸 (清热通淋丹)',
    prototype: '猪苓汤合桂枝茯苓丸',
    category: '膀胱肿瘤血尿',
    indications: '主治膀胱肿瘤、无痛性血尿、尿频尿急尿痛小腹胀痛。',
    notes: '活血化瘀通淋利湿，清解下焦湿热。'
  },
  {
    code: 'HT-65',
    name: '结肠炎丸 (温肠固涩丹)',
    prototype: '真人养脏汤合桃花汤',
    category: '慢性溃疡结肠炎',
    indications: '主治慢性溃疡性结肠炎、五更泄泻、大便带粘液白冻、腹部冷痛。',
    notes: '赤石脂干姜温中涩肠，人参白术健脾益气。'
  },
  {
    code: 'HT-66',
    name: '胆囊炎丸 (清胆排石散)',
    prototype: '大柴胡汤合金钱草郁金',
    category: '胆道疾患',
    indications: '主治急慢性胆囊炎、右胁下胀痛恶心、口苦厌油腻食物。',
    notes: '疏肝利胆清热消炎。'
  },
  {
    code: 'HT-67',
    name: '胆结石丸',
    prototype: '四逆散合三金排石汤',
    category: '胆囊与胆管结石',
    indications: '主治胆囊结石、胆总管结石、右上腹绞痛牵引右肩背痛。',
    notes: '金钱草海金沙郁金软坚排石，柴胡枳实通达气机。'
  },
  {
    code: 'HT-68',
    name: '护肝丸 (保肝解毒丹)',
    prototype: '柴胡疏肝散合茵陈五苓散',
    category: '肝病保养',
    indications: '主治乙肝大小三阳、脂肪肝、酒精肝、谷丙转氨酶升高、肝区隐痛。',
    notes: '疏肝健脾解毒，促进肝细胞修复再生。'
  },
  {
    code: 'HT-69',
    name: '高血压丸 (平肝降压丹)',
    prototype: '镇肝熄风汤合真武汤',
    category: '血压高晕眩',
    indications: '主治原发性高血压、头晕脑胀、面赤易怒、心悸耳鸣。',
    notes: '引心火下行温小肠，降逆潜阳固肾元。'
  },
  {
    code: 'HT-70',
    name: '中风先兆丸',
    prototype: '补阳还五汤加天麻钩藤',
    category: '脑血管预警',
    indications: '主治手指发麻一侧肢体无力、舌强语蹇、头昏目眩中风前兆。',
    notes: '活血通络平肝熄风，预防脑卒中发作。'
  },
  {
    code: 'HT-71',
    name: '中风复原丸',
    prototype: '补阳还五汤合地黄饮子',
    category: '中风后遗症',
    indications: '主治中风半身不遂、口眼歪斜、偏瘫失语、手足拘挛步态不稳。',
    notes: '重用黄芪大补元气，桃仁红花川芎通利全身经络。'
  },
  {
    code: 'HT-72',
    name: '消渴一号方 (降糖生津丸)',
    prototype: '白虎加人参汤原方',
    category: '上消多饮',
    indications: '主治糖尿病早期、口干舌燥饮水不解、体温偏高大便干结。',
    notes: '清胃热益气生津，降血糖止渴。'
  },
  {
    code: 'HT-73',
    name: '消渴二号方 (健脾降糖丸)',
    prototype: '七味白术散加黄芪苍术',
    category: '中消多食',
    indications: '主治糖尿病中期、多食易饥、体倦乏力、消瘦明显。',
    notes: '健脾益胃运化水谷，控制餐后高血糖。'
  },
  {
    code: 'HT-74',
    name: '消渴三号方 (温肾固精丸)',
    prototype: '金匮肾气丸合金樱子芡实',
    category: '下消多尿',
    indications: '主治糖尿病晚期、小便频数量多如膏、腰膝酸软、下肢发凉。',
    notes: '温补命门之火，气化升腾下焦津液。'
  },
  {
    code: 'HT-75',
    name: '冠心病一号方 (宣阳通痹丹)',
    prototype: '枳实薤白桂枝汤',
    category: '胸痹心痛',
    indications: '主治冠状动脉狭窄、心前区刺痛憋闷、心悸短气夜间加剧。',
    notes: '温通胸阳，消散心膈间阴寒死血。'
  },
  {
    code: 'HT-76',
    name: '冠心病二号方 (化瘀通脉丹)',
    prototype: '血府逐瘀汤合丹参饮',
    category: '心脉瘀阻',
    indications: '主治心绞痛频发、心肌缺血、舌下静脉青紫怒张。',
    notes: '活血祛瘀行气止痛，扩张冠状动脉。'
  },
  {
    code: 'HT-77',
    name: '心肌炎丸 (益气复脉丹)',
    prototype: '生脉散合炙甘草汤',
    category: '心肌损伤',
    indications: '主治急慢性病毒性心肌炎、心律失常早搏、心悸乏力气短。',
    notes: '人参麦冬五味子补气复脉，阿胶生地养心阴。'
  },
  {
    code: 'HT-78',
    name: '心衰丸 (强心利水丹)',
    prototype: '真武汤合葶苈大枣泻肺汤',
    category: '充血性心力衰竭',
    indications: '主治心功能不全心衰、端坐呼吸不能平卧、下肢全身重度水肿。',
    notes: '附子强心温阳，葶苈子泻肺行水消肿。'
  },
  {
    code: 'HT-79',
    name: '心动过速丸',
    prototype: '天王补心丹加生龙牡',
    category: '心律失常快速型',
    indications: '主治阵发性心动过速、心房纤颤、心中悸动不安、惊惕不宁。',
    notes: '滋阴降火，重镇安神潜阳。'
  },
  {
    code: 'HT-80',
    name: '心律不齐丸 (复脉定悸丹)',
    prototype: '炙甘草汤原方',
    category: '心律失常结代脉',
    indications: '主治脉结代、心动悸、早搏房颤、气短神疲失眠。',
    notes: '炙甘草党参生地大补心气心血，复脉之祖方。'
  },
  {
    code: 'HT-81',
    name: '脑梗塞丸 (通脑化栓丹)',
    prototype: '通窍活血汤合水蛭地龙',
    category: '脑梗死急慢性',
    indications: '主治急性脑梗塞、脑动脉硬化闭塞、头晕肢体麻木、语言障碍。',
    notes: '水蛭水虻破血化栓通络，麝香白芷引药入脑。'
  },
  {
    code: 'HT-82',
    name: '脑出血恢复丸',
    prototype: '桃红四物汤加三七天麻',
    category: '脑出血吸收期',
    indications: '主治脑出血血肿吸收期、颅内高压缓解后偏瘫失语、头痛神倦。',
    notes: '活血化瘀促进颅内血肿吸收，平肝通络。'
  },
  {
    code: 'HT-83',
    name: '下肢静脉曲张丸',
    prototype: '芍药甘草汤合活络效灵丹',
    category: '静脉血栓曲张',
    indications: '主治下肢静脉曲张蜿蜒如蚯蚓、小腿酸胀沉重、青筋凸起皮肤色素沉着。',
    notes: '重用白芍炙甘草缓急和血，丹参乳香没药化瘀通络。'
  },
  {
    code: 'HT-84',
    name: '心肌梗塞急救丸 (冠心急救丹)',
    prototype: '乌头赤石脂丸合生附薤白',
    category: '心梗剧痛危急',
    indications: '主治心肌梗塞剧烈心绞痛、心痛彻背背痛彻心、冷汗肢厥大汗淋漓。',
    notes: '大辛大热生附子乌头温通心阳，薤白行气，数分钟化解心痛险情。'
  },
  {
    code: 'HT-85',
    name: '动脉硬化丸 (软化血管丹)',
    prototype: '降脂通脉散加生山楂首乌',
    category: '全身动脉硬化',
    indications: '主治高脂血症、颈动脉斑块狭窄、全身动脉硬化脆化。',
    notes: '活血消食降脂，软化血管清除血管壁斑块。'
  },
  {
    code: 'HT-86',
    name: '痛经丸 (温经活血丹)',
    prototype: '少腹逐瘀汤合失笑散',
    category: '痛经寒凝',
    indications: '主治原发性痛经、少腹冷痛拒按得热痛减、经血黑有血块。',
    notes: '当归川芎蒲黄五灵脂温经散寒活血止痛。'
  },
  {
    code: 'HT-87',
    name: '崩漏止血丸',
    prototype: '金匮胶艾汤合三七白及',
    category: '功能性子宫出血',
    indications: '主治妇人月经淋漓不净、暴崩下血不止、面色苍白气短头晕。',
    notes: '阿胶艾叶生地养血止血，温经固冲任。'
  },
  {
    code: 'HT-88',
    name: '带下丸 (清热止带丹)',
    prototype: '易黄汤合止带方',
    category: '赤白带下异常',
    indications: '主治妇女白带增多、黄稠腥臭、外阴瘙痒灼热、盆腔炎。',
    notes: '山药芡实健脾固肾，黄柏车前子清热利湿。'
  },
  {
    code: 'HT-89',
    name: '不孕症一号 (温宫助孕丸)',
    prototype: '金匮温经汤原方',
    category: '宫寒不孕',
    indications: '主治妇人下焦虚寒、子宫内膜薄、手足冰冷、婚久不孕。',
    notes: '温补下焦胞宫，暖宫促排卵助孕。'
  },
  {
    code: 'HT-90',
    name: '不孕症二号 (调经种子丸)',
    prototype: '养精种玉汤加巴戟天菟丝子',
    category: '排卵障碍不孕',
    indications: '主治卵泡发育不良、黄体功能不足、月经推迟量少不孕。',
    notes: '补益肝肾填补精血，促卵泡成熟。'
  },
  {
    code: 'HT-91',
    name: '产后虚赢丸 (生化滋荣丹)',
    prototype: '生化汤合八珍汤',
    category: '产后体虚',
    indications: '主治产后气血亏虚、头晕目眩、少腹隐痛、身痛恶露不尽。',
    notes: '当归川芎桃仁生新化瘀，参术养血益气。'
  },
  {
    code: 'HT-92',
    name: '产后恶露丸',
    prototype: '生化汤加益母草益母膏',
    category: '产后恶露不绝',
    indications: '主治产后恶露不下或过期不绝、量多色紫暗有臭味。',
    notes: '活血化瘀行气排恶露。'
  },
  {
    code: 'HT-93',
    name: '回乳消痈丸',
    prototype: '生麦芽汤合栝楼牛蒡汤',
    category: '急性乳腺炎退乳',
    indications: '主治急性乳腺炎红肿热痛结块、产后断奶回乳。',
    notes: '生麦芽重用退乳，瓜蒌牛蒡子消痈排脓散结。'
  },
  {
    code: 'HT-94',
    name: '小儿积食丸 (保和消积丹)',
    prototype: '保和丸加炒谷麦芽',
    category: '小儿食积消化不良',
    indications: '主治小儿乳食停滞、脘腹胀满、嗳腐吞酸、夜卧不安踢被子、厌食口臭。',
    notes: '山楂神曲莱菔子消食化积，陈皮茯苓和胃健脾。'
  },
  {
    code: 'HT-95',
    name: '小儿感冒冲剂',
    prototype: '银翘散合小柴胡汤化裁',
    category: '小儿外感风热风寒',
    indications: '主治小儿感冒发热、咳嗽咽红、流涕喷嚏、微恶风。',
    notes: '疏风清热宣肺解表，口感清甜安全。'
  },
  {
    code: 'HT-96',
    name: '小儿肺炎丸 (麻杏石甘冲剂)',
    prototype: '麻杏石甘汤加葶苈子',
    category: '小儿肺炎喘嗽',
    indications: '主治小儿支气管肺炎、高热不退、咳喘气急鼻翼煽动、痰鸣呼哧。',
    notes: '清宣肺热止咳平喘之第一圣方。'
  },
  {
    code: 'HT-97',
    name: '小儿多动丸 (平肝宁神丹)',
    prototype: '甘麦大枣汤合镇惊丸',
    category: '小儿多动抽动症',
    indications: '主治小儿多动症、注意力不集中、烦躁易怒、眨眼耸肩抽动、夜啼盗汗。',
    notes: '甘麦大枣养心安神，钩藤白芍平肝熄风止痉。'
  },
  {
    code: 'HT-98',
    name: '抗衰驻颜丹 (美白固元丸)',
    prototype: '三七首乌地黄合方',
    category: '养颜抗衰老',
    indications: '主治面色晦暗黄褐斑、皮肤粗糙无华、早生白发、体虚神倦。',
    notes: '补肾养血化瘀，活化微循环延缓衰老。'
  },
  {
    code: 'HT-99',
    name: '延年益寿丹 (固本培元散)',
    prototype: '还少丹合金匮肾气丸',
    category: '中老年延寿保养',
    indications: '主治中老年腰膝酸软、记忆力衰退、畏寒怕冷、神疲乏力夜尿多。',
    notes: '温补脾肾阴阳两虚，充盈后天水谷与先天精气。'
  },
  {
    code: 'HT-100',
    name: '通脉神丹 (汉唐百号方)',
    prototype: '生附/生石膏/三七/水蛭合方',
    category: '终极血管死血通痹',
    indications: '主治全身重度动脉硬化狭窄、顽固心梗脑梗、微循环严重障碍、全身经络阻塞。',
    notes: '倪师汉唐系列压轴神丹！大开一身气血经络关卡，化坚冰破死血，起死回生。'
  },
];
