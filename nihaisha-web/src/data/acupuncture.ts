import { acupunctureExtendedData } from './acupunctureExtended';

export interface Acupoint {
  name: string;
  pinyin: string;
  meridian: string;
  location: string;
  category: string;
  indications: string;
  niNeedleMethod: string;
}

const baseAcupunctureData: Acupoint[] = [
  // ========================================================
  // 1. 任脉 (Ren Meridian - 腹部/胸部/会阴核心)
  // ========================================================
  {
    name: '中脘穴',
    pinyin: 'Zhōng Wǎn',
    meridian: '任脉',
    location: '脐上4寸，胸骨下端与肚脐连线的中点。',
    category: '胃之募穴 / 八会穴之腑会',
    indications: '胃痛、胃溃疡、胃下垂、恶心呕吐、消化不良、腹胀腹痛、食不下。',
    niNeedleMethod: '倪师曰：中脘为腑会，胃之募穴，一切胃病、胃气不降皆取中脘。直刺1~1.5寸，可隔姜灸五十壮，胃气一回，人即有生机。'
  },
  {
    name: '关元穴',
    pinyin: 'Guān Yuán',
    meridian: '任脉',
    location: '脐下3寸，腹正中线上。',
    category: '小肠之募穴 / 诸阳之会 / 养生第一大穴',
    indications: '下焦虚寒、阳痿早泄、遗精遗尿、小腹冷痛、痛经宫寒、前列腺肥大、重症阴实。',
    niNeedleMethod: '倪师曰：关元为男子藏精、女子蓄血之处，真阳之根本。大病虚劳、重症阴实，必大灸关元几百壮，引火归元，小肠热则心阳自足。'
  },
  {
    name: '气海穴',
    pinyin: 'Qì Hǎi',
    meridian: '任脉',
    location: '脐下1.5寸，腹正中线上。',
    category: '盲之原 / 元气之海',
    indications: '元气亏虚、形体羸瘦、脏腑下垂、气喘短气、大便溏泄、下焦虚冷。',
    niNeedleMethod: '倪师曰：气海为一身元气聚散之所。凡呼吸不能归根、下焦元气不足者，针灸气海能大补命门真火，与关元相配力道千钧。'
  },
  {
    name: '神阙穴',
    pinyin: 'Shén Què',
    meridian: '任脉',
    location: '肚脐正中央。',
    category: '禁针穴 / 回阳救逆神穴',
    indications: '中风脱证、大汗亡阳、四肢厥逆、水肿腹胀、五更泄泻、尸厥。',
    niNeedleMethod: '倪师曰：神阙严禁下针！必须用纯盐填平肚脐，上置厚生姜片，施以大艾柱灸之（隔盐灸、隔姜灸），能大补真阳，起死回生。'
  },
  {
    name: '水分穴',
    pinyin: 'Shuǐ Fēn',
    meridian: '任脉',
    location: '脐上1寸，腹正中线上。',
    category: '分水大穴 / 治水饮专穴',
    indications: '水肿腹胀、小便不利、腹泻、腹痛、水臌。',
    niNeedleMethod: '倪师曰：水和谷物在此分开，水分穴主司全身水液分流。凡腹水水肿，灸水分穴百壮，能使水走膀胱大肠，腹胀立消。'
  },
  {
    name: '下脘穴',
    pinyin: 'Xià Wǎn',
    meridian: '任脉',
    location: '脐上2寸，腹正中线上。',
    category: '足太阴脾与任脉交会穴',
    indications: '腹胀、消化不良、痞块、胃痛、呕吐、肠鸣泄泻。',
    niNeedleMethod: '倪师曰：下脘建里中脘相连，专司食物下行入小肠。幽门狭窄或食物停留不化者，针下脘引胃气下行。'
  },
  {
    name: '巨阙穴',
    pinyin: 'Jù Què',
    meridian: '任脉',
    location: '脐上6寸，胸骨剑突下2寸。',
    category: '心之募穴',
    indications: '胸痛心悸、心烦失眠、癫狂痫、胃痛吞酸、呃逆。',
    niNeedleMethod: '倪师曰：心之募穴，心气聚集之所。心痛彻背、心中痞闷者，向下斜刺0.5~0.8寸，禁直刺深刺以防伤及内脏。'
  },
  {
    name: '膻中穴',
    pinyin: 'Dàn Zhōng',
    meridian: '任脉',
    location: '胸部正中线上，两乳头连线中点，平第4肋间隙。',
    category: '心包募穴 / 八会穴之气会',
    indications: '胸闷胸痛、心悸心绞痛、咳喘气急、乳少、胸膈噎塞、肺气肿。',
    niNeedleMethod: '倪师曰：上焦宗气聚会之所，气会膻中。针刺宜向下方沿皮平刺0.3~0.5寸，禁深刺直刺。可艾灸理气宽胸，急救心痛如绞。'
  },
  {
    name: '天突穴',
    pinyin: 'Tiān Tū',
    meridian: '任脉',
    location: '胸骨上窝正中，两锁骨内侧端之间。',
    category: '阴维脉与任脉交会穴 / 咽喉气道关隘',
    indications: '咳嗽哮喘、暴喑失语、咽喉肿痛、梅核气、食道痉挛。',
    niNeedleMethod: '倪师曰：先直刺0.2寸，然后将针尖转向胸骨柄后方，紧贴胸骨后缘向下平刺1~1.5寸。治哮喘重症立竿见影。'
  },
  {
    name: '中极穴',
    pinyin: 'Zhōng Jí',
    meridian: '任脉',
    location: '脐下4寸，腹正中线上。',
    category: '膀胱之募穴 / 足三阴与任脉交会穴',
    indications: '小便不利、尿潴留、尿频尿急、遗尿、遗精、阳痿、痛经。',
    niNeedleMethod: '倪师曰：膀胱之募穴，下焦气化之所。排尿障碍、前列腺肿大下针直刺1~1.5寸，令针感传至尿道，立通水道。'
  },

  // ========================================================
  // 2. 督脉 (Du Meridian - 腰部/背部/头面核心)
  // ========================================================
  {
    name: '长强穴',
    pinyin: 'Cháng Qiáng',
    meridian: '督脉',
    location: '尾骨尖端与肛门连线的中点处。',
    category: '督脉络穴 / 治痔大穴',
    indications: '痔疮脱肛、便秘便血、腹泻、癫狂痫、腰脊强痛。',
    niNeedleMethod: '倪师曰：督脉从长强开始向上升腾。针刺向尾骨前方斜刺0.5~1寸，治内痔外痔与小儿脱肛神效。'
  },
  {
    name: '腰阳关',
    pinyin: 'Yāo Yáng Guān',
    meridian: '督脉',
    location: '第4腰椎棘突下凹陷中，约平两侧髂嵴连线。',
    category: '腰部阳气关隘',
    indications: '腰骶冷痛、下肢痿痹、坐骨神经痛、月经不调、遗精阳痿。',
    niNeedleMethod: '倪师曰：腰部阳气通达下肢之关口。下焦虚寒、腰如绳缚者，直刺0.5~1寸，配合温针灸大壮下焦阳气。'
  },
  {
    name: '命门穴',
    pinyin: 'Mìng Mén',
    meridian: '督脉',
    location: '第2腰椎棘突下凹陷中，正对肚脐神阙穴。',
    category: '督脉主火大穴 / 先天真阳之根',
    indications: '腰脊酸痛、畏寒肢冷、下肢萎痹、阳虚水肿、男子不育、五更泻。',
    niNeedleMethod: '倪师曰：命门为督脉真火之源。凡下焦寒湿、腰冷如坐水中者，以隔姜大灸命门与肾俞，命门火足则一身水饮自化。'
  },
  {
    name: '至阳穴',
    pinyin: 'Zhì Yáng',
    meridian: '督脉',
    location: '第7胸椎棘突下凹陷中，约平两侧肩胛下角连线。',
    category: '阳气极盛之穴 / 胆道心胸要穴',
    indications: '胸胁胀痛、胆绞痛、黄疸、心绞痛、胃痛、脊背强痛。',
    niNeedleMethod: '倪师曰：胆结石或心绞痛发作时，至阳穴必有剧烈压痛。针刺向上斜刺0.5~0.8寸，或指压至阳穴，立解心胸胆道剧痛。'
  },
  {
    name: '身柱穴',
    pinyin: 'Shēn Zhù',
    meridian: '督脉',
    location: '第3胸椎棘突下凹陷中。',
    category: '小儿百病保命穴 / 健脑益智',
    indications: '小儿惊风、感冒咳嗽、气喘、脊背强痛、癫痫、虚劳。',
    niNeedleMethod: '倪师曰：小儿生后常灸身柱穴，能使肺气充实，不患伤风咳嗽与惊痫，为养生健体第一要穴。'
  },
  {
    name: '大椎穴',
    pinyin: 'Dà Zhuī',
    meridian: '督脉',
    location: '第7颈椎棘突下凹陷中。',
    category: '诸阳之会 / 解表退热第一要穴',
    indications: '高热不退、外感风寒风热、疟疾、咳嗽喘促、项背强急、癫痫。',
    niNeedleMethod: '倪师曰：手足三阳与督脉交汇于此。外感发热恶寒，大椎下针直刺0.5~1寸，或以三棱针点刺放血加拔火罐，能立退高热解表邪。'
  },
  {
    name: '风府穴',
    pinyin: 'Fēng Fǔ',
    meridian: '督脉',
    location: '后发际正中直上1寸，枕外隆凸直下，两侧斜方肌之间凹陷中。',
    category: '督脉与阳维脉交会穴 / 治风大穴',
    indications: '中风失语、头痛项强、眩晕、精神分裂、感冒狂躁。',
    niNeedleMethod: '倪师曰：风邪聚结之府。正坐低头，针尖朝向下颌方向缓慢刺入0.5~1寸，严禁向上深刺以防伤及延髓。'
  },
  {
    name: '哑门穴',
    pinyin: 'Yǎ Mén',
    meridian: '督脉',
    location: '后发际正中直上0.5寸，第1颈椎棘突下。',
    category: '通发音声要穴',
    indications: '中风舌强不语、暴喑、聋哑、头痛项强、癫痫。',
    niNeedleMethod: '倪师曰：治中风失语第一穴。正坐头稍向前倾，针尖朝向下颌方向刺0.5~1寸，起手开音。'
  },
  {
    name: '百会穴',
    pinyin: 'Bǎi Huì',
    meridian: '督脉',
    location: '头顶正中线与两耳尖连线的交叉点处。',
    category: '三阳五会 / 升提阳气大穴',
    indications: '中风昏迷、头痛眩晕、脏腑脱垂（胃下垂/脱肛/子宫下垂）、失眠健忘。',
    niNeedleMethod: '倪师曰：百脉朝会于此。针刺宜沿皮平刺0.5~0.8寸。向后平刺可降压安神，向前平刺可升阳举陷；中风急救常配十宣放血。'
  },
  {
    name: '人中穴 (水沟)',
    pinyin: 'Rén Zhōng',
    meridian: '督脉',
    location: '人中沟上1/3与中1/3交点处。',
    category: '急救第一醒脑穴',
    indications: '中风猝死、昏迷晕厥、癫痫发作、中暑休克、急慢性腰扭伤。',
    niNeedleMethod: '倪师曰：人中通督脉接任脉，阴阳交泰之所。急救昏迷时，以针向鼻中隔方向向上斜刺0.3~0.5寸，施以强刺激捻转，立苏！'
  },

  // ========================================================
  // 3. 足太阳膀胱经 (Bladder - 腰背俞穴与下肢腿足主干)
  // ========================================================
  {
    name: '肺俞穴',
    pinyin: 'Fèi Shū',
    meridian: '足太阳膀胱经',
    location: '第3胸椎棘突下，旁开1.5寸。',
    category: '背俞穴 (肺之背俞)',
    indications: '咳嗽气喘、吐血、骨蒸潮热、盗汗、皮肤病、鼻炎。',
    niNeedleMethod: '倪师曰：肺脏气血输注于背部之所。向脊柱方向斜刺0.5~0.8寸，禁直刺深刺。久咳虚喘者常施艾灸。'
  },
  {
    name: '厥阴俞',
    pinyin: 'Jué Yīn Shū',
    meridian: '足太阳膀胱经',
    location: '第4胸椎棘突下，旁开1.5寸。',
    category: '背俞穴 (心包之背俞)',
    indications: '心痛胸闷、咳嗽呕逆、牙痛、心律失常。',
    niNeedleMethod: '倪师曰：心包气血输注之所。向脊柱斜刺0.5~0.8寸，能通心脉散胸痹。'
  },
  {
    name: '心俞穴',
    pinyin: 'Xīn Shū',
    meridian: '足太阳膀胱经',
    location: '第5胸椎棘突下，旁开1.5寸。',
    category: '背俞穴 (心之背俞)',
    indications: '惊悸怔忡、心痛胸闷、失眠健忘、癫狂痫、心肌缺血。',
    niNeedleMethod: '倪师曰：心脏病、心肌缺血患者，心俞必有压痛。斜刺0.5~0.8寸或施灸，能壮心阳通经脉。'
  },
  {
    name: '膈俞穴',
    pinyin: 'Gé Shū',
    meridian: '足太阳膀胱经',
    location: '第7胸椎棘突下，旁开1.5寸。',
    category: '八会穴之血会 / 活血化瘀第一穴',
    indications: '贫血、吐血衄血、心痛、呃逆反胃、皮肤瘙痒、肿瘤瘀血。',
    niNeedleMethod: '倪师曰：血会膈俞！一切血病（血虚、血瘀、血热、出血）必取膈俞。配合血海穴活血化瘀，效若桴鼓。'
  },
  {
    name: '肝俞穴',
    pinyin: 'Gān Shū',
    meridian: '足太阳膀胱经',
    location: '第9胸椎棘突下，旁开1.5寸。',
    category: '背俞穴 (肝之背俞)',
    indications: '胁痛、黄疸、目疾目赤、肝硬化、眩晕、癫狂。',
    niNeedleMethod: '倪师曰：肝藏血主疏泄。凡肝硬化、肝炎及眼底病变者，取肝俞配合期门，清肝明目疏泄气机。'
  },
  {
    name: '胆俞穴',
    pinyin: 'Dǎn Shū',
    meridian: '足太阳膀胱经',
    location: '第10胸椎棘突下，旁开1.5寸。',
    category: '背俞穴 (胆之背俞)',
    indications: '黄疸、口苦、胁痛、胆囊炎、胆结石、失眠。',
    niNeedleMethod: '倪师曰：胆道疾病必查胆俞压痛。斜刺0.5~0.8寸，能疏利肝胆湿热。'
  },
  {
    name: '脾俞穴',
    pinyin: 'Pí Shū',
    meridian: '足太阳膀胱经',
    location: '第11胸椎棘突下，旁开1.5寸。',
    category: '背俞穴 (脾之背俞)',
    indications: '腹胀腹泻、胃痛、食欲不振、消化不良、水肿、出血证。',
    niNeedleMethod: '倪师曰：后天之本，健脾利湿大穴。斜刺0.5~0.8寸，配合足三里大补脾胃中气。'
  },
  {
    name: '胃俞穴',
    pinyin: 'Wèi Shū',
    meridian: '足太阳膀胱经',
    location: '第12胸椎棘突下，旁开1.5寸。',
    category: '背俞穴 (胃之背俞)',
    indications: '胃脘痛、呕吐、反胃、腹胀、肠鸣、消渴。',
    niNeedleMethod: '倪师曰：胃气所输之所。治胃寒胃痛，配合中脘俞募配穴神验。'
  },
  {
    name: '三焦俞',
    pinyin: 'Sān Jiāo Shū',
    meridian: '足太阳膀胱经',
    location: '第1腰椎棘突下，旁开1.5寸。',
    category: '背俞穴 (三焦之背俞)',
    indications: '水肿、腹胀、小便不利、肠鸣泄泻、腰脊强痛。',
    niNeedleMethod: '倪师曰：三焦通调水道。三焦气化失常导致全身水肿者，针刺三焦俞利水通经。'
  },
  {
    name: '肾俞穴',
    pinyin: 'Shèn Shū',
    meridian: '足太阳膀胱经',
    location: '第2腰椎棘突下，旁开1.5寸。',
    category: '背俞穴 (肾之背俞) / 先天补肾大穴',
    indications: '腰痛耳鸣、遗精阳痿、水肿不育、小便频数、虚劳短气、肾衰竭。',
    niNeedleMethod: '倪师曰：肾气输注之要穴。直刺1~1.5寸，隔姜大灸百壮，为老年虚损、肾阳衰败之回生大法。'
  },
  {
    name: '大肠俞',
    pinyin: 'Dà Cháng Shū',
    meridian: '足太阳膀胱经',
    location: '第4腰椎棘突下，旁开1.5寸（平腰阳关）。',
    category: '背俞穴 (大肠之背俞)',
    indications: '便秘、腹泻、便血、痢疾、急性腰扭伤、坐骨神经痛。',
    niNeedleMethod: '倪师曰：治便秘腹泻与下腰痛之必取穴。直刺1~1.5寸，运针使针感下行至臀腿。'
  },
  {
    name: '八髎穴 (上/次/中/下髎)',
    pinyin: 'Bā Liáo',
    meridian: '足太阳膀胱经',
    location: '在骶骨部第1、2、3、4后骶孔中，左右共8穴。',
    category: '盆腔妇科男科总枢纽',
    indications: '腰骶剧痛、坐骨神经痛、盆腔炎、痛经、前列腺炎、尿失禁、性功能障碍。',
    niNeedleMethod: '倪师曰：骨盆深层神经与经脉之总汇！长针直刺入骶孔1.5~2.5寸，针感直达会阴尿道，治男女下焦生殖顽疾天下第一。'
  },
  {
    name: '志室穴',
    pinyin: 'Zhì Shì',
    meridian: '足太阳膀胱经',
    location: '第2腰椎棘突下，旁开3寸（肾俞旁开1.5寸）。',
    category: '藏精填髓大穴',
    indications: '遗精阳痿、小便淋沥、腰脊强痛、浮肿水肿。',
    niNeedleMethod: '倪师曰：肾藏志，志室藏精。腰部酸软沉重不可俯仰者，针刺1寸配合温灸大补元阳。'
  },
  {
    name: '秩边穴',
    pinyin: 'Zhì Biān',
    meridian: '足太阳膀胱经',
    location: '第4骶椎棘突下，旁开3寸（平第4后骶孔）。',
    category: '通利下肢与二便大穴',
    indications: '坐骨神经痛、下肢瘫痪、痔疮便秘、小便不利。',
    niNeedleMethod: '倪师曰：坐骨神经痛主穴之一。用3寸长针直刺2~2.5寸，令下肢有触电般麻感传至足跟。'
  },
  {
    name: '承扶穴',
    pinyin: 'Chéng Fú',
    meridian: '足太阳膀胱经',
    location: '大腿后面，臀下横纹的中点。',
    category: '腿部经络大穴',
    indications: '腰腿痛、坐骨神经痛、下肢瘫痪、痔疮便秘。',
    niNeedleMethod: '倪师曰：大腿后侧坐骨神经干经过处。直刺1.5~2.5寸，行提插捻转，下肢麻痛立减。'
  },
  {
    name: '殷门穴',
    pinyin: 'Yīn Mén',
    meridian: '足太阳膀胱经',
    location: '承扶穴与委中穴连线上，承扶下6寸。',
    category: '大腿后侧要穴',
    indications: '腰痛如折、下肢麻木酸痛、坐骨神经痛。',
    niNeedleMethod: '倪师曰：大腿后侧筋骨剧痛必刺殷门。直刺1.5~2寸。'
  },
  {
    name: '委中穴',
    pinyin: 'Wěi Zhōng',
    meridian: '足太阳膀胱经',
    location: '腘横纹中点，当股二头肌腱与半腱肌肌腱之间。',
    category: '合穴 (属土) / 四总穴之腰背 / 回阳九针',
    indications: '腰背剧痛、坐骨神经痛、急性腰扭伤、下肢痿痹、丹毒、中暑发热。',
    niNeedleMethod: '倪师曰：腰背委中求！一切急慢性腰痛、腰肌劳损，令病人俯卧，在腘窝青筋处三棱针刺血拔罐，腰痛立除！'
  },
  {
    name: '承筋穴',
    pinyin: 'Chéng Jīn',
    meridian: '足太阳膀胱经',
    location: '委中穴与承山穴连线上，委中下5寸，腓肠肌肌腹中央。',
    category: '舒筋活络要穴',
    indications: '小腿转筋痉挛、腰腿拘急、痔疮脱肛。',
    niNeedleMethod: '倪师曰：直刺1~1.5寸，专治小腿肌肉抽筋紧绷。'
  },
  {
    name: '承山穴',
    pinyin: 'Chéng Shān',
    meridian: '足太阳膀胱经',
    location: '腓肠肌两肌腹之间凹陷的顶端。',
    category: '止痉除痔大穴 / 腿部强筋穴',
    indications: '腓肠肌痉挛（小腿抽筋）、痔疮便血、下肢麻痹、腰背痛、便秘。',
    niNeedleMethod: '倪师曰：承山穴承载一身之山。下针直刺1~2寸，使酸胀感向足跟扩散，专治小腿转筋与脱肛痔漏。'
  },
  {
    name: '飞扬穴',
    pinyin: 'Fēi Yáng',
    meridian: '足太阳膀胱经',
    location: '外踝后昆仑穴直上7寸，承山穴外下方约1寸处。',
    category: '络穴 (联络足少阴肾经)',
    indications: '头痛目眩、腰腿酸痛、下肢无力、痔疮。',
    niNeedleMethod: '倪师曰：膀胱经络穴，联通肾经。直刺1~1.5寸，能引水下行，治疗下肢沉重如铅。'
  },
  {
    name: '昆仑穴',
    pinyin: 'Kūn Lún',
    meridian: '足太阳膀胱经',
    location: '外踝后方，外踝尖与跟腱之间的凹陷处。',
    category: '经穴 (属火) / 降逆滞下要穴',
    indications: '后头痛项强、腰骶剧痛、足跟痛、难产滞产、癫痫。',
    niNeedleMethod: '倪师曰：昆仑如高山之巅，下针能引气下行。直刺0.5~0.8寸，透太溪穴，孕妇禁针。'
  },
  {
    name: '申脉穴',
    pinyin: 'Shēn Mài',
    meridian: '足太阳膀胱经',
    location: '外踝正下缘凹陷中。',
    category: '八脉交会穴（通于阳跷脉）',
    indications: '失眠昼眠、癫痫惊风、头痛目赤、腰腿酸痛、踝关节扭伤。',
    niNeedleMethod: '倪师曰：阳跷脉之起点。后溪配申脉，统治项背腰脊一切强痛。直刺0.3~0.5寸。'
  },
  {
    name: '至阴穴',
    pinyin: 'Zhì Yīn',
    meridian: '足太阳膀胱经',
    location: '足小趾末节外侧，距趾甲角0.1寸。',
    category: '井穴 (属金) / 矫正胎位神穴',
    indications: '胎位不正、难产、头痛目翳、鼻塞衄血。',
    niNeedleMethod: '倪师曰：妇人胎位不正（横产/臀位），以艾条温和灸双侧至阴穴15~20分钟，数日内胎位自行转正，神乎其技！'
  },

  // ========================================================
  // 4. 足阳明胃经 (Stomach - 腿前部/面颊/胸腹主干)
  // ========================================================
  {
    name: '地仓穴',
    pinyin: 'Dì Cāng',
    meridian: '足阳明胃经',
    location: '口角旁开0.4寸，巨篽穴直下。',
    category: '手足阳明与阳跷脉交会穴',
    indications: '面瘫口眼歪斜、流涎不止、三叉神经痛、牙痛。',
    niNeedleMethod: '倪师曰：面瘫神穴。以针向颊车方向透刺1.5~2寸（地仓透颊车），通畅阳明气血。'
  },
  {
    name: '颊车穴',
    pinyin: 'Jiá Chē',
    meridian: '足阳明胃经',
    location: '下颌角前上方约1横指（中指），咀嚼时咬肌隆起最高处。',
    category: '齿痛面瘫主穴',
    indications: '下牙痛、面瘫、口噤不语、腮腺炎、三叉神经痛。',
    niNeedleMethod: '倪师曰：下颌关节闭塞或牙痛难忍，针向地仓透刺，运针施泻法，牙痛立止。'
  },
  {
    name: '下关穴',
    pinyin: 'Xià Guān',
    meridian: '足阳明胃经',
    location: '颧弓下缘，下颌切迹之间的凹陷中，合口有孔张口即闭。',
    category: '耳目面瘫大穴',
    indications: '耳聋耳鸣、三叉神经痛、面瘫、牙痛、颞下颌关节紊乱。',
    niNeedleMethod: '倪师曰：合口取穴，直刺0.5~1寸，治上牙痛与耳鸣重症。'
  },
  {
    name: '头维穴',
    pinyin: 'Tóu Wéi',
    meridian: '足阳明胃经',
    location: '额角发际直上0.5寸，头正中线旁开4.5寸。',
    category: '足阳明与足少阳阳维之会',
    indications: '偏正头痛、眩晕目痛、迎风流泪、眼睑瞤动。',
    niNeedleMethod: '倪师曰：向后沿皮平刺0.5~1寸，专治前额与偏头剧痛。'
  },
  {
    name: '天枢穴',
    pinyin: 'Tiān Shū',
    meridian: '足阳明胃经',
    location: '肚脐旁开2寸。',
    category: '大肠之募穴 / 升降之枢纽',
    indications: '腹胀肠鸣、绕脐腹痛、便秘、泄泻、痢疾、痛经、慢性肠炎。',
    niNeedleMethod: '倪师曰：天地之枢纽，升降之关隘。大便秘结者针之能通，下利溏泄者针之能止，为调理升清降浊第一大穴。'
  },
  {
    name: '梁门穴',
    pinyin: 'Liáng Mén',
    meridian: '足阳明胃经',
    location: '脐上4寸（中脘穴）旁开2寸。',
    category: '胃脘要穴',
    indications: '胃痛呕吐、食欲不振、消化性溃疡、胃下垂。',
    niNeedleMethod: '倪师曰：直刺0.8~1.2寸，能消胃中积食痞块。'
  },
  {
    name: '归来穴',
    pinyin: 'Guī Lái',
    meridian: '足阳明胃经',
    location: '脐下4寸（中极穴）旁开2寸。',
    category: '生殖与疝气要穴',
    indications: '少腹痛、疝气、月经不调、闭经、子宫脱垂、睾丸炎。',
    niNeedleMethod: '倪师曰：使下陷之阳气与胞宫归来！灸归来配合百会，治子宫下垂神效。'
  },
  {
    name: '伏兔穴',
    pinyin: 'Fú Tù',
    meridian: '足阳明胃经',
    location: '大腿前面，髂前上棘与髌底外侧端连线上，髌底上6寸。',
    category: '大腿前侧主穴',
    indications: '腰痛膝冷、下肢麻木瘫痪、脚气水肿、疝气。',
    niNeedleMethod: '倪师曰：形如伏兔。下针直刺1~2寸，使酸胀感放射至膝关节。'
  },
  {
    name: '梁丘穴',
    pinyin: 'Liáng Qiū',
    meridian: '足阳明胃经',
    location: '大腿前面，髂前上棘与髌底外侧端连线上，髌底上2寸。',
    category: '郄穴 (胃经郄穴) / 急性胃痛特效穴',
    indications: '急性胃痉挛胃痛、乳痈、膝关节肿痛、下肢不遂。',
    niNeedleMethod: '倪师曰：郄穴主急症！暴发性急性胃痛、胃痉挛，下针梁丘施强刺激泻法，胃痛立消。'
  },
  {
    name: '犊鼻穴 (外膝眼)',
    pinyin: 'Dú Bí',
    meridian: '足阳明胃经',
    location: '髌韧带外侧凹陷中。',
    category: '膝关节专穴',
    indications: '膝关节酸痛红肿、下肢麻木、屈伸不利、鹤膝风。',
    niNeedleMethod: '倪师曰：向后内方斜刺0.5~1寸，与内膝眼相配（双膝眼），治老寒腿与膝关节积水。'
  },
  {
    name: '足三里',
    pinyin: 'Zú Sān Lǐ',
    meridian: '足阳明胃经',
    location: '犊鼻穴下3寸，胫骨前嵴外侧一横指处。',
    category: '合穴 (属土) / 四总穴之肚腹 / 长寿第一大穴',
    indications: '胃痛呕吐、腹胀腹泻、便秘、消化不良、下肢痹痛、中风瘫痪、虚劳。',
    niNeedleMethod: '倪师曰：肚腹三里留。后天之本在胃，胃气充盛则寿长。直刺1~2寸，强刺激可降胃气止吐，经常施灸可保中气不衰。'
  },
  {
    name: '上巨虚',
    pinyin: 'Shàng Jù Xū',
    meridian: '足阳明胃经',
    location: '足三里穴下3寸。',
    category: '大肠之下合穴',
    indications: '肠鸣腹痛、腹泻便秘、阑尾炎（肠痈）、下肢痿痹。',
    niNeedleMethod: '倪师曰：大肠之下合穴，专调大肠腑气。急性肠炎阑尾炎直刺1~2寸。'
  },
  {
    name: '条口穴',
    pinyin: 'Tiáo Kǒu',
    meridian: '足阳明胃经',
    location: '上巨虚穴下2寸（胫骨前嵴外一横指）。',
    category: '肩周炎特效穴 (条口透承山)',
    indications: '肩臂疼痛不能举、小腿抽筋麻木、下肢痿痹。',
    niNeedleMethod: '倪师曰：五十肩（肩周炎）手臂不能抬举者，取条口穴用3寸长针深刺透向承山穴，边捻针边令患者活动患侧肩膀，立见抬臂自如！'
  },
  {
    name: '下巨虚',
    pinyin: 'Xià Jù Xū',
    meridian: '足阳明胃经',
    location: '条口穴下1寸（足三里下6寸）。',
    category: '小肠之下合穴',
    indications: '小肠气痛、腹泻痢疾、乳痈、下肢麻木。',
    niNeedleMethod: '倪师曰：小肠气化之所，直刺1~1.5寸。'
  },
  {
    name: '丰隆穴',
    pinyin: 'Fēng Lóng',
    meridian: '足阳明胃经',
    location: '外踝尖上8寸，条口穴外侧1寸处。',
    category: '络穴 / 天下化痰第一穴',
    indications: '咳嗽痰多、哮喘、高血脂、眩晕、水肿、癫狂、梅核气。',
    niNeedleMethod: '倪师曰：治痰大穴。无形之痰（脂肪、高血脂、脑雾）与有形之痰皆归丰隆所管。直刺1~1.5寸，运针使针感上传。'
  },
  {
    name: '解溪穴',
    pinyin: 'Jiě Xī',
    meridian: '足阳明胃经',
    location: '足背踝关节横纹中央凹陷中，拇长伸肌腱与趾长伸肌腱之间。',
    category: '经穴 (属火) / 胃经母穴 (虚则补其母)',
    indications: '足下垂、踝关节痛、头痛面肿、便秘、腹胀、胃热。',
    niNeedleMethod: '倪师曰：直刺0.5~0.8寸，治足踝僵硬与胃虚不运。'
  },
  {
    name: '内庭穴',
    pinyin: 'Nèi Tíng',
    meridian: '足阳明胃经',
    location: '足背第2、3趾间，趾蹼缘后方赤白肉际处。',
    category: '荥穴 (属水) / 清泻胃火第一要穴',
    indications: '牙痛、咽喉肿痛、口臭、鼻衄、胃热胃痛、热病汗不出。',
    niNeedleMethod: '倪师曰：胃火暴盛、齿痛如钻、口臭便干者，针刺内庭施泻法，引胃火下行。'
  },
  {
    name: '厉兑穴',
    pinyin: 'Lì Duì',
    meridian: '足阳明胃经',
    location: '足第2趾末节外侧，距趾甲角0.1寸。',
    category: '井穴 (属金) / 胃经子穴 (实则泻其子)',
    indications: '鼻衄齿痛、热病多梦、狂躁、昏迷。',
    niNeedleMethod: '倪师曰：三棱针点刺出血，清阳明暴盛实火。'
  },

  // ========================================================
  // 5. 足太阴脾经 (Spleen - 腿内侧/腹部主干)
  // ========================================================
  {
    name: '隐白穴',
    pinyin: 'Yǐn Bái',
    meridian: '足太阴脾经',
    location: '足大趾末节内侧，距趾甲角0.1寸。',
    category: '井穴 (属木) / 统血止血神穴',
    indications: '便血、崩漏、尿血、月经过多、癫狂、多梦惊悸。',
    niNeedleMethod: '倪师曰：脾统血！女子崩漏暴下不止、便血尿血者，以艾条雀啄灸双侧隐白穴各15分钟，血立止！'
  },
  {
    name: '大都穴',
    pinyin: 'Dà Dū',
    meridian: '足太阴脾经',
    location: '足大趾内侧第1跖趾关节前下方赤白肉际处。',
    category: '荥穴 (属火) / 脾经母穴 (虚则补其母)',
    indications: '腹胀胃痛、呕吐腹泻、身重骨痛、小儿疳积。',
    niNeedleMethod: '倪师曰：直刺0.3~0.5寸，补脾胃阳虚。'
  },
  {
    name: '太白穴',
    pinyin: 'Tài Bái',
    meridian: '足太阴脾经',
    location: '第1跖骨小头后下方赤白肉际凹陷中。',
    category: '输穴 (属土) / 原穴 / 健脾除湿专穴',
    indications: '胃痛腹胀、肠鸣泄泻、便秘、水肿、身重肢冷。',
    niNeedleMethod: '倪师曰：脾经原穴，土中之土。直刺0.5~0.8寸，能大运脾土，升清降浊。'
  },
  {
    name: '公孙穴',
    pinyin: 'Gōng Sūn',
    meridian: '足太阴脾经',
    location: '第1跖骨基底部的前下方，赤白肉际处。',
    category: '络穴 / 八脉交会穴（通于冲脉）',
    indications: '胃痛呕吐、腹痛腹泻、心绞痛、月经不调、胎衣不下。',
    niNeedleMethod: '倪师曰：八脉交会穴，通冲脉。公孙内关胃心胸！凡胸痹、胃痛、呕吐者，公孙配内关下针立解。'
  },
  {
    name: '三阴交',
    pinyin: 'Sān Yīn Jiāo',
    meridian: '足太阴脾经',
    location: '内踝尖上3寸，胫骨内侧缘后方。',
    category: '足三阴经（肝脾肾）之交会穴 / 妇科圣穴',
    indications: '月经不调、痛经、崩漏、带下、遗尿、失眠、脾胃虚弱、下肢水肿。',
    niNeedleMethod: '倪师曰：统调肝脾肾三脏，妇科第一要穴。直刺1~1.5寸。孕妇严禁下针，以防动胎气。'
  },
  {
    name: '地机穴',
    pinyin: 'Dì Jī',
    meridian: '足太阴脾经',
    location: '阴陵泉穴下3寸，胫骨内侧缘后方。',
    category: '郄穴 (脾经郄穴) / 痛经特效穴',
    indications: '痛经、崩漏、月经不调、腹痛水肿、小便不利。',
    niNeedleMethod: '倪师曰：剧烈痛经、腹部剧痛，下针地机施强刺激，痛立止。'
  },
  {
    name: '阴陵泉',
    pinyin: 'Yīn Líng Quán',
    meridian: '足太阴脾经',
    location: '胫骨内侧髁下缘与胫骨内侧缘之间的凹陷中。',
    category: '合穴 (属水) / 脾经利水第一要穴',
    indications: '水肿、小便不利、腹胀腹泻、黄疸、膝关节红肿疼痛。',
    niNeedleMethod: '倪师曰：脾主运化水湿，阴陵泉为水穴。下焦水饮蓄积、下肢浮肿者，针刺此穴引水下行，配阳陵泉透针治膝痛。'
  },
  {
    name: '血海穴',
    pinyin: 'Xuè Hǎi',
    meridian: '足太阴脾经',
    location: '屈膝，大腿内侧，髌底内侧端上2寸，股内侧肌隆起处。',
    category: '理血大穴',
    indications: '月经不调、痛经、经闭、荨麻疹、湿疹皮肤瘙痒、丹毒。',
    niNeedleMethod: '倪师曰：治风先治血，血行风自灭。一切血分瘀滞或血虚生燥之皮肤瘙痒，直刺1~1.5寸。'
  },
  {
    name: '大包穴',
    pinyin: 'Dà Bāo',
    meridian: '足太阴脾经',
    location: '侧胸部腋中线上，第6肋间隙中。',
    category: '脾之大络 / 统摄全身阴阳经络',
    indications: '全身百节酸痛无力、胸胁喘满、脏腑虚损。',
    niNeedleMethod: '倪师曰：脾之大络，总统全身诸络。斜刺0.3~0.5寸，治全身肌肉骨节酸懒。'
  },

  // ========================================================
  // 6. 足少阳胆经 (Gallbladder - 头部/腰胁/腿外侧主干)
  // ========================================================
  {
    name: '风池穴',
    pinyin: 'Fēng Chí',
    meridian: '足少阳胆经',
    location: '枕骨下方，胸锁乳突肌与斜方肌上端之间的凹陷中。',
    category: '少阳阳维交会穴 / 祛风第一大穴',
    indications: '外感风寒、偏正头痛、眩晕、中风口歪、耳鸣目赤、颈项僵硬。',
    niNeedleMethod: '倪师曰：风邪聚集之池。针刺宜向对侧鼻尖方向斜刺0.8~1.2寸，手法轻柔，能驱周身一切内风与外风。'
  },
  {
    name: '肩井穴',
    pinyin: 'Jiān Jǐng',
    meridian: '足少阳胆经',
    location: '肩上，大椎穴与肩峰端连线的中点。',
    category: '手足少阳阳维交会 / 通经下气要穴',
    indications: '肩背酸痛强急、颈椎病、难产、乳痈乳少、中风气逆。',
    niNeedleMethod: '倪师曰：肩井下气极快！直刺0.5~0.8寸，严禁深刺以防伤及肺尖；孕妇绝对禁针！配足三里能引气下行。'
  },
  {
    name: '日月穴',
    pinyin: 'Rì Yuè',
    meridian: '足少阳胆经',
    location: '乳头直下，第7肋间隙（期门穴下一肋）。',
    category: '胆之募穴',
    indications: '胁肋疼痛、黄疸、呕吐吞酸、胆囊炎胆结石。',
    niNeedleMethod: '倪师曰：胆之募穴，沿肋骨平刺0.5~0.8寸。'
  },
  {
    name: '京门穴',
    pinyin: 'Jīng Mén',
    meridian: '足少阳胆经',
    location: '侧腰部，第12肋游离端下际。',
    category: '肾之募穴',
    indications: '腰痛难屈伸、腹胀肠鸣、水道不利、水肿。',
    niNeedleMethod: '倪师曰：肾之募穴，直刺0.5~1寸，治水虚腰冷。'
  },
  {
    name: '带脉穴',
    pinyin: 'Dài Mài',
    meridian: '足少阳胆经',
    location: '侧腹部，第11肋游离端直下平肚脐神阙穴处。',
    category: '带脉交会穴 / 妇科束腹要穴',
    indications: '带下病、月经不调、小腹冷痛、腰如束带、疝气。',
    niNeedleMethod: '倪师曰：带脉不引则下焦虚寒白带下注。直刺1~1.5寸，可灸，固摄带脉。'
  },
  {
    name: '环跳穴',
    pinyin: 'Huán Tiào',
    meridian: '足少阳胆经',
    location: '股骨大转子高点与骶管裂孔连线的外1/3与内2/3交点处。',
    category: '回阳九针之一 / 治坐骨神经痛第一要穴',
    indications: '坐骨神经痛、下肢瘫痪、半身不遂、腰腿冷痛、髋关节炎。',
    niNeedleMethod: '倪师曰：需用3~4寸长针深刺入髋关节窝内，令下肢产生放射性触电麻感，坐骨神经痛立愈。'
  },
  {
    name: '风市穴',
    pinyin: 'Fēng Shì',
    meridian: '足少阳胆经',
    location: '大腿外侧中线，立正垂手中指尖所指处。',
    category: '祛风通络大穴',
    indications: '半身不遂、下肢痿痹、坐骨神经痛、全身皮肤瘙痒、脚气。',
    niNeedleMethod: '倪师曰：风市主一身之风痒！直刺1.5~2寸，治下肢麻痹与顽固荨麻疹。'
  },
  {
    name: '阳陵泉',
    pinyin: 'Yáng Líng Quán',
    meridian: '足少阳胆经',
    location: '腓骨小头前下方凹陷中。',
    category: '合穴 (属土) / 八会穴之筋会 / 下肢关节主穴',
    indications: '胁肋疼痛、口苦呕吐、下肢痿痹麻木、膝痛、筋骨挛缩。',
    niNeedleMethod: '倪师曰：筋会阳陵泉！一切抽筋、韧带扭伤、肌肉硬化不仁，直刺1~1.5寸透阴陵泉，诸筋自柔。'
  },
  {
    name: '悬钟穴 (绝骨)',
    pinyin: 'Xuán Zhōng',
    meridian: '足少阳胆经',
    location: '外踝尖上3寸，腓骨后缘。',
    category: '八会穴之髓会 / 健脑补髓要穴',
    indications: '颈项强痛、中风偏瘫、下肢痿痹、足下垂、贫血健忘。',
    niNeedleMethod: '倪师曰：髓会绝骨！脑为髓海，下肢骨髓所出。直刺1~1.5寸，能补脑髓、强筋骨。'
  },
  {
    name: '丘墟穴',
    pinyin: 'Qiū Xū',
    meridian: '足少阳胆经',
    location: '外踝前下方，趾长伸肌腱外侧凹陷中。',
    category: '胆经原穴',
    indications: '胸胁痛、踝关节扭伤、目生翳膜、下肢痿痹。',
    niNeedleMethod: '倪师曰：直刺0.5~1寸，透照海穴，治胸胁郁热与足踝痛。'
  },
  {
    name: '足临泣',
    pinyin: 'Zú Lín Qì',
    meridian: '足少阳胆经',
    location: '第4、5跖骨结合部前方凹陷中。',
    category: '输穴 (属木) / 八脉交会穴（通带脉）',
    indications: '偏头痛、乳痈、月经不调、目赤肿痛、足跗肿痛。',
    niNeedleMethod: '倪师曰：通带脉！外关配临泣，主治耳目偏头痛与妇女乳房胀痛。直刺0.5~0.8寸。'
  },

  // ========================================================
  // 7. 足厥阴肝经 (Liver - 腿内侧/少腹/生殖主干)
  // ========================================================
  {
    name: '大敦穴',
    pinyin: 'Dà Dūn',
    meridian: '足厥阴肝经',
    location: '足大趾末节外侧（靠第2趾侧），距趾甲角0.1寸。',
    category: '井穴 (属木) / 疝气急症神穴',
    indications: '疝气偏坠、睾丸肿痛、崩漏、子宫下垂、癫痫昏厥。',
    niNeedleMethod: '倪师曰：男子疝气小腹痛、女子崩漏，直接用艾炷微火灸大敦穴三壮，立止疝痛！'
  },
  {
    name: '行间穴',
    pinyin: 'Xíng Jiān',
    meridian: '足厥阴肝经',
    location: '足背侧第1、2趾间，趾蹼缘后方赤白肉际处。',
    category: '荥穴 (属火) / 肝经子穴 (实则泻其子)',
    indications: '头晕脑胀、暴躁发怒、目赤耳鸣、青光眼、小便热涩。',
    niNeedleMethod: '倪师曰：肝火暴盛、目眦尽裂者，取行间以泻其子火，斜刺0.5寸，能立平暴亢之肝阳。'
  },
  {
    name: '太冲穴',
    pinyin: 'Tài Chōng',
    meridian: '足厥阴肝经',
    location: '足背侧，第1、2跖骨结合部之前的凹陷中。',
    category: '输穴 / 原穴 / 四关穴之一',
    indications: '头痛眩晕、高血压、急躁易怒、目赤胁痛、月经不调、疝气。',
    niNeedleMethod: '倪师曰：肝为刚脏，太冲为消气熄风第一要穴。向足底方向直刺0.5~1寸，与合谷配合（四关穴）能通经活络、调和气血。'
  },
  {
    name: '中封穴',
    pinyin: 'Zhōng Fēng',
    meridian: '足厥阴肝经',
    location: '内踝前1寸，胫骨前肌腱内侧凹陷中。',
    category: '经穴 (属金)',
    indications: '疝气、小便不利、精索静脉曲张、足冷内踝痛。',
    niNeedleMethod: '倪师曰：直刺0.5~0.8寸，通厥阴下焦经脉。'
  },
  {
    name: '曲泉穴',
    pinyin: 'Qū Quán',
    meridian: '足厥阴肝经',
    location: '屈膝，膝内侧横纹头上方，半腱肌肌腱内侧凹陷中。',
    category: '合穴 (属水) / 肝经母穴 (虚则补其母)',
    indications: '阴痒阴痛、痛经、子宫脱垂、阳痿遗精、膝内侧痛。',
    niNeedleMethod: '倪师曰：水生木，肝家虚证（如肝血不足、双目干涩、筋惕肉瞤）必补曲泉。直刺1~1.5寸。'
  },
  {
    name: '章门穴',
    pinyin: 'Zhāng Mén',
    meridian: '足厥阴肝经',
    location: '侧腹部第11肋游离端下际。',
    category: '脾之募穴 / 八会穴之脏会',
    indications: '腹胀肠鸣、消化不良、胁痛黄疸、肝脾肿大、水肿痞块。',
    niNeedleMethod: '倪师曰：脏会章门！五脏有疾皆可取章门。斜刺0.5~0.8寸，能调理肝脾不调。'
  },
  {
    name: '期门穴',
    pinyin: 'Qī Mén',
    meridian: '足厥阴肝经',
    location: '乳头直下，第6肋间隙中。',
    category: '肝之募穴',
    indications: '胸胁胀痛、黄疸、呕逆吞酸、乳痈、疟疾、伤寒热入血室。',
    niNeedleMethod: '倪师曰：妇人伤寒中风，经水适断，热入血室者，刺期门随其实而泻之。沿肋骨平刺0.5~0.8寸。'
  },

  // ========================================================
  // 8. 足少阴肾经 (Kidney - 足底/内踝/胸腹主干)
  // ========================================================
  {
    name: '涌泉穴',
    pinyin: 'Yǒng Quán',
    meridian: '足少阴肾经',
    location: '足底前1/3凹陷中，屈足卷趾时足心最深凹陷处。',
    category: '井穴 (属木) / 回阳九针之一',
    indications: '昏迷休克、高血压危象、小儿惊风、头顶剧痛、足心发热。',
    niNeedleMethod: '倪师曰：肾出于涌泉，地下泉水涌出之象。直刺0.5~1寸。下虚上实之头痛高热，针涌泉引火归原，立降上焦邪火。'
  },
  {
    name: '然谷穴',
    pinyin: 'Rán Gǔ',
    meridian: '足少阴肾经',
    location: '足内侧缘，舟骨粗隆下方赤白肉际凹陷中。',
    category: '荥穴 (属火) / 滋阴降火穴',
    indications: '消渴口干、咽喉肿痛、咯血、月经不调、阳痿、足跗痛。',
    niNeedleMethod: '倪师曰：肾经荥穴，主治阴虚内热与糖尿病消渴。直刺0.5~0.8寸。'
  },
  {
    name: '太溪穴',
    pinyin: 'Tài Xī',
    meridian: '足少阴肾经',
    location: '内踝后方，内踝尖与跟腱之间的凹陷处。',
    category: '输穴 / 原穴 / 滋肾第一大穴',
    indications: '头晕耳鸣、腰膝酸软、消渴咽干、男子遗精、失眠健忘。',
    niNeedleMethod: '倪师曰：真阴真阳之所出。肾经原穴，回阴补虚之源泉。直刺0.5~1寸，可透昆仑穴，大补先天肾元。'
  },
  {
    name: '照海穴',
    pinyin: 'Zhào Hǎi',
    meridian: '足少阴肾经',
    location: '内踝尖正下方凹陷中。',
    category: '八脉交会穴（通于阴跷脉）',
    indications: '咽喉干燥、失眠多梦、癫痫、月经不调、便秘。',
    niNeedleMethod: '倪师曰：列缺配照海，喉咙气管病皆愈。直刺0.5~0.8寸，能生津止渴、交通心肾。'
  },
  {
    name: '复溜穴',
    pinyin: 'Fù Liū',
    meridian: '足少阴肾经',
    location: '太溪穴直上2寸，跟腱前缘。',
    category: '经穴 (属金) / 肾经母穴 (虚则补其母) / 止汗发汗神穴',
    indications: '水肿腹胀、无汗或盗汗自汗、腹泻泄泻、下肢痿痹。',
    niNeedleMethod: '倪师曰：复溜能使肾水重新流动！凡无汗者针之能出汗，多汗盗汗者针之能止汗。合谷配复溜为调汗第一绝技。'
  },
  {
    name: '筑宾穴',
    pinyin: 'Zhù Bīn',
    meridian: '足少阴肾经',
    location: '太溪穴直上5寸，腓肠肌肌腹内下方。',
    category: '阴维脉之郄穴 / 排毒解毒第一穴',
    indications: '癫狂痫、疝气、小腿疼痛、解胎毒、解药物食物重金属之毒。',
    niNeedleMethod: '倪师曰：天下第一解毒大穴！凡误服毒药、重金属中毒、胎毒，直刺1~1.5寸，配合灸法解百毒。'
  },
  {
    name: '阴谷穴',
    pinyin: 'Yīn Gǔ',
    meridian: '足少阴肾经',
    location: '腘窝内侧，半腱肌肌腱与半膜肌肌腱之间。',
    category: '合穴 (属水)',
    indications: '小便不利、崩漏、阳痿、膝内侧痛。',
    niNeedleMethod: '倪师曰：直刺1~1.5寸，利下焦水湿。'
  },

  // ========================================================
  // 9. 手太阴肺经 (Lung - 手臂上肢主干)
  // ========================================================
  {
    name: '中府穴',
    pinyin: 'Zhōng Fǔ',
    meridian: '手太阴肺经',
    location: '胸部外上方，胸前壁外上方，平第1肋间隙，距前正中线旁开6寸。',
    category: '肺之募穴 / 手足太阴交会穴',
    indications: '咳嗽气喘、胸中烦满、胸痛、肺痈、肩背痛。',
    niNeedleMethod: '倪师曰：肺之募穴，向外斜刺0.5~0.8寸，严禁向内深刺以防伤及肺脏引起气胸。'
  },
  {
    name: '尺泽穴',
    pinyin: 'Chǐ Zé',
    meridian: '手太阴肺经',
    location: '肘横纹中，肱二头肌腱桡侧凹陷处。',
    category: '合穴 (属水) / 肺经子穴 (实则泻其子)',
    indications: '咳嗽、气喘、咯血、胸部胀满、咽喉肿痛、小儿惊风。',
    niNeedleMethod: '倪师曰：肺金生肾水，尺泽为水穴。肺家实热（如肺炎、吐血、高热咳喘）泻尺泽，以三棱针点刺微出血神效。'
  },
  {
    name: '孔最穴',
    pinyin: 'Kǒng Zuì',
    meridian: '手太阴肺经',
    location: '腕横纹上7寸，尺泽穴与太渊穴连线上。',
    category: '郄穴 (肺经郄穴) / 咯血痔疮特效穴',
    indications: '咯血、咳喘急症、咽喉肿痛、痔疮便血、肘臂挛痛。',
    niNeedleMethod: '倪师曰：肺经急症必取孔最！急性咳血、痔疮出血，直刺0.5~1寸，立止血清热。'
  },
  {
    name: '列缺穴',
    pinyin: 'Liè Quē',
    meridian: '手太阴肺经',
    location: '桡骨茎突上方，腕横纹上1.5寸，两手虎口交叉食指尽处。',
    category: '络穴 / 八脉交会穴（通任脉）/ 四总穴之头项',
    indications: '头痛项强、咳嗽气喘、面瘫偏头痛、咽喉干痛。',
    niNeedleMethod: '倪师曰：头项寻列缺！凡后脑头痛、颈项僵硬不能转动，斜刺0.5~0.8寸向上，立见转侧自如。'
  },
  {
    name: '太渊穴',
    pinyin: 'Tài Yuān',
    meridian: '手太阴肺经',
    location: '腕掌侧横纹桡侧，桡动脉搏动处。',
    category: '输穴 (属土) / 原穴 / 八会穴之脉会',
    indications: '咳嗽气喘、无脉症、脉管炎、胸闷心痛、腕痛。',
    niNeedleMethod: '倪师曰：脉会太渊！一切血管硬化、无脉症必取太渊。避开桡动脉直刺0.3~0.5寸。'
  },
  {
    name: '鱼际穴',
    pinyin: 'Yú Jì',
    meridian: '手太阴肺经',
    location: '第1掌骨中点桡侧，赤白肉际处。',
    category: '荥穴 (属火) / 清宣肺热穴',
    indications: '咽干喉痛、失音失语、发热咳血、小儿疳积。',
    niNeedleMethod: '倪师曰：清泻肺经实火。直刺0.5~0.8寸。'
  },
  {
    name: '少商穴',
    pinyin: 'Shào Shāng',
    meridian: '手太阴肺经',
    location: '拇指末节桡侧，距指甲角0.1寸。',
    category: '井穴 (属木) / 十三鬼穴之一',
    indications: '咽喉肿痛、乳蛾喉痹、高热昏迷、中风失语、鼻衄。',
    niNeedleMethod: '倪师曰：急性扁桃体炎、咽喉如刀割者，用三棱针在少商点刺放血两滴，喉痛立消，起手回春。'
  },

  // ========================================================
  // 10. 手阳明大肠经 (Large Intestine - 手臂/面颊主干)
  // ========================================================
  {
    name: '商阳穴',
    pinyin: 'Shāng Yáng',
    meridian: '手阳明大肠经',
    location: '食指末节桡侧，距指甲角0.1寸。',
    category: '井穴 (属金) / 开窍退热穴',
    indications: '高热不退、昏迷、齿痛、咽喉肿痛。',
    niNeedleMethod: '倪师曰：三棱针点刺放血，清阳明暴热。'
  },
  {
    name: '合谷穴',
    pinyin: 'Hé Gǔ',
    meridian: '手阳明大肠经',
    location: '手背第1、2掌骨间，第2掌骨桡侧中点处。',
    category: '原穴 / 四总穴之面口',
    indications: '头痛目痛、齿痛喉痹、面瘫口眼歪斜、外感发热无汗或多汗。',
    niNeedleMethod: '倪师曰：面口合谷收。头面五官一切病痛必取合谷。可直刺0.5~1寸，配太冲（开四关），妇人妊娠严禁强刺激以防堕胎。'
  },
  {
    name: '手三里',
    pinyin: 'Shǒu Sān Lǐ',
    meridian: '手阳明大肠经',
    location: '曲池穴下2寸（在阳溪与曲池连线上）。',
    category: '经络通调大穴',
    indications: '手臂麻痛不遂、胃痛腹泻、齿痛项强。',
    niNeedleMethod: '倪师曰：通调上肢气血与肠胃之要穴，配曲池可治上肢偏瘫不举。直刺1~1.5寸。'
  },
  {
    name: '曲池穴',
    pinyin: 'Qū Chí',
    meridian: '手阳明大肠经',
    location: '屈肘成直角，肘横纹外侧端与肱骨外上髁连线中点。',
    category: '合穴 (属土) / 清热排毒大穴',
    indications: '高血压、皮肤瘙痒湿疹、手臂麻木疼痛、外感咽痛、热病。',
    niNeedleMethod: '倪师曰：曲池为阳明合穴，土生万物，清热化湿通络之王。直刺1~1.5寸，皮肤病透向少海，能散周身风热与大肠实热。'
  },
  {
    name: '肩髃穴',
    pinyin: 'Jiān Yú',
    meridian: '手阳明大肠经',
    location: '肩峰端下缘，外展手臂时肩峰前下方凹陷中。',
    category: '手阳明与阳跷脉交会 / 肩关节第一要穴',
    indications: '肩周炎、手臂不举、半身不遂、风疹湿疹。',
    niNeedleMethod: '倪师曰：肩周炎必取肩髃！臂外展90度，向极泉方向透刺1.5~2.5寸，通治手臂肩胛顽固疼痛。'
  },
  {
    name: '迎香穴',
    pinyin: 'Yíng Xiāng',
    meridian: '手阳明大肠经',
    location: '鼻翼外缘中点旁，鼻唇沟中。',
    category: '手足阳明交会穴 / 鼻科第一神穴',
    indications: '鼻塞流涕、鼻炎鼻窦炎、鼻衄、口眼歪斜、面痒浮肿。',
    niNeedleMethod: '倪师曰：凡鼻渊鼻塞不闻香臭者，向内上方沿皮平刺0.3~0.5寸，针入鼻孔立通！'
  },

  // ========================================================
  // 11. 手厥阴心包经 (Pericardium - 手臂前侧主干)
  // ========================================================
  {
    name: '曲泽穴',
    pinyin: 'Qū Zé',
    meridian: '手厥阴心包经',
    location: '肘微屈，在肘横纹中，肱二头肌腱尺侧缘。',
    category: '合穴 (属水)',
    indications: '心痛心悸、中暑、吐泻、热病烦躁。',
    niNeedleMethod: '倪师曰：三棱针点刺放血，急救中暑热病与急性肠胃炎。'
  },
  {
    name: '内关穴',
    pinyin: 'Nèi Guān',
    meridian: '手厥阴心包经',
    location: '腕掌侧横纹上2寸，掌长肌腱与桡侧腕屈肌腱之间。',
    category: '络穴 / 八脉交会穴（通阴维脉）',
    indications: '心痛心悸、心律失常、胸闷胸痛、胃痛呕吐、失眠晕车。',
    niNeedleMethod: '倪师曰：心包代心受过，内关为救心之第一要穴！直刺0.5~1寸，透外关穴，能解胸阳不宣、心痛彻背之急症。'
  },
  {
    name: '大陵穴',
    pinyin: 'Dà Líng',
    meridian: '手厥阴心包经',
    location: '腕掌侧远端横纹正中，掌长肌腱与桡侧腕屈肌腱之间。',
    category: '输穴 (属土) / 原穴 / 十三鬼穴之一',
    indications: '心痛心悸、胃痛口臭、口疮失眠、狂躁惊厥。',
    niNeedleMethod: '倪师曰：直刺0.3~0.5寸，清心胃之实火。'
  },
  {
    name: '劳宫穴',
    pinyin: 'Láo Gōng',
    meridian: '手厥阴心包经',
    location: '掌心横纹中，屈指握拳时中指尖所指处。',
    category: '荥穴 (属火) / 清心降火穴',
    indications: '心绞痛、中风昏迷、口疮口臭、手心发热、心神不宁。',
    niNeedleMethod: '倪师曰：心包之荥穴。心火亢盛、夜不能寐、口舌生疮者，直刺0.3~0.5寸，清泻心火不伤正气。'
  },
  {
    name: '中冲穴',
    pinyin: 'Zhōng Chōng',
    meridian: '手厥阴心包经',
    location: '中指末端最高点中央。',
    category: '井穴 (属木) / 开窍急救穴',
    indications: '中风昏迷、中暑舌强、小儿夜啼、心痛。',
    niNeedleMethod: '倪师曰：点刺放血，立苏神识。'
  },

  // ========================================================
  // 12. 手少阳三焦经 (San Jiao - 手臂外侧/头面主干)
  // ========================================================
  {
    name: '中渚穴',
    pinyin: 'Zhōng Zhǔ',
    meridian: '手少阳三焦经',
    location: '手背部第4、5掌骨间，掌指关节后方凹陷中。',
    category: '输穴 (属木) / 耳鸣耳聋特效穴',
    indications: '耳鸣耳聋、头痛目赤、咽喉肿痛、手不能屈伸。',
    niNeedleMethod: '倪师曰：治少阳耳鸣耳聋之必取穴！向掌心方向斜刺0.5~0.8寸。'
  },
  {
    name: '外关穴',
    pinyin: 'Wài Guān',
    meridian: '手少阳三焦经',
    location: '腕背侧横纹上2寸，尺骨与桡骨之间（正对内关）。',
    category: '络穴 / 八脉交会穴（通阳维脉）',
    indications: '外感发热头痛、偏头痛、耳鸣耳聋、肋间神经痛、瘰疬。',
    niNeedleMethod: '倪师曰：通阳维脉！外关透内关，能和解表里少阳，开通一身三焦郁滞之气。'
  },
  {
    name: '支沟穴',
    pinyin: 'Zhī Gōu',
    meridian: '手少阳三焦经',
    location: '腕背侧横纹上3寸，尺骨与桡骨之间。',
    category: '经穴 (属火) / 通便行气神穴',
    indications: '习惯性便秘、肋间神经痛（胁肋痛）、带状疱疹、暴喑。',
    niNeedleMethod: '倪师曰：通便神穴！凡大便燥结不通者，针刺支沟配合照海穴，大便立下，名震医林。'
  },
  {
    name: '翳风穴',
    pinyin: 'Yì Fēng',
    meridian: '手少阳三焦经',
    location: '耳垂后方，乳突与下颌角之间的凹陷中。',
    category: '耳聋面瘫要穴',
    indications: '耳聋耳鸣、中耳炎、面瘫口眼歪斜、牙关紧闭、腮腺炎。',
    niNeedleMethod: '倪师曰：针尖向对侧眼窝方向斜刺1~1.5寸，治顽固性面瘫与神经性耳聋。'
  },
  {
    name: '丝竹空',
    pinyin: 'Sī Zhú Kōng',
    meridian: '手少阳三焦经',
    location: '眉梢外端凹陷中。',
    category: '头面五官要穴',
    indications: '头痛眩晕、目赤肿痛、眼睑瞤动、癫痫。',
    niNeedleMethod: '倪师曰：向后沿皮平刺0.5寸，治偏头痛与面肌抽搐。'
  },

  // ========================================================
  // 13. 手少阴心经与手太阳小肠经 (Heart & Small Intestine)
  // ========================================================
  {
    name: '少海穴',
    pinyin: 'Shào Hǎi',
    meridian: '手少阴心经',
    location: '屈肘，肘横纹内侧端与肱骨内上髁连线中点。',
    category: '合穴 (属水)',
    indications: '心痛健忘、手臂麻痛、瘰疬、癫狂。',
    niNeedleMethod: '倪师曰：心经合穴，直刺0.5~1寸，曲池透少海治皮肤顽疾。'
  },
  {
    name: '神门穴',
    pinyin: 'Shén Mén',
    meridian: '手少阴心经',
    location: '腕掌侧横纹尺侧端，尺侧腕屈肌腱桡侧凹陷处。',
    category: '输穴 (属土) / 原穴 / 安神第一大穴',
    indications: '失眠多梦、惊悸怔忡、健忘痴呆、癫狂痫、心痛。',
    niNeedleMethod: '倪师曰：心藏神，神门为心之门户。直刺0.3~0.5寸，能养心安神，治彻夜难眠如神助。'
  },
  {
    name: '少冲穴',
    pinyin: 'Shào Chōng',
    meridian: '手少阴心经',
    location: '小指末节桡侧，距指甲角0.1寸。',
    category: '井穴 (属木) / 开窍急救穴',
    indications: '心悸心痛、发热昏迷、小儿惊风。',
    niNeedleMethod: '倪师曰：三棱针点刺放血，急救心衰昏迷。'
  },
  {
    name: '后溪穴',
    pinyin: 'Hòu Xī',
    meridian: '手太阳小肠经',
    location: '微握拳，第5掌指关节后尺侧远端赤白肉际处。',
    category: '输穴 (属木) / 八脉交会穴（通督脉）',
    indications: '颈项强痛、腰脊疼痛、落枕、头痛目赤、癫痫、盗汗。',
    niNeedleMethod: '倪师曰：通督脉！凡颈椎病、急性腰扭伤、督脉所过之处病变，后溪透劳宫，立解项脊强痛。'
  },
  {
    name: '养老穴',
    pinyin: 'Yǎng Lǎo',
    meridian: '手太阳小肠经',
    location: '尺骨小头近端桡侧凹陷中。',
    category: '郄穴 (小肠经郄穴) / 老年目疾专穴',
    indications: '目视不明、老花眼、肩臂腰腿痛、落枕。',
    niNeedleMethod: '倪师曰：老年人视物模糊、肩臂痛者必取养老穴。斜刺0.5~0.8寸。'
  },
  {
    name: '天宗穴',
    pinyin: 'Tiān Zōng',
    meridian: '手太阳小肠经',
    location: '肩胛骨冈下窝中央凹陷处（平第4胸椎）。',
    category: '肩胛乳房大穴',
    indications: '肩胛疼痛、肩周炎、气喘胸闷、乳痈乳腺增生。',
    niNeedleMethod: '倪师曰：肩胛部与乳腺病变必查天宗压痛。直刺或斜刺0.5~1寸，治乳腺小叶增生神验。'
  },
  {
    name: '听宫穴',
    pinyin: 'Tīng Gōng',
    meridian: '手太阳小肠经',
    location: '耳屏正中与下颌髁突之间的凹陷中，张口取穴。',
    category: '手足少阳与手太阳交会 / 耳科第一穴',
    indications: '耳鸣耳聋、聤耳流脓、牙痛、三叉神经痛。',
    niNeedleMethod: '倪师曰：张口取穴！直刺1~1.5寸，耳中如风声蝉鸣立止。'
  },

  // ========================================================
  // 14. 经外奇穴 (Extraordinary Acupoints - 急救与安神要穴)
  // ========================================================
  {
    name: '印堂穴',
    pinyin: 'Yìn Táng',
    meridian: '经外奇穴',
    location: '额部，两眉头连线之中点处。',
    category: '经外奇穴 / 醒脑安神通鼻要穴',
    indications: '前额头痛、眩晕失眠、鼻渊鼻塞、小儿惊风、心神不宁。',
    niNeedleMethod: '倪师曰：印堂为神明之窗，可察病气吉凶。以左手拇食指捏起局部皮肤，向下沿皮平刺0.3~0.5寸，立醒神安眠、通利鼻窍。'
  },
  {
    name: '十宣穴',
    pinyin: 'Shí Xuān',
    meridian: '经外奇穴',
    location: '手十指尖端，距指甲游离缘0.1寸，左右共十穴。',
    category: '经外奇穴 / 倪师急救九针核心放血穴',
    indications: '中风闭证昏迷、高热惊厥、中暑晕厥、休克、咽喉暴肿、手指麻木。',
    niNeedleMethod: '倪师曰：十指连心，阴阳经脉交接之极处！遇中风牙关紧闭、高热抽搐，以三棱针依次点刺十指尖端，各挤出黑紫血一两滴，瞬间泄热开窍、化险为夷。'
  }
];

const seenAcupointNames = new Set<string>();
export const acupunctureData: Acupoint[] = [
  ...baseAcupunctureData,
  ...acupunctureExtendedData,
].filter(p => {
  const key = p.name.replace(/穴$/, '').trim();
  if (seenAcupointNames.has(key)) return false;
  seenAcupointNames.add(key);
  return true;
});

