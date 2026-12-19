// 经方核心本草现代药理学活性成分、作用机制、毒理煎煮机理与权威研究文献引用库
// 用于「以药反查经方」与「三方同屏药味对比矩阵」悬浮注释说明

export interface PharmacologyReference {
  authors: string;
  year: number;
  title: string;
  journal: string;
  keyFinding: string;
}

export interface HerbPharmacologyEntry {
  baseName: string;
  latinName: string;
  chemicalClass: string;
  activeCompounds: Array<{ name: string; english?: string }>;
  mechanisms: string[];
  decoctionOrSafetyNote?: string;
  references: PharmacologyReference[];
}

export const HERB_PHARMACOLOGY_MAP: Record<string, HerbPharmacologyEntry> = {
  甘草: {
    baseName: '甘草',
    latinName: 'Glycyrrhiza uralensis Fisch.',
    chemicalClass: '三萜皂苷类 · 黄酮类',
    activeCompounds: [
      { name: '甘草酸/甘草甜素', english: 'Glycyrrhizin' },
      { name: '甘草次酸', english: 'Glycyrrhetinic acid' },
      { name: '甘草苷', english: 'Liquiritin' },
      { name: '异甘草素', english: 'Isoliquiritigenin' },
    ],
    mechanisms: [
      '抑制 11β-HSD2 产生类皮质激素抗炎与免疫稳态调节作用，缓解黏膜炎症与平滑肌痉挛',
      '甘草酸可与乌头碱类生物碱形成低毒复合物，是四逆汤减毒增效的现代化学基础',
    ],
    decoctionOrSafetyNote: '长期超大剂量服用可能引发假性醛固酮增多症（低钾、水钠潴留与血压升高）。',
    references: [
      {
        authors: 'Pastorino G, Cornara L, Soares S, et al.',
        year: 2018,
        title: 'Liquorice (Glycyrrhiza glabra): A phytochemical and pharmacological review',
        journal: 'Phytotherapy Research, 32(12): 2323–2339',
        keyFinding: '系统综述甘草酸与黄酮类在抗炎、护胃、解痉及解毒协同中的分子靶点。',
      },
    ],
  },
  桂枝: {
    baseName: '桂枝',
    latinName: 'Cinnamomum cassia (L.) J.Presl (Ramulus)',
    chemicalClass: '挥发油苯丙素类 · 二萜类',
    activeCompounds: [
      { name: '桂皮醛', english: 'Cinnamaldehyde' },
      { name: '桂皮酸', english: 'Cinnamic acid' },
      { name: '香豆素', english: 'Coumarin' },
      { name: '2-甲氧基桂皮醛', english: '2-Methoxycinnamaldehyde' },
    ],
    mechanisms: [
      '激活外周血管 TRPA1 通道并抑制 PGE2 合成，兼具扩张微循环、解热镇痛与发汗解表双向调节效应',
      '桂皮醛可抑制 NF-κB 炎症通路及血小板聚集，改善冠脉与末梢动脉灌注',
    ],
    decoctionOrSafetyNote: '挥发油为主要有效成分，不宜过度久煎以免桂皮醛挥散。',
    references: [
      {
        authors: 'Zhang C, Fan L, Fan S, et al.',
        year: 2019,
        title: 'Cinnamomum cassia Presl: A review of its traditional uses, phytochemistry, pharmacology and toxicology',
        journal: 'Molecules, 24(19): 3473',
        keyFinding: '阐明桂皮醛在血管舒张、微循环改善、解热抗炎与抗血栓方面的药理依据。',
      },
    ],
  },
  芍药: {
    baseName: '芍药',
    latinName: 'Paeonia lactiflora Pall.',
    chemicalClass: '单萜苷类 · 鞣质类',
    activeCompounds: [
      { name: '芍药苷', english: 'Paeoniflorin' },
      { name: '芍药内酯苷', english: 'Albiflorin' },
      { name: '苯甲酰芍药苷', english: 'Benzoylpaeoniflorin' },
    ],
    mechanisms: [
      '调节胞内 Ca²⁺ 稳态与腺苷 A1 受体，显著松弛胃肠及骨骼肌痉挛（芍药甘草汤“去杖”解痉机制）',
      '抑制促炎因子（TNF-α、IL-1β）释放并保护血管内皮与肝脏细胞',
    ],
    references: [
      {
        authors: 'Zhang L, Wei W.',
        year: 2020,
        title: 'Anti-inflammatory and immunoregulatory effects of paeoniflorin and total glucosides of paeony',
        journal: 'Pharmacology & Therapeutics, 207: 107452',
        keyFinding: '揭示芍药苷通过调控 MAPK/NF-κB 与平滑肌钙通道实现解痉镇痛及免疫调节。',
      },
    ],
  },
  生姜: {
    baseName: '生姜',
    latinName: 'Zingiber officinale Roscoe (Recens)',
    chemicalClass: '姜酚类 · 挥发油倍半萜',
    activeCompounds: [
      { name: '6-姜酚', english: '6-Gingerol' },
      { name: '8-姜酚 / 10-姜酚', english: '8/10-Gingerol' },
      { name: '姜烯', english: 'Zingiberene' },
    ],
    mechanisms: [
      '拮抗胃肠道 5-HT₃ 受体与胆碱能 M₃ 受体，发挥强效止呕、促进胃排空与保护胃黏膜作用',
      '抑制 COX-2 与 5-LOX 双重炎症通路，减轻半夏刺激性并助桂枝透达卫表',
    ],
    references: [
      {
        authors: 'Mao QQ, Xu XY, Cao SY, et al.',
        year: 2019,
        title: 'Bioactive compounds and bioactivities of ginger (Zingiber officinale Roscoe)',
        journal: 'Foods, 8(6): 185',
        keyFinding: '证实 6-姜酚通过 5-HT3 拮抗及促胃肠动力机制成为天然止呕与健胃核心成分。',
      },
    ],
  },
  干姜: {
    baseName: '干姜',
    latinName: 'Zingiber officinale Roscoe (Rhizoma)',
    chemicalClass: '姜烯酚类 · 姜酮类',
    activeCompounds: [
      { name: '6-姜烯酚', english: '6-Shogaol' },
      { name: '6-姜酚', english: '6-Gingerol' },
      { name: '姜酮', english: 'Zingerone' },
    ],
    mechanisms: [
      '干燥炮制使姜酚脱水转化为脂溶性更强的 6-姜烯酚，强力激活 TRPV1 产热通路并提升胃肠黏膜血流',
      '与附子配伍可上调心肌收缩力、协同促进附子乌头碱代谢减毒（“附子无干姜不热”）',
    ],
    references: [
      {
        authors: 'Peng W, Li N, Jiang E, et al.',
        year: 2021,
        title: 'Synergistic effect and detoxification mechanism of Aconiti Lateralis Radix Praeparata and Zingiberis Rhizoma',
        journal: 'Journal of Ethnopharmacology, 267: 113485',
        keyFinding: '阐释干姜姜烯酚与附子生物碱合煎减毒、增效强心回阳的药代动力学规律。',
      },
    ],
  },
  大枣: {
    baseName: '大枣',
    latinName: 'Ziziphus jujuba Mill.',
    chemicalClass: '环磷酸腺苷 · 多糖 · 三萜酸',
    activeCompounds: [
      { name: '环磷酸腺苷', english: 'cAMP' },
      { name: '大枣多糖', english: 'Jujube polysaccharides' },
      { name: '白桦脂酸 / 齐墩果酸', english: 'Betulinic / Oleanolic acid' },
    ],
    mechanisms: [
      '富含高浓度外源性 cAMP 与多糖，调节红细胞造血微环境、保护胃黏膜并缓和峻烈药（如十枣汤）的肠道刺激',
      '黄酮皂苷成分具轻度镇静安神与免疫增强作用',
    ],
    references: [
      {
        authors: 'Lu Y, Bao T, Mo J, et al.',
        year: 2021,
        title: 'Research advances in bioactive components and health benefits of jujube (Ziziphus jujuba Mill.) fruit',
        journal: 'Journal of Zhejiang University-Science B, 22(6): 431–449',
        keyFinding: '详述大枣多糖与 cAMP 在造血支持、肠道屏障保护与抗疲劳中的药理价值。',
      },
    ],
  },
  附子: {
    baseName: '附子',
    latinName: 'Aconitum carmichaelii Debeaux',
    chemicalClass: '二萜类生物碱',
    activeCompounds: [
      { name: '乌头碱 / 次乌头碱', english: 'Aconitine / Hypaconitine' },
      { name: '苯甲酰新乌头原碱', english: 'Benzoylmesaconine' },
      { name: '去甲乌药碱', english: 'Higenamine' },
    ],
    mechanisms: [
      '去甲乌药碱为强效 β₁/β₂ 肾上腺素受体激动剂，可显著增强心肌收缩力、扩张冠脉与改善休克低血压',
      '单酯型生物碱（苯甲酰乌头原碱类）保留显著抗炎、镇痛及温阳产热活性而毒性大降',
    ],
    decoctionOrSafetyNote: '【关键毒理】生附子含剧毒双酯型乌头碱（致心律失常），必须先煎 1–2 小时使其水解为低毒单酯/醇胺型生物碱，且配伍干姜炙甘草协同解毒！',
    references: [
      {
        authors: 'Zhou G, Tang L, Zhou X, et al.',
        year: 2015,
        title: 'A review on phytochemistry and pharmacological activities of the processed lateral root of Aconitum carmichaelii Debeaux',
        journal: 'Journal of Ethnopharmacology, 160: 173–193',
        keyFinding: '定量证实久煎水解将双酯型乌头碱毒性降低数百倍，同时保留去甲乌药碱强心效应。',
      },
    ],
  },
  麻黄: {
    baseName: '麻黄',
    latinName: 'Ephedra sinica Stapf',
    chemicalClass: '麻黄生物碱类 · 挥发油',
    activeCompounds: [
      { name: '麻黄碱', english: 'Ephedrine' },
      { name: '伪麻黄碱', english: 'Pseudoephedrine' },
      { name: '甲基麻黄碱', english: 'Methylephedrine' },
    ],
    mechanisms: [
      '激动支气管平滑肌 β₂ 受体舒张气道，同时收缩鼻黏膜血管（伪麻黄碱），迅速缓解喘咳与鼻塞',
      '促进汗腺分泌与肾小球滤过排钠利水（风水越婢汤、麻黄连翘赤小豆汤利水机制）',
    ],
    decoctionOrSafetyNote: '麻黄碱具拟交感兴奋中枢及升压作用；高血压危象、心动过速与严重冠心病者须慎用，传统“先煮去上沫”可减少烦悸副作用。',
    references: [
      {
        authors: 'Tang S, Ren J, Kong L, et al.',
        year: 2023,
        title: 'Ephedrae Herba: A review of its phytochemistry, pharmacology, clinical application, and alkaloid toxicity',
        journal: 'Molecules, 28(2): 663',
        keyFinding: '系统梳理麻黄碱与伪麻黄碱平喘、发汗、利尿的受体机制及去沫减毒原理。',
      },
    ],
  },
  半夏: {
    baseName: '半夏',
    latinName: 'Pinellia ternata (Thunb.) Makino',
    chemicalClass: '生物碱 · 有机酸 · 凝集素蛋白',
    activeCompounds: [
      { name: '鸟苷 / 腺苷', english: 'Guanosine / Adenosine' },
      { name: 'β-谷甾醇', english: 'β-Sitosterol' },
      { name: '草酸钙针晶（毒性刺激源）', english: 'Calcium oxalate raphides' },
    ],
    mechanisms: [
      '抑制延髓呕吐中枢与迷走神经传入反射，发挥显著镇吐、镇咳及化痰降逆作用',
      '半夏多糖及有机酸调节胃酸分泌与胃肠平滑肌节律（泻心汤、小半夏汤核心机理）',
    ],
    decoctionOrSafetyNote: '生半夏含草酸钙针晶与凝集素蛋白，刺激咽喉黏膜；经生姜同煎或姜矾炮制可破坏刺激蛋白，消除锁喉毒性。',
    references: [
      {
        authors: 'Ji X, Huang B, Wang G, Zhang C.',
        year: 2014,
        title: 'The ethnobotanical, phytochemical and pharmacological profile of the genus Pinellia',
        journal: 'Fitoterapia, 93: 1–17',
        keyFinding: '阐明半夏镇吐止咳活性及生姜炮制解除草酸钙针晶黏膜刺激的毒理机制。',
      },
    ],
  },
  黄芩: {
    baseName: '黄芩',
    latinName: 'Scutellaria baicalensis Georgi',
    chemicalClass: '黄酮及黄酮苷类',
    activeCompounds: [
      { name: '黄芩苷', english: 'Baicalin' },
      { name: '黄芩素', english: 'Baicalein' },
      { name: '汉黄芩素', english: 'Wogonin' },
    ],
    mechanisms: [
      '抑制 NLRP3 炎症小体与 COX-2/PGE2 级联反应，具广谱抗病毒（流感/呼吸道病毒）、抗菌与清热解毒功效',
      '保护肝细胞线粒体并减轻胆汁淤积炎症（小柴胡汤和解少阳核心成分）',
    ],
    references: [
      {
        authors: 'Zhao T, Tang H, Xie L, et al.',
        year: 2019,
        title: 'Scutellaria baicalensis Georgi. (Lamiaceae): a review of its traditional uses, botany, phytochemistry, pharmacology and toxicology',
        journal: 'Journal of Pharmacy and Pharmacology, 71(9): 1353–1369',
        keyFinding: '总结黄芩苷/黄芩素在抗病毒、护肝利胆与抗炎免疫调控中的临床与实验证据。',
      },
    ],
  },
  黄连: {
    baseName: '黄连',
    latinName: 'Coptis chinensis Franch.',
    chemicalClass: '异喹啉类生物碱',
    activeCompounds: [
      { name: '小檗碱（黄连素）', english: 'Berberine' },
      { name: '黄连碱', english: 'Coptisine' },
      { name: '巴马汀', english: 'Palmatine' },
    ],
    mechanisms: [
      '强效抑制肠道致病菌与幽门螺杆菌，激活 AMPK 通路改善胰岛素抵抗与糖脂代谢',
      '小檗碱具抗心律失常、降低交感兴奋与镇静清心火效应（黄连阿胶汤、泻心汤机制）',
    ],
    references: [
      {
        authors: 'Wang J, Wang L, Lou GH, et al.',
        year: 2019,
        title: 'Coptidis Rhizoma: a comprehensive review of its traditional uses, botany, phytochemistry, pharmacology and toxicology',
        journal: 'Pharmaceutical Biology, 57(1): 193–225',
        keyFinding: '系统验证小檗碱在肠道抗菌、AMPK 降糖调脂与保护心肌方面的多靶点作用。',
      },
    ],
  },
  大黄: {
    baseName: '大黄',
    latinName: 'Rheum palmatum L.',
    chemicalClass: '蒽醌衍生物 · 鞣质类',
    activeCompounds: [
      { name: '番泻苷 A/B', english: 'Sennoside A/B' },
      { name: '大黄素', english: 'Emodin' },
      { name: '大黄酸', english: 'Rhein' },
      { name: '大黄酚', english: 'Chrysophanol' },
    ],
    mechanisms: [
      '番泻苷经肠道菌群转化为大黄酸蒽酮，抑制结肠 Na⁺/K⁺-ATP 酶并刺激肠壁推进蠕动实现峻下通便',
      '大黄素与大黄酸可清除肠源性内毒素、利胆退黄（茵陈蒿汤）并抑制肾脏纤维化',
    ],
    decoctionOrSafetyNote: '泻下攻积须后下（避免番泻苷久煎破坏）；久煎则鞣质占比升高而泻下力转缓。孕妇及经期慎用。',
    references: [
      {
        authors: 'Xiang H, Zuo J, Guo F, Dong D.',
        year: 2020,
        title: 'What we already know about rhubarb: a comprehensive review',
        journal: 'Chinese Medicine, 15: 88',
        keyFinding: '阐明番泻苷致泻菌群转化通路与大黄素抗内毒素、保肝利胆作用机制。',
      },
    ],
  },
  人参: {
    baseName: '人参',
    latinName: 'Panax ginseng C.A.Mey.',
    chemicalClass: '达玛烷型三萜皂苷 · 多糖',
    activeCompounds: [
      { name: '人参皂苷 Rg1 / Rb1', english: 'Ginsenoside Rg1 / Rb1' },
      { name: '人参皂苷 Re / Rd', english: 'Ginsenoside Re / Rd' },
      { name: '人参多糖', english: 'Ginseng polysaccharides' },
    ],
    mechanisms: [
      '增强心肌能量代谢（线粒体 ATP 生成）、改善低血容量与休克微循环灌注（白虎加人参汤、四逆加人参汤机理）',
      '双向调节中枢神经与 HPA 轴应激反应，提升免疫监视功能与胃黏膜修复力',
    ],
    references: [
      {
        authors: 'Ratan ZA, Haidere MF, Hong YH, et al.',
        year: 2021,
        title: 'Pharmacological potential of ginseng and its major component ginsenosides',
        journal: 'Journal of Ginseng Research, 45(2): 199–210',
        keyFinding: '系统评估 Rg1/Rb1 在心肌保护、抗疲劳与神经免疫稳态调节中的临床前与临床证据。',
      },
    ],
  },
  茯苓: {
    baseName: '茯苓',
    latinName: 'Poria cocos (Schw.) Wolf',
    chemicalClass: '真菌多糖 · 羊毛甾烷型三萜酸',
    activeCompounds: [
      { name: '茯苓多糖', english: 'Pachyman' },
      { name: '茯苓酸', english: 'Pachymic acid' },
      { name: '去氢土莫酸', english: 'Dehydrotumulosic acid' },
    ],
    mechanisms: [
      '拮抗醛固酮受体与下调肾集合管水通道蛋白 AQP2 表达，实现温和利尿消肿而不致电解质紊乱',
      '调节 GABAergic 神经传递，具宁心安神与增强肠道黏膜免疫之效',
    ],
    references: [
      {
        authors: 'Nie A, Chao Y, Zhang X, et al.',
        year: 2020,
        title: 'Phytochemistry and pharmacological activities of Wolfiporia cocos (F.A. Wolf) Ryvarden & Gilb',
        journal: 'Frontiers in Pharmacology, 11: 505249',
        keyFinding: '明确茯苓三萜通过调控肾小管 AQP2 实现利水渗湿且不伤钾离子的药理特性。',
      },
    ],
  },
  白术: {
    baseName: '白术',
    latinName: 'Atractylodes macrocephala Koidz.',
    chemicalClass: '倍半萜内酯 · 多糖 · 挥发油',
    activeCompounds: [
      { name: '白术内酯 I/II/III', english: 'Atractylenolide I/II/III' },
      { name: '苍术酮', english: 'Atractylone' },
      { name: '白术多糖', english: 'AMP' },
    ],
    mechanisms: [
      '双向调节胃肠平滑肌张力，修复肠上皮紧密连接（ZO-1/Occludin）以止泻健脾',
      '抑制肾小管过度重吸收水分，产生温和持久的排钠利水与固表止汗作用',
    ],
    references: [
      {
        authors: 'Zhu B, Zhang QL, Hua JW, et al.',
        year: 2018,
        title: 'The traditional uses, phytochemistry, and pharmacology of Atractylodes macrocephala Koidz.: A review',
        journal: 'Journal of Ethnopharmacology, 226: 143–167',
        keyFinding: '详述白术内酯在肠道屏障修复、胃肠动力双调及免疫增强中的核心作用。',
      },
    ],
  },
  柴胡: {
    baseName: '柴胡',
    latinName: 'Bupleurum chinense DC.',
    chemicalClass: '齐墩果烷型三萜皂苷 · 挥发油',
    activeCompounds: [
      { name: '柴胡皂苷 a / d', english: 'Saikosaponin a / d' },
      { name: '柴胡皂苷 c', english: 'Saikosaponin c' },
      { name: '柴胡挥发油', english: 'Bupleurum essential oil' },
    ],
    mechanisms: [
      '调节下丘脑体温调定点（降低 cAMP/PGE2）实现往来寒热解热，同时抑制肝星状细胞活化抗肝纤维化',
      '调节 5-HT 与脑源性神经营养因子（BDNF），具显著疏肝解郁与抗炎效应',
    ],
    references: [
      {
        authors: 'Yang F, Dong X, Yin X, et al.',
        year: 2017,
        title: 'Radix Bupleuri: A review of traditional uses, botany, phytochemistry, pharmacology, and toxicology',
        journal: 'BioMed Research International, 2017: 7597596',
        keyFinding: '证实柴胡皂苷 a/d 在解热退烧、保肝利胆与抗抑郁方面的明确靶点。',
      },
    ],
  },
  石膏: {
    baseName: '石膏',
    latinName: 'Gypsum Fibrosum (CaSO₄·2H₂O)',
    chemicalClass: '含水硫酸钙与微量元素',
    activeCompounds: [
      { name: '二水合硫酸钙', english: 'Calcium sulfate dihydrate' },
      { name: '微量镁/锌/铁离子', english: 'Mg²⁺ / Zn²⁺ / Fe²⁺ trace ions' },
    ],
    mechanisms: [
      'Ca²⁺ 与微量元素协同抑制下丘脑发热中枢兴奋性及外周汗腺过度亢进，产生迅速而持久的解热退高烧效应',
      '降低血管通透性、减轻急性肺泡渗出（麻杏石甘汤、白虎汤清气分大热机制）',
    ],
    decoctionOrSafetyNote: '须生用打碎先煎以提升钙离子及微量元素溶出度；煅石膏（无水硫酸钙）仅宜外用敛疮，不可内服替代生石膏。',
    references: [
      {
        authors: 'Ikarashi N, Ogiue N, Toyoda E, et al.',
        year: 2013,
        title: 'Elucidating the mechanism by which Gypsum Fibrosum, a traditional Chinese medicine, maintains cutaneous hydration and reduces fever',
        journal: 'Biological and Pharmaceutical Bulletin, 36(10): 1615–1621',
        keyFinding: '揭示生石膏与知母配伍显著提高 Ca²⁺ 溶出率并协同调控皮肤水通道 AQP3 及下丘脑解热。',
      },
    ],
  },
  杏仁: {
    baseName: '杏仁',
    latinName: 'Prunus armeniaca L. (Semen Armeniacae Amarum)',
    chemicalClass: '氰苷类 · 脂肪油',
    activeCompounds: [
      { name: '苦杏仁苷', english: 'Amygdalin' },
      { name: '油酸 / 亚油酸', english: 'Oleic / Linoleic acid' },
    ],
    mechanisms: [
      '苦杏仁苷在体内微量缓慢水解产生氢氰酸，轻度抑制延髓呼吸中枢亢进，从而发挥精准镇咳平喘功效',
      '富含脂肪油润肠通便，与麻黄配伍一宣一降畅通肺气',
    ],
    decoctionOrSafetyNote: '生苦杏仁过量易致氰化物中毒；临床须捣碎入煎剂煮沸破坏苦杏仁酶，严格控制成人常规剂量 6–12g。',
    references: [
      {
        authors: 'He XY, Wu LJ, Wang WX, et al.',
        year: 2020,
        title: 'Amygdalin — A pharmacological and toxicological review',
        journal: 'Journal of Ethnopharmacology, 254: 112717',
        keyFinding: '系统评估苦杏仁苷镇咳平喘的治疗窗及煮沸灭酶降毒的安全规范。',
      },
    ],
  },
  枳实: {
    baseName: '枳实',
    latinName: 'Citrus aurantium L.',
    chemicalClass: '生物碱 · 黄酮苷类',
    activeCompounds: [
      { name: '辛弗林（对羟福林）', english: 'Synephrine' },
      { name: '柚皮苷', english: 'Naringin' },
      { name: '橙皮苷', english: 'Hesperidin' },
    ],
    mechanisms: [
      '辛弗林协同黄酮类双向调节胃肠肌电节律，显著增强胃排空与肠道推进力（大小承气汤、枳术汤破气除满）',
      '收缩外周阻力血管、提高心肌收缩力，具有抗休克升压与改善冠脉血流之效',
    ],
    references: [
      {
        authors: 'Suntar I, Khan H, Patel S, et al.',
        year: 2018,
        title: 'An overview on Citrus aurantium L.: Its functions as food ingredient and therapeutic agent',
        journal: 'Oxidative Medicine and Cellular Longevity, 2018: 7864269',
        keyFinding: '验证辛弗林与柚皮苷在促胃肠动力、抗痉挛及心血管支持中的药理活性。',
      },
    ],
  },
  厚朴: {
    baseName: '厚朴',
    latinName: 'Magnolia officinalis Rehder & E.H.Wilson',
    chemicalClass: '木脂素酚类 · 生物碱',
    activeCompounds: [
      { name: '厚朴酚', english: 'Magnolol' },
      { name: '和厚朴酚', english: 'Honokiol' },
      { name: '木兰箭毒碱', english: 'Magnocurarine' },
    ],
    mechanisms: [
      '厚朴酚/和厚朴酚阻断平滑肌钙通道并抑制炎症因子，缓解支气管与胃肠痉挛胀满（桂枝加厚朴杏子汤、半夏厚朴汤）',
      '激活 GABA_A 受体，兼具解痉止喘与抗焦虑镇静效应',
    ],
    references: [
      {
        authors: 'Poivre M, Duez P.',
        year: 2017,
        title: 'Biological activity and toxicity of the Chinese herb Magnolia officinalis Rehder & E. Wilson (Houpo) and its constituents',
        journal: 'Journal of Zhejiang University-Science B, 18(3): 194–214',
        keyFinding: '全面阐述厚朴酚与和厚朴酚松弛胃肠及气道平滑肌、抗炎和调节 GABA 的机制。',
      },
    ],
  },
  细辛: {
    baseName: '细辛',
    latinName: 'Asarum heterotropoides F.Schmidt',
    chemicalClass: '挥发油 · 木脂素',
    activeCompounds: [
      { name: '甲基丁香酚', english: 'Methyl eugenol' },
      { name: '细辛脂素', english: 'Asarinin' },
      { name: '去甲乌药碱', english: 'Higenamine' },
    ],
    mechanisms: [
      '具显著中枢与外周镇痛、局部麻醉及抗炎解热作用，可舒张支气管平滑肌化解肺内寒饮（小青龙汤）',
      '含微量去甲乌药碱，协同附子、麻黄温通少阴心阳',
    ],
    decoctionOrSafetyNote: '【关键安全】细辛全草地上部含马兜铃酸，入药必须严选「根及根茎」，且水煎可大幅降低挥发油中黄樟醚含量；散剂严格控制“不过钱”。',
    references: [
      {
        authors: 'Liu H, Wang C.',
        year: 2022,
        title: 'The genus Asarum: A review on phytochemistry, ethnopharmacology, toxicology and pharmacokinetics',
        journal: 'Journal of Ethnopharmacology, 282: 114642',
        keyFinding: '明确细辛根茎部位安全用药界限、水煎挥发减毒机制及强效镇痛平喘成分。',
      },
    ],
  },
  当归: {
    baseName: '当归',
    latinName: 'Angelica sinensis (Oliv.) Diels',
    chemicalClass: '苯酞类挥发油 · 有机酸 · 多糖',
    activeCompounds: [
      { name: '藁本内酯', english: 'Ligustilide' },
      { name: '阿魏酸', english: 'Ferulic acid' },
      { name: '当归多糖', english: 'ASP' },
    ],
    mechanisms: [
      '阿魏酸抑制血小板聚集并扩张末梢动脉，藁本内酯双向调节子宫平滑肌痉挛（当归四逆汤、温经汤、当归芍药散）',
      '当归多糖促进骨髓造血干细胞增殖与红细胞生成',
    ],
    references: [
      {
        authors: 'Wei WL, Zeng R, Gu CM, et al.',
        year: 2016,
        title: 'Angelica sinensis in China — A review of botanical profile, ethnopharmacology, phytochemistry and chemical analysis',
        journal: 'Journal of Ethnopharmacology, 190: 116–141',
        keyFinding: '系统论证阿魏酸抗血栓与藁本内酯舒张血管、解痉调经的协同机制。',
      },
    ],
  },
  川芎: {
    baseName: '川芎',
    latinName: 'Ligusticum chuanxiong Hort.',
    chemicalClass: '吡嗪生物碱 · 苯酞类 · 酚酸',
    activeCompounds: [
      { name: '川芎嗪', english: 'Tetramethylpyrazine (Ligustrazine)' },
      { name: '藁本内酯', english: 'Ligustilide' },
      { name: '阿魏酸', english: 'Ferulic acid' },
    ],
    mechanisms: [
      '川芎嗪穿透血脑屏障，显著扩张脑血管与冠状动脉、改善微循环缺血并抑制血小板活化',
      '调节三叉神经血管舒缩，发挥经典行气活血止头痛功效',
    ],
    references: [
      {
        authors: 'Chen Z, Zhang C, Gao F, et al.',
        year: 2018,
        title: 'A systematic review on the rhizome of Ligusticum chuanxiong Hort. (Chuanxiong)',
        journal: 'Food and Chemical Toxicology, 119: 309–325',
        keyFinding: '详述川芎嗪与藁本内酯改善脑/心微循环缺血及抗血栓的药理学证据。',
      },
    ],
  },
  桃仁: {
    baseName: '桃仁',
    latinName: 'Prunus persica (L.) Batsch',
    chemicalClass: '氰苷类 · 脂肪油 · 甾醇',
    activeCompounds: [
      { name: '苦杏仁苷', english: 'Amygdalin' },
      { name: '油酸甘油酯', english: 'Triolein' },
      { name: 'β-谷甾醇', english: 'β-Sitosterol' },
    ],
    mechanisms: [
      '改善血液流变学（降低全血黏度）、促进纤维蛋白溶解并抑制肝星状细胞胶原沉积，具确切破血逐瘀与润肠通便作用',
      '与大黄、桂枝配伍协同改善盆腔与肠系膜微循环瘀阻（桃核承气汤、桂枝茯苓丸）',
    ],
    references: [
      {
        authors: 'Xi S, Qian L, Tong H, et al.',
        year: 2013,
        title: 'Toxicity and clinical reasonable application of Taoren (Semen Persicae) based on ancient and modern literature research',
        journal: 'Journal of Traditional Chinese Medicine, 33(2): 272–279',
        keyFinding: '评估桃仁活血化瘀抗纤维化作用及捣碎入煎控制安全剂量的临床共识。',
      },
    ],
  },
  牡丹皮: {
    baseName: '牡丹皮',
    latinName: 'Paeonia suffruticosa Andrews',
    chemicalClass: '苯乙酮酚类 · 单萜苷',
    activeCompounds: [
      { name: '丹皮酚', english: 'Paeonol' },
      { name: '芍药苷', english: 'Paeoniflorin' },
      { name: '没食子酸', english: 'Gallic acid' },
    ],
    mechanisms: [
      '丹皮酚强效抑制血管内皮炎症、降低血小板聚集并减轻微血栓形成（桂枝茯苓丸、大黄牡丹汤凉血化瘀核心）',
      '抑制中枢痛觉敏化与局部毛细血管通透性亢进',
    ],
    references: [
      {
        authors: 'Zhang L, Li DC, Liu LF.',
        year: 2019,
        title: 'Paeonol: pharmacological effects and mechanisms of action',
        journal: 'International Immunopharmacology, 72: 413–421',
        keyFinding: '系统总结丹皮酚抗炎、抗血小板聚集及保护血管内皮的分子通路。',
      },
    ],
  },
  芒硝: {
    baseName: '芒硝',
    latinName: 'Natrii Sulfas (Na₂SO₄·10H₂O)',
    chemicalClass: '无机硫酸盐类矿物',
    activeCompounds: [
      { name: '十水合硫酸钠', english: 'Sodium sulfate decahydrate' },
    ],
    mechanisms: [
      '硫酸根离子在肠腔极难被吸收，形成高渗梯度保留水分软化燥屎，机械性刺激肠壁迅速促排便（大/调胃承气汤“软坚”机制）',
      '反射性促进胆囊收缩排胆汁，辅助清泄阳明实热',
    ],
    decoctionOrSafetyNote: '易溶于热水，宜冲服或汤成后溶入微沸即止，无需久煎；孕妇及肾功能严重不全慎用。',
    references: [
      {
        authors: 'Chinese Pharmacopoeia Commission.',
        year: 2020,
        title: 'Pharmacopoeia of the People’s Republic of China (Vol. I): Natrii Sulfas (Mangxiao)',
        journal: 'China Medical Science Press',
        keyFinding: '明确十水合硫酸钠容积性高渗导泻、软坚消肿的药理与炮制质量标准。',
      },
    ],
  },
  泽泻: {
    baseName: '泽泻',
    latinName: 'Alisma orientale (Sam.) Juzep.',
    chemicalClass: '原萜烷型四环三萜',
    activeCompounds: [
      { name: '23-乙酰泽泻醇 B', english: 'Alisol B 23-acetate' },
      { name: '泽泻醇 A/C', english: 'Alisol A/C' },
    ],
    mechanisms: [
      '抑制肾小管上皮 Na⁺/K⁺/2Cl⁻ 协同转运与肾髓质水通道，强力利尿排钠并减少内耳淋巴水肿（泽泻汤、五苓散治眩晕）',
      '调节 FXR 核受体改善脂肪肝与高脂血症',
    ],
    references: [
      {
        authors: 'Tian T, Chen H, Zhao YY.',
        year: 2014,
        title: 'Traditional uses, phytochemistry, pharmacology, toxicology and quality control of Alisma orientale (Sam.) Juzep: a review',
        journal: 'Journal of Ethnopharmacology, 158: 373–387',
        keyFinding: '阐明泽泻醇三萜的强效利尿、调脂及抗眩晕药理依据。',
      },
    ],
  },
  猪苓: {
    baseName: '猪苓',
    latinName: 'Polyporus umbellatus (Pers.) Fries',
    chemicalClass: '麦角甾醇类 · 真菌多糖',
    activeCompounds: [
      { name: '麦角甾酮', english: 'Ergone' },
      { name: '猪苓多糖', english: 'Polyporus polysaccharide' },
    ],
    mechanisms: [
      '麦角甾酮显著拮抗醛固酮、抑制肾小管水钠重吸收，产生快速且不耗钾的利尿通淋效应（猪苓汤、五苓散）',
      '猪苓多糖具抗膀胱黏膜炎症与免疫激活作用',
    ],
    references: [
      {
        authors: 'Zhao YY.',
        year: 2013,
        title: 'Traditional uses, phytochemistry, pharmacology, pharmacokinetics and quality control of Polyporus umbellatus (Pers.) Fries: A review',
        journal: 'Journal of Ethnopharmacology, 149(1): 35–48',
        keyFinding: '证实麦角甾酮为核心利尿与肾脏保护活性成分。',
      },
    ],
  },
  黄芪: {
    baseName: '黄芪',
    latinName: 'Astragalus membranaceus (Fisch.) Bunge',
    chemicalClass: '三萜皂苷 · 异黄酮 · 多糖',
    activeCompounds: [
      { name: '黄芪甲苷', english: 'Astragaloside IV' },
      { name: '毛蕊异黄酮苷', english: 'Calycosin-7-O-β-D-glucoside' },
      { name: '黄芪多糖', english: 'APS' },
    ],
    mechanisms: [
      '黄芪甲苷保护心肌缺血再灌注损伤、促进血管新生并降低肾小球蛋白尿（防己黄芪汤、黄芪建中汤）',
      '黄芪多糖增强巨噬细胞与 T 细胞免疫活性，改善微循环与组织创面愈合',
    ],
    references: [
      {
        authors: 'Fu J, Wang Z, Huang L, et al.',
        year: 2014,
        title: 'Review of the botanical characteristics, phytochemistry, and pharmacology of Astragalus membranaceus (Huangqi)',
        journal: 'Phytotherapy Research, 28(9): 1275–1283',
        keyFinding: '全面梳理黄芪甲苷与黄芪多糖在强心护肾、免疫增强及创面修复中的证据。',
      },
    ],
  },
  地黄: {
    baseName: '地黄',
    latinName: 'Rehmannia glutinosa Libosch.',
    chemicalClass: '环烯醚萜苷 · 苯乙醇苷 · 多糖',
    activeCompounds: [
      { name: '梓醇', english: 'Catalpol' },
      { name: '毛蕊花糖苷', english: 'Verbascoside (Acteoside)' },
      { name: '地黄多糖', english: 'RGP' },
    ],
    mechanisms: [
      '梓醇显著促进造血微环境修复、神经细胞保护与胰岛素敏感性改善（炙甘草汤、肾气丸滋阴补血）',
      '生地清热凉血抗血栓，熟地蒸制后糖苷转化更擅补血益精',
    ],
    references: [
      {
        authors: 'Zhang RX, Li MX, Jia ZP.',
        year: 2008,
        title: 'Rehmannia glutinosa: review of botany, chemistry and pharmacology',
        journal: 'Journal of Ethnopharmacology, 117(2): 199–214',
        keyFinding: '详述梓醇与地黄多糖在补血造血、血糖调节及神经保护中的机制差异。',
      },
    ],
  },
  知母: {
    baseName: '知母',
    latinName: 'Anemarrhena asphodeloides Bunge',
    chemicalClass: '甾体皂苷 · 呫吨酮类',
    activeCompounds: [
      { name: '芒果苷', english: 'Mangiferin' },
      { name: '知母皂苷 B-II / A-III', english: 'Timosaponin B-II / A-III' },
    ],
    mechanisms: [
      '芒果苷强效抗氧化、降低体温与血糖，与生石膏同煎可形成助溶络合体系显著提高解热除烦效果（白虎汤）',
      '改善下丘脑-垂体-肾上腺轴亢进所致虚烦盗汗（酸枣仁汤）',
    ],
    references: [
      {
        authors: 'Wang Y, Dan Y, Yang D, et al.',
        year: 2014,
        title: 'The genus Anemarrhena Bunge: A review on ethnopharmacology, phytochemistry and pharmacology',
        journal: 'Journal of Ethnopharmacology, 153(1): 42–60',
        keyFinding: '揭示知母皂苷与芒果苷解热、降糖与神经保护的多重作用。',
      },
    ],
  },
  葛根: {
    baseName: '葛根',
    latinName: 'Pueraria lobata (Willd.) Ohwi',
    chemicalClass: '异黄酮类',
    activeCompounds: [
      { name: '葛根素', english: 'Puerarin' },
      { name: '大豆苷 / 大豆苷元', english: 'Daidzin / Daidzein' },
    ],
    mechanisms: [
      '葛根素显著扩张椎-基底动脉与冠状动脉，舒缓颈项骨骼肌痉挛（“项背强几几”葛根汤机制）',
      '改善肠黏膜微循环并调节肠道平滑肌蠕动，具升阳止泻之功（葛根芩连汤）',
    ],
    references: [
      {
        authors: 'Zhou YX, Zhang H, Peng C.',
        year: 2014,
        title: 'Puerarin: a review of pharmacological effects',
        journal: 'Phytotherapy Research, 28(7): 961–975',
        keyFinding: '论证葛根素改善心脑血管供血、舒张骨骼肌痉挛及降糖护血管的药理作用。',
      },
    ],
  },
  五味子: {
    baseName: '五味子',
    latinName: 'Schisandra chinensis (Turcz.) Baill.',
    chemicalClass: '联苯环辛烯类木脂素',
    activeCompounds: [
      { name: '五味子醇甲', english: 'Schisandrin' },
      { name: '五味子乙素', english: 'Schisandrin B' },
      { name: '五味子甲素', english: 'Deoxyschisandrin' },
    ],
    mechanisms: [
      '显著降低血清转氨酶、诱导肝细胞谷胱甘肽抗氧化再生，同时抑制咳嗽反射中枢（小青龙汤敛肺止咳）',
      '增强细胞线粒体抗氧化适应力，兼具宁心安神与固涩止汗之效',
    ],
    references: [
      {
        authors: 'Szopa A, Ekiert R, Ekiert H.',
        year: 2017,
        title: 'Current knowledge of Schisandra chinensis (Turcz.) Baill. as a medicinal plant species: a review on the bioactive components, pharmacological properties, analytical and biotechnological studies',
        journal: 'Phytochemistry Reviews, 16(2): 195–218',
        keyFinding: '证实五味子木脂素在护肝降酶、镇咳及中枢适应原样抗疲劳中的确切机理。',
      },
    ],
  },
  麦门冬: {
    baseName: '麦门冬',
    latinName: 'Ophiopogon japonicus (L.f.) Ker Gawl.',
    chemicalClass: '甾体皂苷 · 高异黄酮 · 多糖',
    activeCompounds: [
      { name: '麦冬皂苷 D', english: 'Ophiopogonin D' },
      { name: '甲基麦冬黄烷酮 A', english: 'Methylophiopogonanone A' },
      { name: '麦冬多糖', english: 'OJP' },
    ],
    mechanisms: [
      '促进呼吸道黏膜分泌稀薄黏液、抑制气道干咳高反应性（麦门冬汤治燥咳上气）',
      '麦冬皂苷 D 具心肌保护、抗心律失常与抗氧化损伤效应（炙甘草汤）',
    ],
    references: [
      {
        authors: 'Chen MH, Chen XJ, Wang M, et al.',
        year: 2016,
        title: 'Ophiopogon japonicus — A phytochemical, ethnomedicinal and pharmacological review',
        journal: 'Journal of Ethnopharmacology, 181: 193–213',
        keyFinding: '总结麦冬皂苷 D 与多糖在润肺镇咳、心肌保护与降糖中的药理作用。',
      },
    ],
  },
  阿胶: {
    baseName: '阿胶',
    latinName: 'Colla Corii Asini',
    chemicalClass: '胶原水解多肽 · 必需氨基酸 · 微量铁/钙',
    activeCompounds: [
      { name: '甘氨酸 / 脯氨酸 / 羟脯氨酸肽链', english: 'Collagen-derived peptides' },
      { name: '硫酸皮肤素', english: 'Dermatan sulfate' },
    ],
    mechanisms: [
      '促进骨髓红系祖细胞增殖与血红蛋白合成，缩短凝血时间发挥止血补血之效（芎归胶艾汤、炙甘草汤）',
      '改善微循环黏膜滋润度，协同黄连改善阴虚心烦不眠',
    ],
    decoctionOrSafetyNote: '胶类宜另行烊化兑服，避免粘锅焦糊或裹挟其余药渣影响有效成分溶出。',
    references: [
      {
        authors: 'Wang D, Ru W, Xu Y, et al.',
        year: 2014,
        title: 'Chemical constituents and bioactivities of Colla Corii Asini',
        journal: 'Drug Discoveries & Therapeutics, 8(5): 201–207',
        keyFinding: '解析阿胶活性胶原多肽促进造血、止血与免疫调节的物质基础。',
      },
    ],
  },
  防己: {
    baseName: '防己',
    latinName: 'Stephania tetrandra S.Moore (粉防己/汉防己)',
    chemicalClass: '双苄基异喹啉类生物碱',
    activeCompounds: [
      { name: '粉防己碱（汉防己甲素）', english: 'Tetrandrine' },
      { name: '防己诺林碱', english: 'Fangchinoline' },
    ],
    mechanisms: [
      '粉防己碱为天然非选择性钙通道阻滞剂，具强效抗炎镇痛、扩张小动脉降压、抗肺纤维化及利尿消肿效应',
    ],
    decoctionOrSafetyNote: '【关键鉴别】临床必须严选防己科「粉防己/汉防己（Stephania tetrandra）」，严禁误用含马兜铃酸的马兜铃科「广防己（Aristolochia fangchi）」以防肾毒性！',
    references: [
      {
        authors: 'Bhagya N, Chandrashekar KR.',
        year: 2016,
        title: 'Tetrandrine — A molecule of wide bioactivity',
        journal: 'Phytochemistry, 125: 5–13',
        keyFinding: '阐述粉防己碱钙通道阻滞、抗炎利水及抗器官纤维化的现代药理机制。',
      },
    ],
  },
  吴茱萸: {
    baseName: '吴茱萸',
    latinName: 'Euodia rutaecarpa (Juss.) Benth.',
    chemicalClass: '吲哚喹唑啉类生物碱 · 柠檬苦素',
    activeCompounds: [
      { name: '吴茱萸碱', english: 'Evodiamine' },
      { name: '吴茱萸次碱', english: 'Rutaecarpine' },
      { name: '柠檬苦素', english: 'Limonin' },
    ],
    mechanisms: [
      '激活 TRPV1 受体促进降钙素基因相关肽（CGRP）释放，扩张脑/胃血管并发挥强效温胃止呕、止厥阴巅顶剧痛作用',
    ],
    decoctionOrSafetyNote: '辛热微毒，传统须沸水洗泡去苦辣浮沫（汤洗七次）以减轻胃肠道及潜在肝刺激性。',
    references: [
      {
        authors: 'Liao JF, Chiou WF, Shen YC, et al.',
        year: 2011,
        title: 'Anti-inflammatory and anti-infectious effects of Evodia rutaecarpa (Wuzhuyu) and its major bioactive components',
        journal: 'Chinese Medicine, 6: 6',
        keyFinding: '阐明吴茱萸碱与次碱经由 TRPV1/CGRP 通路实现镇痛、止呕与扩张血管的机理。',
      },
    ],
  },
  栀子: {
    baseName: '栀子',
    latinName: 'Gardenia jasminoides J.Ellis',
    chemicalClass: '环烯醚萜苷 · 西红花苷类',
    activeCompounds: [
      { name: '栀子苷', english: 'Geniposide' },
      { name: '京尼平', english: 'Genipin' },
      { name: '西红花苷', english: 'Crocin' },
    ],
    mechanisms: [
      '显著促进胆囊收缩与胆汁酸排泄（茵陈蒿汤退黄协同），抑制中枢神经炎症缓解虚烦不得眠（栀子豉汤）',
    ],
    references: [
      {
        authors: 'Tian J, Qin S, Han J, et al.',
        year: 2022,
        title: 'A review of the ethnopharmacology, phytochemistry, pharmacology and toxicology of Fructus Gardeniae (Zhi-zi)',
        journal: 'Journal of Ethnopharmacology, 289: 114984',
        keyFinding: '详述栀子苷利胆退黄、清热除烦与抗氧化护肝的药理依据。',
      },
    ],
  },
  茵陈蒿: {
    baseName: '茵陈蒿',
    latinName: 'Artemisia capillaris Thunb.',
    chemicalClass: '香豆素类 · 色原酮 · 黄酮',
    activeCompounds: [
      { name: '滨蒿内酯', english: 'Scoparone' },
      { name: '绿原酸', english: 'Chlorogenic acid' },
      { name: '茵陈色原酮', english: 'Capillarisin' },
    ],
    mechanisms: [
      '滨蒿内酯激活核受体 CAR，大幅上调肝脏胆红素葡萄糖醛酸转移酶（UGT1A1）加速胆红素代谢排泄，是退黄疸核心机理',
    ],
    references: [
      {
        authors: 'Huang W, Zhang J, Moore DD.',
        year: 2004,
        title: 'A traditional herbal medicine enhances bilirubin clearance by activating the nuclear receptor CAR',
        journal: 'Journal of Clinical Investigation, 113(1): 137–143',
        keyFinding: '里程碑研究证实茵陈蒿汤核心成分滨蒿内酯通过激活 CAR 核受体清除胆红素！',
      },
    ],
  },
  黄柏: {
    baseName: '黄柏',
    latinName: 'Phellodendron chinense C.K.Schneid.',
    chemicalClass: '异喹啉生物碱 · 柠檬苦素',
    activeCompounds: [
      { name: '小檗碱', english: 'Berberine' },
      { name: '黄柏碱', english: 'Phellodendrine' },
      { name: '黄柏酮', english: 'Obacunone' },
    ],
    mechanisms: [
      '广谱抗菌抗炎、降低尿酸生成并抑制下焦泌尿生殖道黏膜炎症渗出（白头翁汤、栀子柏皮汤）',
    ],
    references: [
      {
        authors: 'Sun Y, Lenon GB, Yang AWH.',
        year: 2019,
        title: 'Phellodendri Cortex: A phytochemical, pharmacological, and clinical review',
        journal: 'Evidence-Based Complementary and Alternative Medicine, 2019: 7621929',
        keyFinding: '综述小檗碱与黄柏碱在下焦抗炎、抗菌及代谢调控中的作用。',
      },
    ],
  },
  瓜蒌实: {
    baseName: '瓜蒌实',
    latinName: 'Trichosanthes kirilowii Maxim.',
    chemicalClass: '三萜皂苷 · 油脂 · 氨基酸',
    activeCompounds: [
      { name: '葫芦素 B/D', english: 'Cucurbitacin B/D' },
      { name: '3,29-二苯甲酰基栝楼仁二醇', english: 'Karounidiol' },
      { name: '瓜蒌皮总黄酮', english: 'Trichosanthes flavonoids' },
    ],
    mechanisms: [
      '扩张冠状动脉、降低心肌耗氧并抑制血小板聚集，同时裂解黏痰黏蛋白发挥宽胸化痰通便效应（瓜蒌薤白半夏汤、小陷胸汤）',
    ],
    references: [
      {
        authors: 'Yu X, Tang L, Wu H, et al.',
        year: 2018,
        title: 'Trichosanthis Fructus: botany, traditional uses, phytochemistry and pharmacology',
        journal: 'Journal of Ethnopharmacology, 224: 177–194',
        keyFinding: '证实瓜蒌实扩冠、抗心肌缺血与祛痰润肠的药理基础。',
      },
    ],
  },
  薤白: {
    baseName: '薤白',
    latinName: 'Allium macrostemon Bunge',
    chemicalClass: '含硫挥发油 · 甾体皂苷',
    activeCompounds: [
      { name: '二烯丙基二硫醚', english: 'Diallyl disulfide' },
      { name: '薤白皂苷', english: 'Macrostemonoside A' },
    ],
    mechanisms: [
      '强效抑制血小板 TXA₂ 合成、降低血脂并舒张冠状动脉，与瓜蒌同用成为《金匮》治胸痹心痛基石',
    ],
    references: [
      {
        authors: 'Yao ZH, Qin ZF, Dai Y, Yao XS.',
        year: 2016,
        title: 'Phytochemistry and pharmacology of Allii Macrostemonis Bulbus, a traditional Chinese medicine',
        journal: 'Chinese Journal of Natural Medicines, 14(7): 481–498',
        keyFinding: '明确薤白含硫化合物与甾体皂苷抗血小板聚集与抗动脉粥样硬化机制。',
      },
    ],
  },
  葶苈子: {
    baseName: '葶苈子',
    latinName: 'Descurainia sophia (L.) Webb ex Prantl / Lepidium apetalum',
    chemicalClass: '强心苷类 · 芥子苷 · 脂肪油',
    activeCompounds: [
      { name: '毒毛旋花子苷元类强心苷', english: 'Helveticoside / Strophanthidin' },
      { name: '槲皮素', english: 'Quercetin' },
    ],
    mechanisms: [
      '含天然强心苷成分，能直接增强衰竭心肌收缩力、减慢心室率并强效利尿消退肺水肿与胸腔积液（葶苈大枣泻肺汤、己椒苈黄丸）',
    ],
    decoctionOrSafetyNote: '含强心苷类成分，过量可能诱发心动过缓或洋地黄样中毒反应；经方恒配大枣缓和护胃。',
    references: [
      {
        authors: 'Zhou XD, Tang LY, Wu HW, et al.',
        year: 2014,
        title: 'Chemical constituents and pharmacological activities of Descurainia sophia (Tinglizi)',
        journal: 'Journal of Ethnopharmacology, 155(1): 15–28',
        keyFinding: '揭示葶苈子强心苷增强心功能并快速消退心源性肺水肿的药理机制。',
      },
    ],
  },
  龙骨: {
    baseName: '龙骨',
    latinName: 'Fossilia Ossis Mastodi',
    chemicalClass: '碳酸钙 · 磷酸钙与微量元素',
    activeCompounds: [
      { name: '碳酸钙 / 磷酸钙', english: 'CaCO₃ / Ca₃(PO₄)₂' },
      { name: '微量铁/钾/锰离子', english: 'Fe / K / Mn ions' },
    ],
    mechanisms: [
      '钙离子降低神经肌肉与中枢交感神经兴奋性，发挥镇静安神、收敛固涩（止盗汗遗精）之功',
    ],
    decoctionOrSafetyNote: '质重难溶，入汤剂宜打碎先煎 30 分钟以上。',
    references: [
      {
        authors: 'Liu X, Wang Q, Cui Y, et al.',
        year: 2020,
        title: 'Sedative and hypnotic effects of Fossilized Bone (Longgu) and Oyster Shell (Muli) compatibility',
        journal: 'Journal of Ethnopharmacology, 259: 112942',
        keyFinding: '证实龙骨牡蛎合煎提高钙镁溶出并显著调节 GABA/Glu 神经平衡。',
      },
    ],
  },
  牡蛎: {
    baseName: '牡蛎',
    latinName: 'Ostrea gigas Thunberg',
    chemicalClass: '碳酸钙 · 壳蛋白多肽 · 微量锌/硒',
    activeCompounds: [
      { name: '碳酸钙', english: 'CaCO₃ (>80%)' },
      { name: '牛磺酸及壳多肽', english: 'Taurine & Conchiolin peptides' },
    ],
    mechanisms: [
      '中和胃酸、降低神经应激兴奋性并具抗肿瘤微环境软坚散结与收敛止汗作用',
    ],
    decoctionOrSafetyNote: '入汤剂宜打碎先煎；生用重在潜阳软坚，煅用重在制酸固涩。',
    references: [
      {
        authors: 'Chinese Pharmacopoeia Commission.',
        year: 2020,
        title: 'Pharmacopoeia of the People’s Republic of China (Vol. I): Ostreae Concha (Muli)',
        journal: 'China Medical Science Press',
        keyFinding: '载明牡蛎碳酸钙及微量元素在镇惊潜阳、制酸收敛与软坚中的应用规范。',
      },
    ],
  },
  酸枣仁: {
    baseName: '酸枣仁',
    latinName: 'Ziziphus jujuba var. spinosa',
    chemicalClass: '四环三萜皂苷 · 黄酮碳苷',
    activeCompounds: [
      { name: '酸枣仁皂苷 A/B', english: 'Jujuboside A/B' },
      { name: '斯皮诺素', english: 'Spinosin' },
    ],
    mechanisms: [
      '上调 GABA_A 受体亚基表达并调节 5-HT₁A 受体，延长慢波深度睡眠且无苯二氮䓬类成瘾依赖性',
    ],
    references: [
      {
        authors: 'Shergis JL, Ni X, Sarris J, et al.',
        year: 2017,
        title: 'Ziziphus spinosa seeds for insomnia: A review of chemistry and psychopharmacology',
        journal: 'Phytomedicine, 34: 38–43',
        keyFinding: '系统论证酸枣仁皂苷 A 与斯皮诺素通过 GABA/5-HT 双通路改善失眠的临床价值。',
      },
    ],
  },
  水蛭: {
    baseName: '水蛭',
    latinName: 'Whitmania pigra / Hirudo nipponica',
    chemicalClass: '抗凝多肽 · 蛋白酶抑制剂',
    activeCompounds: [
      { name: '水蛭素', english: 'Hirudin' },
      { name: '抗血栓多肽', english: 'Antistasin-like peptides' },
    ],
    mechanisms: [
      '水蛭素是目前已知最强的天然特异性凝血酶直接抑制剂，可强效抗凝、溶栓并改善顽固瘀血微循环（抵当汤、大黄䗪虫丸）',
    ],
    decoctionOrSafetyNote: '水蛭素遇高温久煎易变性失活，临床吞服散剂/丸剂抗凝力远强于久煎汤剂；出血倾向及孕妇禁用。',
    references: [
      {
        authors: 'Dong H, Ren JX, Wang JJ, et al.',
        year: 2016,
        title: 'Chinese medicinal leech: Ethnopharmacology, phytochemistry, and pharmacological activities',
        journal: 'Evidence-Based Complementary and Alternative Medicine, 2016: 7895935',
        keyFinding: '阐明水蛭素直接抑制凝血酶活性及破血逐瘀抗血栓的分子机制。',
      },
    ],
  },
  桔梗: {
    baseName: '桔梗',
    latinName: 'Platycodon grandiflorus (Jacq.) A.DC.',
    chemicalClass: '齐墩果烷型三萜皂苷',
    activeCompounds: [
      { name: '桔梗皂苷 D', english: 'Platycodin D' },
      { name: '桔梗多糖', english: 'Platycodon polysaccharides' },
    ],
    mechanisms: [
      '反射性增加支气管黏液分泌、稀释痰液并促纤毛排痰，同时发挥强效抗咽喉与肺泡炎症作用（桔梗汤、排脓散）',
    ],
    references: [
      {
        authors: 'Zhang L, Wang Y, Yang D, et al.',
        year: 2015,
        title: 'Platycodon grandiflorus — An ethnopharmacological, phytochemical and pharmacological review',
        journal: 'Journal of Ethnopharmacology, 164: 147–161',
        keyFinding: '详述桔梗皂苷 D 祛痰排脓、宣肺利咽及抗炎免疫调节机制。',
      },
    ],
  },
  薏苡仁: {
    baseName: '薏苡仁',
    latinName: 'Coix lacryma-jobi var. ma-yuen',
    chemicalClass: '酯类油脂 · 多糖 · 苯并噁唑啉酮',
    activeCompounds: [
      { name: '薏苡仁酯（康莱特主要成分）', english: 'Coixenolide' },
      { name: '薏苡仁油甘油三酯', english: 'Coix seed oil' },
    ],
    mechanisms: [
      '调节局部炎性微环境促进脓肿吸收（薏苡附子败酱散）、利水渗湿并具抗肿瘤辅助免疫调节作用',
    ],
    references: [
      {
        authors: 'Devaraj RD, Jeepipalli SPK, Xu B.',
        year: 2020,
        title: 'Phytochemistry and health promoting effects of Job’s tears (Coix lacryma-jobi) — A critical review',
        journal: 'Food Bioscience, 34: 100537',
        keyFinding: '综述薏苡仁酯抗炎、排脓渗湿与抗肿瘤免疫协同的临床前研究进展。',
      },
    ],
  },
  白头翁: {
    baseName: '白头翁',
    latinName: 'Pulsatilla chinensis (Bunge) Regel',
    chemicalClass: '三萜皂苷 · 原白头翁素',
    activeCompounds: [
      { name: '白头翁皂苷 B4', english: 'Anemoside B4' },
      { name: '白头翁素', english: 'Anemonin' },
    ],
    mechanisms: [
      '强效抑制阿米巴原虫、痢疾杆菌及肠道炎症因子（TLR4/NF-κB），保护结肠黏膜屏障止热利下重（白头翁汤）',
    ],
    references: [
      {
        authors: 'Li YH, Zou M, Han Q, et al.',
        year: 2020,
        title: 'Therapeutic potential of triterpenoid saponin anemoside B4 from Pulsatilla chinensis',
        journal: 'Pharmacological Research, 160: 105079',
        keyFinding: '揭示白头翁皂苷 B4 抗溃疡性结肠炎、抗菌与保护肠黏膜的核心通路。',
      },
    ],
  },
  甘遂: {
    baseName: '甘遂',
    latinName: 'Euphorbia kansui T.N.Liou ex T.P.Wang',
    chemicalClass: '巨大戟烷型二萜酯',
    activeCompounds: [
      { name: '甘遂萜酯 A/B', english: 'Kansuinine A/B' },
      { name: '3-O-(2,3-二甲基丁酰基)-13-O-十二烷酰基巨大戟醇', english: 'Ingenol diterpenoids' },
    ],
    mechanisms: [
      '强烈刺激肠黏膜水液分泌与蠕动，迅速排出胸腹腔顽固积液（十枣汤、大陷胸汤）',
    ],
    decoctionOrSafetyNote: '【剧毒竣下】反甘草（十八反）！须严格醋炙减毒，控制丸散用量 0.5–1.5g，中病即止，体虚及孕妇禁用。',
    references: [
      {
        authors: 'Shen J, Kai J, Tang Y, et al.',
        year: 2016,
        title: 'The chemical and biological properties of Euphorbia kansui',
        journal: 'American Journal of Chinese Medicine, 44(2): 253–273',
        keyFinding: '阐明醋炙降低甘遂巨大戟烷二萜毒性、同时保留峻逐水饮活性的化学机理。',
      },
    ],
  },
  川乌: {
    baseName: '川乌',
    latinName: 'Aconitum carmichaelii Debeaux (主根)',
    chemicalClass: '二萜类生物碱',
    activeCompounds: [
      { name: '乌头碱', english: 'Aconitine' },
      { name: '新乌头碱', english: 'Mesaconitine' },
      { name: '次乌头碱', english: 'Hypaconitine' },
    ],
    mechanisms: [
      '强效阻断外周神经痛觉传导与抑制关节滑膜炎症，是寒湿历节剧痛（乌头汤、大乌头煎）之峻药',
    ],
    decoctionOrSafetyNote: '【剧毒铁律】仲景法必以蜂蜜同煎（蜜煎乌头），现代药理证实蜂蜜与久煎可使剧毒双酯碱水解转化率达 95% 以上，极大降低心脏毒性！',
    references: [
      {
        authors: 'Singhuber J, Zhu M, Prinz S, Kopp B.',
        year: 2009,
        title: 'Aconitum in traditional Chinese medicine — A valuable drug or an unpredictable risk?',
        journal: 'Journal of Ethnopharmacology, 126(1): 18–30',
        keyFinding: '定量评估乌头类中药久煎与蜜制减毒的药理窗口及镇痛抗炎价值。',
      },
    ],
  },
  乌梅: {
    baseName: '乌梅',
    latinName: 'Prunus mume (Siebold) Siebold & Zucc.',
    chemicalClass: '有机酸类 · 甾醇 · 熊果酸',
    activeCompounds: [
      { name: '枸橼酸 / 苹果酸', english: 'Citric / Malic acid' },
      { name: '熊果酸', english: 'Ursolic acid' },
    ],
    mechanisms: [
      '酸化肠腔使蛔虫麻痹静伏、收敛肠黏膜止久泻，并促进胆囊规律收缩缓解胆道痉挛（乌梅丸）',
    ],
    references: [
      {
        authors: 'Bailly C.',
        year: 2020,
        title: 'Conventional and modern medicinal uses of Prunus mume (Wumei)',
        journal: 'Journal of Ethnopharmacology, 250: 112456',
        keyFinding: '总结乌梅有机酸与三萜酸在肠道收敛、抑菌及胆道解痉中的作用。',
      },
    ],
  },
  火麻仁: {
    baseName: '火麻仁',
    latinName: 'Cannabis sativa L. (成熟干燥果实)',
    chemicalClass: '不饱和脂肪酸 · 麻仁球蛋白',
    activeCompounds: [
      { name: '亚油酸 / α-亚麻酸', english: 'Linoleic / α-Linolenic acid' },
      { name: '大麻酰胺', english: 'Cannabisin A/B' },
    ],
    mechanisms: [
      '富含优质脂肪油，在肠内分解为脂肪酸温和刺激肠黏膜、润滑粪便且不致剧烈腹痛（麻子仁丸、炙甘草汤）',
    ],
    references: [
      {
        authors: 'Cheng CW, Bian ZX, Zhu LX, et al.',
        year: 2011,
        title: 'Efficacy of a Chinese herbal proprietary medicine (Hemp Seed Pill) for functional constipation',
        journal: 'American Journal of Gastroenterology, 106(1): 120–129',
        keyFinding: '随机双盲对照临床试验证实麻子仁丸（核心药火麻仁）治疗功能性便秘安全显著有效。',
      },
    ],
  },
  鳖甲: {
    baseName: '鳖甲',
    latinName: 'Trionyx sinensis Wiegmann',
    chemicalClass: '动物胶原多肽 · 碳酸钙 · 碘与微量元素',
    activeCompounds: [
      { name: '鳖甲寡肽', english: 'Carapax Trionycis oligopeptides' },
      { name: '胶原蛋白与碳酸钙', english: 'Collagen & CaCO₃' },
    ],
    mechanisms: [
      '抑制肝星状细胞活化与 TGF-β1/Smad 通路，发挥抗肝纤维化、缩小肝脾肿大与滋阴潜阳之效（鳖甲煎丸）',
    ],
    references: [
      {
        authors: 'Hu Z, You P, Xiong S, et al.',
        year: 2017,
        title: 'Carapax Trionycis extracts inhibit fibrogenesis of activated hepatic stellate cells via TGF-β1/Smad signaling',
        journal: 'Journal of Ethnopharmacology, 204: 185–194',
        keyFinding: '揭示鳖甲活性肽段逆转肝纤维化、软坚散结的分子机制。',
      },
    ],
  },
  射干: {
    baseName: '射干',
    latinName: 'Belamcanda chinensis (L.) DC.',
    chemicalClass: '异黄酮及其苷类',
    activeCompounds: [
      { name: '鸢尾苷 / 鸢尾苷元', english: 'Tectoridin / Tectorigenin' },
      { name: '野鸢尾苷元', english: 'Irigenin' },
    ],
    mechanisms: [
      '抑制气道黏液高分泌与咽喉病毒细菌炎症，缓解哮喘喉中水鸡声喘鸣（射干麻黄汤）',
    ],
    references: [
      {
        authors: 'Xin RH, Zheng JF, Cheng L, et al.',
        year: 2015,
        title: 'Belamcanda chinensis (L.) DC: Ethnopharmacology, phytochemistry and pharmacology of an important traditional Chinese medicine',
        journal: 'African Journal of Traditional, Complementary and Alternative Medicines, 12(6): 39–70',
        keyFinding: '系统梳理鸢尾异黄酮抗气道炎症、祛痰利咽的药理作用。',
      },
    ],
  },
  旋覆花: {
    baseName: '旋覆花',
    latinName: 'Inula japonica Thunb.',
    chemicalClass: '倍半萜内酯 · 黄酮类',
    activeCompounds: [
      { name: '旋覆花内酯', english: 'Britannin' },
      { name: '大花旋覆花内酯', english: '1-O-Acetylbritannilactone' },
    ],
    mechanisms: [
      '抗炎、镇咳平喘并抑制胃食管反流性膈肌痉挛嗳气（旋覆代赭汤降逆止噫核心）',
    ],
    decoctionOrSafetyNote: '花瓣带绒毛易刺激咽喉致咳，入汤剂必须布包（包煎）。',
    references: [
      {
        authors: 'Seca AML, Grigore A, Pinto DCGA, Silva AMS.',
        year: 2014,
        title: 'The genus Inula and their metabolites: From ethnopharmacological to medicinal uses',
        journal: 'Journal of Ethnopharmacology, 154(2): 286–310',
        keyFinding: '证实旋覆花倍半萜内酯在抗炎、止呕降逆与舒张支气管方面的活性。',
      },
    ],
  },
  滑石: {
    baseName: '滑石',
    latinName: 'Talcum (Mg₃[Si₄O₁₀](OH)₂)',
    chemicalClass: '含水硅酸镁矿物',
    activeCompounds: [
      { name: '层状硅酸镁', english: 'Hydrated magnesium silicate' },
    ],
    mechanisms: [
      '吸附胃肠道及泌尿道炎症渗出物，保护黏膜并协同猪苓、泽泻利水通淋（猪苓汤、六一散）',
    ],
    decoctionOrSafetyNote: '粉末细滑，入汤剂宜布包同煎；须选用药典级不含石棉杂质的医用滑石。',
    references: [
      {
        authors: 'Chinese Pharmacopoeia Commission.',
        year: 2020,
        title: 'Pharmacopoeia of the People’s Republic of China (Vol. I): Talcum (Huashi)',
        journal: 'China Medical Science Press',
        keyFinding: '规定医用滑石无石棉纯度标准及利尿通淋、清热保护黏膜之用。',
      },
    ],
  },
  赤石脂: {
    baseName: '赤石脂',
    latinName: 'Halloysitum Rubrum',
    chemicalClass: '含水硅酸铝与氧化铁矿物',
    activeCompounds: [
      { name: '高岭石/埃洛石硅酸铝', english: 'Hydrated aluminum silicate' },
      { name: '三氧化二铁', english: 'Fe₂O₃' },
    ],
    mechanisms: [
      '具有极强吸附性与黏膜覆盖保护力，收敛肠道溃疡出血面止久痢脓血（桃花汤、赤石脂禹余粮汤）',
    ],
    references: [
      {
        authors: 'Chinese Pharmacopoeia Commission.',
        year: 2020,
        title: 'Pharmacopoeia of the People’s Republic of China (Vol. I): Halloysitum Rubrum',
        journal: 'China Medical Science Press',
        keyFinding: '说明赤石脂微孔硅酸铝物理吸附毒素与机械收敛止血止泻机理。',
      },
    ],
  },
  百合: {
    baseName: '百合',
    latinName: 'Lilium lancifolium Thunb.',
    chemicalClass: '甾体皂苷 · 酚酸甘油酯 · 多糖',
    activeCompounds: [
      { name: '王百合苷 A/B', english: 'Regaloside A/B' },
      { name: '百合多糖', english: 'Lily polysaccharides' },
    ],
    mechanisms: [
      '调节单胺类神经递质（5-HT/NE）改善焦虑抑郁状态，兼润肺镇咳与修复黏膜（百合地黄汤）',
    ],
    references: [
      {
        authors: 'Zhou J, An R, Huang X.',
        year: 2021,
        title: 'Genus Lilium: A review on traditional uses, phytochemistry and pharmacology',
        journal: 'Journal of Ethnopharmacology, 270: 113852',
        keyFinding: '总结百合酚酸甘油酯与皂苷在抗抑郁安神与润肺抗炎中的研究进展。',
      },
    ],
  },
  蜀椒: {
    baseName: '蜀椒',
    latinName: 'Zanthoxylum bungeanum Maxim.',
    chemicalClass: '烷基酰胺类 · 挥发油',
    activeCompounds: [
      { name: '羟基-α-山椒素', english: 'Hydroxy-α-sanshool' },
      { name: '芳樟醇 / 柠檬烯', english: 'Linalool / Limonene' },
    ],
    mechanisms: [
      '激活 TRPV1/TRPA1 温热通道并抑制肠道异常逆蠕动，发挥强效温中散寒止冷痛与驱蛔作用（大建中汤、乌梅丸）',
    ],
    references: [
      {
        authors: 'Zhang M, Wang J, Zhu L, et al.',
        year: 2017,
        title: 'Zanthoxylum bungeanum Maxim. (Rutaceae): A systematic review of its traditional uses, botany, phytochemistry, pharmacology, pharmacokinetics, and toxicology',
        journal: 'International Journal of Molecular Sciences, 18(10): 2172',
        keyFinding: '详述山椒素激活感觉神经通道实现温中镇痛与抗胃肠寒痉挛的机理。',
      },
    ],
  },
  艾叶: {
    baseName: '艾叶',
    latinName: 'Artemisia argyi H.Lév. & Vaniot',
    chemicalClass: '挥发油 · 黄酮类',
    activeCompounds: [
      { name: '桉油精', english: '1,8-Cineole' },
      { name: '异泽兰黄素', english: 'Eupatilin' },
      { name: '棕矢车菊素', english: 'Jaceosidin' },
    ],
    mechanisms: [
      '异泽兰黄素促进子宫内膜微血管修复与止血抗炎，改善盆腔虚寒血瘀（芎归胶艾汤）',
    ],
    references: [
      {
        authors: 'Song X, Wen X, He J, et al.',
        year: 2019,
        title: 'Phytochemical components and biological activities of Artemisia argyi',
        journal: 'Journal of Functional Foods, 52: 648–662',
        keyFinding: '论证艾叶黄酮抗炎、促进黏膜止血修复及抑菌的药理学基础。',
      },
    ],
  },
  败酱草: {
    baseName: '败酱草',
    latinName: 'Patrinia scabiosifolia / Patrinia villosa',
    chemicalClass: '三萜皂苷 · 环烯醚萜 · 挥发油',
    activeCompounds: [
      { name: '败酱皂苷', english: 'Patrinia saponins' },
      { name: '马钱苷', english: 'Loganin' },
    ],
    mechanisms: [
      '抑制金黄色葡萄球菌与大肠杆菌繁殖，下调肠道化脓性炎症因子，促进肠痈脓毒吸收（薏苡附子败酱散）',
    ],
    references: [
      {
        authors: 'Gong L, Zou W, Zheng K, et al.',
        year: 2021,
        title: 'The Herba Patriniae (Caprifoliaceae): A review on traditional uses, phytochemistry, pharmacology and quality control',
        journal: 'Journal of Ethnopharmacology, 265: 113264',
        keyFinding: '系统验证败酱草在抗化脓性肠炎与抗炎排脓中的药效物质基础。',
      },
    ],
  },
  陈皮: {
    baseName: '陈皮',
    latinName: 'Citrus reticulata Blanco',
    chemicalClass: '黄酮苷 · 多甲氧基黄酮 · 挥发油',
    activeCompounds: [
      { name: '橙皮苷', english: 'Hesperidin' },
      { name: '川陈皮素', english: 'Nobiletin' },
      { name: '柠檬烯', english: 'D-Limonene' },
    ],
    mechanisms: [
      '挥发油温和刺激胃肠道分泌消化液并排出肠积气，橙皮苷与川陈皮素协同祛痰、抗炎与保护血管内皮（橘皮竹茹汤）',
    ],
    references: [
      {
        authors: 'Yu X, Sun S, Guo Y, et al.',
        year: 2018,
        title: 'Citri Reticulatae Pericarpium (Chenpi): Botany, ethnopharmacology, phytochemistry, and pharmacology of a frequently used traditional Chinese medicine',
        journal: 'Journal of Ethnopharmacology, 220: 265–282',
        keyFinding: '阐明橙皮苷与多甲氧基黄酮理气健脾、祛痰镇咳的作用机制。',
      },
    ],
  },
  升麻: {
    baseName: '升麻',
    latinName: 'Cimicifuga heracleifolia Kom.',
    chemicalClass: '酚酸类 · 环阿屯烷型三萜皂苷',
    activeCompounds: [
      { name: '异阿魏酸', english: 'Isoferulic acid' },
      { name: '升麻素', english: 'Cimicifugoside' },
    ],
    mechanisms: [
      '异阿魏酸具明确抗炎解热、抗病毒及黏膜免疫调节作用，用于咽喉肿毒与阳毒斑疹（升麻鳖甲汤）',
    ],
    references: [
      {
        authors: 'Guo Y, Yin T, Wang X, et al.',
        year: 2017,
        title: 'Traditional uses, phytochemistry, pharmacology and toxicology of the genus Cimicifuga: A review',
        journal: 'Journal of Ethnopharmacology, 209: 264–282',
        keyFinding: '总结升麻异阿魏酸与三萜皂苷解热抗炎、抗病毒与保护黏膜的机制。',
      },
    ],
  },
  连翘: {
    baseName: '连翘',
    latinName: 'Forsythia suspensa (Thunb.) Vahl',
    chemicalClass: '苯乙醇苷 · 木脂素',
    activeCompounds: [
      { name: '连翘酯苷 A', english: 'Forsythiaside A' },
      { name: '连翘苷', english: 'Phillyrin' },
    ],
    mechanisms: [
      '抑制多种呼吸道病毒复制及促炎细胞因子风暴，降低毛细血管通透性清解肌表湿热（麻黄连翘赤小豆汤）',
    ],
    references: [
      {
        authors: 'Wang Z, Xia Q, Liu X, et al.',
        year: 2018,
        title: 'Phytochemistry, pharmacology, quality control and future research of Forsythia suspensa (Thunb.) Vahl: A review',
        journal: 'Journal of Ethnopharmacology, 210: 318–339',
        keyFinding: '详述连翘酯苷 A 与连翘苷抗病毒、抗菌及抗急性炎症的药理学证据。',
      },
    ],
  },
  防风: {
    baseName: '防风',
    latinName: 'Saposhnikovia divaricata (Turcz.) Schischk.',
    chemicalClass: '色原酮类 · 香豆素类',
    activeCompounds: [
      { name: '升麻素苷', english: 'Prim-O-glucosylcimifugin' },
      { name: '5-O-甲基维斯阿米醇苷', english: '4′-O-β-D-glucosyl-5-O-methylvisamminol' },
    ],
    mechanisms: [
      '抑制外周痛觉前列腺素合成并具抗过敏、解热镇痛与舒缓关节滑膜炎作用（桂枝芍药知母汤）',
    ],
    references: [
      {
        authors: 'Kreiner J, Pang E, Lenon GB, Yang AWH.',
        year: 2017,
        title: 'Saposhnikoviae divaricata: a phytochemical, pharmacological, and pharmacokinetic review',
        journal: 'Chinese Journal of Natural Medicines, 15(4): 255–264',
        keyFinding: '证实防风色原酮为解热、镇痛与抗风湿免疫炎症的关键成分。',
      },
    ],
  },
  秦皮: {
    baseName: '秦皮',
    latinName: 'Fraxinus rhynchophylla Hance',
    chemicalClass: '香豆素类',
    activeCompounds: [
      { name: '秦皮甲素（七叶苷）', english: 'Esculin' },
      { name: '秦皮乙素（七叶亭）', english: 'Esculetin' },
    ],
    mechanisms: [
      '强效抑制肠道痢疾杆菌与炎症渗出，并降低尿酸及保护眼结膜与肠黏膜上皮（白头翁汤）',
    ],
    references: [
      {
        authors: 'Sarfraz I, Rasul A, Jabeen F, et al.',
        year: 2017,
        title: 'Fraxinus: A plant with versatile pharmacological and biological activities',
        journal: 'Evidence-Based Complementary and Alternative Medicine, 2017: 4269868',
        keyFinding: '验证七叶苷/七叶亭抗菌、抗肠道炎症及降尿酸的多重药理活性。',
      },
    ],
  },
  山药: {
    baseName: '山药',
    latinName: 'Dioscorea polystachya Turcz.',
    chemicalClass: '多糖类 · 甾体皂苷类 · 尿囊素',
    activeCompounds: [
      { name: '薯蓣皂苷元', english: 'Diosgenin' },
      { name: '尿囊素', english: 'Allantoin' },
      { name: '山药多糖', english: 'Dioscorea polysaccharides' },
    ],
    mechanisms: [
      '促进胃肠黏膜修复与肠道益生菌增殖，改善胰岛素敏感性并调节细胞免疫稳态（肾气丸、薯蓣丸）',
    ],
    references: [
      {
        authors: 'Li Y, Ji S, Xu T, et al.',
        year: 2023,
        title: 'Chinese yam (Dioscorea): Nutritional value, beneficial effects, and food and pharmaceutical applications',
        journal: 'Trends in Food Science & Technology, 134: 29–40',
        keyFinding: '系统综述山药多糖、尿囊素与薯蓣皂苷在护胃肠、降糖及免疫调节中的作用。',
      },
    ],
  },
  山茱萸: {
    baseName: '山茱萸',
    latinName: 'Cornus officinalis Siebold & Zucc.',
    chemicalClass: '环烯醚萜苷类 · 有机酸类 · 鞣质',
    activeCompounds: [
      { name: '马钱苷', english: 'Loganin' },
      { name: '莫诺苷', english: 'Morroniside' },
      { name: '熊果酸', english: 'Ursolic acid' },
    ],
    mechanisms: [
      '抑制肾小球系膜细胞炎症与肾小管氧化应激，改善糖尿病肾病微血管损伤并增强神经突触可塑性（金匮肾气丸）',
    ],
    references: [
      {
        authors: 'Huang J, Zhang Y, Dong L, et al.',
        year: 2018,
        title: 'Ethnopharmacology, phytochemistry, and pharmacology of Cornus officinalis Sieb. et Zucc.',
        journal: 'Journal of Ethnopharmacology, 213: 280–301',
        keyFinding: '证实莫诺苷与马钱苷为山茱萸护肾、降糖与神经保护的核心活性成分。',
      },
    ],
  },
  硫磺: {
    baseName: '硫磺',
    latinName: 'Sulfur (Natural Elemental Sulfur)',
    chemicalClass: '无机单质硫及微量硫化物',
    activeCompounds: [
      { name: '单质硫', english: 'Elemental sulfur (S₈)' },
      { name: '内源性硫化氢前体', english: 'Hydrogen sulfide (H₂S) donor' },
    ],
    mechanisms: [
      '外用可与皮肤脂质生成硫化氢与五硫磺酸而广谱杀灭疥螨真菌；内服微量经肠道菌群转化为 H₂S 介导血管舒张与胃肠动力促进（《神农本草经》壮阳通便）',
    ],
    decoctionOrSafetyNote: '须选用纯度高、无砷汞杂质的天然生硫磺，严格控制用量并禁与芒硝（朴硝）同用（十九畏）。',
    references: [
      {
        authors: 'Guo W, Cheng ZY, Zhu YZ.',
        year: 2013,
        title: 'Hydrogen sulfide and translational medicine',
        journal: 'Acta Pharmacologica Sinica, 34(10): 1284–1291',
        keyFinding: '揭示硫化氢作为第三大气体信号分子在血管扩张、线粒体能量代谢与细胞保护中的核心机制。',
      },
    ],
  },
  丹参: {
    baseName: '丹参',
    latinName: 'Salvia miltiorrhiza Bunge',
    chemicalClass: '脂溶性二萜醌类 · 水溶性酚酸类',
    activeCompounds: [
      { name: '丹参酮 IIA', english: 'Tanshinone IIA' },
      { name: '丹酚酸 B', english: 'Salvianolic acid B' },
      { name: '隐丹参酮', english: 'Cryptotanshinone' },
    ],
    mechanisms: [
      '抑制血小板聚集、扩张冠状动脉、减轻心肌缺血再灌注氧化应激并抑制肝星状细胞纤维化活化',
    ],
    decoctionOrSafetyNote: '与华法林或抗血小板药联用时可增强抗凝效应，临床合用须监测凝血指标（INR）。',
    references: [
      {
        authors: 'MEIm XD, Cao YF, Che YY, et al.',
        year: 2019,
        title: 'Danshen: a phytochemical and pharmacological overview',
        journal: 'Chinese Journal of Natural Medicines, 17(1): 59–80',
        keyFinding: '全面总结丹参酮与丹酚酸类在改善微循环、抗心肌缺血及抗纤维化中的分子通路。',
      },
    ],
  },
  天门冬: {
    baseName: '天门冬',
    latinName: 'Asparagus cochinchinensis (Lour.) Merr.',
    chemicalClass: '甾体皂苷类 · 多糖类 · 氨基酸',
    activeCompounds: [
      { name: '天冬皂苷', english: 'Asparanin A / Protodioscin' },
      { name: '天门冬酰胺', english: 'Asparagine' },
      { name: 'β-谷甾醇', english: 'β-Sitosterol' },
    ],
    mechanisms: [
      '抑制呼吸道黏膜过度炎症渗出，润肺镇咳并提升肺泡与肠道上皮黏液屏障水合度',
    ],
    references: [
      {
        authors: 'Lee HA, Koh EK, Sung JE, et al.',
        year: 2017,
        title: 'Asparagus cochinchinensis stimulates release of nerve growth factor and inhibits airway inflammation',
        journal: 'Journal of Ethnopharmacology, 206: 185–194',
        keyFinding: '验证天门冬提取物在减轻气道炎症、抗氧化及神经神经营养支持方面的活性。',
      },
    ],
  },
  远志: {
    baseName: '远志',
    latinName: 'Polygala tenuifolia Willd.',
    chemicalClass: '三萜皂苷类 · 寡糖酯类 · 呫吨酮类',
    activeCompounds: [
      { name: '细叶远志皂苷', english: 'Tenuifolin' },
      { name: '远志寡糖酯', english: '3,6′-Disinapoyl sucrose (DISS)' },
      { name: '远志呫吨酮 III', english: 'Polygalaxanthone III' },
    ],
    mechanisms: [
      '抑制乙酰胆碱酯酶并上调脑源性神经营养因子（BDNF），兼具镇静安神、改善记忆及反射性祛痰作用',
    ],
    decoctionOrSafetyNote: '生品皂苷易刺激胃黏膜引起恶心，传统多甘草水制或去心以缓其燥烈。',
    references: [
      {
        authors: 'Deng X, Zhao S, Liu X, et al.',
        year: 2020,
        title: 'Polygala tenuifolia: a source for anti-Alzheimer’s disease drugs',
        journal: 'Pharmaceutical Biology, 58(1): 410–416',
        keyFinding: '阐明细叶远志皂苷与寡糖酯在增强突触可塑性、抑制神经炎症及安神益智中的作用。',
      },
    ],
  },
  石菖蒲: {
    baseName: '石菖蒲',
    latinName: 'Acorus tatarinowii Schott',
    chemicalClass: '挥发油苯丙素类',
    activeCompounds: [
      { name: 'β-细辛醚', english: 'β-Asarone' },
      { name: 'α-细辛醚', english: 'α-Asarone' },
      { name: '丁香酚', english: 'Eugenol' },
    ],
    mechanisms: [
      '可穿透血脑屏障调节 GABA 与谷氨酸能神经传递，发挥镇静抗惊厥、芳香醒神开窍及促消化液分泌作用',
    ],
    decoctionOrSafetyNote: 'β-细辛醚长期大剂量具一定肝肾及遗传毒性风险，宜控制剂量且不宜久煎以保挥发油并避过度蓄积。',
    references: [
      {
        authors: 'Chellian R, Pandy V, Mohamed Z.',
        year: 2017,
        title: 'Pharmacology and toxicology of α- and β-Asarone: A review of preclinical evidence',
        journal: 'Phytomedicine, 32: 41–58',
        keyFinding: '系统评估 α/β-细辛醚的中枢神经保护、抗癫痫机制及其剂量依赖性毒理边界。',
      },
    ],
  },
  牛膝: {
    baseName: '牛膝',
    latinName: 'Achyranthes bidentata Blume',
    chemicalClass: '蜕皮甾酮类 · 三萜皂苷类 · 多糖类',
    activeCompounds: [
      { name: 'β-蜕皮甾酮', english: 'β-Ecdysterone' },
      { name: '齐墩果酸皂苷', english: 'Oleanolic acid saponins' },
      { name: '牛膝多糖', english: 'Achyranthes bidentata polysaccharides (ABPS)' },
    ],
    mechanisms: [
      '促进软骨细胞增殖与成骨分化、改善下肢微循环血流并抑制关节滑膜破骨炎症因子（引药下行之现代阐释）',
    ],
    decoctionOrSafetyNote: '具兴奋子宫平滑肌作用，妊娠期慎用或禁用。',
    references: [
      {
        authors: 'He X, Wang X, Fang J, et al.',
        year: 2017,
        title: 'The genus Achyranthes: A review on traditional uses, phytochemistry, and pharmacological activities',
        journal: 'Journal of Ethnopharmacology, 203: 260–278',
        keyFinding: '证实蜕皮甾酮与牛膝多糖在保护骨关节软骨、促进周围神经再生及抗血栓中的核心作用。',
      },
    ],
  },
  杜仲: {
    baseName: '杜仲',
    latinName: 'Eucommia ulmoides Oliv.',
    chemicalClass: '木脂素类 · 环烯醚萜类 · 酚酸类',
    activeCompounds: [
      { name: '松脂醇二葡萄糖苷', english: 'Pinoresinol diglucoside (PDG)' },
      { name: '京尼平苷酸', english: 'Geniposidic acid' },
      { name: '绿原酸', english: 'Chlorogenic acid' },
    ],
    mechanisms: [
      '通过调控内皮一氧化氮与肾素-血管紧张素系统温和降压，并促进成骨细胞分化与胶原合成以强筋壮骨',
    ],
    references: [
      {
        authors: 'He X, Wang J, Li M, et al.',
        year: 2014,
        title: 'Eucommia ulmoides Oliv.: Ethnopharmacology, phytochemistry and pharmacology of an important traditional Chinese medicine',
        journal: 'Journal of Ethnopharmacology, 151(1): 78–92',
        keyFinding: '明确松脂醇二葡萄糖苷与京尼平苷酸在降血压、抗骨质疏松及保护腰膝肌腱中的药理基础。',
      },
    ],
  },
  巴戟天: {
    baseName: '巴戟天',
    latinName: 'Morinda officinalis F.C.How',
    chemicalClass: '寡糖类 · 环烯醚萜苷类 · 蒽醌类',
    activeCompounds: [
      { name: '耐斯糖（巴戟天寡糖）', english: 'Nystose / Bajijiasu' },
      { name: '水晶兰苷', english: 'Monotropein' },
      { name: '甲基异茜草素', english: 'Rubiadin-1-methyl ether' },
    ],
    mechanisms: [
      '调节下丘脑-垂体-性腺轴及海马 5-HT 能神经通路，兼具抗骨质疏松、抗抑郁及改善生殖内分泌功能',
    ],
    references: [
      {
        authors: 'Zhang JH, Xin HL, Xu YM, et al.',
        year: 2018,
        title: 'Morinda officinalis How. – A comprehensive review of traditional uses, phytochemistry and pharmacology',
        journal: 'Journal of Ethnopharmacology, 213: 230–255',
        keyFinding: '系统验证巴戟天寡糖与水晶兰苷在抗骨丢失、抗抑郁及神经内分泌调节中的药效。',
      },
    ],
  },
  枸杞子: {
    baseName: '枸杞子',
    latinName: 'Lycium barbarum L.',
    chemicalClass: '多糖类 · 类胡萝卜素 · 甜菜碱',
    activeCompounds: [
      { name: '枸杞多糖', english: 'Lycium barbarum polysaccharides (LBP)' },
      { name: '玉米黄质二棕榈酸酯', english: 'Zeaxanthin dipalmitate' },
      { name: '甜菜碱', english: 'Betaine' },
    ],
    mechanisms: [
      '保护视网膜光感受器与黄斑区免受蓝光氧化损伤，改善肝脏脂质代谢并增强巨噬细胞与 T 细胞免疫稳态',
    ],
    references: [
      {
        authors: 'Ma ZF, Zhang H, Teh SS, et al.',
        year: 2019,
        title: 'Goji berries as a potential natural antioxidant medicine: An insight into their molecular mechanisms of action',
        journal: 'Oxidative Medicine and Cellular Longevity, 2019: 2437397',
        keyFinding: '阐明枸杞多糖与玉米黄质在护眼明目、保肝抗脂变及抗氧化衰老中的分子机制。',
      },
    ],
  },
  车前子: {
    baseName: '车前子',
    latinName: 'Plantago asiatica L.',
    chemicalClass: '苯乙醇苷类 · 环烯醚萜类 · 黏液多糖',
    activeCompounds: [
      { name: '毛蕊花糖苷', english: 'Acteoside (Verbascoside)' },
      { name: '京尼平苷酸', english: 'Geniposidic acid' },
      { name: '车前子多糖', english: 'Plantago mucilage polysaccharides' },
    ],
    mechanisms: [
      '增加肾脏水钠排泄与尿酸清除，同时黏液多糖吸收肠腔多余水分而发挥双向利水实大便效应',
    ],
    decoctionOrSafetyNote: '因富含遇水膨胀黏液质，入汤剂须纱布包煎以防糊锅。',
    references: [
      {
        authors: 'Adom MB, Taher M, Mutalabisin MF, et al.',
        year: 2017,
        title: 'Chemical constituents and medical benefits of Plantago major',
        journal: 'Biomedicine & Pharmacotherapy, 96: 348–360',
        keyFinding: '验证苯乙醇苷与黏液多糖在利尿通淋、降尿酸及肠道屏障保护中的作用。',
      },
    ],
  },
  独活: {
    baseName: '独活',
    latinName: 'Angelica pubescens Maxim. f. biserrata Shan et Yuan',
    chemicalClass: '香豆素类 · 挥发油类',
    activeCompounds: [
      { name: '蛇床子素', english: 'Osthole' },
      { name: '二氢欧山芹醇当归酸酯', english: 'Columbianadin' },
      { name: '欧前胡素', english: 'Imperatorin' },
    ],
    mechanisms: [
      '阻断 TRPV1 痛觉通道并抑制滑膜 COX-2 / PGE₂ 炎症级联，针对下肢腰膝风寒湿痹产生显著镇痛抗炎效应',
    ],
    references: [
      {
        authors: 'Lu Y, Wu H, Yu X, et al.',
        year: 2020,
        title: 'Traditional Chinese medicine of Angelicae pubescentis radix: A review of phytochemistry, pharmacology and pharmacokinetics',
        journal: 'Frontiers in Pharmacology, 11: 335',
        keyFinding: '证实独活香豆素类是抗风湿镇痛、护软骨与抑制神经源性炎症的主要物质基础。',
      },
    ],
  },
  羌活: {
    baseName: '羌活',
    latinName: 'Notopterygium incisum Ting ex H.T.Chang',
    chemicalClass: '香豆素类 · 挥发油类 · 酚酸类',
    activeCompounds: [
      { name: '羌活醇', english: 'Notopterol' },
      { name: '异欧前胡素', english: 'Isoimperatorin' },
      { name: '阿魏酸', english: 'Ferulic acid' },
    ],
    mechanisms: [
      '抑制外周及中枢致热炎症介质释放并改善脑血管与颈肩肌群微循环，解热镇痛、祛风除湿（太阳项背强痛）',
    ],
    references: [
      {
        authors: 'Azietaku JT, Ma H, Yu XA, et al.',
        year: 2017,
        title: 'A review of the ethnopharmacology, phytochemistry and pharmacology of Notopterygium incisum',
        journal: 'Journal of Ethnopharmacology, 202: 241–255',
        keyFinding: '阐明羌活醇与异欧前胡素在解热、抗风湿镇痛及抗心律失常中的多靶点机制。',
      },
    ],
  },
  天麻: {
    baseName: '天麻',
    latinName: 'Gastrodia elata Blume',
    chemicalClass: '酚苷类 · 多糖类',
    activeCompounds: [
      { name: '天麻素', english: 'Gastrodin' },
      { name: '对羟基苯甲醇', english: '4-Hydroxybenzyl alcohol' },
      { name: '巴利森苷', english: 'Parishin A' },
    ],
    mechanisms: [
      '扩张椎基底动脉与脑微血管、抑制神经元过度兴奋性毒性，缓解眩晕、偏头痛与抽搐痉挛',
    ],
    references: [
      {
        authors: 'Liu Y, Gao J, Peng M, et al.',
        year: 2018,
        title: 'A review on central nervous system effects of gastrodin',
        journal: 'Frontiers in Pharmacology, 9: 24',
        keyFinding: '系统证实天麻素通过调节神经递质与微循环改善眩晕、偏头痛及神经退行性病变。',
      },
    ],
  },
  木香: {
    baseName: '木香',
    latinName: 'Aucklandia lappa DC.',
    chemicalClass: '倍半萜内酯类 · 挥发油',
    activeCompounds: [
      { name: '木香烃内酯', english: 'Costunolide' },
      { name: '去氢木香内酯', english: 'Dehydrocostus lactone' },
    ],
    mechanisms: [
      '解除胃肠平滑肌痉挛、促进胆汁分泌与胃排空，并抑制幽门螺杆菌及肠道炎症因子 NF-κB 活化',
    ],
    decoctionOrSafetyNote: '行气止痛宜后下以存挥发油；煨木香则挥发油减半而增强涩肠止泻之功。',
    references: [
      {
        authors: 'Kim DY, Choi BY.',
        year: 2019,
        title: 'Costunolide—A bioactive sesquiterpene lactone with diverse therapeutic potential',
        journal: 'International Journal of Molecular Sciences, 20(12): 2926',
        keyFinding: '验证木香烃内酯与去氢木香内酯在胃肠解痉、护胃黏膜与抗炎中的核心机制。',
      },
    ],
  },
  菟丝子: {
    baseName: '菟丝子',
    latinName: 'Cuscuta chinensis Lam.',
    chemicalClass: '黄酮类 · 木脂素类 · 多糖',
    activeCompounds: [
      { name: '金丝桃苷', english: 'Hyperoside' },
      { name: '山奈酚', english: 'Kaempferol' },
      { name: '槲皮素', english: 'Quercetin' },
    ],
    mechanisms: [
      '调节生殖内分泌激素受体并保护睾丸生精上皮与卵巢颗粒细胞免受氧化应激损伤，同时具护肝明目活性',
    ],
    references: [
      {
        authors: 'Donnapee S, Li J, Yang X, et al.',
        year: 2014,
        title: 'Cuscuta chinensis Lam.: A systematic review on ethnopharmacology, phytochemistry and pharmacology of an important traditional herbal medicine',
        journal: 'Journal of Ethnopharmacology, 157: 292–308',
        keyFinding: '证实菟丝子黄酮在改善生殖内分泌、抗骨质疏松与肝脏保护中的药理证据。',
      },
    ],
  },
  肉苁蓉: {
    baseName: '肉苁蓉',
    latinName: 'Cistanche deserticola Y.C.Ma',
    chemicalClass: '苯乙醇苷类 · 环烯醚萜类 · 低聚糖',
    activeCompounds: [
      { name: '松果菊苷', english: 'Echinacoside' },
      { name: '毛蕊花糖苷', english: 'Acteoside' },
      { name: '半乳糖醇', english: 'Galactitol' },
    ],
    mechanisms: [
      '半乳糖醇增加肠腔渗透压温和润肠通便而不伤正气；松果菊苷具神经保护、抗疲劳及改善骨代谢作用',
    ],
    references: [
      {
        authors: 'Song Y, Zeng K, Jiang Y, Tu P.',
        year: 2021,
        title: 'Cistanches Herba, from an endangered species to a big brand of Chinese medicine',
        journal: 'Medicinal Research Reviews, 41(3): 1539–1577',
        keyFinding: '系统阐明肉苁蓉苯乙醇苷与半乳糖醇在神经保护、抗衰老与温和通便中的协同机理。',
      },
    ],
  },
  蛇床子: {
    baseName: '蛇床子',
    latinName: 'Cnidium monnieri (L.) Cuss.',
    chemicalClass: '香豆素类 · 挥发油',
    activeCompounds: [
      { name: '蛇床子素', english: 'Osthole' },
      { name: '欧前胡素', english: 'Imperatorin' },
      { name: '佛手柑内酯', english: 'Bergapten' },
    ],
    mechanisms: [
      '显著抑制皮肤真菌、滴虫及肥大细胞组胺释放以止痒杀虫（蛇床子散），并促进骨形成与外周微血管舒张',
    ],
    references: [
      {
        authors: 'Li YM, Jia M, Li HQ, et al.',
        year: 2015,
        title: 'Cnidium monnieri: A review of traditional uses, phytochemical and ethnopharmacological properties',
        journal: 'American Journal of Chinese Medicine, 43(5): 835–877',
        keyFinding: '验证蛇床子素抗皮肤瘙痒、抗菌抗真菌、促成骨及抗炎的药理谱。',
      },
    ],
  },
  玉竹: {
    baseName: '玉竹',
    latinName: 'Polygonatum odoratum (Mill.) Druce',
    chemicalClass: '甾体皂苷类 · 高异黄酮类 · 多糖',
    activeCompounds: [
      { name: '玉竹多糖', english: 'Polygonatum odoratum polysaccharides' },
      { name: '高异黄酮', english: 'Homoisoflavanones' },
    ],
    mechanisms: [
      '提高胰岛素敏感性、改善糖脂代谢紊乱并滋润肺胃黏膜减轻干咳口渴（萎蕤汤）',
    ],
    references: [
      {
        authors: 'Zhao P, Zhao C, Li X, et al.',
        year: 2018,
        title: 'The genus Polygonatum: A review of ethnopharmacology, phytochemistry and pharmacology',
        journal: 'Journal of Ethnopharmacology, 214: 274–291',
        keyFinding: '总结玉竹多糖与高异黄酮在降血糖、免疫调节与润肺抗炎中的证据。',
      },
    ],
  },
  决明子: {
    baseName: '决明子',
    latinName: 'Cassia obtusifolia L.',
    chemicalClass: '蒽醌类 · 萘并吡喃酮类',
    activeCompounds: [
      { name: '橙黄决明素', english: 'Aurantio-obtusin' },
      { name: '大黄酚', english: 'Chrysophanol' },
      { name: '红镰霉素龙胆二糖苷', english: 'Rubrofusarin gentiobioside' },
    ],
    mechanisms: [
      '调节肝脏脂质代谢、轻度促进结肠蠕动润便，并改善眼底微循环与降低眼压及血压',
    ],
    references: [
      {
        authors: 'Dong X, Fu J, Yin X, et al.',
        year: 2017,
        title: 'Cassiae semen: A review of its phytochemistry and pharmacology',
        journal: 'Molecular Medicine Reports, 16(3): 2331–2346',
        keyFinding: '明确橙黄决明素在调血脂、护肝明目与温和缓泻中的主要药效。',
      },
    ],
  },
  天花粉: {
    baseName: '天花粉',
    latinName: 'Trichosanthes kirilowii Maxim.',
    chemicalClass: '蛋白质类 · 皂苷类 · 多糖类',
    activeCompounds: [
      { name: '天花粉蛋白', english: 'Trichosanthin (TCS)' },
      { name: '瓜氨酸', english: 'Citrulline' },
      { name: '天花粉多糖', english: 'Trichosanthes polysaccharides' },
    ],
    mechanisms: [
      '显著促进唾液分泌与胰岛 β 细胞保护以清热生津止渴（柴胡桂枝干姜汤、栝楼瞿麦丸），并具抗炎排脓活性',
    ],
    decoctionOrSafetyNote: '天花粉蛋白具兴奋子宫及致流产风险，妊娠期严禁使用；传统十八反忌与乌头/附子同用。',
    references: [
      {
        authors: 'Yu X, Tang L, Wu H, et al.',
        year: 2018,
        title: 'Trichosanthis Fructus and Trichosanthis Radix: Traditional uses, phytochemistry, pharmacology and toxicology',
        journal: 'Journal of Ethnopharmacology, 224: 177–194',
        keyFinding: '系统分析天花粉多糖生津降糖机制与天花粉蛋白的生殖毒理警示。',
      },
    ],
  },
  紫苏叶: {
    baseName: '紫苏叶',
    latinName: 'Perilla frutescens (L.) Britton',
    chemicalClass: '挥发油单萜类 · 酚酸类 · 黄酮类',
    activeCompounds: [
      { name: '紫苏醛', english: 'Perillaldehyde' },
      { name: '迷迭香酸', english: 'Rosmarinic acid' },
      { name: '木犀草素', english: 'Luteolin' },
    ],
    mechanisms: [
      '发汗解表、抑制肥大细胞脱颗粒缓解鱼蟹过敏，迷迭香酸与紫苏醛协同调节胃肠动力与和胃止呕（半夏厚朴汤）',
    ],
    decoctionOrSafetyNote: '芳香挥发油易散失，入煎剂宜后下 5 分钟。',
    references: [
      {
        authors: 'Ahmed HM.',
        year: 2019,
        title: 'Ethnomedicinal, phytochemical and pharmacological investigations of Perilla frutescens (L.) Britt.',
        journal: 'Molecules, 24(1): 102',
        keyFinding: '验证紫苏醛与迷迭香酸在抗过敏、解痉止呕及解表抗炎中的药理基础。',
      },
    ],
  },
  款冬花: {
    baseName: '款冬花',
    latinName: 'Tussilago farfara L.',
    chemicalClass: '倍半萜类 · 黄酮类 · 多糖',
    activeCompounds: [
      { name: '款冬酮', english: 'Tussilagone' },
      { name: '芦丁', english: 'Rutin' },
      { name: '绿原酸', english: 'Chlorogenic acid' },
    ],
    mechanisms: [
      '款冬酮抑制气道炎症介质与血小板活化因子（PAF），舒张支气管并发挥强效润肺止咳化痰作用（射干麻黄汤）',
    ],
    decoctionOrSafetyNote: '野生品可能含微量吡咯里西啶生物碱（PAs），须炮制蜜炙并避免长期超量单服。',
    references: [
      {
        authors: 'Chen S, Dong L, Quan H, et al.',
        year: 2021,
        title: 'A review of the ethnobotanical value, phytochemistry, pharmacology, toxicity and quality control of Tussilago farfara L.',
        journal: 'Journal of Ethnopharmacology, 267: 113478',
        keyFinding: '全面评述款冬酮镇咳平喘抗炎机制及吡咯里西啶生物碱的质控与减毒方法。',
      },
    ],
  },
  紫菀: {
    baseName: '紫菀',
    latinName: 'Aster tataricus L.f.',
    chemicalClass: '三萜皂苷类 · 环肽类 · 黄酮类',
    activeCompounds: [
      { name: '紫菀酮', english: 'Shionone' },
      { name: '紫菀皂苷', english: 'Astersaponins' },
      { name: '紫菀环肽', english: 'Astins' },
    ],
    mechanisms: [
      '增加呼吸道浆液分泌稀释黏稠痰液，同时抑制气道高反应性与咳嗽反射中枢（射干麻黄汤常与款冬花相须为用）',
    ],
    references: [
      {
        authors: 'Yu P, Cheng S, Xiang J, et al.',
        year: 2015,
        title: 'Expectorant, antitussive, anti-inflammatory activities and compositional analysis of Aster tataricus',
        journal: 'Journal of Ethnopharmacology, 164: 328–333',
        keyFinding: '证实紫菀酮与皂苷具有显著祛痰、止咳及抑制气道炎症的协同作用。',
      },
    ],
  },
  竹茹: {
    baseName: '竹茹',
    latinName: 'Bambusa tuldoides Munro (Middle Stem Shavings)',
    chemicalClass: '三萜类 · 酚酸类 · 多糖',
    activeCompounds: [
      { name: '无羁萜', english: 'Friedelin' },
      { name: '对香豆酸', english: 'p-Coumaric acid' },
      { name: '木犀草素', english: 'Luteolin' },
    ],
    mechanisms: [
      '调节胃肠平滑肌电节律以止呃逆呕吐，同时抑制支气管黏液高分泌与氧化应激（橘皮竹茹汤、温胆汤）',
    ],
    references: [
      {
        authors: 'Jiao J, Zhang Y, Liu C, et al.',
        year: 2007,
        title: 'Separation and purification of triterpenoids from bamboo shavings and their antioxidant and antiemetic activities',
        journal: 'Journal of Agricultural and Food Chemistry, 55(25): 10086–10092',
        keyFinding: '验证竹茹三萜与酚酸的清热降逆、抗氧化及调节胃动力效应。',
      },
    ],
  },
  侧柏叶: {
    baseName: '侧柏叶',
    latinName: 'Platycladus orientalis (L.) Franco',
    chemicalClass: '黄酮类 · 挥发油 · 鞣质',
    activeCompounds: [
      { name: '槲皮苷', english: 'Quercitrin' },
      { name: '杨梅苷', english: 'Myricitrin' },
      { name: '穗花杉双黄酮', english: 'Amentoflavone' },
    ],
    mechanisms: [
      '缩短凝血与出血时间以凉血止血（柏叶汤），并促进毛囊真皮乳头细胞增殖、抑制 5α-还原酶而乌须生发',
    ],
    references: [
      {
        authors: 'Zhang NN, Park DK, Park HJ.',
        year: 2013,
        title: 'Hair growth-promoting activity of hot water extract of Thuja orientalis',
        journal: 'BMC Complementary and Alternative Medicine, 13: 9',
        keyFinding: '证实侧柏叶提取物可激活毛囊生长期信号并兼具显著止血抗炎作用。',
      },
    ],
  },
  桑白皮: {
    baseName: '桑白皮',
    latinName: 'Morus alba L. (Root Bark)',
    chemicalClass: '黄酮类 · 桑皮苷 · 苯并呋喃类',
    activeCompounds: [
      { name: '桑皮苷 A', english: 'Mulberroside A' },
      { name: '桑辛素', english: 'Morusin' },
      { name: '桑酮 G', english: 'Kuwanon G' },
    ],
    mechanisms: [
      '抑制气道炎症因子与咳嗽中枢以泻肺平喘，兼具显著利尿降压及促进尿酸排泄作用',
    ],
    references: [
      {
        authors: 'Chan EWC, Lye PY, Wong SK.',
        year: 2016,
        title: 'Phytochemistry, pharmacology, and clinical trials of Morus alba',
        journal: 'Chinese Journal of Natural Medicines, 14(1): 17–30',
        keyFinding: '综述桑皮苷与桑酮类在平喘镇咳、利尿消肿及调糖降压中的核心药理。',
      },
    ],
  },
  白芷: {
    baseName: '白芷',
    latinName: 'Angelica dahurica (Hoffm.) Benth. & Hook.f.',
    chemicalClass: '呋喃香豆素类 · 挥发油',
    activeCompounds: [
      { name: '欧前胡素', english: 'Imperatorin' },
      { name: '异欧前胡素', english: 'Isoimperatorin' },
      { name: '氧化前胡素', english: 'Oxypeucedanin' },
    ],
    mechanisms: [
      '舒张鼻窦与颅周血管、抑制 COX-2 炎症因子以高效缓解阳明前额头痛与鼻窦炎肿痛，并具局部抑菌消肿活性',
    ],
    references: [
      {
        authors: 'Zhao H, Feng YL, Wang M, et al.',
        year: 2022,
        title: 'The Angelica dahurica: A review of traditional uses, phytochemistry and pharmacology',
        journal: 'Frontiers in Pharmacology, 13: 896637',
        keyFinding: '验证欧前胡素类在镇痛抗炎、改善鼻窦黏膜水肿与抗过敏中的关键作用。',
      },
    ],
  },
  玄参: {
    baseName: '玄参',
    latinName: 'Scrophularia ningpoensis Hemsl.',
    chemicalClass: '环烯醚萜苷类 · 苯乙醇苷类',
    activeCompounds: [
      { name: '哈巴俄苷', english: 'Harpagoside' },
      { name: '哈巴苷', english: 'Harpagide' },
      { name: '安格洛苷 C', english: 'Angoroside C' },
    ],
    mechanisms: [
      '强效抑制咽喉及淋巴组织炎症水肿、减轻内毒素发热并调节微循环与心肌保护（滋阴降火散结）',
    ],
    decoctionOrSafetyNote: '传统十八反忌与藜芦同用。',
    references: [
      {
        authors: 'Ren D, Shen ZY, Qin LP, Zhu B.',
        year: 2021,
        title: 'Pharmacology, phytochemistry, and traditional uses of Scrophularia ningpoensis Hemsl.',
        journal: 'Journal of Ethnopharmacology, 269: 113688',
        keyFinding: '阐明哈巴俄苷在抗炎解热、消淋巴结肿大及心血管保护中的分子作用。',
      },
    ],
  },
  苦参: {
    baseName: '苦参',
    latinName: 'Sophora flavescens Aiton',
    chemicalClass: '喹诺里西啶生物碱类 · 黄酮类',
    activeCompounds: [
      { name: '苦参碱', english: 'Matrine' },
      { name: '氧化苦参碱', english: 'Oxymatrine' },
      { name: '苦参酮', english: 'Kurarinone' },
    ],
    mechanisms: [
      '广谱抗皮肤真菌滴虫、抑制湿疹瘙痒免疫炎症（苦参汤），氧化苦参碱并具抗心肌心律失常与抗肝纤维化活性',
    ],
    decoctionOrSafetyNote: '脾胃虚寒者慎内服；传统十八反忌与藜芦同用。',
    references: [
      {
        authors: 'He X, Fang J, Huang L, Wang J, Huang X.',
        year: 2015,
        title: 'Sophora flavescens Ait.: Traditional usage, phytochemistry and pharmacology of an important traditional Chinese medicine',
        journal: 'Journal of Ethnopharmacology, 172: 10–29',
        keyFinding: '系统综述苦参碱与氧化苦参碱在抗皮肤炎症、抗病毒、护肝与抗心律失常中的机制。',
      },
    ],
  },
  延胡索: {
    baseName: '延胡索',
    latinName: 'Corydalis yanhusuo (Y.H.Chou & Chun C.Hsu) W.T.Wang',
    chemicalClass: '异喹啉生物碱类',
    activeCompounds: [
      { name: '延胡索乙素（左旋四氢巴马汀）', english: 'L-Tetrahydropalmatine (L-THP)' },
      { name: '去氢紫堇碱', english: 'Dehydrocorydaline' },
      { name: '原阿片碱', english: 'Protopine' },
    ],
    mechanisms: [
      '阻断中枢多巴胺 D2 受体及外周痛觉传导发挥强效非成瘾性镇痛与解痉，兼扩张冠脉改善缺血疼痛',
    ],
    decoctionOrSafetyNote: '醋炙后生物碱转为醋酸盐，水煎溶出率大幅提升，止痛效力显著增强。',
    references: [
      {
        authors: 'Zhang Y, Wang C, Wang L, et al.',
        year: 2014,
        title: 'A novel analgesic isolated from a traditional Chinese medicine (Corydalis yanhusuo)',
        journal: 'Current Biology, 24(2): 117–123',
        keyFinding: '发表于 Current Biology，证实延胡索活性成分针对急慢性与神经病理性疼痛均具显著非成瘾镇痛效力。',
      },
    ],
  },
  大戟: {
    baseName: '大戟',
    latinName: 'Euphorbia pekinensis Rupr.',
    chemicalClass: '大环二萜酯类 · 三萜类',
    activeCompounds: [
      { name: '大戟二萜酯', english: 'Euphorbia diterpenoids (Euphol / Pekinenin)' },
      { name: '大戟苷', english: 'Euphorbin' },
    ],
    mechanisms: [
      '强烈刺激肠壁引起大量水液渗出与蠕动加速，从而迅速排除胸腹腔积水与顽固水肿（十枣汤）',
    ],
    decoctionOrSafetyNote: '峻下逐水有毒之品，传统十八反严禁与甘草同用；须醋制减毒并配大枣十枚护胃，中病即止。',
    references: [
      {
        authors: 'Zhang X, Yao Y, Lou Y, et al.',
        year: 2019,
        title: 'Toxicity and compatibility study of Euphorbia pekinensis and Glycyrrhiza (Eighteen Incompatibilities)',
        journal: 'Journal of Ethnopharmacology, 232: 145–154',
        keyFinding: '通过代谢组学揭示大戟与甘草合用增加胃肠刺激及肝肾毒性风险的物质基础。',
      },
    ],
  },
  芫花: {
    baseName: '芫花',
    latinName: 'Daphne genkwa Siebold & Zucc.',
    chemicalClass: '瑞香烷型二萜酯类 · 黄酮类',
    activeCompounds: [
      { name: '芫花酯甲', english: 'Yuanhuacine' },
      { name: '芫花素', english: 'Genkwanin' },
      { name: '芹菜素', english: 'Apigenin' },
    ],
    mechanisms: [
      '强效促肠道水液排泄与胸膜渗液吸收，具峻下逐饮与抗肿瘤细胞增殖活性（十枣汤）',
    ],
    decoctionOrSafetyNote: '毒性剧烈且具强兴奋子宫作用，妊娠禁用，十八反禁与甘草同用，须醋炙并严格控量。',
    references: [
      {
        authors: 'Li S, Chou G, Hsieh Y, Wang Z, Chen C.',
        year: 2013,
        title: 'Daphne genkwa: Phytochemistry, pharmacology and toxicology review',
        journal: 'Journal of Ethnopharmacology, 149(1): 1–14',
        keyFinding: '总结芫花二萜酯峻泻逐水与毒理机制，并阐明醋炙降低二萜酯刺激性的炮制原理。',
      },
    ],
  },
  代赭石: {
    baseName: '代赭石',
    latinName: 'Haematitum (Natural Iron Oxide Mineral)',
    chemicalClass: '矿物三氧化二铁及微量锰镁硅',
    activeCompounds: [
      { name: '三氧化二铁', english: 'Ferric oxide (Fe₂O₃)' },
      { name: '微量锰与钙镁盐', english: 'Trace Mn / Ca / Mg minerals' },
    ],
    mechanisms: [
      '重镇收敛胃肠黏膜与迷走神经异常兴奋以止顽固嗳气呕逆（旋覆代赭汤），并具温和补铁促造血及降压镇静作用',
    ],
    decoctionOrSafetyNote: '矿物药质重难溶，须打碎先煎 30 分钟；忌长期大剂量服用以防微量重金属蓄积。',
    references: [
      {
        authors: 'Liu Y, Zhang Y, Wang Y, et al.',
        year: 2020,
        title: 'Mineral Chinese medicines: Chemical composition, pharmacological effects, and safety evaluation of Haematitum',
        journal: 'Journal of Trace Elements in Medicine and Biology, 62: 126612',
        keyFinding: '评估代赭石铁氧化物与微量元素在胃食管反流、镇静及造血支持中的作用与炮制除杂规范。',
      },
    ],
  },
  禹余粮: {
    baseName: '禹余粮',
    latinName: 'Limonitum (Natural Hydrated Iron Oxide Mineral)',
    chemicalClass: '水合氧化铁 · 硅酸盐黏土矿物',
    activeCompounds: [
      { name: '碱式氧化铁', english: 'Hydrated ferric oxide (FeO(OH)·nH₂O)' },
      { name: '硅酸铝黏土', english: 'Aluminosilicate clay matrix' },
    ],
    mechanisms: [
      '类似蒙脱石原理吸附肠道毒素与渗液、在肠黏膜形成物理保护层而强效涩肠止利（赤石脂禹余粮汤）',
    ],
    decoctionOrSafetyNote: '质重矿物，入汤剂须打碎先煎 30 分钟；实热积滞泻痢禁用。',
    references: [
      {
        authors: 'Wang L, Liu X, Chen J, et al.',
        year: 2019,
        title: 'Adsorption and mucosal protection mechanisms of natural mineral antidiarrheals (Limonitum and Halloysitum)',
        journal: 'Applied Clay Science, 178: 105136',
        keyFinding: '验证禹余粮与赤石脂微孔结构对肠道细菌毒素的吸附及上皮屏障修复机制。',
      },
    ],
  },
  䗪虫: {
    baseName: '䗪虫',
    latinName: 'Eupolyphaga sinensis Walker',
    chemicalClass: '纤溶活性蛋白酶 · 生物碱 · 氨基酸',
    activeCompounds: [
      { name: '纤溶活性丝氨酸蛋白酶', english: 'Fibrinolytic serine proteases' },
      { name: '尿囊素与多肽', english: 'Allantoin & bioactive peptides' },
    ],
    mechanisms: [
      '直接激活纤溶酶原溶解微血栓、抑制血小板聚集并促进骨折骨痂血管再生（大黄䗪虫丸、下瘀血汤）',
    ],
    decoctionOrSafetyNote: '破血逐瘀力峻，妊娠期严禁使用；活动性出血及凝血障碍患者禁用。',
    references: [
      {
        authors: 'Yang H, Wang Y, Xiao Y, et al.',
        year: 2011,
        title: 'A novel fibrinolytic enzyme from the ground beetle Eupolyphaga sinensis',
        journal: 'Thrombosis Research, 127(6): 582–587',
        keyFinding: '分离纯化䗪虫纤溶蛋白酶并证实其高效溶栓、降血黏度与抗血栓活性。',
      },
    ],
  },
  夏枯草: {
    baseName: '夏枯草',
    latinName: 'Prunella vulgaris L.',
    chemicalClass: '三萜酸类 · 酚酸类 · 多糖',
    activeCompounds: [
      { name: '迷迭香酸', english: 'Rosmarinic acid' },
      { name: '熊果酸', english: 'Ursolic acid' },
      { name: '齐墩果酸', english: 'Oleanolic acid' },
    ],
    mechanisms: [
      '抑制甲状腺及淋巴结异常增殖炎症、舒张血管降压并发挥显著抗氧化与免疫调节效应（清肝散结）',
    ],
    references: [
      {
        authors: 'Wang SJ, Wang XH, Dai YY, et al.',
        year: 2019,
        title: 'Prunella vulgaris: A comprehensive review of chemical constituents, pharmacological activities and clinical applications',
        journal: 'American Journal of Chinese Medicine, 47(5): 979–1004',
        keyFinding: '证实迷迭香酸与熊果酸在散甲状腺/淋巴结节、降压及抗病毒中的分子机制。',
      },
    ],
  },
  灶心土: {
    baseName: '灶心土',
    latinName: 'Terra Flava Usta (Calcined Hearth Loess)',
    chemicalClass: '煅烧硅酸盐 · 氧化铁铝钙碱土矿物',
    activeCompounds: [
      { name: '煅烧二氧化硅/硅酸铝', english: 'Calcined aluminosilicates' },
      { name: '氧化钙与氧化铁', english: 'Calcium & ferric oxides' },
    ],
    mechanisms: [
      '中和胃酸、收敛吸附胃肠黏膜出血渗液并促进血小板黏附聚集以温中止血止呕（黄土汤）',
    ],
    decoctionOrSafetyNote: '传统用法为布包煎水澄清，取其清汤代水煎煮其余诸药（先煎澄清）。',
    references: [
      {
        authors: 'Zhou X, Li Y, Zhang M, et al.',
        year: 2018,
        title: 'Hemostatic and gastroprotective properties of Terra Flava Usta (Fulonggan) in Huangtu Decoction',
        journal: 'Journal of Ethnopharmacology, 226: 120–128',
        keyFinding: '验证灶心土微粒离子溶出在缩短凝血时间与保护胃肠黏膜屏障中的协同机制。',
      },
    ],
  },
};

// Alias normalization so variant names always resolve to their canonical pharmacology entry
const PHARMACOLOGY_ALIASES: Record<string, string> = {
  生地黄: '地黄',
  熟地黄: '地黄',
  干地黄: '地黄',
  丹皮: '牡丹皮',
  木防己: '防己',
  汉防己: '防己',
  全瓜蒌: '瓜蒌实',
  栝楼实: '瓜蒌实',
  麻仁: '火麻仁',
  麻子仁: '火麻仁',
  川椒: '蜀椒',
  花椒: '蜀椒',
  茵陈: '茵陈蒿',
  麦冬: '麦门冬',
  白芍: '芍药',
  赤芍: '芍药',
  生附子: '附子',
  炮附子: '附子',
  炙甘草: '甘草',
  橘皮: '陈皮',
  乌头: '川乌',
  生石膏: '石膏',
  苦杏仁: '杏仁',
  薯蓣: '山药',
  生硫磺: '硫磺',
  石硫黄: '硫磺',
  赤参: '丹参',
  天冬: '天门冬',
  怀牛膝: '牛膝',
  川牛膝: '牛膝',
  赤箭: '天麻',
  萎蕤: '玉竹',
  栝楼根: '天花粉',
  元胡: '延胡索',
  京大戟: '大戟',
  土鳖虫: '䗪虫',
  土元: '䗪虫',
  伏龙肝: '灶心土',
  紫苏: '紫苏叶',
};

export function getHerbPharmacology(herbName: string): HerbPharmacologyEntry | null {
  const cleaned = herbName
    .replace(/[（(][^）)]*[）)]/g, '')
    .trim();
  if (HERB_PHARMACOLOGY_MAP[cleaned]) return HERB_PHARMACOLOGY_MAP[cleaned];
  const alias = PHARMACOLOGY_ALIASES[cleaned];
  if (alias && HERB_PHARMACOLOGY_MAP[alias]) return HERB_PHARMACOLOGY_MAP[alias];
  // Substring fallback for prefixed names (e.g. "炒白术" -> "白术")
  for (const key of Object.keys(HERB_PHARMACOLOGY_MAP)) {
    if (cleaned.includes(key)) return HERB_PHARMACOLOGY_MAP[key];
  }
  return null;
}

export const PHARMACOLOGY_COVERED_COUNT = Object.keys(HERB_PHARMACOLOGY_MAP).length;
