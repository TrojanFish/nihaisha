export interface DifferentialPivotRow {
  axis: string;
  distinctions: Record<string, string>;
}

export interface DifferentialDuelScenario {
  id: string;
  groupId: string;
  prompt: string;
  pulseOrSign: string;
  correctFormulaId: string;
  trapFormulaId: string;
  rationale: string;
  trapWarning: string;
  classicClause?: string;
}

export interface FormulaDifferentialGroup {
  id: string;
  numeral: string;
  title: string;
  subtitle: string;
  meridian: '太阳' | '阳明' | '少阳' | '太阴' | '少阴' | '厥阴' | '杂病';
  formulaIds: string[];
  summary: string;
  niDifferentiationMantra: string;
  pivotPoints: DifferentialPivotRow[];
  duelScenarios: DifferentialDuelScenario[];
}

export const FORMULA_DIFFERENTIAL_GROUPS: FormulaDifferentialGroup[] = [
  {
    id: 'diff-taiyang-surface',
    numeral: '壹',
    title: '太阳解表三纲：桂枝 · 麻黄 · 葛根',
    subtitle: '中风表虚 vs 伤寒表实 vs 项背强几几',
    meridian: '太阳',
    formulaIds: ['f-guizhi', 'f-mahuang', 'f-gegen'],
    summary:
      '太阳病初起三大主力方，一字之差决定发汗轻重。辨清有汗无汗、脉缓脉紧与项背拘急与否，便握住《伤寒论》第一道门户。',
    niDifferentiationMantra:
      '有汗脉浮缓，必用桂枝汤调和营卫；无汗脉浮紧、身痛骨节痛，非麻黄汤不能开腠理；若无汗而项背强几几，须用葛根汤升津解肌！',
    pivotPoints: [
      {
        axis: '汗出与恶风寒',
        distinctions: {
          'f-guizhi': '自汗出、恶风，皮肤微潮而不闭塞',
          'f-mahuang': '完全无汗、恶寒重，毛孔闭郁如束',
          'f-gegen': '无汗恶风，或太阳阳明合病自下利',
        },
      },
      {
        axis: '脉象特征',
        distinctions: {
          'f-guizhi': '脉浮而缓（松柔有胃气）',
          'f-mahuang': '脉浮而紧（如按绷紧绳索）',
          'f-gegen': '脉浮紧偏实，兼项背经输不利',
        },
      },
      {
        axis: '核心抓手证',
        distinctions: {
          'f-guizhi': '头痛发热、汗出恶风、鼻鸣干呕',
          'f-mahuang': '身痛腰痛骨节疼痛、无汗而喘',
          'f-gegen': '项背强几几（后颈僵直牵引背脊）',
        },
      },
      {
        axis: '误治戒律',
        distinctions: {
          'f-guizhi': '酒客、表实无汗者禁用，误投易致呕逆或表闭',
          'f-mahuang': '尺脉微、亡血、淋家、疮家、汗家禁用麻黄',
          'f-gegen': '若项背强而「有汗」者改用桂枝加葛根汤，勿妄投麻黄',
        },
      },
    ],
    duelScenarios: [
      {
        id: 'duel-ty-1',
        groupId: 'diff-taiyang-surface',
        prompt:
          '男，32岁，受风寒后发热头痛，全身肌肉及骨节剧痛如被杖击，畏寒盖厚被仍无丝毫汗出，并感微喘。',
        pulseOrSign: '脉浮紧有力，苔薄白，皮肤干涩无汗',
        correctFormulaId: 'f-mahuang',
        trapFormulaId: 'f-guizhi',
        rationale:
          '无汗、身痛骨节痛、脉浮紧而喘，为标准太阳伤寒表实证（寒束毛孔、肺气闭郁），必用麻黄汤峻发其汗。',
        trapWarning: '桂枝汤主治有汗表虚中风；若表实无汗误用桂枝，反助闭郁发热。',
        classicClause: '《伤寒论》第35条：太阳病，头痛发热，身疼腰痛，骨节疼痛，恶风，无汗而喘者，麻黄汤主之。',
      },
      {
        id: 'duel-ty-2',
        groupId: 'diff-taiyang-surface',
        prompt:
          '女，28岁，吹空调后低热恶风，后颈与肩背僵硬紧绷如板、转侧不利，皮肤干燥无汗，兼微恶寒。',
        pulseOrSign: '脉浮紧，项背强几几，无汗',
        correctFormulaId: 'f-gegen',
        trapFormulaId: 'f-mahuang',
        rationale:
          '无汗恶风本属麻黄证，然伴见「项背强几几」，乃太阳经脉津液输布受阻，葛根汤以桂枝麻黄合重用葛根升津舒筋。',
        trapWarning: '单用麻黄汤虽能发汗，却无葛根生津濡润太阳经输之力，项背僵强难解。',
        classicClause: '《伤寒论》第31条：太阳病，项背强几几，无汗恶风，葛根汤主之。',
      },
      {
        id: 'duel-ty-3',
        groupId: 'diff-taiyang-surface',
        prompt:
          '男，46岁，感冒二日，头痛发热，额颈与胸背微微自汗，最怕穿堂风，时有鼻鸣与轻微干呕，四肢并不酸痛。',
        pulseOrSign: '脉浮而缓，汗出沾衣，恶风明显',
        correctFormulaId: 'f-guizhi',
        trapFormulaId: 'f-gegen',
        rationale:
          '发热汗出恶风、脉浮缓、鼻鸣干呕，乃风邪伤卫、营弱卫强之太阳中风证，桂枝汤解肌调和营卫，服后啜热稀粥助微汗。',
        trapWarning: '已有自汗切忌见风寒便投含麻黄之葛根汤或麻黄汤，防大汗亡阳。',
        classicClause: '《伤寒论》第12条：太阳中风，阳浮而阴弱……啬啬恶寒，淅淅恶风，翕翕发热，鼻鸣干呕者，桂枝汤主之。',
      },
    ],
  },
  {
    id: 'diff-chengqi-trio',
    numeral: '贰',
    title: '阳明三承气：大承气 · 小承气 · 调胃承气',
    subtitle: '痞满燥实坚 vs 痞满实（无燥坚） vs 燥实微烦',
    meridian: '阳明',
    formulaIds: ['f-dachengqi', 'f-xiaochengqi', 'f-tiaoweichengqi'],
    summary:
      '阳明腑实通下三法：大黄攻实、芒硝软坚润燥、厚朴除满、枳实消痞。四药排列组合对应「痞、满、燥、实」轻重四级。',
    niDifferentiationMantra:
      '大承气四字俱全（痞满燥实、绕脐痛、潮热谵语）；小承气去芒硝，专治气滞痞满而燥屎未结硬（试探转矢气）；调胃承气去枳朴加甘草，缓下胃热燥实、蒸蒸发热心烦！',
    pivotPoints: [
      {
        axis: '四字抓手（痞满燥实）',
        distinctions: {
          'f-dachengqi': '痞、满、燥、实四证俱全，峻下急存阴',
          'f-xiaochengqi': '痞、满、实为主，无坚硬燥屎，轻下通气',
          'f-tiaoweichengqi': '燥、实、心烦为主，无明显腹满硬痛',
        },
      },
      {
        axis: '腹部按诊与大便',
        distinctions: {
          'f-dachengqi': '腹大满拒按、绕脐痛、日晡潮热、谵语或热结旁流',
          'f-xiaochengqi': '微烦腹满，大便初硬后溏，常作试探方观转矢气',
          'f-tiaoweichengqi': '腹不甚满、蒸蒸发热、心烦不眠或胃气不和',
        },
      },
      {
        axis: '方药加减关键',
        distinctions: {
          'f-dachengqi': '大黄 + 芒硝 + 厚朴 + 枳实（厚朴八两重用，先煮枳朴后下大黄）',
          'f-xiaochengqi': '大黄 + 厚朴（二两） + 枳实（去芒硝，三味同煎）',
          'f-tiaoweichengqi': '大黄 + 芒硝 + 炙甘草（去枳朴，缓和润燥清胃）',
        },
      },
      {
        axis: '脉象与试探法',
        distinctions: {
          'f-dachengqi': '脉沉实有力或迟而滑实，手足濈然汗出',
          'f-xiaochengqi': '脉滑而疾，服小承气转矢气者方可攻大承气',
          'f-tiaoweichengqi': '脉数实，苔黄燥，未见腹硬满拒按',
        },
      },
    ],
    duelScenarios: [
      {
        id: 'duel-cq-1',
        groupId: 'diff-chengqi-trio',
        prompt:
          '男，58岁，高热五日不退，每至下午三至五时热势加重（日晡潮热），神昏谵语，手足汗出，腹部胀满硬痛拒按，绕脐刺痛，已六日未解大便。',
        pulseOrSign: '脉沉实有力，舌苔老黄焦裂起刺',
        correctFormulaId: 'f-dachengqi',
        trapFormulaId: 'f-xiaochengqi',
        rationale:
          '日晡潮热、谵语、腹满硬痛拒按绕脐痛，痞满燥实四证俱备，非大承气汤重用厚朴、大黄配芒硝软坚峻下不足以急下存阴。',
        trapWarning: '小承气缺芒硝且厚朴量轻，无法软化已成顽固燥屎之阳明腑实重症。',
        classicClause: '《伤寒论》第212条：伤寒若吐、若下后不解，不大便五六日……日晡所发潮热，不恶寒，独语如见鬼状……大承气汤主之。',
      },
      {
        id: 'duel-cq-2',
        groupId: 'diff-chengqi-trio',
        prompt:
          '女，41岁，发汗后恶寒已罢，反觉全身蒸蒸发热、口干心烦、夜卧不安，大便干结三日未行，然按其腹部柔软并不胀满硬痛。',
        pulseOrSign: '脉滑数，苔黄干，腹软不拒按',
        correctFormulaId: 'f-tiaoweichengqi',
        trapFormulaId: 'f-dachengqi',
        rationale:
          '蒸蒸发热、心烦便秘而腹不硬满，属阳明胃热燥实而无痞满，当用调胃承气汤（大黄、芒硝、炙甘草）缓清胃热、润燥和胃。',
        trapWarning: '腹无硬满却误投含厚朴、枳实之大承气，徒耗中气而伤胃津。',
        classicClause: '《伤寒论》第248条：太阳病三日，发汗不解，蒸蒸发热者，属胃也，调胃承气汤主之。',
      },
      {
        id: 'duel-cq-3',
        groupId: 'diff-chengqi-trio',
        prompt:
          '男，50岁，阳明病不大便四日，腹部微胀闷、偶有微烦，疑似内有燥屎但未能确诊，拟先投轻剂试探肠腑是否转矢气。',
        pulseOrSign: '脉滑而疾，腹微满但未见硬块拒按',
        correctFormulaId: 'f-xiaochengqi',
        trapFormulaId: 'f-tiaoweichengqi',
        rationale:
          '阳明病欲辨燥屎已成与否，仲景立小承气汤为「投石问路」试探方：若服后转矢气则有燥屎可攻，不转矢气则初硬后溏不可峻攻。',
        trapWarning: '调胃承气无枳朴行气除满，不作转矢气试探用；腹微满滞气当选小承气。',
        classicClause: '《伤寒论》第209条：阳明病，潮热，大便微硬者，可与大承气汤；不硬者，不可与之。若不大便六七日，恐有燥屎，欲知之法，少与小承气汤。',
      },
    ],
  },
  {
    id: 'diff-shaoyang-chaihu',
    numeral: '叁',
    title: '少阳柴胡三阶：小柴胡 · 大柴胡 · 柴胡桂枝',
    subtitle: '纯少阳和解 vs 少阳阳明并病 vs 太阳少阳合病',
    meridian: '少阳',
    formulaIds: ['f-xiaochaihu', 'f-dachaihu', 'f-chaihu-guizhi'],
    summary:
      '柴胡剂核心在于和解少阳枢机（三焦淋巴与肝胆）。辨明是否兼见阳明里实（郁郁微烦、心下急）或太阳表证（支节烦疼、微恶寒），三方立判。',
    niDifferentiationMantra:
      '但见往来寒热、胸胁苦满、口苦咽干之一二即用小柴胡；若兼心下急、呕不止、大便秘结或热利，立刻升级大柴胡；若兼发热微恶寒、肢节烦痛，乃柴胡桂枝双解太少！',
    pivotPoints: [
      {
        axis: '病位层次',
        distinctions: {
          'f-xiaochaihu': '纯在少阳半表半里，正邪分争，中气偏虚',
          'f-dachaihu': '少阳兼阳明腑实（胆胃郁热实结）',
          'f-chaihu-guizhi': '太阳表证未罢 + 少阳枢机已郁（太少合病）',
        },
      },
      {
        axis: '腹诊与呕利',
        distinctions: {
          'f-xiaochaihu': '胸胁苦满、默默不欲饮食、心烦喜呕',
          'f-dachaihu': '心下急（上腹硬满挛急）、呕不止、郁郁微烦、大便秘或热利',
          'f-chaihu-guizhi': '心下支结（心下微撑胀）、微呕、肢节烦疼',
        },
      },
      {
        axis: '核心药味差',
        distinctions: {
          'f-xiaochaihu': '含人参、甘草、大枣补中托邪，绝不用大黄、枳实',
          'f-dachaihu': '去参草，加大黄、枳实、白芍通腑泄热止痛',
          'f-chaihu-guizhi': '小柴胡汤半量 + 桂枝汤半量合方双解',
        },
      },
      {
        axis: '经典临床延伸',
        distinctions: {
          'f-xiaochaihu': '外感迁延、淋巴肿、经期感冒热入血室',
          'f-dachaihu': '急性胆囊炎、胆石症绞痛、胰腺炎、高压实证',
          'f-chaihu-guizhi': '感冒兼关节酸痛胃胀、轻度胁痛伴表虚微汗',
        },
      },
    ],
    duelScenarios: [
      {
        id: 'duel-sy-1',
        groupId: 'diff-shaoyang-chaihu',
        prompt:
          '男，48岁，胆囊炎发作，往来寒热，右侧胁下及剑突下方硬满挛急拒按，呕吐苦水不止，心中郁郁烦躁，大便四日未解。',
        pulseOrSign: '脉弦实有力，苔黄厚，心下按之急痛',
        correctFormulaId: 'f-dachaihu',
        trapFormulaId: 'f-xiaochaihu',
        rationale:
          '呕不止、心下急、郁郁微烦伴大便秘结、脉弦实，乃少阳兼阳明腑实之典型大柴胡汤证，须去参草加枳实、大黄、白芍和解通腑。',
        trapWarning: '此时误用含人参、甘草的小柴胡汤，反增中焦实满，胆胃郁热难泄。',
        classicClause: '《伤寒论》第103条：太阳病，过经十余日，反二三下之……呕不止，心下急，郁郁微烦者，为未解也，与大柴胡汤下之则愈。',
      },
      {
        id: 'duel-sy-2',
        groupId: 'diff-shaoyang-chaihu',
        prompt:
          '女，37岁，外感六七日未愈，发热微恶寒，全身关节肢节烦痛，兼见轻微呕恶、心下部位似有物支结撑胀，偶感口苦。',
        pulseOrSign: '脉浮弦，微汗出，心下支结',
        correctFormulaId: 'f-chaihu-guizhi',
        trapFormulaId: 'f-xiaochaihu',
        rationale:
          '发热微恶寒、肢节烦疼属太阳桂枝证，微呕心下支结属少阳小柴胡证，太少合病正宜柴胡桂枝汤各半合方表里双解。',
        trapWarning: '单用小柴胡难清残余太阳肌表之肢节烦疼；单用桂枝汤又解不了少阳心下支结。',
        classicClause: '《伤寒论》第146条：伤寒六七日，发热微恶寒，支节烦疼，微呕，心下支结，外证未去者，柴胡桂枝汤主之。',
      },
      {
        id: 'duel-sy-3',
        groupId: 'diff-shaoyang-chaihu',
        prompt:
          '女，31岁，感冒五日后忽冷忽热，晨起口苦咽干目眩，食欲全无、情绪低落，偶发恶心，大便正常，无腹硬痛，亦无恶风身痛。',
        pulseOrSign: '脉弦细，舌淡红苔薄白',
        correctFormulaId: 'f-xiaochaihu',
        trapFormulaId: 'f-dachaihu',
        rationale:
          '标准少阳四大主证（往来寒热、胸胁苦满、默默不欲饮食、心烦喜呕）兼口苦咽干目眩，无阳明里实，小柴胡汤和解枢机、扶正达邪。',
        trapWarning: '大便正常且脉弦细无实，切忌妄投大柴胡汤苦寒攻下伤正。',
        classicClause: '《伤寒论》第96条：伤寒五六日中风，往来寒热，胸胁苦满，嘿嘿不欲饮食，心烦喜呕……小柴胡汤主之。',
      },
    ],
  },
  {
    id: 'diff-shaoyin-yang',
    numeral: '肆',
    title: '少阴厥阴温阳四峻：四逆 · 通脉四逆 · 真武 · 当归四逆',
    subtitle: '亡阳厥冷 vs 格阳危证 vs 阳虚水泛 vs 血虚寒厥',
    meridian: '少阴',
    formulaIds: ['f-sinian', 'f-tongmaisinian', 'f-zhenwu', 'f-danggui-sinian'],
    summary:
      '皆见四肢冰冷，然病机截然不同：四逆救心肾真阳，通脉救阴盛格阳，真武温肾化水饮，当归四逆养血温通四末。',
    niDifferentiationMantra:
      '下利清谷手足厥冷用四逆；面反赤、脉微欲绝为格阳急用通脉四逆；头晕心悸、身瞤动水肿用真武；单纯手足冰凉冻疮而无下利清谷，脉细欲绝乃血虚寒凝，当归四逆汤！',
    pivotPoints: [
      {
        axis: '核心病机',
        distinctions: {
          'f-sinian': '少阴心肾阳气衰微，阴寒内盛',
          'f-tongmaisinian': '少阴里寒至极，虚阳被逼格拒于外（真寒假热）',
          'f-zhenwu': '肾阳虚衰、水气泛滥（水凌心肺/清窍）',
          'f-danggui-sinian': '厥阴肝血不足，寒邪客于四末血脉',
        },
      },
      {
        axis: '大便与水饮表现',
        distinctions: {
          'f-sinian': '下利清谷（完谷不化）、小便清长',
          'f-tongmaisinian': '下利清谷极重，身反不恶寒、面色赤红',
          'f-zhenwu': '小便不利、头眩心悸、四肢沉重水肿或振振欲擗地',
          'f-danggui-sinian': '大便正常无下利清谷，主见冻疮、雷诺氏征、痛经',
        },
      },
      {
        axis: '脉象鉴别',
        distinctions: {
          'f-sinian': '脉沉微细',
          'f-tongmaisinian': '脉微欲绝（几近摸不到）',
          'f-zhenwu': '脉沉迟或沉弱',
          'f-danggui-sinian': '脉细欲绝（细如游丝，血虚脉道不充）',
        },
      },
      {
        axis: '药物组成差异',
        distinctions: {
          'f-sinian': '生附子 + 干姜（一两半） + 炙甘草',
          'f-tongmaisinian': '大附子 + 干姜加倍（三两） + 炙甘草（破格通脉）',
          'f-zhenwu': '炮附子 + 茯苓 + 白术 + 白芍 + 生姜（无干姜甘草）',
          'f-danggui-sinian': '桂枝汤去生姜 + 当归 + 细辛 + 通草（无附子干姜！）',
        },
      },
    ],
    duelScenarios: [
      {
        id: 'duel-syin-1',
        groupId: 'diff-shaoyin-yang',
        prompt:
          '女，26岁，常年手脚冰冷如冰块，入冬指端紫暗生冻疮，经期小腹冷痛，然胃口与大便皆正常，无腹泻完谷不化，亦无水肿眩晕。',
        pulseOrSign: '脉细欲绝，舌淡白，手足厥寒',
        correctFormulaId: 'f-danggui-sinian',
        trapFormulaId: 'f-sinian',
        rationale:
          '手足厥寒、脉细欲绝而无下利清谷，为血虚寒凝经脉之厥阴证，当归四逆汤养血通脉、温散末梢寒邪，根本无需附子干姜。',
        trapWarning: '四逆汤专救少阴真阳虚衰、下利清谷之危，血虚寒厥误投辛燥附子反耗阴血。',
        classicClause: '《伤寒论》第351条：手足厥寒，脉细欲绝者，当归四逆汤主之。',
      },
      {
        id: 'duel-syin-2',
        groupId: 'diff-shaoyin-yang',
        prompt:
          '男，67岁，久病阳虚，晨起头目剧烈眩晕如坐舟车，心下悸动，双下肢浮肿按之没指，小便量少不利，站立时肌肉颤动摇晃欲倒。',
        pulseOrSign: '脉沉迟弱，舌胖大淡白苔水滑',
        correctFormulaId: 'f-zhenwu',
        trapFormulaId: 'f-sinian',
        rationale:
          '头眩、心下悸、身瞤动振振欲擗地、小便不利水肿，为典型少阴阳虚水气上冲泛滥证，真武汤以附子温肾、苓术生姜利水、白芍敛阴。',
        trapWarning: '四逆汤有甘草守中而无茯苓、白术利水，难以迅捷排走泛滥之停水。',
        classicClause: '《伤寒论》第82条：太阳病发汗，汗出不解，其人仍发热，心下悸，头眩，身瞤动，振振欲擗地者，真武汤主之。',
      },
      {
        id: 'duel-syin-3',
        groupId: 'diff-shaoyin-yang',
        prompt:
          '男，74岁，重病暴泻完谷不化，四肢厥冷过肘膝，然其人反不盖被、双颧浮红如妆，气息微弱，切脉几近消失欲绝。',
        pulseOrSign: '脉微欲绝，里寒外热（戴阳格阳之象）',
        correctFormulaId: 'f-tongmaisinian',
        trapFormulaId: 'f-sinian',
        rationale:
          '下利清谷、里寒外热、身反不恶寒、面色赤、脉微欲绝，乃阴盛格阳之危候，必须倍用干姜、重用大附子之通脉四逆汤破阴通脉回阳。',
        trapWarning: '普通四逆汤干姜药力尚轻，遇格阳戴阳危证须倍干姜以通达内外之脉。',
        classicClause: '《伤寒论》第317条：少阴病，下利清谷，里寒外热，手足厥逆，脉微欲绝，身反不恶寒，其人面色赤……通脉四逆汤主之。',
      },
    ],
  },
  {
    id: 'diff-cold-cough',
    numeral: '伍',
    title: '寒饮咳喘三方：小青龙 · 射干麻黄 · 苓甘五味姜辛',
    subtitle: '外寒内饮 vs 喉中水鸡声 vs 纯里饮无表寒',
    meridian: '太阳',
    formulaIds: ['f-xiaoqinglong', 'f-shegan-mahuang', 'f-linggan-wuwei-jiangxin'],
    summary:
      '肺有寒饮喘咳，须先分「有无表寒」「有无喉间哮鸣如水鸡声」以及「能否耐受麻黄发汗」，三方层层递进。',
    niDifferentiationMantra:
      '恶寒发热兼吐大量清稀泡沫痰，必用小青龙表里双解；若喘咳喉中哮鸣如水鸡声，换射干麻黄汤降逆平哮；若表证已解或体虚忌麻黄、唯余寒饮咳嗽，守苓甘五味姜辛汤温化！',
    pivotPoints: [
      {
        axis: '表证有无',
        distinctions: {
          'f-xiaoqinglong': '伤寒表不解（恶寒发热无汗）+ 心下有水气',
          'f-shegan-mahuang': '寒饮郁肺气逆，表寒较轻或无明显发热',
          'f-linggan-wuwei-jiangxin': '完全无表证，纯里寒水饮停肺',
        },
      },
      {
        axis: '咳喘声音与痰象',
        distinctions: {
          'f-xiaoqinglong': '咳喘倚息不得卧，吐大量白清稀泡沫痰',
          'f-shegan-mahuang': '咳而上气，喉中水鸡声（高调哮鸣哮喘音）',
          'f-linggan-wuwei-jiangxin': '咳嗽吐白稀痰、气短胸满、动则喘甚，脉沉弱',
        },
      },
      {
        axis: '用麻黄与否',
        distinctions: {
          'f-xiaoqinglong': '麻黄 + 桂枝辛温解表，配干姜细辛五味子化饮',
          'f-shegan-mahuang': '麻黄配射干、款冬、紫菀、半夏豁痰利咽平哮',
          'f-linggan-wuwei-jiangxin': '完全去麻黄、桂枝，以茯苓健脾渗湿治生痰之源',
        },
      },
    ],
    duelScenarios: [
      {
        id: 'duel-cc-1',
        groupId: 'diff-cold-cough',
        prompt:
          '男，19岁，受寒后哮喘急性发作，呼吸急促，未见明显恶寒高热，唯听其喉间发出尖锐连续如「水鸡鸣叫」之哮鸣音，痰黏白难咯。',
        pulseOrSign: '喉中水鸡声显著，脉浮滑弦',
        correctFormulaId: 'f-shegan-mahuang',
        trapFormulaId: 'f-xiaoqinglong',
        rationale:
          '「咳而上气，喉中水鸡声」是射干麻黄汤独一无二的铁证抓手，射干利咽豁痰配款冬紫菀降逆平哮。',
        trapWarning: '小青龙汤重在表寒未解、心下大片水饮泛肺；若喉间哮鸣水鸡声为首证，射干麻黄汤更切中肯綮。',
        classicClause: '《金匮要略·肺痿肺痈咳嗽上气病》：咳而上气，喉中水鸡声，射干麻黄汤主之。',
      },
      {
        id: 'duel-cc-2',
        groupId: 'diff-cold-cough',
        prompt:
          '女，62岁，老慢支患者，无发烧亦无恶寒，常年咳嗽吐清稀白痰，遇冷加重，素有心悸气短、头晕体虚，一用麻黄便心慌汗出。',
        pulseOrSign: '脉沉细滑，舌淡胖苔白滑，无表证',
        correctFormulaId: 'f-linggan-wuwei-jiangxin',
        trapFormulaId: 'f-xiaoqinglong',
        rationale:
          '无表证且正虚不耐麻黄发汗，当用《金匮》苓甘五味姜辛汤：去麻桂表药，留干姜细辛五味子温肺化饮，加茯苓治痰饮之本。',
        trapWarning: '无表证却误投含麻桂的小青龙汤，极易导致冲气上逆、心悸亡阳。',
        classicClause: '《金匮要略·痰饮咳嗽病》：冲气即低，而反更咳、胸满者，用桂苓五味甘草汤去桂，加干姜、细辛，以治其咳满。',
      },
      {
        id: 'duel-cc-3',
        groupId: 'diff-cold-cough',
        prompt:
          '男，35岁，淋雨受寒后恶寒发热、无汗身痛，随即剧烈咳嗽喘息不能平卧，吐出大量清稀白色泡沫痰，口不渴。',
        pulseOrSign: '脉浮紧带滑，苔白水滑，恶寒无汗',
        correctFormulaId: 'f-xiaoqinglong',
        trapFormulaId: 'f-linggan-wuwei-jiangxin',
        rationale:
          '伤寒表不解（恶寒发热无汗）合并心下水气射肺（大量白清泡沫痰、咳喘不得卧），乃标准小青龙汤证，必须表里双解。',
        trapWarning: '苓甘五味姜辛汤无解表药，面对恶寒无汗之表寒束肺，无法透邪外出。',
        classicClause: '《伤寒论》第40条：伤寒表不解，心下有水气，干呕，发热而咳……小青龙汤主之。',
      },
    ],
  },
  {
    id: 'diff-yangming-heat',
    numeral: '陆',
    title: '石膏清热三阶：白虎汤 · 白虎加人参 · 麻杏石甘',
    subtitle: '气分大热 vs 热盛津气两伤 vs 肺热壅闭喘咳',
    meridian: '阳明',
    formulaIds: ['f-baihu', 'f-baihurenshen', 'f-mahuang-xingren-gancao-shigao'],
    summary:
      '三方皆重用生石膏清泄阳明气分或肺胃大热，区分核心在于「是否津气大伤烦渴饮水数升」以及「是否汗出而喘、肺气闭塞」。',
    niDifferentiationMantra:
      '大热大汗大渴脉洪大用白虎；若大烦渴不解、背微恶寒、脉洪大而按之芤虚，速加人参救津气；若无大热但汗出而喘、咳吐黄痰，乃肺热壅闭，用麻杏石甘汤！',
    pivotPoints: [
      {
        axis: '四大主证与肺象',
        distinctions: {
          'f-baihu': '身大热、大汗出、大渴引冷饮、脉洪大有力',
          'f-baihurenshen': '大烦渴不解、口燥舌干、或兼时时恶风/背微恶寒',
          'f-mahuang-xingren-gancao-shigao': '汗出而喘、无大热（或高热喘促）、鼻翼煽动、黄痰',
        },
      },
      {
        axis: '脉象虚实',
        distinctions: {
          'f-baihu': '脉洪大滑实，重按有力',
          'f-baihurenshen': '脉洪大而重按芤虚无力（津气耗伤）',
          'f-mahuang-xingren-gancao-shigao': '脉浮滑数，肺热炽盛',
        },
      },
      {
        axis: '君臣配伍差',
        distinctions: {
          'f-baihu': '生石膏（一斤）+ 知母 + 炙甘草 + 粳米',
          'f-baihurenshen': '白虎汤 + 人参（三两，生津益气固脱）',
          'f-mahuang-xingren-gancao-shigao': '麻黄 + 杏仁 + 生石膏（半斤）+ 炙甘草（宣肺清热）',
        },
      },
    ],
    duelScenarios: [
      {
        id: 'duel-yh-1',
        groupId: 'diff-yangming-heat',
        prompt:
          '男，44岁，消渴（糖尿病）兼外感高热后，日饮冰水数升仍觉口舌燥裂、大烦渴不解，汗出如洗，且背部反感微微恶寒。',
        pulseOrSign: '脉洪大而重按中空芤虚，舌红少津',
        correctFormulaId: 'f-baihurenshen',
        trapFormulaId: 'f-baihu',
        rationale:
          '大烦渴不解、背微恶寒（汗多伤气、卫阳暂虚）、脉洪大而虚，乃热盛伤津耗气之白虎加人参汤铁证，须人参大补元气生津。',
        trapWarning: '单用白虎汤唯能清热，无力救已伤之元气津液，服后反易虚脱或渴不解。',
        classicClause: '《伤寒论》第169条：伤寒无大热，口燥渴，心烦，背微恶寒者，白虎加人参汤主之。',
      },
      {
        id: 'duel-yh-2',
        groupId: 'diff-yangming-heat',
        prompt:
          '童，8岁，肺炎发热，呼吸急促喘鸣，鼻翼煽动，额头微微汗出，咳吐黏稠黄痰，体表虽不甚灼热而胸中烦闷喘急。',
        pulseOrSign: '脉滑数，汗出而喘，舌红苔黄',
        correctFormulaId: 'f-mahuang-xingren-gancao-shigao',
        trapFormulaId: 'f-baihu',
        rationale:
          '「汗出而喘，无大热者」乃邪热壅肺、肺失宣降之麻杏石甘汤证，麻黄配倍量石膏与杏仁，辛凉宣肺、清热平喘。',
        trapWarning: '白虎汤无麻黄杏仁宣降肺气，用于肺热闭郁之喘息则气机难开。',
        classicClause: '《伤寒论》第63条：发汗后，不可更行桂枝汤，汗出而喘，无大热者，可与麻黄杏仁甘草石膏汤。',
      },
      {
        id: 'duel-yh-3',
        groupId: 'diff-yangming-heat',
        prompt:
          '男，29岁，盛夏高热 40℃，不恶寒反极度恶热，大汗淋漓，酷嗜冰水，腹部柔软无便秘拒按，精神尚清，脉象满指洪滑有力。',
        pulseOrSign: '脉滑而洪大有力，苔黄燥，腹软',
        correctFormulaId: 'f-baihu',
        trapFormulaId: 'f-baihurenshen',
        rationale:
          '热结阳明气分而未成腑实、正气充沛未伤（脉洪大有力、无背恶寒虚象），纯用白虎汤重剂生石膏辛寒清气分大热即可。',
        trapWarning: '正气尚实、脉洪滑有力时勿过早妄加人参补益，防敛邪恋热。',
        classicClause: '《伤寒论》第176条：伤寒脉浮滑，此以表有热，里有寒（实为里有热），白虎汤主之。',
      },
    ],
  },
  {
    id: 'diff-taiyang-water-blood',
    numeral: '柒',
    title: '太阳下焦蓄水蓄血：五苓散 · 猪苓汤 · 桃核承气 · 抵当汤',
    subtitle: '气化水蓄 vs 阴虚水热 vs 瘀热初结如狂 vs 血结发狂',
    meridian: '太阳',
    formulaIds: ['f-wuling', 'f-zhuling', 'f-taohe-chengqi', 'f-didang'],
    summary:
      '太阳腑证分「蓄水」与「蓄血」两大系统：先问小便利不利（小便不利多蓄水，小便自利而少腹急结硬满必蓄血），再分寒热虚实与破瘀轻重。',
    niDifferentiationMantra:
      '小便不利口渴饮水即吐用五苓散化气；小便不利兼阴虚心烦不眠尿血用猪苓汤；小便自利、少腹急结其人如狂用桃核承气；少腹硬满、发狂善忘黑便，非水蛭虻虫抵当汤不可！',
    pivotPoints: [
      {
        axis: '小便鉴别（核心分水岭）',
        distinctions: {
          'f-wuling': '小便不利、量少，膀胱气化失司',
          'f-zhuling': '小便不利、淋沥灼痛或尿血，伴心烦不眠',
          'f-taohe-chengqi': '小便自利（极重要！证明病在血分非水蓄）',
          'f-didang': '小便自利，少腹硬满拒按',
        },
      },
      {
        axis: '神志与腹诊',
        distinctions: {
          'f-wuling': '神清，脐下悸或水入则吐（水逆证）',
          'f-zhuling': '心烦不得眠，渴欲饮水，口舌偏燥',
          'f-taohe-chengqi': '少腹急结（左下腹拘急压痛），其人如狂',
          'f-didang': '少腹硬满、发狂、喜忘、大便色黑如漆',
        },
      },
      {
        axis: '治法与专药',
        distinctions: {
          'f-wuling': '桂枝温阳化气 + 苓术泽猪利水',
          'f-zhuling': '去桂术，加阿胶滋阴、滑石清利水热',
          'f-taohe-chengqi': '桃仁 + 桂枝 + 调胃承气（活血泄瘀热）',
          'f-didang': '水蛭 + 虻虫 + 桃仁 + 大黄（峻猛虫类破老瘀）',
        },
      },
    ],
    duelScenarios: [
      {
        id: 'duel-wb-1',
        groupId: 'diff-taiyang-water-blood',
        prompt:
          '男，38岁，太阳病数日不解，口极渴然一喝水便立刻呕吐而出（水逆），伴小便短少不利、微热心烦、脐下跳动。',
        pulseOrSign: '脉浮数，苔白润，渴欲饮水、水入则吐',
        correctFormulaId: 'f-wuling',
        trapFormulaId: 'f-zhuling',
        rationale:
          '口渴、水入则吐、小便不利，为膀胱气化不行之五苓散水逆铁证，桂枝助膀胱气化、苓术泽猪通调水道。',
        trapWarning: '猪苓汤用于阴虚水热互结、心烦失眠尿血，无桂枝化气之力，解不了水逆停饮。',
        classicClause: '《伤寒论》第74条：中风发热，六七日不解而烦，有表里证，渴欲饮水，水入则吐者，名曰水逆，五苓散主之。',
      },
      {
        id: 'duel-wb-2',
        groupId: 'diff-taiyang-water-blood',
        prompt:
          '女，34岁，尿路结石伴镜下血尿，小便淋沥不利且微痛，口渴喜饮，入夜心烦辗转难眠，舌质红偏干。',
        pulseOrSign: '脉细数，小便不利，心烦不得眠',
        correctFormulaId: 'f-zhuling',
        trapFormulaId: 'f-wuling',
        rationale:
          '脉浮发热、渴欲饮水、小便不利兼「心烦不得眠」，乃热伤肾阴、水热互结下焦，猪苓汤以阿胶育阴止血、滑石清热利窍。',
        trapWarning: '五苓散含桂枝、白术偏温燥，若遇阴虚水热尿血者误用，反助热伤阴。',
        classicClause: '《伤寒论》第223条：若脉浮，发热，渴欲饮水，小便不利者，猪苓汤主之。第319条：少阴病，下利六七日，咳而呕渴，心烦不得眠者，猪苓汤主之。',
      },
      {
        id: 'duel-wb-3',
        groupId: 'diff-taiyang-water-blood',
        prompt:
          '女，43岁，经期外感后突发躁狂不安（其人如狂），左下少腹部按之紧绷急结压痛，但询问其小便却完全通畅自利。',
        pulseOrSign: '脉沉紧滑数，少腹急结，小便自利',
        correctFormulaId: 'f-taohe-chengqi',
        trapFormulaId: 'f-didang',
        rationale:
          '「其人如狂、少腹急结、小便自利」为太阳蓄血轻证（瘀热初结下焦），桃核承气汤以桃仁、桂枝配调胃承气直泄瘀热。',
        trapWarning: '抵当汤用峻猛水蛭虻虫，主治少腹硬满、发狂喜忘之深重老瘀；初结急结未至硬满发狂者首选桃核承气。',
        classicClause: '《伤寒论》第106条：太阳病不解，热结膀胱，其人如狂，血自下，下者愈……但少腹急结者，乃可攻之，宜桃核承气汤。',
      },
    ],
  },
  {
    id: 'diff-xiexin-pi',
    numeral: '捌',
    title: '心下痞三泻心：半夏泻心 · 生姜泻心 · 甘草泻心',
    subtitle: '痰气呕痞 vs 水饮噫食臭 vs 胃虚客气利甚',
    meridian: '太阴',
    formulaIds: ['f-banxia-xiexin', 'f-shengjiang-xiexin', 'f-gancao-xiexin'],
    summary:
      '三方同以辛开苦降（半夏干姜配黄芩黄连）调和中焦寒热错杂之心下痞满（按之柔软不痛），仅在生姜与炙甘草比例上微调，疗效却差之千里。',
    niDifferentiationMantra:
      '心下痞满兼呕吐肠鸣用半夏泻心；若嗳气酸腐食臭（胁下有水气雷鸣）重用生姜为生姜泻心；若中气大虚、下利日数十行、心烦不得安或狐惑溃疡，必重用炙甘草之甘草泻心汤！',
    pivotPoints: [
      {
        axis: '特征抓手证',
        distinctions: {
          'f-banxia-xiexin': '但满而不痛（心下痞）、呕而肠鸣',
          'f-shengjiang-xiexin': '干噫食臭（打嗝酸腐宿食气）、胁下水气、腹中雷鸣下利',
          'f-gancao-xiexin': '下利日数十行谷不化、心下痞硬满、干呕心烦不得安、口咽溃疡',
        },
      },
      {
        axis: '方药微调点',
        distinctions: {
          'f-banxia-xiexin': '干姜三两、炙甘草三两（标准基础方）',
          'f-shengjiang-xiexin': '减干姜至一两，重加生姜四两散胃中水饮',
          'f-gancao-xiexin': '重用炙甘草至四两，峻补胃虚安中',
        },
      },
      {
        axis: '现代临床高发对应',
        distinctions: {
          'f-banxia-xiexin': '慢性胃炎、胃食管反流、功能性消化不良',
          'f-shengjiang-xiexin': '胃潴留振水音、消化不良嗳腐吞酸',
          'f-gancao-xiexin': '白塞氏病（狐惑）、顽固复发性口腔溃疡、溃疡性结肠炎',
        },
      },
    ],
    duelScenarios: [
      {
        id: 'duel-xx-1',
        groupId: 'diff-xiexin-pi',
        prompt:
          '男，36岁，胃脘痞闷胀满，按之柔软不痛，进食后频频打出酸腐臭气嗝（干噫食臭），腹部肠鸣如雷声咕噜作响，大便溏稀。',
        pulseOrSign: '脉弦滑，胃部有轻微振水音，苔黄白相兼',
        correctFormulaId: 'f-shengjiang-xiexin',
        trapFormulaId: 'f-banxia-xiexin',
        rationale:
          '「干噫食臭、胁下有水气、腹中雷鸣下利」是生姜泻心汤标志证，重用生姜四两以宣散停聚中焦之水饮宿食。',
        trapWarning: '半夏泻心汤无重剂生姜散水消食，对打嗝腐臭伴水饮雷鸣之力不如生姜泻心。',
        classicClause: '《伤寒论》第157条：伤寒汗出，解之后，胃中不和，心下痞硬，干噫食臭，胁下有水气，腹中雷鸣下利者，生姜泻心汤主之。',
      },
      {
        id: 'duel-xx-2',
        groupId: 'diff-xiexin-pi',
        prompt:
          '女，39岁，误服泻药后胃脘痞硬更甚，日泻七八次且夹不消化食物，心烦焦躁坐立不安，并常年反复发作口腔与咽部溃烂（狐惑病）。',
        pulseOrSign: '脉濡滑无力，舌边尖红苔薄黄腻',
        correctFormulaId: 'f-gancao-xiexin',
        trapFormulaId: 'f-banxia-xiexin',
        rationale:
          '屡下伤中、胃虚客气上逆致下利频作、心烦不得安，且《金匮》明言狐惑病蚀喉咽者甘草泻心汤主之，重用炙甘草四两补虚解毒安中。',
        trapWarning: '半夏泻心甘草量轻，对胃虚客气重证及反复黏膜溃烂（狐惑）补中安神之力不足。',
        classicClause: '《伤寒论》第158条：伤寒中风，医反下之，其人下利，日数十行，谷不化，腹中雷鸣，心下痞硬而满，干呕，心烦不得安……甘草泻心汤主之。',
      },
      {
        id: 'duel-xx-3',
        groupId: 'diff-xiexin-pi',
        prompt:
          '男，42岁，上腹部剑突下堵闷痞塞感半年，用手重按柔软并无压痛，时有恶心反酸、肠鸣便溏，并无嗳腐食臭，亦无口腔溃烂。',
        pulseOrSign: '脉弦滑，舌苔中根部微黄腻，按心下柔软',
        correctFormulaId: 'f-banxia-xiexin',
        trapFormulaId: 'f-shengjiang-xiexin',
        rationale:
          '心下痞（但满而不痛）、呕而肠鸣、寒热错杂而无水饮食臭或重度胃虚下利，正合辛开苦降祖方半夏泻心汤。',
        trapWarning: '无干噫食臭与明显胁下水饮时，守半夏泻心原方干姜三两温运中焦更稳妥。',
        classicClause: '《伤寒论》第149条：但满而不痛者，此为痞，柴胡不中与之，宜半夏泻心汤。',
      },
    ],
  },
  {
    id: 'diff-taiyin-middle',
    numeral: '玖',
    title: '中焦虚寒温补四方：理中 · 小建中 · 大建中 · 吴茱萸',
    subtitle: '脾虚寒利 vs 虚劳腹痛悸 vs 寒痛肠蠕动起包 vs 厥阴巅顶痛呕涎',
    meridian: '太阴',
    formulaIds: ['f-lizhong', 'f-xiaojianzhong', 'f-dajianzhong', 'f-wuzhuyu'],
    summary:
      '同属中焦虚寒腹痛或呕吐，却分属脾阳不足、营卫血虚、阴寒凝结成块与肝胃浊阴上冲四条路径，抓准痛形与伴发症即刻锁定。',
    niDifferentiationMantra:
      '腹满吐利不渴喜温用理中；腹中急痛、心中悸烦而脉弦涩用小建中（饴糖倍芍）；心胸大寒痛、腹皮起头足如蛇蠕动用大建中；干呕吐涎沫兼巅顶剧烈头痛，唯吴茱萸汤立止！',
    pivotPoints: [
      {
        axis: '疼痛与呕利特征',
        distinctions: {
          'f-lizhong': '腹痛喜温喜按、自利不渴、食欲不振、吐清水',
          'f-xiaojianzhong': '腹中急痛、心中悸而烦、面黄虚劳、梦失精',
          'f-dajianzhong': '心胸中大寒痛、呕不能饮食、腹中寒上冲皮起如头足不可触近',
          'f-wuzhuyu': '食谷欲呕、干呕吐涎沫、头痛（巅顶剧痛）、烦躁欲死',
        },
      },
      {
        axis: '核心主药',
        distinctions: {
          'f-lizhong': '人参 + 干姜 + 白术 + 炙甘草（纯温运脾阳）',
          'f-xiaojianzhong': '桂枝汤倍芍药 + 重用饴糖一升（甘温建中缓急）',
          'f-dajianzhong': '蜀椒 + 干姜 + 人参 + 饴糖（辛烈破阴寒剧痛）',
          'f-wuzhuyu': '吴茱萸 + 生姜（六两） + 人参 + 大枣（降肝胃浊阴）',
        },
      },
    ],
    duelScenarios: [
      {
        id: 'duel-tyin-1',
        groupId: 'diff-taiyin-middle',
        prompt:
          '女，35岁，偏头痛发作，痛在头顶巅顶部如裂，伴剧烈干呕、口吐大量清稀涎沫，手足发凉，胃脘发冷怕饮凉水。',
        pulseOrSign: '脉沉弦迟，舌淡苔白滑，干呕吐涎沫兼巅顶痛',
        correctFormulaId: 'f-wuzhuyu',
        trapFormulaId: 'f-lizhong',
        rationale:
          '干呕、吐涎沫、巅顶头痛，乃厥阴肝经浊阴寒气循经上冲颠顶之吴茱萸汤三大铁证，重用生姜与吴茱萸降逆温肝。',
        trapWarning: '理中汤守中焦脾土，缺乏吴茱萸直入厥阴肝经降浊止巅顶头痛之力。',
        classicClause: '《伤寒论》第378条：干呕，吐涎沫，头痛者，吴茱萸汤主之。',
      },
      {
        id: 'duel-tyin-2',
        groupId: 'diff-taiyin-middle',
        prompt:
          '男，49岁，突发胸腹剧烈冷痛如冰刀割，完全不能进食饮水，视其腹壁竟见肠管痉挛隆起如头足蠕动之状，痛剧不可用手触近。',
        pulseOrSign: '脉沉紧弦，腹皮起包如头足，拒触冷痛',
        correctFormulaId: 'f-dajianzhong',
        trapFormulaId: 'f-xiaojianzhong',
        rationale:
          '心胸中大寒痛、呕不能食、腹皮起头足上下痛不可触近，为中焦阴寒闭结极盛之大建中汤专属危痛，须蜀椒配干姜破寒通阳。',
        trapWarning: '小建中汤主治营血虚寒之缓痛虚劳，药力偏柔和，遇大寒痛肠痉挛如头足者力不胜任。',
        classicClause: '《金匮要略·腹满寒疝宿食病》：心胸中大寒痛，呕不能饮食，腹中寒，上冲皮起，出见有头足，上下痛而不可触近，大建中汤主之。',
      },
      {
        id: 'duel-tyin-3',
        groupId: 'diff-taiyin-middle',
        prompt:
          '童，11岁，素体瘦弱面黄，常感脐周隐隐急痛、喜暖喜按，伴心悸易惊、偶有低热手足心微热及鼻衄，无腹泻水样便。',
        pulseOrSign: '脉阳涩阴弦，腹直肌拘挛，虚劳腹痛',
        correctFormulaId: 'f-xiaojianzhong',
        trapFormulaId: 'f-lizhong',
        rationale:
          '腹中急痛、心中悸而烦、里急虚劳，正合小建中汤倍芍药缓肝急、重用饴糖滋养脾阴建中气。',
        trapWarning: '理中汤偏辛燥止利，无芍药饴糖柔肝滋血缓急之力，用于虚劳悸痛反嫌燥烈。',
        classicClause: '《伤寒论》第100条：伤寒，阳脉涩，阴脉弦，法当腹中急痛，先与小建中汤。',
      },
    ],
  },
  {
    id: 'diff-chest-pain',
    numeral: '拾',
    title: '结胸与胸痹四方：大陷胸 · 小陷胸 · 瓜蒌薤白半夏 · 枳实薤白桂枝',
    subtitle: '水热硬痛 vs 痰热按之痛 vs 胸痹不得卧 vs 胸满逆抢心',
    meridian: '杂病',
    formulaIds: ['f-daxianxiong', 'f-xiaoxianxiong', 'f-gualou-xiebai', 'f-zhishi-xiebai-guizhi'],
    summary:
      '胸脘疼痛须先分「水热痰热结胸（实热）」与「阳微阴弦胸痹（痰浊寒凝）」两大阵营，错用寒热立刻生变。',
    niDifferentiationMantra:
      '从心下至少腹硬满痛不可近，乃水热互结大陷胸；仅在心下按之始痛、脉浮滑为痰热小陷胸；胸痛彻背不得卧、痰唾多乃胸痹瓜蒌薤白半夏；兼胁下逆气抢心、腹胀满则用枳实薤白桂枝！',
    pivotPoints: [
      {
        axis: '寒热性质',
        distinctions: {
          'f-daxianxiong': '水热互结（实热峻证，大黄芒硝甘遂）',
          'f-xiaoxianxiong': '痰热结于心下（黄连半夏瓜蒌实）',
          'f-gualou-xiebai': '胸阳不振、痰浊痹阻（寒痰偏盛，无黄连）',
          'f-zhishi-xiebai-guizhi': '胸阳虚兼阴寒痞气从胁下逆冲上抢心',
        },
      },
      {
        axis: '痛位与按诊',
        distinctions: {
          'f-daxianxiong': '从心下至少腹硬满石硬，痛不可近，日晡潮热',
          'f-xiaoxianxiong': '正在心下，不按不痛、按之则痛，脉浮滑',
          'f-gualou-xiebai': '胸痹心痛彻背、喘息咳唾、不得卧（平躺即痛喘）',
          'f-zhishi-xiebai-guizhi': '心中痞、留气结在胸、胸满、胁下逆抢心',
        },
      },
    ],
    duelScenarios: [
      {
        id: 'duel-cp-1',
        groupId: 'diff-chest-pain',
        prompt:
          '男，61岁，冠心病心绞痛，胸前区闷痛牵引至后背（心痛彻背），晚间根本无法平躺入睡（不得卧），咳吐白色黏痰，畏寒怕冷。',
        pulseOrSign: '脉寸口沉迟、关上小紧数（阳微阴弦），舌淡苔白腻',
        correctFormulaId: 'f-gualou-xiebai',
        trapFormulaId: 'f-xiaoxianxiong',
        rationale:
          '胸痹不得卧、心痛彻背、脉阳微阴弦，乃胸阳不振、痰浊阻滞心脉之瓜蒌薤白半夏汤铁证，以薤白通阳、瓜蒌半夏涤痰。',
        trapWarning: '小陷胸汤含苦寒黄连专清痰热；胸痹阳微阴弦者误投苦寒，立伤心阳加重痹痛。',
        classicClause: '《金匮要略·胸痹心痛短气病》：胸痹不得卧，心痛彻背者，栝楼薤白半夏汤主之。',
      },
      {
        id: 'duel-cp-2',
        groupId: 'diff-chest-pain',
        prompt:
          '男，45岁，饮食辛辣后上腹剑突下闷堵，平时不甚作痛，唯用手按压心下正中便觉疼痛明显，口苦粘腻，苔黄厚腻。',
        pulseOrSign: '脉浮滑，正在心下按之则痛，舌苔黄腻',
        correctFormulaId: 'f-xiaoxianxiong',
        trapFormulaId: 'f-daxianxiong',
        rationale:
          '「正在心下，按之则痛，脉浮滑者」是小结胸病痰热互结之精准抓手，小陷胸汤（黄连、半夏、瓜蒌实）清热化痰开结。',
        trapWarning: '大陷胸汤含峻逐水药甘遂，唯治从心下至少腹硬满痛不可近之重证，小结胸切勿过峻。',
        classicClause: '《伤寒论》第138条：小结胸病，正在心下，按之则痛，脉浮滑者，小陷胸汤主之。',
      },
      {
        id: 'duel-cp-3',
        groupId: 'diff-chest-pain',
        prompt:
          '男，57岁，胸闷气满不舒，自觉有一股寒气从两侧胁下往上顶撞心胸（胁下逆抢心），兼胃腹胀满嗳气，脉沉紧。',
        pulseOrSign: '脉沉弦紧，胸满、胁下逆抢心',
        correctFormulaId: 'f-zhishi-xiebai-guizhi',
        trapFormulaId: 'f-gualou-xiebai',
        rationale:
          '胸满兼「胁下逆抢心」，乃阴寒痞气留结胸膈并上冲，枳实薤白桂枝汤加枳实、厚朴破气除满，桂枝平冲降逆通阳。',
        trapWarning: '瓜蒌薤白半夏汤重在涤痰止心痛彻背，缺乏枳朴桂枝下气平冲降逆之力。',
        classicClause: '《金匮要略·胸痹心痛短气病》：胸痹心中痞，留气结在胸，胸满，胁下逆抢心，枳实薤白桂枝汤主之。',
      },
    ],
  },
  {
    id: 'diff-guizhi-variants',
    numeral: '拾壹',
    title: '桂枝汤四大变法：加葛根 · 加厚朴杏子 · 加附子 · 加芍药',
    subtitle: '有汗项强 vs 喘家表虚 vs 漏汗亡阳 vs 太阴腹痛',
    meridian: '太阳',
    formulaIds: [
      'f-guizhi-gegen',
      'f-guizhi-houpo-xingzi',
      'f-guizhi-fuzi',
      'f-guizhi-shaoyao',
    ],
    summary:
      '《伤寒论》全书桂枝加减方最多，一味药之增减即扭转主治方向。临证看清兼证（项强/喘/漏汗/腹满痛），精准命中加味。',
    niDifferentiationMantra:
      '项背强而有汗用桂枝加葛根；素有喘病感风寒用桂枝加厚朴杏子；发汗太过汗漏不止恶风小便难用桂枝加附子固表回阳；误下转太阴腹满时痛用桂枝加芍药倍芍缓急！',
    pivotPoints: [
      {
        axis: '核心兼证抓手',
        distinctions: {
          'f-guizhi-gegen': '项背强几几，但「反汗出恶风」（绝不可用麻黄）',
          'f-guizhi-houpo-xingzi': '宿喘之人新感中风，或微喘胸闷',
          'f-guizhi-fuzi': '汗漏不止、恶风、小便难、四肢微急难以屈伸',
          'f-guizhi-shaoyao': '误下后腹满时痛（太阴脾虚肝乘）',
        },
      },
      {
        axis: '加味机理',
        distinctions: {
          'f-guizhi-gegen': '加葛根四两升津舒筋，不用麻黄防重虚其表',
          'f-guizhi-houpo-xingzi': '加厚朴、杏仁降气平喘、宽胸化浊',
          'f-guizhi-fuzi': '加炮附子一枚温经复阳、固摄漏汗',
          'f-guizhi-shaoyao': '白芍加倍至六两，入太阴益脾缓肝止腹痛',
        },
      },
    ],
    duelScenarios: [
      {
        id: 'duel-gzv-1',
        groupId: 'diff-guizhi-variants',
        prompt:
          '男，53岁，感冒发汗过度后，全身大汗渗漏不止、极其畏风，小便点滴难出，且四肢筋脉微微拘急难以伸直。',
        pulseOrSign: '脉浮弱无力，遂漏不止，小便难，四肢微急',
        correctFormulaId: 'f-guizhi-fuzi',
        trapFormulaId: 'f-guizhi-gegen',
        rationale:
          '汗漏不止、恶风、小便难、四肢微急，乃发汗太过导致表阳大虚、津液外脱之桂枝加附子汤铁证，炮附子立固卫阳止漏。',
        trapWarning: '四肢微急乃亡阳失濡，非太阳项背强几几，切勿误作桂枝加葛根而失固阳良机。',
        classicClause: '《伤寒论》第20条：太阳病，发汗，遂漏不止，其人恶风，小便难，四肢微急，难以屈伸者，桂枝加附子汤主之。',
      },
      {
        id: 'duel-gzv-2',
        groupId: 'diff-guizhi-variants',
        prompt:
          '女，33岁，吹风受凉后后颈连及肩背僵硬牵扯痛（项背强几几），然额头与背部却微微自汗出、极度怕风，脉浮缓。',
        pulseOrSign: '脉浮缓，反汗出恶风，项背强几几',
        correctFormulaId: 'f-guizhi-gegen',
        trapFormulaId: 'f-guizhi-houpo-xingzi',
        rationale:
          '项背强几几而「反汗出恶风」，绝不可投含麻黄之葛根汤，当用桂枝加葛根汤调和营卫兼生津舒筋。',
        trapWarning: '无喘息胸闷而独见项背强有汗，须专选桂枝加葛根汤。',
        classicClause: '《伤寒论》第14条：太阳病，项背强几几，反汗出恶风者，桂枝加葛根汤主之。',
      },
      {
        id: 'duel-gzv-3',
        groupId: 'diff-guizhi-variants',
        prompt:
          '男，47岁，外感误服苦寒攻下药后，表证虽减，腹部却出现阵发性胀满隐痛（腹满时痛），大便偏溏，脉弦弱。',
        pulseOrSign: '脉弦弱，腹满时痛，按之腹直肌紧',
        correctFormulaId: 'f-guizhi-shaoyao',
        trapFormulaId: 'f-guizhi-fuzi',
        rationale:
          '本太阳病医反下之，因而「腹满时痛」者属太阴也，桂枝加芍药汤倍用白芍六两以柔肝解痉、通利血痹止腹痛。',
        trapWarning: '并无汗漏不止、恶风小便难之亡阳危象，太阴腹满时痛关键在倍用白芍。',
        classicClause: '《伤寒论》第279条：本太阳病，医反下之，因而腹满时痛者，属太阴也，桂枝加芍药汤主之。',
      },
    ],
  },
  {
    id: 'diff-gynecology-blood',
    numeral: '拾贰',
    title: '妇科经瘀四要方：温经汤 · 桂枝茯苓丸 · 当归芍药散 · 当归生姜羊肉汤',
    subtitle: '冲任虚寒瘀热 vs 胎症肌瘤活血 vs 肝郁血虚水湿 vs 产后血虚寒疝',
    meridian: '杂病',
    formulaIds: [
      'f-wenjing',
      'f-guizhi-fuling',
      'f-danggui-shaoyao-san',
      'f-danggui-shengjiang-yangrou',
    ],
    summary:
      '《金匮》妇人篇四大传世名方：分辨「唇口干燥暮热手掌烦热」「下腹实体肌瘤症块」「血虚夹水肿腹痛」与「产后纯血虚寒痛」。',
    niDifferentiationMantra:
      '更年期崩漏或痛经兼唇口干燥、手掌烦热用温经汤；子宫肌瘤、卵巢囊肿下腹有实体症块用桂枝茯苓丸缓消；妇人腹中绵绵拘痛伴水肿头晕用当归芍药散；产后大虚寒疝腹痛用当归生姜羊肉汤大补气血！',
    pivotPoints: [
      {
        axis: '核心辨证抓手',
        distinctions: {
          'f-wenjing': '唇口干燥、傍晚低热、手掌心烦热、少腹里急、经期紊乱或久不受孕',
          'f-guizhi-fuling': '少腹有实质肿块（肌瘤/囊肿/症瘕）、漏下不止、唇舌紫暗',
          'f-danggui-shaoyao-san': '妇人腹中诸疾痛、伴下肢微肿、头晕眼花、白带偏多',
          'f-danggui-shengjiang-yangrou': '产后腹中疞痛、胁痛里急、极度畏寒体虚无瘀块',
        },
      },
      {
        axis: '攻补寒热侧重',
        distinctions: {
          'f-wenjing': '温经散寒（吴茱萸桂枝）+ 养血退虚热（阿胶麦冬丹皮）',
          'f-guizhi-fuling': '平补缓消症块（桂枝茯苓丹皮桃仁芍药，丸剂缓图）',
          'f-danggui-shaoyao-san': '养血柔肝（重用白芍）+ 健脾利湿（苓术泽泻）',
          'f-danggui-shengjiang-yangrou': '纯食疗级大温大补气血，全无破瘀攻伐药',
        },
      },
    ],
    duelScenarios: [
      {
        id: 'duel-gyn-1',
        groupId: 'diff-gynecology-blood',
        prompt:
          '女，48岁，年近五十更年期，月经淋漓不净兼下腹冷坠，奇特的是每到傍晚自觉微热、双掌心烦热发烫，且嘴唇干裂脱皮喜抿润。',
        pulseOrSign: '脉沉细略数，唇口干燥，手掌烦热，少腹里急',
        correctFormulaId: 'f-wenjing',
        trapFormulaId: 'f-guizhi-fuling',
        rationale:
          '「年五十所，病下利数十日不止，暮即发热，少腹里急，腹满，手掌烦热，唇口干燥」乃冲任虚寒兼瘀阻化虚热之温经汤全套铁证。',
        trapWarning: '桂枝茯苓丸唯主消下腹实性症块，无阿胶麦冬吴茱萸滋津养血温冲任之力，治不了唇干掌热虚寒错杂。',
        classicClause: '《金匮要略·妇人杂病脉证并治》：问曰：妇人年五十所，病下利数十日不止，暮即发热……手掌烦热，唇口干燥，何也？师曰：此病属带下，何以故？曾经半产，瘀血在少腹不去……温经汤主之。',
      },
      {
        id: 'duel-gyn-2',
        groupId: 'diff-gynecology-blood',
        prompt:
          '女，36岁，体检发现子宫肌瘤 4.5cm，经量偏多夹深暗血块，下腹按之隐约可触硬结，小腿肌肤甲错微暗，无明显唇干手掌灼热。',
        pulseOrSign: '脉沉涩有力，舌质紫暗有瘀点，下腹症块',
        correctFormulaId: 'f-guizhi-fuling',
        trapFormulaId: 'f-danggui-shaoyao-san',
        rationale:
          '下腹实性症块（肌瘤/囊肿）配血块紫暗、脉沉涩，正合桂枝茯苓丸（桂枝、茯苓、丹皮、桃仁、芍药）活血化瘀、缓消症块。',
        trapWarning: '当归芍药散长于养血利湿止绵绵腹痛，破实性症块之力不及含桃仁丹皮的桂枝茯苓丸。',
        classicClause: '《金匮要略·妇人妊娠病》：妇人宿有症病……所以血不止者，其症不去故也，当下其症，桂枝茯苓丸主之。',
      },
      {
        id: 'duel-gyn-3',
        groupId: 'diff-gynecology-blood',
        prompt:
          '女，29岁，孕期及平时常感下腹绵绵隐痛、头晕眼花、清晨眼睑与双脚踝轻度水肿，小便偏少，面色萎黄无华。',
        pulseOrSign: '脉细濡弦，舌淡胖有齿痕，血虚兼水湿',
        correctFormulaId: 'f-danggui-shaoyao-san',
        trapFormulaId: 'f-danggui-shengjiang-yangrou',
        rationale:
          '肝血虚兼脾虚水湿停聚所致妇人腹中绵绵疼痛伴浮肿头晕，当归芍药散以当归川芎重剂白芍养血柔肝，茯苓白术泽泻健脾利水。',
        trapWarning: '当归生姜羊肉汤纯温补而无利水渗湿之品，见水肿小便不利时反易助湿滞满。',
        classicClause: '《金匮要略·妇人妊娠病》：妇人怀妊，腹中疞痛，当归芍药散主之。',
      },
    ],
  },
];
