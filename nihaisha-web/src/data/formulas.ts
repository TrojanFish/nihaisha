import { formulasExtendedData } from './formulasExtended';
import { formulasExtended2Data } from './formulasExtended2';

export interface Formula {
  id: string;
  name: string;
  category: string;
  meridian: '太阳篇' | '阳明篇' | '少阳篇' | '太阴篇' | '少阴篇' | '厥阴篇' | '水气病' | '杂病与妇科';
  ingredients: { herb: string; dosage: string }[];
  symptoms: string[];
  pulse: string;
  indications: string;
  niInsights: string;
  contraindications: string;
}

const baseFormulasData: Formula[] = [
  {
    "id": "f-guizhi",
    "name": "桂枝汤",
    "category": "太阳篇·中风表虚",
    "meridian": "太阳篇",
    "ingredients": [
      {
        "herb": "桂枝",
        "dosage": "三两 (9~12g)"
      },
      {
        "herb": "白芍",
        "dosage": "三两 (9~12g)"
      },
      {
        "herb": "生姜",
        "dosage": "三两 (9~12g)"
      },
      {
        "herb": "大枣",
        "dosage": "十二枚 (4~6枚)"
      },
      {
        "herb": "炙甘草",
        "dosage": "二两 (6g)"
      }
    ],
    "symptoms": [
      "发热",
      "恶风",
      "微发热",
      "汗出",
      "鼻塞流清涕",
      "头痛",
      "恶心干呕"
    ],
    "pulse": "脉浮缓、浮弱",
    "indications": "太阳中风，发热恶风，啬啬恶寒，淅淅恶风，翕翕发热，鼻鸣干呕，自汗出。",
    "niInsights": "万世群方之首。桂枝主气分、主阳、能化气行水；白芍主血分、主阴、能敛阴止痛。桂枝与白芍1:1是解肌调营卫。服药后必须啜热稀粥一升以助胃气，温覆令微汗，病邪自解。",
    "contraindications": "酒客病不可服；表实无汗、温病内热炽盛者忌用。"
  },
  {
    "id": "f-guizhi-gegen",
    "name": "桂枝加葛根汤",
    "category": "太阳篇·经气不利",
    "meridian": "太阳篇",
    "ingredients": [
      {
        "herb": "葛根",
        "dosage": "四两 (15~20g)"
      },
      {
        "herb": "桂枝",
        "dosage": "二两 (6~9g)"
      },
      {
        "herb": "白芍",
        "dosage": "二两 (6~9g)"
      },
      {
        "herb": "生姜",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "大枣",
        "dosage": "十二枚"
      },
      {
        "herb": "炙甘草",
        "dosage": "二两 (6g)"
      }
    ],
    "symptoms": [
      "项背强急",
      "发热",
      "恶风",
      "汗出",
      "头痛"
    ],
    "pulse": "脉浮缓或浮紧",
    "indications": "太阳病，项背强几几，反汗出恶风者。用于落枕、颈椎病、颈部肌肉痉挛疼痛。",
    "niInsights": "葛根升津液上行于项背经络。葛根必须重用，起步20g~30g，能生津通络解肌痉挛。",
    "contraindications": "阴虚无津液严重口渴者，需随证配合养阴。"
  },
  {
    "id": "f-guizhi-fuzi",
    "name": "桂枝加附子汤",
    "category": "太阳篇·阳虚漏汗",
    "meridian": "太阳篇",
    "ingredients": [
      {
        "herb": "桂枝",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "白芍",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "生姜",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "大枣",
        "dosage": "十二枚"
      },
      {
        "herb": "炙甘草",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "炮附子",
        "dosage": "一枚 (10~15g)"
      }
    ],
    "symptoms": [
      "汗出",
      "漏汗不止",
      "怕冷",
      "手足冰冷",
      "小便难",
      "四肢沉重"
    ],
    "pulse": "脉微弱无力",
    "indications": "太阳病发汗太过，遂漏汗不止，其人恶风，小便难，四肢微急，难以屈伸。",
    "niInsights": "发汗过头损伤了心阳与卫阳，导致毛孔大开收不住。炮附子温经固表止漏汗，甘草配白芍酸甘化阴救津液。",
    "contraindications": "实热内结便秘者慎用。"
  },
  {
    "id": "f-mahuang",
    "name": "麻黄汤",
    "category": "太阳篇·伤寒表实",
    "meridian": "太阳篇",
    "ingredients": [
      {
        "herb": "麻黄",
        "dosage": "三两 (6~9g)"
      },
      {
        "herb": "桂枝",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "杏仁",
        "dosage": "七十个 (9g)"
      },
      {
        "herb": "炙甘草",
        "dosage": "一两 (3g)"
      }
    ],
    "symptoms": [
      "恶寒",
      "发热",
      "无汗",
      "头痛",
      "身痛",
      "骨节疼痛",
      "喘促气急"
    ],
    "pulse": "脉浮紧有力",
    "indications": "太阳伤寒表实证，恶寒无汗，头项强痛，身疼腰痛，骨节疼痛，咳逆气喘。",
    "niInsights": "寒邪闭表，皮肤毛孔紧闭，一身肌肉骨节剧痛，肺气不得宣发而喘。麻黄宣肺开毛孔，杏仁降肺润燥，一宣一降，开表散寒。",
    "contraindications": "疮家、衄家、亡血家、淋家、汗家禁用（津液亏虚者忌发汗）。"
  },
  {
    "id": "f-daqinglong",
    "name": "大青龙汤",
    "category": "太阳篇·表寒里热",
    "meridian": "太阳篇",
    "ingredients": [
      {
        "herb": "麻黄",
        "dosage": "六两 (12~15g)"
      },
      {
        "herb": "桂枝",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "生石膏",
        "dosage": "如鸡子大 (30~50g)"
      },
      {
        "herb": "杏仁",
        "dosage": "四十个 (9g)"
      },
      {
        "herb": "生姜",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "大枣",
        "dosage": "十二枚"
      },
      {
        "herb": "炙甘草",
        "dosage": "二两 (6g)"
      }
    ],
    "symptoms": [
      "高热",
      "发热",
      "恶寒",
      "无汗",
      "心烦易怒",
      "身痛",
      "喘促气急"
    ],
    "pulse": "脉浮紧而洪数",
    "indications": "太阳中风脉浮紧，发热恶寒，身疼痛，不汗出而烦躁者。重型流感高热神方。",
    "niInsights": "表寒极重导致毛孔闭锁，同时体内肺胃郁热极重，患者烦躁辗转不安。生石膏倍于麻黄，一边清内热解烦躁，一边开表发汗，一剂热退。",
    "contraindications": "脉微弱自汗出者绝不可服，服之亡阳脱液。"
  },
  {
    "id": "f-xiaoqinglong",
    "name": "小青龙汤",
    "category": "太阳篇·外寒内饮",
    "meridian": "太阳篇",
    "ingredients": [
      {
        "herb": "麻黄",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "白芍",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "细辛",
        "dosage": "三两 (3~6g)"
      },
      {
        "herb": "干姜",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "炙甘草",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "桂枝",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "半夏",
        "dosage": "半升 (9~12g)"
      },
      {
        "herb": "五味子",
        "dosage": "半升 (6g)"
      }
    ],
    "symptoms": [
      "咳嗽",
      "咳吐清稀泡沫白痰",
      "喘促气急",
      "恶寒",
      "发热",
      "恶心干呕",
      "无法平卧"
    ],
    "pulse": "脉浮紧或沉弦",
    "indications": "伤寒表不解，心下有水气，干呕发热而咳，或喘，咳吐稀白如泡沫痰，遇冷则剧。",
    "niInsights": "干姜、细辛、五味子是温肺化饮的铁三角。半夏降逆止呕，麻桂解表。哮喘急性发作、过敏性鼻炎遇冷打喷嚏流清涕之第一方。",
    "contraindications": "阴虚燥咳、咳黄稠痰者忌服。"
  },
  {
    "id": "f-gegen",
    "name": "葛根汤",
    "category": "太阳篇·刚痉无汗",
    "meridian": "太阳篇",
    "ingredients": [
      {
        "herb": "葛根",
        "dosage": "四两 (15~25g)"
      },
      {
        "herb": "麻黄",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "桂枝",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "白芍",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "生姜",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "炙甘草",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "大枣",
        "dosage": "十二枚"
      }
    ],
    "symptoms": [
      "项背强急",
      "恶寒",
      "发热",
      "无汗",
      "腹泻下利",
      "头痛"
    ],
    "pulse": "脉浮紧",
    "indications": "太阳病项背强几几，无汗恶风；太阳与阳明合病之下利。",
    "niInsights": "葛根汤是小儿感冒发热、小儿惊风、秋季腹泻下利、大人落枕肩颈僵硬之神药。升发脾胃津液以濡润经脉。",
    "contraindications": "汗出恶风者当用桂枝加葛根汤，不用麻黄。"
  },
  {
    "id": "f-wuling",
    "name": "五苓散",
    "category": "太阳篇·蓄水证",
    "meridian": "太阳篇",
    "ingredients": [
      {
        "herb": "猪苓",
        "dosage": "十八铢 (9g)"
      },
      {
        "herb": "泽泻",
        "dosage": "一两六铢 (15g)"
      },
      {
        "herb": "白术",
        "dosage": "十八铢 (9g)"
      },
      {
        "herb": "茯苓",
        "dosage": "十八铢 (9g)"
      },
      {
        "herb": "桂枝",
        "dosage": "半两 (6g)"
      }
    ],
    "symptoms": [
      "小便不利",
      "口干舌燥",
      "消渴引饮",
      "食入即吐",
      "水肿",
      "头晕"
    ],
    "pulse": "脉浮或沉滑",
    "indications": "太阳蓄水证，小便不利，头痛微热，消渴引饮，水入即吐（水逆证）。",
    "niInsights": "四味淡渗利水药（泽泻茯苓猪苓白术）配一味桂枝化膀胱之气！人体水液气化不良，饮入之水停在胃中无法下达膀胱，用桂枝通阳化气，水气自利。",
    "contraindications": "阴虚无湿、津枯便秘者慎用。"
  },
  {
    "id": "f-linggui-zhugan",
    "name": "苓桂术甘汤",
    "category": "太阳篇·脾阳虚水饮中阻",
    "meridian": "太阳篇",
    "ingredients": [
      {
        "herb": "茯苓",
        "dosage": "四两 (12~18g)"
      },
      {
        "herb": "桂枝",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "白术",
        "dosage": "二两 (9g)"
      },
      {
        "herb": "炙甘草",
        "dosage": "二两 (6g)"
      }
    ],
    "symptoms": [
      "心下逆满",
      "气上冲心",
      "头晕",
      "头重如裹",
      "心悸怔忡",
      "目眩",
      "咳吐清稀泡沫白痰"
    ],
    "pulse": "脉沉紧或弦滑",
    "indications": "伤寒若吐若下后，心下逆满，气上冲胸，起则头眩，脉沉紧，发汗则动经，身为振振摇者。美尼尔综合征、前庭神经元炎、梅尼埃病眩晕神方。",
    "niInsights": "温阳化饮、健脾利水之圣方。茯苓君药淡渗利湿，桂枝温通心阳化气，白术健脾燥湿，甘草和中。水饮停在心下胃脘，用桂枝降冲气，茯苓去死水，眩晕立止。",
    "contraindications": "阴虚阳亢、水热互结者慎用。"
  },
  {
    "id": "f-shaoyao-gancao",
    "name": "芍药甘草汤 (去杖汤)",
    "category": "太阳篇·阴血亏虚筋脉拘急",
    "meridian": "太阳篇",
    "ingredients": [
      {
        "herb": "白芍",
        "dosage": "四两 (15~30g)"
      },
      {
        "herb": "炙甘草",
        "dosage": "四两 (12~15g)"
      }
    ],
    "symptoms": [
      "小腿抽筋",
      "肌肉痉挛",
      "腹痛",
      "脚挛急",
      "不能屈伸"
    ],
    "pulse": "脉弦细或细涩",
    "indications": "伤寒脉浮自汗出，脚挛急，筋脉拘挛疼痛。小腿抽筋、腓肠肌痉挛、痛经急痛、胃肠痉挛痛。",
    "niInsights": "酸甘化阴第一名方！白芍酸敛收阴血，甘草辛甘化阳补脾胃。两者结合酸甘化生阴血以濡养肝木筋脉。腿抽筋患者服下一碗，数分钟脚即舒展能行，故名去杖汤。",
    "contraindications": "湿盛中满或水肿明显者慎用。"
  },
  {
    "id": "f-baihu",
    "name": "白虎汤",
    "category": "阳明篇·经证大热",
    "meridian": "阳明篇",
    "ingredients": [
      {
        "herb": "知母",
        "dosage": "六两 (15g)"
      },
      {
        "herb": "生石膏",
        "dosage": "一斤 (50~100g)"
      },
      {
        "herb": "炙甘草",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "粳米",
        "dosage": "六合 (15~30g)"
      }
    ],
    "symptoms": [
      "发热",
      "汗出",
      "口干舌燥",
      "消渴引饮",
      "心烦易怒",
      "面赤"
    ],
    "pulse": "脉浮滑或洪大",
    "indications": "阳明经证四大主症：大热、大汗、大渴引饮、脉洪大。中暑、肺炎高热。",
    "niInsights": "生石膏大寒大辛，清气分大热如天降甘露；知母养阴清热；粳米与甘草保护胃气。必须用“生石膏”，起步50g以上方能起效，绝不伤脾胃。",
    "contraindications": "无大渴、脉微细、畏寒手足冷者禁用。"
  },
  {
    "id": "f-baihurenshen",
    "name": "白虎加人参汤",
    "category": "阳明篇·消渴气阴两伤",
    "meridian": "阳明篇",
    "ingredients": [
      {
        "herb": "知母",
        "dosage": "六两 (15g)"
      },
      {
        "herb": "生石膏",
        "dosage": "一斤 (60~100g)"
      },
      {
        "herb": "炙甘草",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "粳米",
        "dosage": "六合 (30g)"
      },
      {
        "herb": "人参/党参",
        "dosage": "三两 (10~15g)"
      }
    ],
    "symptoms": [
      "口干舌燥",
      "消渴引饮",
      "大便秘结",
      "发热",
      "汗出",
      "体倦乏力"
    ],
    "pulse": "脉洪大而无力，或芤脉",
    "indications": "消渴病，大渴引饮，背微恶寒，热盛伤津耗气。糖尿病上消口渴无度核心方。",
    "niInsights": "人参大补元气、生津止渴。糖尿病患者饮水万杯不解渴，用生石膏清胃热，人参知母补气阴，口渴立止。",
    "contraindications": "中寒吐利者忌服。"
  },
  {
    "id": "f-dachengqi",
    "name": "大承气汤",
    "category": "阳明篇·腑实燥结",
    "meridian": "阳明篇",
    "ingredients": [
      {
        "herb": "大黄",
        "dosage": "四两 (12g)"
      },
      {
        "herb": "厚朴",
        "dosage": "半斤 (15~24g)"
      },
      {
        "herb": "枳实",
        "dosage": "五枚 (12~15g)"
      },
      {
        "herb": "芒硝",
        "dosage": "三合 (9~12g)"
      }
    ],
    "symptoms": [
      "大便秘结",
      "腹满胀痛",
      "腹痛",
      "日晡所发潮热",
      "谵语",
      "心下硬满"
    ],
    "pulse": "脉沉实有力、沉迟滑数",
    "indications": "阳明腑实重证，痞、满、燥、实、坚五症俱全；潮热谵语见鬼狂躁，不大便数日。",
    "niInsights": "厚朴除满，枳实破痞，大黄荡涤燥屎，芒硝软坚润燥。先煮厚朴枳实，后下大黄，芒硝溶服。急下存阴第一神方！",
    "contraindications": "表邪未解、阴虚便秘、孕妇、老弱虚寒者禁用。"
  },
  {
    "id": "f-xiaochengqi",
    "name": "小承气汤",
    "category": "阳明篇·轻下热结",
    "meridian": "阳明篇",
    "ingredients": [
      {
        "herb": "大黄",
        "dosage": "四两 (12g)"
      },
      {
        "herb": "厚朴",
        "dosage": "二两 (6~9g)"
      },
      {
        "herb": "枳实",
        "dosage": "三枚 (9g)"
      }
    ],
    "symptoms": [
      "大便秘结",
      "腹满胀痛",
      "微发热",
      "恶心干呕"
    ],
    "pulse": "脉滑而数",
    "indications": "阳明腑实轻证，潮热大便硬，痞满而不坚燥（无燥实坚硬结）。",
    "niInsights": "去芒硝之峻利，仅用大黄厚朴枳实轻推腑气，通便而不伤下焦真阴。",
    "contraindications": "腹满虚寒者忌服。"
  },
  {
    "id": "f-tiaoweichengqi",
    "name": "调胃承气汤",
    "category": "阳明篇·燥热便秘",
    "meridian": "阳明篇",
    "ingredients": [
      {
        "herb": "大黄",
        "dosage": "四两 (12g)"
      },
      {
        "herb": "炙甘草",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "芒硝",
        "dosage": "半升 (9g)"
      }
    ],
    "symptoms": [
      "大便秘结",
      "口干舌燥",
      "谵语",
      "心烦易怒",
      "微发热"
    ],
    "pulse": "脉滑数",
    "indications": "阳明燥热内结，心烦蒸热，口干舌燥，大便不通，谵语发狂。",
    "niInsights": "去厚朴枳实之理气消痞，加甘草缓和峻下之力，调和胃气，专攻燥实坚。",
    "contraindications": "腹胀满痞闷明显者，当用小承气或大承气。"
  },
  {
    "id": "f-maziren",
    "name": "麻子仁丸",
    "category": "阳明篇·脾约便秘",
    "meridian": "阳明篇",
    "ingredients": [
      {
        "herb": "麻子仁",
        "dosage": "二升 (15g)"
      },
      {
        "herb": "芍药",
        "dosage": "半斤 (9g)"
      },
      {
        "herb": "枳实",
        "dosage": "半斤 (9g)"
      },
      {
        "herb": "大黄",
        "dosage": "一斤 (12g)"
      },
      {
        "herb": "厚朴",
        "dosage": "一尺 (9g)"
      },
      {
        "herb": "杏仁",
        "dosage": "一升 (9g)"
      }
    ],
    "symptoms": [
      "大便秘结",
      "小便频数",
      "口干舌燥",
      "腹满胀痛"
    ],
    "pulse": "脉浮而涩",
    "indications": "脾约证，大便坚硬如羊矢，小便频数，胃强脾弱，津液不能还入胃肠。",
    "niInsights": "脾脏受约束无法散布津液于大肠，致大便干结。麻子仁、杏仁润肠通便，配合小承气泻热，白芍和血敛津。",
    "contraindications": "血虚阴亏极甚者，当配合滋阴养血。"
  },
  {
    "id": "f-yinchenhao",
    "name": "茵陈蒿汤",
    "category": "阳明篇·湿热黄疸",
    "meridian": "阳明篇",
    "ingredients": [
      {
        "herb": "茵陈蒿",
        "dosage": "六两 (15~30g)"
      },
      {
        "herb": "栀子",
        "dosage": "十四枚 (9~12g)"
      },
      {
        "herb": "大黄",
        "dosage": "二两 (6g)"
      }
    ],
    "symptoms": [
      "一身面目俱黄",
      "发热",
      "口渴",
      "小便短赤",
      "大便秘结",
      "腹满胀痛"
    ],
    "pulse": "脉滑数或弦数",
    "indications": "湿热黄疸阳黄证，身目发黄如橘子色，小便黄赤不利，腹微满口渴。急性肝炎黄疸。",
    "niInsights": "茵陈为退黄圣药，栀子清三焦郁热从小便出，大黄引湿热从大便出，二便分消，黄疸立退！",
    "contraindications": "阴黄虚寒（面目暗黄晦暗、手足冷）者禁用。"
  },
  {
    "id": "f-zhuling",
    "name": "猪苓汤",
    "category": "阳明篇·水热互结伤阴",
    "meridian": "阳明篇",
    "ingredients": [
      {
        "herb": "猪苓",
        "dosage": "一两 (9g)"
      },
      {
        "herb": "茯苓",
        "dosage": "一两 (9g)"
      },
      {
        "herb": "泽泻",
        "dosage": "一两 (9g)"
      },
      {
        "herb": "阿胶",
        "dosage": "一两 (9g)"
      },
      {
        "herb": "滑石",
        "dosage": "一两 (9g)"
      }
    ],
    "symptoms": [
      "小便不利",
      "小便短赤",
      "尿血",
      "口干舌燥",
      "消渴引饮",
      "发热",
      "失眠多梦"
    ],
    "pulse": "脉浮数或细数",
    "indications": "阳明病发热，汗出多而渴，小便不利或血尿，尿道涩痛，心烦不得眠。泌尿系感染、急性膀胱炎、肾结石血尿。",
    "niInsights": "五苓散用于水寒互结（配桂枝通阳），猪苓汤用于水热互结（配滑石清热通淋、阿胶滋阴止血）。利水而不伤阴，养阴而不碍湿。",
    "contraindications": "下焦虚寒、小便清长者禁用。"
  },
  {
    "id": "f-xiaochaihu",
    "name": "小柴胡汤",
    "category": "少阳篇·半表半里",
    "meridian": "少阳篇",
    "ingredients": [
      {
        "herb": "柴胡",
        "dosage": "半斤 (12~15g)"
      },
      {
        "herb": "黄芩",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "人参",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "半夏",
        "dosage": "半升 (9g)"
      },
      {
        "herb": "生姜",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "大枣",
        "dosage": "十二枚"
      },
      {
        "herb": "炙甘草",
        "dosage": "三两 (6g)"
      }
    ],
    "symptoms": [
      "往来寒热",
      "胸胁苦满",
      "嘿嘿不欲饮食",
      "心烦易怒",
      "喜呕",
      "口苦",
      "咽痛",
      "目赤肿痛"
    ],
    "pulse": "脉弦细",
    "indications": "少阳病半表半里枢机不利：往来寒热，胸胁苦满，默默不欲饮食，心烦喜呕，口苦咽干目眩。",
    "niInsights": "转动人体三焦气机与胆经升降的枢纽方。柴胡升少阳清气，黄芩清少阳相火，半夏生姜降逆止呕，参草枣固护中气。万病枢纽皆可化裁。",
    "contraindications": "少阳见下利甚者，减去黄芩。"
  },
  {
    "id": "f-dachaihu",
    "name": "大柴胡汤",
    "category": "少阳阳明合病",
    "meridian": "少阳篇",
    "ingredients": [
      {
        "herb": "柴胡",
        "dosage": "半斤 (12~15g)"
      },
      {
        "herb": "黄芩",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "芍药",
        "dosage": "三两 (9~12g)"
      },
      {
        "herb": "半夏",
        "dosage": "半升 (9g)"
      },
      {
        "herb": "生姜",
        "dosage": "五两 (12g)"
      },
      {
        "herb": "枳实",
        "dosage": "四枚 (9g)"
      },
      {
        "herb": "大枣",
        "dosage": "十二枚"
      },
      {
        "herb": "大黄",
        "dosage": "二两 (6g)"
      }
    ],
    "symptoms": [
      "往来寒热",
      "胸胁苦满",
      "大便秘结",
      "腹满胀痛",
      "恶心干呕",
      "心下急痛"
    ],
    "pulse": "脉弦数有力",
    "indications": "少阳阳明并病，往来寒热，胸胁按之满痛，心下急郁郁微烦，呕不止，大便硬。急性胆囊炎、胆结石绞痛、胰腺炎。",
    "niInsights": "小柴胡去人参甘草之壅滞，加大黄枳实芍药荡涤少阳阳明郁结。破除胆结石与急腹症绞痛之仙方。",
    "contraindications": "虚寒腹痛腹泻者忌用。"
  },
  {
    "id": "f-chaihu-longgu-muli",
    "name": "柴胡加龙骨牡蛎汤",
    "category": "少阳篇·三阳神志病",
    "meridian": "少阳篇",
    "ingredients": [
      {
        "herb": "柴胡",
        "dosage": "四两 (12g)"
      },
      {
        "herb": "龙骨",
        "dosage": "一两半 (15g)"
      },
      {
        "herb": "黄芩",
        "dosage": "一两半 (6g)"
      },
      {
        "herb": "生姜",
        "dosage": "一两半 (6g)"
      },
      {
        "herb": "人参",
        "dosage": "一两半 (6g)"
      },
      {
        "herb": "桂枝",
        "dosage": "一两半 (6g)"
      },
      {
        "herb": "茯苓",
        "dosage": "一两半 (12g)"
      },
      {
        "herb": "半夏",
        "dosage": "二合 (9g)"
      },
      {
        "herb": "大黄",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "牡蛎",
        "dosage": "一两半 (15g)"
      },
      {
        "herb": "大枣",
        "dosage": "六枚"
      }
    ],
    "symptoms": [
      "心烦易怒",
      "失眠多梦",
      "胸满",
      "谵语",
      "一身尽重",
      "惊恐不安",
      "小便不利"
    ],
    "pulse": "脉弦滑或结代",
    "indications": "伤寒下后，胸满烦惊，小便不利，谵语，一身尽重不可转侧。抑郁症、焦虑症、重度失眠、癫痫。",
    "niInsights": "通调三焦水火气机，龙骨牡蛎重镇安神潜阳，大黄泄内热，桂枝茯苓利水通阳。神经官能症与情志大病之总方。",
    "contraindications": "虚劳滑脱者慎用大黄。"
  },
  {
    "id": "f-banxia-xiexin",
    "name": "半夏泻心汤",
    "category": "少阳阳明·寒热错杂痞满",
    "meridian": "少阳篇",
    "ingredients": [
      {
        "herb": "半夏",
        "dosage": "半升 (9~12g)"
      },
      {
        "herb": "黄芩",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "干姜",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "人参",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "炙甘草",
        "dosage": "三两 (6g)"
      },
      {
        "herb": "黄连",
        "dosage": "一两 (3g)"
      },
      {
        "herb": "大枣",
        "dosage": "十二枚"
      }
    ],
    "symptoms": [
      "胃脘痞闷",
      "心下痞满",
      "恶心干呕",
      "肠鸣下利",
      "不欲饮食",
      "口苦"
    ],
    "pulse": "脉弦滑数",
    "indications": "伤寒中风误下后，心下痞满而不痛，干呕肠鸣下利。慢性浅表性胃炎、萎缩性胃炎、反流性食管炎。",
    "niInsights": "苦辛开降法之祖！干姜半夏辛温开结散寒、降胃逆；黄芩黄连苦寒泄热消痞；人参甘草大枣甘温补虚护胃气。寒热并用，攻补兼施，解心下无形痞结。",
    "contraindications": "纯虚寒腹痛或纯实热便秘者忌用。"
  },
  {
    "id": "f-lizhong",
    "name": "理中汤 (人参汤)",
    "category": "太阴篇·脾胃虚寒",
    "meridian": "太阴篇",
    "ingredients": [
      {
        "herb": "人参",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "干姜",
        "dosage": "三两 (9~12g)"
      },
      {
        "herb": "白术",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "炙甘草",
        "dosage": "三两 (6g)"
      }
    ],
    "symptoms": [
      "腹痛",
      "腹泻下利",
      "不欲饮食",
      "恶心干呕",
      "怕冷",
      "手足冰冷"
    ],
    "pulse": "脉沉迟无力、沉缓",
    "indications": "太阴脾胃虚寒，自利不渴，腹满时痛，食不下，呕吐泄泻。慢性胃炎胃溃疡虚寒痛。",
    "niInsights": "干姜大热守中焦温脾胃之阳；人参大补脾胃之元气；白术健脾燥湿；炙甘草和中。脾阳得复，水谷自化，腹痛泄泻立愈。",
    "contraindications": "胃热消谷善饥、大便秘结者忌用。"
  },
  {
    "id": "f-guizhi-shaoyao",
    "name": "桂枝加芍药汤",
    "category": "太阴篇·脾络气滞腹痛",
    "meridian": "太阴篇",
    "ingredients": [
      {
        "herb": "桂枝",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "白芍",
        "dosage": "六两 (18~24g)"
      },
      {
        "herb": "生姜",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "大枣",
        "dosage": "十二枚"
      },
      {
        "herb": "炙甘草",
        "dosage": "二两 (6g)"
      }
    ],
    "symptoms": [
      "腹满胀痛",
      "腹痛",
      "恶风",
      "微发热"
    ],
    "pulse": "脉弦细而缓",
    "indications": "本太阳病误下入太阴，腹满时痛者。急慢性肠炎、肠易激综合征腹痛。",
    "niInsights": "白芍加倍至六两（2:1于桂枝），重在酸甘缓急和血止痛，调和太阴经气血痉挛。",
    "contraindications": "大便燥实热结者当加大黄。"
  },
  {
    "id": "f-sinian",
    "name": "四逆汤",
    "category": "少阴篇·回阳救逆",
    "meridian": "少阴篇",
    "ingredients": [
      {
        "herb": "生附子",
        "dosage": "一枚破八片 (10~15g)"
      },
      {
        "herb": "干姜",
        "dosage": "一两半 (15g)"
      },
      {
        "herb": "炙甘草",
        "dosage": "二两 (9g)"
      }
    ],
    "symptoms": [
      "怕冷",
      "手足冰冷",
      "四肢厥逆",
      "恶寒",
      "下利清谷",
      "神疲但欲寐",
      "面色黧黑"
    ],
    "pulse": "脉微细欲绝、脉沉迟",
    "indications": "少阴病心肾阳衰，四肢厥逆，恶寒蜷卧，但欲寐，下利清谷，冷汗淋漓。休克心衰救命方。",
    "niInsights": "起死回生第一圣方！生附子大辛大热走十二经温命门真阳，干姜守中焦温脾阳，甘草缓急顾胃气。阳气不绝，人即不死！",
    "contraindications": "真热假寒（手足冷但口臭大渴、苔黄燥）者禁用。"
  },
  {
    "id": "f-tongmaisinian",
    "name": "通脉四逆汤",
    "category": "少阴篇·格阳危候",
    "meridian": "少阴篇",
    "ingredients": [
      {
        "herb": "甘草",
        "dosage": "二两炙 (9g)"
      },
      {
        "herb": "干姜",
        "dosage": "三两强人可用四两 (15~20g)"
      },
      {
        "herb": "生附子",
        "dosage": "大者一枚 (15~20g)"
      }
    ],
    "symptoms": [
      "四肢厥逆",
      "下利清谷",
      "面赤",
      "怕冷",
      "无汗",
      "口渴不思饮"
    ],
    "pulse": "脉微欲绝",
    "indications": "少阴病格阳阴盛戴阳危候，下利清谷，里寒外热，手足厥冷而面赤。",
    "niInsights": "干姜生附子剂量加倍，直透骨髓破除下焦极阴，引浮越之虚阳归元。",
    "contraindications": "服药后若面色由赤转白、手脚温热即转危为安。"
  },
  {
    "id": "f-zhenwu",
    "name": "真武汤",
    "category": "少阴篇·温阳利水",
    "meridian": "少阴篇",
    "ingredients": [
      {
        "herb": "茯苓",
        "dosage": "三两 (12g)"
      },
      {
        "herb": "芍药",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "白术",
        "dosage": "二两 (9g)"
      },
      {
        "herb": "生姜",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "炮附子",
        "dosage": "一枚 (10~15g)"
      }
    ],
    "symptoms": [
      "小便不利",
      "水肿",
      "头晕",
      "身重心悸",
      "怕冷",
      "四肢沉重"
    ],
    "pulse": "脉沉细或沉弦",
    "indications": "少阴病脾肾阳虚，水气内停：头眩，身瞤动，振振欲擗地，小便不利，四肢沉重疼痛，心衰水肿。",
    "niInsights": "真武北方玄武主水！附子温命门化水气，白术茯苓健脾燥湿，白芍敛阴防附子伤阴，生姜散水饮。心衰肾病水肿之神方。",
    "contraindications": "热盛伤津水肿者忌用。"
  },
  {
    "id": "f-huanglian-ejiao",
    "name": "黄连阿胶汤",
    "category": "少阴篇·心肾不交失眠",
    "meridian": "少阴篇",
    "ingredients": [
      {
        "herb": "黄连",
        "dosage": "四两 (9g)"
      },
      {
        "herb": "黄芩",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "阿胶",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "白芍",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "鸡子黄",
        "dosage": "二枚 (生鸡蛋黄2个)"
      }
    ],
    "symptoms": [
      "失眠多梦",
      "心烦易怒",
      "口干舌燥",
      "咽痛",
      "心悸怔忡"
    ],
    "pulse": "脉细数而浮",
    "indications": "少阴病阴虚火旺，心肾不交，心烦不得眠，舌红少苔。顽固重度失眠神方。",
    "niInsights": "黄连黄芩降心火之亢盛，白芍阿胶滋补肾水，生鸡子黄引心火下入肾水，水火交泰，一觉到天亮。",
    "contraindications": "脾虚湿盛、大便溏泄者慎用。"
  },
  {
    "id": "f-wumei",
    "name": "乌梅丸",
    "category": "厥阴篇·寒热错杂消渴",
    "meridian": "厥阴篇",
    "ingredients": [
      {
        "herb": "乌梅",
        "dosage": "三百枚 (30g)"
      },
      {
        "herb": "细辛",
        "dosage": "六两 (6g)"
      },
      {
        "herb": "干姜",
        "dosage": "十两 (9g)"
      },
      {
        "herb": "黄连",
        "dosage": "十六两 (12g)"
      },
      {
        "herb": "当归",
        "dosage": "四两 (9g)"
      },
      {
        "herb": "附子",
        "dosage": "六两炮 (9g)"
      },
      {
        "herb": "川椒",
        "dosage": "四两 (6g)"
      },
      {
        "herb": "桂枝",
        "dosage": "六两 (9g)"
      },
      {
        "herb": "人参",
        "dosage": "六两 (9g)"
      },
      {
        "herb": "黄柏",
        "dosage": "六两 (9g)"
      }
    ],
    "symptoms": [
      "消渴引饮",
      "气上冲心",
      "胃痛喜按",
      "不欲饮食",
      "腹泻下利",
      "手足冰冷"
    ],
    "pulse": "脉沉细弦滑",
    "indications": "厥阴病蛔厥，消渴，气上撞心，心中疼热，饥而不欲食，食则吐蛔，久利不止。顽固糖尿病、慢性结肠炎。",
    "niInsights": "厥阴阴之极寒热错杂。黄连黄柏清上焦虚火，附子干姜川椒细辛温下焦坚冰，乌梅酸收敛阴，当归人参养气血。攻补兼施，寒热并治。",
    "contraindications": "纯热证或纯实证者禁用。"
  },
  {
    "id": "f-danggui-sinian",
    "name": "当归四逆汤",
    "category": "厥阴篇·血虚寒凝厥冷",
    "meridian": "厥阴篇",
    "ingredients": [
      {
        "herb": "当归",
        "dosage": "三两 (12g)"
      },
      {
        "herb": "桂枝",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "白芍",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "细辛",
        "dosage": "三两 (3~6g)"
      },
      {
        "herb": "通草",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "大枣",
        "dosage": "二十五枚"
      },
      {
        "herb": "炙甘草",
        "dosage": "二两 (6g)"
      }
    ],
    "symptoms": [
      "手足冰冷",
      "怕冷",
      "骨节疼痛",
      "少腹冷痛",
      "面色青紫"
    ],
    "pulse": "脉细欲绝",
    "indications": "手足厥寒，脉细欲绝者。雷诺氏综合征、冻疮、痛经、四肢末梢青紫冰冷。",
    "niInsights": "桂枝汤去生姜倍大枣，加当归养血，细辛温散少阴极寒，通草通利血脉经络。血虚寒凝之万用通络方。",
    "contraindications": "热厥手足冷者禁用。"
  },
  {
    "id": "f-gualou-xiebai",
    "name": "瓜蒌薤白半夏汤",
    "category": "杂病与妇科·胸痹心痛",
    "meridian": "杂病与妇科",
    "ingredients": [
      {
        "herb": "瓜蒌实",
        "dosage": "一枚捣 (15~20g)"
      },
      {
        "herb": "薤白",
        "dosage": "三两 (12g)"
      },
      {
        "herb": "半夏",
        "dosage": "半升 (12g)"
      },
      {
        "herb": "黄酒/白酒",
        "dosage": "一斗 (适量煎服)"
      }
    ],
    "symptoms": [
      "胸痛彻背",
      "喘促气急",
      "咳吐黄稠痰",
      "心悸怔忡",
      "无法平卧"
    ],
    "pulse": "脉寸口关上寸脉紧数、沉弦",
    "indications": "胸痹不得卧，心中痞气，气结在胸，胸满胁下逆抢心。冠心病心绞痛心肌梗塞救急方。",
    "niInsights": "瓜蒌实涤除胸膈痰浊，薤白辛温通阳散结，半夏降逆燥湿，酒行药势温通心脉。胸中阳气一通，剧烈心痛立止。",
    "contraindications": "阴虚火旺咯血者慎用。"
  },
  {
    "id": "f-wenjing",
    "name": "温经汤",
    "category": "杂病与妇科·冲任虚寒不孕",
    "meridian": "杂病与妇科",
    "ingredients": [
      {
        "herb": "吴茱萸",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "当归",
        "dosage": "二两 (9g)"
      },
      {
        "herb": "白芍",
        "dosage": "二两 (9g)"
      },
      {
        "herb": "川芎",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "人参",
        "dosage": "二两 (9g)"
      },
      {
        "herb": "桂枝",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "阿胶",
        "dosage": "二两 (9g)"
      },
      {
        "herb": "牡丹皮",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "生姜",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "甘草",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "半夏",
        "dosage": "半升 (9g)"
      },
      {
        "herb": "麦门冬",
        "dosage": "一升 (15g)"
      }
    ],
    "symptoms": [
      "少腹冷痛",
      "手掌烦热",
      "口干舌燥",
      "月经不调",
      "不孕",
      "漏下不止"
    ],
    "pulse": "脉沉细而涩",
    "indications": "妇人冲任虚寒，瘀血阻滞：少腹里急腹满，手掌烦热唇口干燥，月经不调久不受孕。",
    "niInsights": "妇科调经助孕第一神方！吴茱萸桂枝温通下焦极寒，当归芍药川芎阿胶补血养血，丹皮活血消瘀，半夏麦冬降胃气润燥。",
    "contraindications": "湿热下注带下黄臭者忌用。"
  },
  {
    "id": "f-guizhi-fuling",
    "name": "桂枝茯苓丸",
    "category": "杂病与妇科·化瘀消症",
    "meridian": "杂病与妇科",
    "ingredients": [
      {
        "herb": "桂枝",
        "dosage": "等分 (9g)"
      },
      {
        "herb": "茯苓",
        "dosage": "等分 (9g)"
      },
      {
        "herb": "牡丹皮",
        "dosage": "等分 (9g)"
      },
      {
        "herb": "桃仁",
        "dosage": "等分 (9g)"
      },
      {
        "herb": "芍药",
        "dosage": "等分 (9g)"
      }
    ],
    "symptoms": [
      "少腹硬痛",
      "月经血块多",
      "面色黧黑",
      "痛经",
      "经闭"
    ],
    "pulse": "脉沉涩或弦实",
    "indications": "妇人少腹有宿症瘀血，漏下不止，血色紫黑有块，腹痛拒按。子宫肌瘤、卵巢囊肿、盆腔积液。",
    "niInsights": "桂枝温通血脉，茯苓利下焦死水，桃仁丹皮破陈年死血，白芍敛血止痛。活血化瘀消坚而不伤正气之祖方。",
    "contraindications": "孕妇若无瘀血实证慎用。"
  },
  {
    "id": "f-xiebai-san",
    "name": "葶苈大枣泻肺汤",
    "category": "水气病·肺痈咳喘痰壅",
    "meridian": "水气病",
    "ingredients": [
      {
        "herb": "葶苈子",
        "dosage": "熬令色黄捣丸如弹子大 (9~15g)"
      },
      {
        "herb": "大枣",
        "dosage": "十二枚"
      }
    ],
    "symptoms": [
      "喘促气急",
      "咳吐黄稠痰",
      "无法平卧",
      "胸满胀痛",
      "浮肿",
      "胸腔积液"
    ],
    "pulse": "脉浮大或滑数",
    "indications": "肺痈喘不得卧，咳逆上气，胸满，一身面目浮肿，鼻塞清涕出。心衰肺水肿、胸腔积液、重度肺气肿。",
    "niInsights": "葶苈子大苦大寒，峻泻肺中水饮痰浊；大枣甘温，缓和葶苈子峻烈之性以固护脾胃之气。急开肺气玄府利水排痰之神剂。",
    "contraindications": "肺虚久咳、干咳无痰、体弱气虚者禁用。"
  },
  {
    "id": "f-dahuang-zhechong",
    "name": "大黄䗪虫丸",
    "category": "杂病与妇科·五劳虚极干血",
    "meridian": "杂病与妇科",
    "ingredients": [
      {
        "herb": "大黄",
        "dosage": "十分 (9g)"
      },
      {
        "herb": "黄芩",
        "dosage": "二两 (6g)"
      },
      {
        "herb": "甘草",
        "dosage": "三两 (6g)"
      },
      {
        "herb": "桃仁",
        "dosage": "一升 (9g)"
      },
      {
        "herb": "杏仁",
        "dosage": "一升 (9g)"
      },
      {
        "herb": "芍药",
        "dosage": "四两 (9g)"
      },
      {
        "herb": "干地黄",
        "dosage": "十两 (15g)"
      },
      {
        "herb": "干漆",
        "dosage": "一两 (3g)"
      },
      {
        "herb": "虻虫",
        "dosage": "一升 (3g)"
      },
      {
        "herb": "水蛭",
        "dosage": "百枚 (3g)"
      },
      {
        "herb": "蛴螬",
        "dosage": "一升 (3g)"
      },
      {
        "herb": "䗪虫",
        "dosage": "半升 (6g)"
      }
    ],
    "symptoms": [
      "面色黧黑",
      "两目黯黑",
      "肌肤甲错",
      "形体消瘦",
      "腹满不能食",
      "闭经"
    ],
    "pulse": "脉沉细而涩",
    "indications": "五劳虚极羸瘦，腹满不能饮食，肌肤甲错，两目黯黑，内有干血宿食。肝硬化、卵巢囊肿陈旧性血块、肿瘤内血瘀阴实。",
    "niInsights": "仲景虫类搜剔破血之第一神方！用四种虫类药（水蛭虻虫蛴螬䗪虫）钻透顽固死血干血，地黄芍药养新血，大黄推陈致新。润燥消坚破阴实。",
    "contraindications": "孕妇大忌；无干血实瘀之虚弱病人忌用。"
  },
  {
    "id": "f-fangji-huangqi",
    "name": "防己黄芪汤",
    "category": "水气病·风水表虚水肿",
    "meridian": "水气病",
    "ingredients": [
      {
        "herb": "防己",
        "dosage": "一两 (12g)"
      },
      {
        "herb": "黄芪",
        "dosage": "一两一分 (15~20g)"
      },
      {
        "herb": "白术",
        "dosage": "三分 (9g)"
      },
      {
        "herb": "甘草",
        "dosage": "半两 (6g)"
      },
      {
        "herb": "生姜",
        "dosage": "四片"
      },
      {
        "herb": "大枣",
        "dosage": "一枚"
      }
    ],
    "symptoms": [
      "浮肿",
      "汗出",
      "怕冷",
      "身重无力",
      "小便不利",
      "自汗出"
    ],
    "pulse": "脉浮而弱、沉弦",
    "indications": "风水脉浮身重，汗出恶风者。慢性肾炎水肿、心源性水肿、肥胖虚肿自汗出、膝关节积液。",
    "niInsights": "表虚水肿神方。黄芪大补卫阳固表止汗，防己祛风除湿利水，白术健脾燥湿，甘草和中。益气固表与祛风利湿并行不悖。",
    "contraindications": "水热互结、湿热内蕴便秘者慎用。"
  },
  {
    "id": "f-zhigancao",
    "name": "炙甘草汤 (复脉汤)",
    "category": "杂病与妇科·心阴阳两虚悸痛",
    "meridian": "杂病与妇科",
    "ingredients": [
      {
        "herb": "炙甘草",
        "dosage": "四两 (12~15g)"
      },
      {
        "herb": "生姜",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "桂枝",
        "dosage": "三两 (9g)"
      },
      {
        "herb": "人参",
        "dosage": "二两 (6~9g)"
      },
      {
        "herb": "生地黄",
        "dosage": "一斤 (30~50g)"
      },
      {
        "herb": "阿胶",
        "dosage": "二两 (9g)"
      },
      {
        "herb": "麦门冬",
        "dosage": "半升 (12g)"
      },
      {
        "herb": "麻仁",
        "dosage": "半升 (9g)"
      },
      {
        "herb": "大枣",
        "dosage": "三十枚"
      }
    ],
    "symptoms": [
      "心悸怔忡",
      "心烦易怒",
      "气短神疲",
      "失眠多梦",
      "消瘦",
      "口干舌燥"
    ],
    "pulse": "脉结代、脉细数无力",
    "indications": "伤寒脉结代，心动悸者。冠心病心律失常、房颤、早搏、心肌炎后遗症、虚劳心慌。",
    "niInsights": "重用炙甘草与生地黄，配以清酒行药势！炙甘草补中益气复脉，生地麦冬阿胶麻仁大滋心肾真阴，人参桂枝温通心阳。阴阳双补，脉气自复！",
    "contraindications": "脾虚便溏腹泻、湿痰壅盛者慎用。"
  }
];

const seenFormulaIds = new Set<string>();
const seenFormulaNames = new Set<string>();
export const formulasData: Formula[] = [
  ...baseFormulasData,
  ...formulasExtendedData,
  ...formulasExtended2Data,
].filter(f => {
  const canonicalName = f.name.replace(/\s*\([^)]*\)/g, '').trim();
  if (seenFormulaIds.has(f.id) || seenFormulaNames.has(canonicalName)) {
    return false;
  }
  seenFormulaIds.add(f.id);
  seenFormulaNames.add(canonicalName);
  return true;
});



