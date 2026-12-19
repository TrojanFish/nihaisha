import React, { useState, useMemo, useEffect, useRef } from 'react';
import { PageHeader } from './PageHeader';
import { ExportCardModal } from './ExportCardModal';
import { ReferenceTarget } from './ReferenceDrawer';
import { HistoricalDosageChart } from './HistoricalDosageChart';
import { formulasData } from '../data/formulas';
import { checkHerbConflicts } from '../utils/herbSafetyEngine';
import {
  SavedPrescription,
  getSavedPrescriptions,
  saveCustomPrescription,
  deleteSavedPrescription,
  subscribeSavedPrescriptions,
} from '../utils/studyProgress';
import { consumeQueuedDosageHandoff } from '../utils/clinicalCaseSession';
import {
  Scale,
  ArrowRightLeft,
  Sparkles,
  Info,
  CheckCircle2,
  ListOrdered,
  Check,
  Plus,
  Trash2,
  Printer,
  Combine,
  Droplets,
  RotateCcw,
  ShieldAlert,
  ArrowUpRight,
  BookmarkPlus,
  BookMarked,
} from 'lucide-react';

type DecoctionPrep = '常规同煎' | '先煎1~2小时' | '先煎30分' | '先煮去沫' | '后下5分' | '冲服/烊化' | '包煎';

interface CompoundHerbItem {
  id: string;
  herb: string;
  grams: number;
  prep: DecoctionPrep;
  sourceTag: string;
}

const inferDefaultPrep = (herbName: string): DecoctionPrep => {
  if (/附子|乌头/.test(herbName)) return '先煎1~2小时';
  if (/麻黄/.test(herbName)) return '先煮去沫';
  if (/石膏|牡蛎|龙骨|代赭石|滑石/.test(herbName)) return '先煎30分';
  if (/芒硝|阿胶|饴糖|蜂蜜/.test(herbName)) return '冲服/烊化';
  if (/大黄|薄荷|砂仁|豆蔻/.test(herbName)) return '后下5分';
  if (/旋覆花|车前子|葶苈子/.test(herbName)) return '包煎';
  return '常规同煎';
};

const normalizeHerbKey = (name: string): string =>
  name
    .replace(/（.*?）|\(.*?\)/g, '')
    .replace(/^(生|炒|炙|制|炮|法|姜|淡)/, (m) => (name === '生姜' || name === '炙甘草' || name === '生石膏' || name === '生附子' ? m : ''))
    .trim();

const DECOCTION_PREPS: DecoctionPrep[] = [
  '常规同煎',
  '先煎1~2小时',
  '先煎30分',
  '先煮去沫',
  '后下5分',
  '冲服/烊化',
  '包煎',
];

interface ClassicalFormulaDosage {
  name: string;
  source: string;
  originalText: string;
  items: { herb: string; ancientAmount: string; clinicalGrams: number; notes?: string }[];
  instructions: string;
}

const presetFullFormulas: ClassicalFormulaDosage[] = [
  {
    "name": "桂枝汤 (群方之冠·调和营卫)",
    "source": "《伤寒论》太阳病篇",
    "originalText": "桂枝三两（去皮）、芍药三两、甘草二两（炙）、生姜三两（切）、大枣十二枚（擘）。",
    "items": [
      {
        "herb": "桂枝",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "温通卫阳，强心阳"
      },
      {
        "herb": "白芍",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "敛阴和营，酸甘化阴"
      },
      {
        "herb": "生姜",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "辛温散寒降逆"
      },
      {
        "herb": "大枣",
        "ancientAmount": "12枚",
        "clinicalGrams": 15,
        "notes": "约4~6枚大红枣掰开"
      },
      {
        "herb": "炙甘草",
        "ancientAmount": "2两",
        "clinicalGrams": 6,
        "notes": "益气和中，调和诸药"
      }
    ],
    "instructions": "以水七升，微火煮取三升，去滓，适寒温，服一升。服已须臾，啜热稀粥一升余以助药力，温覆令一时许，微似有汗者益佳。"
  },
  {
    "name": "麻黄汤 (开毛孔透表达表第一方)",
    "source": "《伤寒论》太阳病篇",
    "originalText": "麻黄三两（去节）、桂枝二两（去皮）、甘草一两（炙）、杏仁七十个（去皮尖）。",
    "items": [
      {
        "herb": "麻黄",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "开腠理发汗，宣肺平喘"
      },
      {
        "herb": "桂枝",
        "ancientAmount": "2两",
        "clinicalGrams": 6,
        "notes": "透达营卫，助麻黄发汗"
      },
      {
        "herb": "杏仁",
        "ancientAmount": "70个",
        "clinicalGrams": 9,
        "notes": "降利肺气"
      },
      {
        "herb": "炙甘草",
        "ancientAmount": "1两",
        "clinicalGrams": 3,
        "notes": "缓和麻桂烈性"
      }
    ],
    "instructions": "以水九升，先煮麻黄，减二升，去上沫，内诸药，煮取二升半，去滓，温服八合。覆取微似汗，不须啜粥。"
  },
  {
    "name": "大青龙汤 (退高热解流感神方)",
    "source": "《伤寒论》太阳病篇",
    "originalText": "麻黄六两（去节）、桂枝二两（去皮）、甘草二两（炙）、生姜三两（切）、大枣十二枚、杏仁五十个、石膏如鸡子大（碎）。",
    "items": [
      {
        "herb": "麻黄",
        "ancientAmount": "6两",
        "clinicalGrams": 18,
        "notes": "重剂开表透寒"
      },
      {
        "herb": "生石膏",
        "ancientAmount": "如鸡子大",
        "clinicalGrams": 30,
        "notes": "清透里热烦躁"
      },
      {
        "herb": "桂枝",
        "ancientAmount": "2两",
        "clinicalGrams": 6,
        "notes": "通阳化气"
      },
      {
        "herb": "杏仁",
        "ancientAmount": "50个",
        "clinicalGrams": 9,
        "notes": "宣降肺气"
      },
      {
        "herb": "生姜",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "温胃降逆"
      },
      {
        "herb": "大枣",
        "ancientAmount": "12枚",
        "clinicalGrams": 15,
        "notes": "养脾生津"
      },
      {
        "herb": "炙甘草",
        "ancientAmount": "2两",
        "clinicalGrams": 6,
        "notes": "护中焦胃气"
      }
    ],
    "instructions": "先煮麻黄去上沫，再入诸药，温服一升。汗出多者温粉扑之，一服汗出则停后服。"
  },
  {
    "name": "小青龙汤 (外寒内饮白泡沫痰咳喘圣方)",
    "source": "《伤寒论》太阳病篇",
    "originalText": "麻黄三两、芍药三两、细辛三两、干姜三两、甘草三两（炙）、桂枝三两、半夏半升、五味子半升。",
    "items": [
      {
        "herb": "麻黄",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "宣肺解表寒"
      },
      {
        "herb": "细辛",
        "ancientAmount": "3两",
        "clinicalGrams": 6,
        "notes": "温肺化饮，搜深伏之寒"
      },
      {
        "herb": "干姜",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "温中化饮"
      },
      {
        "herb": "五味子",
        "ancientAmount": "半升",
        "clinicalGrams": 6,
        "notes": "酸敛肺气防过散"
      },
      {
        "herb": "生半夏",
        "ancientAmount": "半升",
        "clinicalGrams": 9,
        "notes": "燥湿化痰降逆"
      },
      {
        "herb": "桂枝",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "通阳化气"
      },
      {
        "herb": "白芍",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "敛阴和血"
      },
      {
        "herb": "炙甘草",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "益气和中"
      }
    ],
    "instructions": "以水一斗，先煮麻黄减二升，去上沫，内诸药，煮取三升，去滓，温服一升。"
  },
  {
    "name": "小柴胡汤 (少阳枢机半表半里总方)",
    "source": "《伤寒论》少阳病篇",
    "originalText": "柴胡半斤、黄芩三两、人参三两、半夏半升（洗）、甘草三两（炙）、生姜三两（切）、大枣十二枚（擘）。",
    "items": [
      {
        "herb": "柴胡",
        "ancientAmount": "8两(半斤)",
        "clinicalGrams": 24,
        "notes": "透达少阳枢机半表邪"
      },
      {
        "herb": "黄芩",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "清泄少阳相火半里热"
      },
      {
        "herb": "党参/红参",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "扶正益气，固表防传"
      },
      {
        "herb": "生半夏",
        "ancientAmount": "半升",
        "clinicalGrams": 9,
        "notes": "降逆止呕，散心下水饮"
      },
      {
        "herb": "生姜",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "温胃散逆"
      },
      {
        "herb": "大枣",
        "ancientAmount": "12枚",
        "clinicalGrams": 15,
        "notes": "补中益气"
      },
      {
        "herb": "炙甘草",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "调和诸药"
      }
    ],
    "instructions": "以水一斗二升，煮取六升，去滓，再煎取三升，温服一升，日三服。"
  },
  {
    "name": "大柴胡汤 (少阳阳明合病胆石胰腺炎圣方)",
    "source": "《伤寒论》少阳病篇",
    "originalText": "柴胡半斤、黄芩三两、芍药三两、半夏半升、生姜五两、枳实四枚、大枣十二枚、大黄二两。",
    "items": [
      {
        "herb": "柴胡",
        "ancientAmount": "8两",
        "clinicalGrams": 24,
        "notes": "疏利肝胆"
      },
      {
        "herb": "黄芩",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "清少阳胆火"
      },
      {
        "herb": "白芍",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "缓急止痛"
      },
      {
        "herb": "生大黄",
        "ancientAmount": "2两",
        "clinicalGrams": 6,
        "notes": "通便泻热"
      },
      {
        "herb": "枳实",
        "ancientAmount": "4枚",
        "clinicalGrams": 9,
        "notes": "破气消痞硬"
      },
      {
        "herb": "生半夏",
        "ancientAmount": "半升",
        "clinicalGrams": 9,
        "notes": "降逆止呕"
      },
      {
        "herb": "生姜",
        "ancientAmount": "5两",
        "clinicalGrams": 15,
        "notes": "温胃散寒"
      },
      {
        "herb": "大枣",
        "ancientAmount": "12枚",
        "clinicalGrams": 15,
        "notes": "养胃气"
      }
    ],
    "instructions": "以水一斗二升，煮取六升，去滓，再煎，温服一升，日三服。"
  },
  {
    "name": "白虎加人参汤 (阳明大渴消渴第一神方)",
    "source": "《伤寒论》阳明病篇",
    "originalText": "知母六两、石膏一斤（碎）、甘草二两（炙）、粳米六合、人参三两。",
    "items": [
      {
        "herb": "生石膏",
        "ancientAmount": "16两(一斤)",
        "clinicalGrams": 48,
        "notes": "大清阳明气分实热"
      },
      {
        "herb": "知母",
        "ancientAmount": "6两",
        "clinicalGrams": 18,
        "notes": "滋阴降火"
      },
      {
        "herb": "人参/西洋参",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "生津止渴，大补元气"
      },
      {
        "herb": "炙甘草",
        "ancientAmount": "2两",
        "clinicalGrams": 6,
        "notes": "益胃和中"
      },
      {
        "herb": "粳米",
        "ancientAmount": "6合",
        "clinicalGrams": 15,
        "notes": "养胃生津"
      }
    ],
    "instructions": "以水一斗，煮米熟汤成，去滓，温服一升，日三服。"
  },
  {
    "name": "大承气汤 (峻下热结通腑救阴第一方)",
    "source": "《伤寒论》阳明病篇",
    "originalText": "大黄四两（酒洗）、厚朴半斤（炙去皮）、枳实五枚（炙）、芒硝三合。",
    "items": [
      {
        "herb": "生大黄",
        "ancientAmount": "4两",
        "clinicalGrams": 12,
        "notes": "后下，荡涤燥热"
      },
      {
        "herb": "芒硝",
        "ancientAmount": "3合",
        "clinicalGrams": 9,
        "notes": "溶服，软坚润燥"
      },
      {
        "herb": "厚朴",
        "ancientAmount": "8两",
        "clinicalGrams": 24,
        "notes": "破气消腹满"
      },
      {
        "herb": "枳实",
        "ancientAmount": "5枚",
        "clinicalGrams": 12,
        "notes": "消痞结散硬"
      }
    ],
    "instructions": "先煮厚朴枳实取五升，内大黄更煮取二升，内芒硝微火沸，分温二服。得下余勿服。"
  },
  {
    "name": "四逆汤 (回阳救逆第一圣方)",
    "source": "《伤寒论》少阴病篇",
    "originalText": "甘草二两（炙）、干姜一两半、附子一枚（生用，去皮，破八片）。",
    "items": [
      {
        "herb": "生附子",
        "ancientAmount": "1枚",
        "clinicalGrams": 9,
        "notes": "另包先煎1~2小时，点燃命门真火"
      },
      {
        "herb": "干姜",
        "ancientAmount": "1.5两",
        "clinicalGrams": 5,
        "notes": "温中散寒，附子无干姜不热"
      },
      {
        "herb": "炙甘草",
        "ancientAmount": "2两",
        "clinicalGrams": 6,
        "notes": "大补脾气，缓和药性"
      }
    ],
    "instructions": "以水三升，煮取一升二合，去滓，分温再服。生附子务必单独先煎至尝之无麻舌感。"
  },
  {
    "name": "附子理中汤 (太阴少阴虚寒胃痛腹泻名方)",
    "source": "《金匮要略》腹满寒疝篇",
    "originalText": "人参三两、白术三两、干姜三两、炙甘草三两、附子一枚（炮）。",
    "items": [
      {
        "herb": "炮附子",
        "ancientAmount": "1枚",
        "clinicalGrams": 10,
        "notes": "温补命门真火"
      },
      {
        "herb": "干姜",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "温中健脾"
      },
      {
        "herb": "白术",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "健脾燥湿"
      },
      {
        "herb": "党参/人参",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "大补元气"
      },
      {
        "herb": "炙甘草",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "益气和中"
      }
    ],
    "instructions": "水八升，煮取三升，去滓，温服一升，日三服。"
  },
  {
    "name": "真武汤 (温阳利水心肾衰竭水肿圣方)",
    "source": "《伤寒论》少阴病篇",
    "originalText": "茯苓三两、芍药三两、白术二两、生姜三两、附子一枚（炮）。",
    "items": [
      {
        "herb": "炮附子",
        "ancientAmount": "1枚",
        "clinicalGrams": 10,
        "notes": "温肾壮阳，化气行水"
      },
      {
        "herb": "茯苓",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "淡渗利水，宁心安神"
      },
      {
        "herb": "白术",
        "ancientAmount": "2两",
        "clinicalGrams": 6,
        "notes": "健脾燥湿"
      },
      {
        "herb": "生姜",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "宣散水气"
      },
      {
        "herb": "白芍",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "敛阴缓急"
      }
    ],
    "instructions": "以水八升，煮取三升，去滓，温服七合，日三服。"
  },
  {
    "name": "麻黄附子细辛汤 (少阴两感温阳发汗神方)",
    "source": "《伤寒论》少阴病篇",
    "originalText": "麻黄二两（去节）、细辛二两、附子一枚（炮去皮）。",
    "items": [
      {
        "herb": "炮附子",
        "ancientAmount": "1枚",
        "clinicalGrams": 9,
        "notes": "温补少阴命门真火"
      },
      {
        "herb": "麻黄",
        "ancientAmount": "2两",
        "clinicalGrams": 6,
        "notes": "开宣皮毛，散太阳表寒"
      },
      {
        "herb": "细辛",
        "ancientAmount": "2两",
        "clinicalGrams": 6,
        "notes": "引经药，温少阴经脉"
      }
    ],
    "instructions": "以水一斗，先煮麻黄减二升，去上沫，内诸药，煮取三升，去滓，温服一升。"
  },
  {
    "name": "当归四逆汤 (血虚寒凝手足厥逆第一方)",
    "source": "《伤寒论》厥阴病篇",
    "originalText": "当归三两、桂枝三两、芍药三两、细辛三两、甘草二两（炙）、通草二两、大枣二十五枚。",
    "items": [
      {
        "herb": "当归",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "养血和血"
      },
      {
        "herb": "桂枝",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "温通血脉"
      },
      {
        "herb": "白芍",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "敛阴养血"
      },
      {
        "herb": "细辛",
        "ancientAmount": "3两",
        "clinicalGrams": 6,
        "notes": "散经脉深层寒气"
      },
      {
        "herb": "通草",
        "ancientAmount": "2两",
        "clinicalGrams": 6,
        "notes": "通经脉"
      },
      {
        "herb": "大枣",
        "ancientAmount": "25枚",
        "clinicalGrams": 30,
        "notes": "补脾养血"
      },
      {
        "herb": "炙甘草",
        "ancientAmount": "2两",
        "clinicalGrams": 6,
        "notes": "益气和中"
      }
    ],
    "instructions": "以水八升，煮取三升，去滓，温服一升，日三服。"
  },
  {
    "name": "半夏泻心汤 (寒热错杂心下痞满第一方)",
    "source": "《伤寒论》太阳病篇",
    "originalText": "半夏半升、黄芩三两、干姜三两、人参三两、炙甘草三两、黄连一两、大枣十二枚。",
    "items": [
      {
        "herb": "生半夏",
        "ancientAmount": "半升",
        "clinicalGrams": 9,
        "notes": "散结除痞，降逆止呕"
      },
      {
        "herb": "干姜",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "温脾胃虚寒"
      },
      {
        "herb": "黄芩",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "清胃热"
      },
      {
        "herb": "黄连",
        "ancientAmount": "1两",
        "clinicalGrams": 3,
        "notes": "清心火"
      },
      {
        "herb": "党参/红参",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "补中益气"
      },
      {
        "herb": "大枣",
        "ancientAmount": "12枚",
        "clinicalGrams": 15,
        "notes": "补脾生津"
      },
      {
        "herb": "炙甘草",
        "ancientAmount": "3两",
        "clinicalGrams": 9,
        "notes": "调和诸药"
      }
    ],
    "instructions": "以水一斗，煮取六升，去滓，再煎取三升，温服一升，日三服。"
  },
  {
    "name": "乌梅丸 (厥阴寒热错杂消渴蛔厥之总方)",
    "source": "《伤寒论》厥阴病篇",
    "originalText": "乌梅三百枚、细辛六两、干姜十两、黄连十六两、当归四两、附子六两（炮）、蜀椒四两、桂枝六两、人参六两、黄柏六两。",
    "items": [
      {
        "herb": "乌梅",
        "ancientAmount": "300枚",
        "clinicalGrams": 30,
        "notes": "酸收安蛔，生津止渴"
      },
      {
        "herb": "黄连",
        "ancientAmount": "16两",
        "clinicalGrams": 15,
        "notes": "清上焦心胆之火"
      },
      {
        "herb": "黄柏",
        "ancientAmount": "6两",
        "clinicalGrams": 9,
        "notes": "清下焦湿热"
      },
      {
        "herb": "炮附子",
        "ancientAmount": "6两",
        "clinicalGrams": 9,
        "notes": "温下焦肾阳"
      },
      {
        "herb": "干姜",
        "ancientAmount": "10两",
        "clinicalGrams": 12,
        "notes": "温中散寒"
      },
      {
        "herb": "肉桂/桂枝",
        "ancientAmount": "6两",
        "clinicalGrams": 9,
        "notes": "通阳温经"
      },
      {
        "herb": "细辛",
        "ancientAmount": "6两",
        "clinicalGrams": 6,
        "notes": "搜剔深寒"
      },
      {
        "herb": "花椒/蜀椒",
        "ancientAmount": "4两",
        "clinicalGrams": 6,
        "notes": "温中散寒"
      },
      {
        "herb": "人参",
        "ancientAmount": "6两",
        "clinicalGrams": 9,
        "notes": "补中益气"
      },
      {
        "herb": "当归",
        "ancientAmount": "4两",
        "clinicalGrams": 6,
        "notes": "养血活血"
      }
    ],
    "instructions": "以苦酒渍乌梅一宿，去核，蒸饭熟捣泥和药，与蜜杵二千下丸如梧桐子大。先食饮服十丸，日三服。"
  }
];

const CN_DOSAGE_NUM: Record<string, number> = {
  半: 0.5,
  一: 1,
  二: 2,
  两: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
  十: 10,
  十二: 12,
  十四: 14,
  十六: 16,
};

function parseFormulaDosageGrams(dosageText: string): number {
  const gramMatch = dosageText.match(/(\d+(?:\.\d+)?)\s*(?:克|g)/i);
  if (gramMatch) return Math.max(1, Math.round(parseFloat(gramMatch[1])));
  const qianMatch = dosageText.match(/(\d+(?:\.\d+)?)\s*钱/);
  if (qianMatch) return Math.max(1, Math.round(parseFloat(qianMatch[1]) * 3));
  const halfLiangMatch = dosageText.match(/([一二三四五六七八九十])两半/);
  if (halfLiangMatch) return Math.max(1, Math.round(((CN_DOSAGE_NUM[halfLiangMatch[1]] || 1) + 0.5) * 3));
  const liangMatch = dosageText.match(/(十二|十四|十六|[半一二三四五六七八九十])两/);
  if (liangMatch) return Math.max(1, Math.round((CN_DOSAGE_NUM[liangMatch[1]] ?? 1) * 3));
  if (dosageText.includes('半斤')) return 24;
  if (dosageText.includes('一斤')) return 48;
  if (dosageText.includes('半升')) return 15;
  if (dosageText.includes('鸡子大')) return 45;
  return 9;
}

interface DosageConverterProps {
  initialItemId?: string;
  onOpenReference?: (target: ReferenceTarget) => void;
  onOpenSafetyModal?: () => void;
}

export const DosageConverter: React.FC<DosageConverterProps> = ({
  initialItemId,
  onOpenReference,
  onOpenSafetyModal,
}) => {
  const [inputValue, setInputValue] = useState<number>(3);
  const [selectedUnit, setSelectedUnit] = useState<string>('liang');
  const [mode, setMode] = useState<'clinical' | 'archaeological'>('clinical');
  const [selectedFullFormula, setSelectedFullFormula] = useState<ClassicalFormulaDosage>(presetFullFormulas[0]);
  const [copiedRecipe, setCopiedRecipe] = useState(false);
  const compoundBenchRef = useRef<HTMLElement | null>(null);
  const [savedPrescriptions, setSavedPrescriptions] = useState<SavedPrescription[]>(() =>
    getSavedPrescriptions()
  );
  const [rxNotes, setRxNotes] = useState<string>('');
  const [rxSavedFeedback, setRxSavedFeedback] = useState<string | null>(null);

  // Feature 3: Classical Formula Compounding & Modification Bench (自由合方与加减配伍台)
  const buildMergedItems = (
    primaryIdx: number,
    secondaryIdx: number | null,
    scale: number
  ): CompoundHerbItem[] => {
    const map = new Map<string, CompoundHerbItem>();
    const addFormula = (idx: number, tag: string) => {
      const f = presetFullFormulas[idx];
      if (!f) return;
      for (const it of f.items) {
        const key = normalizeHerbKey(it.herb);
        const scaledGrams = Math.max(1, Math.round(it.clinicalGrams * scale));
        const existing = map.get(key);
        if (existing) {
          existing.grams += scaledGrams;
          existing.sourceTag = `${existing.sourceTag} + ${tag}（累加）`;
        } else {
          map.set(key, {
            id: `${key}-${idx}`,
            herb: it.herb,
            grams: scaledGrams,
            prep: inferDefaultPrep(it.herb),
            sourceTag: tag,
          });
        }
      }
    };

    const primaryShort = presetFullFormulas[primaryIdx]?.name.split(' (')[0] || '主方';
    addFormula(primaryIdx, primaryShort);
    if (secondaryIdx !== null && secondaryIdx !== primaryIdx) {
      const secondaryShort = presetFullFormulas[secondaryIdx]?.name.split(' (')[0] || '合方';
      addFormula(secondaryIdx, secondaryShort);
    }
    return Array.from(map.values());
  };

  const [primaryFormulaIdx, setPrimaryFormulaIdx] = useState<number>(4); // 小柴胡汤
  const [secondaryFormulaIdx, setSecondaryFormulaIdx] = useState<number | null>(0); // + 桂枝汤 = 柴胡桂枝汤
  const [doseScale, setDoseScale] = useState<number>(1);
  const [packetCount, setPacketCount] = useState<number>(3);
  const [compoundItems, setCompoundItems] = useState<CompoundHerbItem[]>(() =>
    buildMergedItems(4, 0, 1)
  );
  const [customTitle, setCustomTitle] = useState<string>('柴胡桂枝汤（合方配伍）');
  const [newHerbName, setNewHerbName] = useState<string>('');
  const [newHerbGrams, setNewHerbGrams] = useState<string>('9');
  const [newHerbPrep, setNewHerbPrep] = useState<DecoctionPrep>('常规同煎');
  const [copiedCompound, setCopiedCompound] = useState<boolean>(false);
  const [exportPayload, setExportPayload] = useState<{
    title: string;
    subtitle: string;
    source: string;
    content: string;
    tags: string[];
  } | null>(null);

  const applyFormulaPair = (
    pIdx: number,
    sIdx: number | null,
    scale: number,
    presetTitle?: string
  ) => {
    setPrimaryFormulaIdx(pIdx);
    setSecondaryFormulaIdx(sIdx);
    setDoseScale(scale);
    setCompoundItems(buildMergedItems(pIdx, sIdx, scale));
    if (presetTitle) {
      setCustomTitle(presetTitle);
    } else {
      const pName = presetFullFormulas[pIdx].name.split(' (')[0];
      const sName = sIdx !== null && sIdx !== pIdx ? presetFullFormulas[sIdx].name.split(' (')[0] : null;
      setCustomTitle(sName ? `${pName}合${sName}` : `${pName}（加减方）`);
    }
  };

  useEffect(() => {
    return subscribeSavedPrescriptions(setSavedPrescriptions);
  }, []);

  // Load formula or ClinicalCaseSheet handoff directly into the compounding bench
  useEffect(() => {
    const handoff = consumeQueuedDosageHandoff();
    if (handoff) {
      const items: CompoundHerbItem[] = handoff.herbs.map((h, idx) => ({
        id: `case-${handoff.createdAt}-${idx}`,
        herb: h.herb,
        grams: h.grams,
        prep: h.prep as DecoctionPrep,
        sourceTag: h.sourceTag || '临证案笺',
      }));
      setSecondaryFormulaIdx(null);
      setDoseScale(1);
      setCompoundItems(items);
      setCustomTitle(handoff.title);
      setRxNotes(handoff.notes);
      setRxSavedFeedback(`已从「临证案笺」载入 ${items.length} 味合并药方`);
      window.setTimeout(() => setRxSavedFeedback(null), 3200);
      window.setTimeout(() => {
        compoundBenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return;
    }

    if (!initialItemId) return;
    const matched = formulasData.find(
      f => f.id === initialItemId || f.name === initialItemId || f.name.includes(initialItemId)
    );
    if (!matched) return;

    const presetIdx = presetFullFormulas.findIndex(pf => {
      const short = pf.name.split(' (')[0].trim();
      return short === matched.name || matched.name.includes(short);
    });

    if (presetIdx >= 0) {
      setSelectedFullFormula(presetFullFormulas[presetIdx]);
      setPrimaryFormulaIdx(presetIdx);
      setSecondaryFormulaIdx(null);
      setDoseScale(1);
      setCompoundItems(buildMergedItems(presetIdx, null, 1));
      setCustomTitle(`${matched.name}（临证配伍）`);
    } else {
      const items: CompoundHerbItem[] = matched.ingredients.map((ing, idx) => ({
        id: `ext-${matched.id}-${idx}`,
        herb: ing.herb,
        grams: parseFormulaDosageGrams(ing.dosage),
        prep: inferDefaultPrep(ing.herb),
        sourceTag: matched.name,
      }));
      setSecondaryFormulaIdx(null);
      setDoseScale(1);
      setCompoundItems(items);
      setCustomTitle(`${matched.name}（临证配伍）`);
    }
    setRxNotes(matched.indications.slice(0, 80));

    window.setTimeout(() => {
      compoundBenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  }, [initialItemId]);

  const handleSavePrescription = () => {
    if (compoundItems.length === 0) return;
    const { item, list } = saveCustomPrescription({
      name: customTitle,
      herbs: compoundItems.map(it => ({
        herb: it.herb,
        grams: it.grams,
        prep: it.prep,
        sourceTag: it.sourceTag,
      })),
      notes: rxNotes,
    });
    setSavedPrescriptions(list);
    setRxSavedFeedback(`已存入个人验方集：「${item.name}」`);
    window.setTimeout(() => setRxSavedFeedback(null), 2600);
  };

  const handleLoadPrescription = (rx: SavedPrescription) => {
    setCustomTitle(rx.name);
    setRxNotes(rx.notes);
    setDoseScale(1);
    setSecondaryFormulaIdx(null);
    setCompoundItems(
      rx.herbs.map((h, idx) => ({
        id: `saved-${rx.id}-${idx}`,
        herb: h.herb,
        grams: h.grams,
        prep: (DECOCTION_PREPS.includes(h.prep as DecoctionPrep)
          ? h.prep
          : inferDefaultPrep(h.herb)) as DecoctionPrep,
        sourceTag: h.sourceTag || '个人验方',
      }))
    );
  };

  const handleDeletePrescription = (id: string) => {
    setSavedPrescriptions(deleteSavedPrescription(id));
  };

  const handleScaleChange = (newScale: number) => {
    if (newScale === doseScale) return;
    const ratio = newScale / doseScale;
    setDoseScale(newScale);
    setCompoundItems(prev =>
      prev.map(it => ({
        ...it,
        grams: Math.max(1, Math.round(it.grams * ratio)),
      }))
    );
  };

  const handleAddHerb = (herb = newHerbName.trim(), gramsNum = parseFloat(newHerbGrams), prep = newHerbPrep) => {
    if (!herb || isNaN(gramsNum) || gramsNum <= 0) return;
    const cleanGrams = Math.round(gramsNum);
    setCompoundItems(prev => {
      const key = normalizeHerbKey(herb);
      const existingIdx = prev.findIndex(item => normalizeHerbKey(item.herb) === key);
      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          grams: next[existingIdx].grams + cleanGrams,
          sourceTag: `${next[existingIdx].sourceTag} + 临证加味`,
        };
        return next;
      }
      return [
        ...prev,
        {
          id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          herb,
          grams: cleanGrams,
          prep: prep === '常规同煎' ? inferDefaultPrep(herb) : prep,
          sourceTag: '临证加味',
        },
      ];
    });
    if (herb === newHerbName.trim()) {
      setNewHerbName('');
      setNewHerbGrams('9');
      setNewHerbPrep('常规同煎');
    }
  };

  const compoundSummary = useMemo(() => {
    const singleDoseGrams = compoundItems.reduce((sum, it) => sum + it.grams, 0);
    const totalPacketsGrams = singleDoseGrams * packetCount;
    let waterBowls = '6 碗（约 1200ml）';
    let yieldBowls = '2 碗（约 400ml）';
    let intakeNote = '早晚饭前各温服一碗，服后避风寒生冷。';
    if (singleDoseGrams > 110) {
      waterBowls = '10~12 碗（约 2000~2400ml）';
      yieldBowls = '3 碗（约 600ml）';
      intakeNote = '早、中、晚三餐前各温服一碗；药重势峻，中病即止。';
    } else if (singleDoseGrams > 60) {
      waterBowls = '8~9 碗（约 1600~1800ml）';
      yieldBowls = '3 碗（约 600ml）';
      intakeNote = '分早、中、晚三次温服（每服约 200ml）。';
    }

    const specialNotices: string[] = [];
    const preLong = compoundItems.filter(it => it.prep === '先煎1~2小时');
    const preHalf = compoundItems.filter(it => it.prep === '先煎30分');
    const preFoam = compoundItems.filter(it => it.prep === '先煮去沫');
    const postAdd = compoundItems.filter(it => it.prep === '后下5分');
    const meltIn = compoundItems.filter(it => it.prep === '冲服/烊化');
    const bagWrap = compoundItems.filter(it => it.prep === '包煎');

    if (preLong.length > 0) {
      specialNotices.push(
        `【毒性先煎】${preLong.map(i => i.herb).join('、')} 须另包冷水先煎 1~2 小时，尝药汁无口舌麻木感后再入余药。`
      );
    }
    if (preFoam.length > 0) {
      specialNotices.push(
        `【先煮去沫】${preFoam.map(i => i.herb).join('、')} 宜先煮沸 10 分钟撇去上沫，再纳余药同煎以减发烦之弊。`
      );
    }
    if (preHalf.length > 0) {
      specialNotices.push(
        `【矿贝先煎】${preHalf.map(i => i.herb).join('、')} 宜打碎先煎 25~30 分钟，再入草木诸药。`
      );
    }
    if (postAdd.length > 0) {
      specialNotices.push(
        `【气味后下】${postAdd.map(i => i.herb).join('、')} 须待起锅前 5 分钟投入，勿久煎失其峻利清透之气。`
      );
    }
    if (meltIn.length > 0) {
      specialNotices.push(
        `【冲服/烊化】${meltIn.map(i => i.herb).join('、')} 勿入锅同煎，待药汁滤出趁热融化冲服。`
      );
    }
    if (bagWrap.length > 0) {
      specialNotices.push(
        `【纱布包煎】${bagWrap.map(i => i.herb).join('、')} 须以洁净纱布包裹入煎，防绒毛刺喉或糊锅。`
      );
    }

    return {
      singleDoseGrams,
      totalPacketsGrams,
      waterBowls,
      yieldBowls,
      intakeNote,
      specialNotices,
    };
  }, [compoundItems, packetCount]);

  const herbConflicts = useMemo(
    () => checkHerbConflicts(compoundItems.map(it => it.herb)),
    [compoundItems]
  );

  const matchedFormulaRefId = useMemo(() => {
    const shortName = selectedFullFormula.name.split(' (')[0].trim();
    const matched = formulasData.find(
      f => f.name === shortName || f.name.includes(shortName) || shortName.includes(f.name)
    );
    return matched?.id || null;
  }, [selectedFullFormula]);

  const formatCompoundText = () => {
    const herbLines = compoundItems
      .map(
        (it, idx) =>
          `${String(idx + 1).padStart(2, '0')}. ${it.herb}  ${it.grams}克${it.prep !== '常规同煎' ? `（${it.prep}）` : ''}  [${it.sourceTag}]`
      )
      .join('\n');
    const noticeBlock =
      compoundSummary.specialNotices.length > 0
        ? `\n【特殊煎法嘱托】\n${compoundSummary.specialNotices.join('\n')}\n`
        : '';
    return `【处方组成（单贴 ${compoundSummary.singleDoseGrams}g × ${packetCount} 贴 = 共 ${compoundSummary.totalPacketsGrams}g）】\n${herbLines}\n\n【煎煮水量与服法参考】\n• 浸泡加水：${compoundSummary.waterBowls}（冷水浸泡约 30 分钟）\n• 煎取药汁：大火煮沸转中微火，煎取 ${compoundSummary.yieldBowls}\n• 分服医嘱：${compoundSummary.intakeNote}${noticeBlock}\n※ 仅供经方研习与度量衡折算参考，临床用药请遵执业中医师面诊辨证。`;
  };

  const handleCopyCompound = () => {
    navigator.clipboard.writeText(`【${customTitle}】\n${formatCompoundText()}`);
    setCopiedCompound(true);
    setTimeout(() => setCopiedCompound(false), 2000);
  };

  const handleOpenCompoundPrint = () => {
    setExportPayload({
      title: customTitle || '经方合方配伍笺',
      subtitle: `共 ${compoundItems.length} 味 · 单贴 ${compoundSummary.singleDoseGrams}g · 拟抓 ${packetCount} 贴（倍率 ${doseScale}×）`,
      source: '汉唐经方权衡案台 · 临证合方配伍',
      content: formatCompoundText(),
      tags: ['经方合方', `${compoundItems.length}味`, `单贴${compoundSummary.singleDoseGrams}g`, `${packetCount}贴`],
    });
  };

  const handleOpenSingleFormulaPrint = () => {
    const singleWeight = selectedFullFormula.items.reduce((acc, item) => acc + item.clinicalGrams, 0);
    const body = `【仲景原方】\n${selectedFullFormula.originalText}\n\n【现代公制抓药清单（单贴 ${singleWeight}g）】\n${selectedFullFormula.items
      .map(
        (it, i) =>
          `${String(i + 1).padStart(2, '0')}. ${it.herb}  ${it.clinicalGrams}克（仲景原量：${it.ancientAmount}${it.notes ? ` · ${it.notes}` : ''}）`
      )
      .join('\n')}\n\n【原版煎服法与医嘱】\n${selectedFullFormula.instructions}`;
    setExportPayload({
      title: selectedFullFormula.name.split(' (')[0],
      subtitle: selectedFullFormula.name.includes('(')
        ? selectedFullFormula.name.slice(selectedFullFormula.name.indexOf('(') + 1, selectedFullFormula.name.lastIndexOf(')'))
        : selectedFullFormula.source,
      source: selectedFullFormula.source,
      content: body,
      tags: ['经方原方', `${selectedFullFormula.items.length}味`, `${singleWeight}g/剂`],
    });
  };

  const handleCopyFormulaRecipe = () => {
    const text = `【${selectedFullFormula.name}】出处：${selectedFullFormula.source}\n仲景原方：${selectedFullFormula.originalText}\n\n【倪师现代抓药克数清单】\n${selectedFullFormula.items.map(it => `• ${it.herb}：${it.clinicalGrams}克 (原量:${it.ancientAmount}${it.notes ? '，' + it.notes : ''})`).join('\n')}\n\n【原版煎服法】${selectedFullFormula.instructions}`;
    navigator.clipboard.writeText(text);
    setCopiedRecipe(true);
    setTimeout(() => setCopiedRecipe(false), 2000);
  };

  const unitLabels: { [key: string]: { name: string; desc: string } } = {
    liang: { name: '两 (古代一两)', desc: '《伤寒杂病论》最核心经方基本单位' },
    qian: { name: '钱 (古代一钱)', desc: '一钱等于十分' },
    fen: { name: '分 (古代一分)', desc: '十分为一钱' },
    zhu: { name: '铢 (古代一铢)', desc: '二十四铢为一两' },
    sheng: { name: '升 (古代一升·容量/颗粒)', desc: '容量单位，半夏半升、五味子半升、粳米等' },
    dou: { name: '斗 (古代一斗)', desc: '十升为一斗' },
    mei: { name: '枚 (大枣/枳实/附子)', desc: '大枣十二枚约30g，附子一枚约15~20g' }
  };

  const calculateGrams = (val: number, unit: string, currentMode: 'clinical' | 'archaeological') => {
    if (isNaN(val) || val <= 0) return 0;
    if (currentMode === 'clinical') {
      switch (unit) {
        case 'liang': return val * 3;
        case 'qian': return val * 3;
        case 'fen': return +(val * 0.3).toFixed(2);
        case 'zhu': return +(val * (3 / 24)).toFixed(2);
        case 'sheng': return val * 20;
        case 'dou': return val * 200;
        case 'mei': return val * 3;
        default: return val * 3;
      }
    } else {
      switch (unit) {
        case 'liang': return +(val * 15.625).toFixed(2);
        case 'qian': return +(val * 1.5625).toFixed(2);
        case 'fen': return +(val * 0.15625).toFixed(2);
        case 'zhu': return +(val * 0.651).toFixed(2);
        case 'sheng': return +(val * 200).toFixed(2);
        case 'dou': return +(val * 2000).toFixed(2);
        case 'mei': return +(val * 15).toFixed(2);
        default: return +(val * 15.625).toFixed(2);
      }
    }
  };

  const calculatedGrams = calculateGrams(inputValue, selectedUnit, mode);
  const comparisonGrams = calculateGrams(inputValue, selectedUnit, mode === 'clinical' ? 'archaeological' : 'clinical');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <PageHeader
        icon={Scale}
        badgeText="临证案台 · 经方权衡"
        badgeSubtext="倪师临床直换法则 · 东汉度量衡 · 整方公制折算"
        title="张仲景经方度量衡与现代剂量换算"
        description="精准换算东汉《伤寒论》《金匮要略》古代度量衡（两/升/铢/分）为现代临床公制克数，对比倪师实战直换铁律与汉代考古学术双轨标准，支持十五首核心经方整方折算。"
      />

      {/* Dual Standard Hairlined Selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 border border-[var(--card-border)] divide-y md:divide-y-0 md:divide-x divide-[var(--card-border)] mb-8 bg-[var(--card-bg)]">
        <button
          type="button"
          onClick={() => setMode('clinical')}
          className={`text-left p-5 sm:p-6 transition-colors border-t-2 ${
            mode === 'clinical'
              ? 'border-t-[var(--accent)] bg-[var(--bg-surface-soft)]'
              : 'border-t-transparent hover:bg-[var(--bg-surface-hover)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">临床推荐</span>
              <span className="text-xs font-serif font-bold text-[var(--accent)]">倪师实战直换法</span>
            </span>
            <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">1两 = 1钱 = 3g</span>
          </div>
          <h4 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug mt-2.5">
            古方一两 直换 临床一钱 (3克)
          </h4>
          <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
            倪海厦师承铁律：日常开方将古方一两直接换算为现代一钱（3克）；君臣佐使比例完全锁定，安全有效。重症心衰或阴实危候时，生附子可由三钱逐渐加至一两（30g）。
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMode('archaeological')}
          className={`text-left p-5 sm:p-6 transition-colors border-t-2 ${
            mode === 'archaeological'
              ? 'border-t-[var(--accent)] bg-[var(--bg-surface-soft)]'
              : 'border-t-transparent hover:bg-[var(--bg-surface-hover)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <span className="archival-tag">考古学术</span>
              <span className="text-xs font-serif font-bold text-[var(--text-muted)]">东汉权衡考证法</span>
            </span>
            <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">1两 ≈ 15.625g</span>
          </div>
          <h4 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug mt-2.5">
            汉代度量衡考古折算法 (15.625克)
          </h4>
          <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
            基于柯雪帆教授及出土东汉权衡实物考证：汉代一斤（250g）合十六两，一两合15.625克。用于研究古方总剂量与古今体质药力对比。
          </p>
        </button>
      </div>

      {/* Single-Herb Converter Song Sheet */}
      <section className="song-sheet p-6 sm:p-8 sm:pr-12 relative mb-8">
        <div
          aria-hidden="true"
          className="hidden sm:block absolute top-7 right-4 vertical-marginalia text-[11px] font-serif text-[var(--text-subtle)] opacity-60 pointer-events-none"
        >
          单味权衡算盘
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Input Area */}
          <div className="lg:col-span-6 space-y-4">
            <label className="block text-xs font-serif font-bold text-[var(--text-muted)] tracking-wider">
              单味药剂量换算 · 输入古代方剂原量
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="0.1"
                step="0.5"
                value={inputValue === 0 ? '' : inputValue}
                onChange={e => setInputValue(parseFloat(e.target.value) || 0)}
                className="w-28 sm:w-32 px-3.5 py-2.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xl font-mono font-bold tabular-nums text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
              />
              <select
                value={selectedUnit}
                onChange={e => setSelectedUnit(e.target.value)}
                className="flex-1 px-3.5 py-3 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-sm font-serif font-bold text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
              >
                {Object.keys(unitLabels).map(u => (
                  <option key={u} value={u}>
                    {unitLabels[u].name}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs text-[var(--text-muted)]">{unitLabels[selectedUnit]?.desc}</p>

            {/* Quick Pick Strip */}
            <div className="pt-2 border-t border-[var(--card-border-subtle)]">
              <div className="text-[11px] text-[var(--text-subtle)] mb-2 font-serif">常见经方单味速选：</div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: '桂枝 3两', val: 3, unit: 'liang' },
                  { label: '麻黄 3两', val: 3, unit: 'liang' },
                  { label: '麻黄 6两 (大青龙)', val: 6, unit: 'liang' },
                  { label: '石膏 1斤 (白虎)', val: 16, unit: 'liang' },
                  { label: '细辛 3两 (小青龙)', val: 3, unit: 'liang' },
                  { label: '生附子 1枚 (四逆)', val: 1, unit: 'mei' },
                ].map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setInputValue(item.val);
                      setSelectedUnit(item.unit);
                    }}
                    className="px-2.5 py-1 bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-[11px] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Transfer Divider */}
          <div className="lg:col-span-1 flex justify-center">
            <div className="w-9 h-9 border border-[var(--card-border)] text-[var(--accent)] flex items-center justify-center bg-[var(--bg-surface-soft)]">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
          </div>

          {/* Readout Area */}
          <div className="lg:col-span-5 lg:border-l lg:border-[var(--card-border-subtle)] lg:pl-7 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-serif font-bold text-[var(--text-muted)]">
                {mode === 'clinical' ? '倪师临床实战折算' : '汉代考古学术折算'}
              </span>
              <span className="vermilion-stamp px-1.5 py-0.5 text-[10px] font-mono">
                {mode === 'clinical' ? '1两=3g' : '1两=15.625g'}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-mono font-bold tabular-nums text-[var(--accent)]">
                {calculatedGrams}
              </span>
              <span className="text-sm font-serif font-bold text-[var(--text-muted)]">
                {selectedUnit === 'sheng' && mode === 'archaeological' ? '毫升 (ml)' : '克 (g)'}
              </span>
            </div>

            <div className="pt-3 border-t border-[var(--card-border-subtle)] space-y-2 text-xs text-[var(--text-muted)]">
              <div className="flex items-center justify-between">
                <span>对照标准（{mode === 'clinical' ? '考古学术法' : '倪师实战法'}）：</span>
                <strong className="font-mono tabular-nums text-[var(--text-main)]">
                  {comparisonGrams} {selectedUnit === 'sheng' && mode === 'clinical' ? 'ml' : 'g'}
                </strong>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--jade)]">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>煎服常规：一剂水煎三碗，分早中晚或早晚温服。</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Historical Jingfang Dosage Evolution Recharts Comparison */}
      <HistoricalDosageChart />

      {/* Feature 2: 12-Col Split Ledger + Full Classic Formula Prescription Table */}
      <section className="mb-8">
        <div className="flex items-baseline justify-between flex-wrap gap-2 pb-3 mb-6 border-b border-[var(--card-border)]">
          <div className="flex items-center gap-2">
            <ListOrdered className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)]">
              十五首核心经方 · 整方公制抓药清单
            </h3>
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            点选左侧名方，即时查看仲景原量与倪师现代抓药克数
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Hairlined Formula Ledger */}
          <aside className="lg:col-span-4 lg:border-r lg:border-[var(--card-border)] lg:pr-6">
            <div className="divide-y divide-[var(--card-border-subtle)] max-h-[540px] overflow-y-auto pr-1">
              {presetFullFormulas.map((f, idx) => {
                const active = selectedFullFormula.name === f.name;
                const shortTitle = f.name.split(' (')[0];
                const subtitle = f.name.includes('(')
                  ? f.name.slice(f.name.indexOf('(') + 1, f.name.lastIndexOf(')'))
                  : f.source;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedFullFormula(f)}
                    className={`w-full text-left py-2.5 pl-3 pr-2 transition-colors ${
                      active
                        ? 'border-l-2 border-[var(--accent)] bg-[var(--bg-surface-soft)]'
                        : 'border-l-2 border-transparent hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-serif text-sm ${
                          active ? 'font-bold text-[var(--accent)]' : 'font-semibold text-[var(--text-main)]'
                        }`}
                      >
                        {shortTitle}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-[var(--text-subtle)]">
                        {f.items.length}味
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">{subtitle}</p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Song Prescription Sheet */}
          <div className="lg:col-span-8 song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-6">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[var(--text-subtle)] opacity-60 select-none pointer-events-none"
            >
              汉唐经方折算笺
            </div>

            <div className="flex items-start justify-between flex-wrap gap-3 border-b border-[var(--card-border-subtle)] pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                  <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">经方权衡</span>
                  <span>{selectedFullFormula.source}</span>
                </div>
                <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] tracking-tight leading-snug mt-2">
                  {selectedFullFormula.name}
                </h3>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-[var(--text-muted)] font-mono tabular-nums mr-1">
                  总重{' '}
                  <strong className="text-[var(--accent)]">
                    {selectedFullFormula.items.reduce((acc, item) => acc + item.clinicalGrams, 0)}g
                  </strong>
                  /剂
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const idx = presetFullFormulas.findIndex(f => f.name === selectedFullFormula.name);
                    if (idx >= 0) {
                      applyFormulaPair(idx, null, 1);
                      document.getElementById('compound-bench')?.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="px-2.5 py-1.5 border border-[var(--jade-border)] bg-[var(--jade-soft)] hover:bg-[var(--jade-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold text-[var(--jade)] inline-flex items-center gap-1 transition-colors"
                >
                  <Combine className="w-3.5 h-3.5" />
                  <span>载入配伍台</span>
                </button>
                {onOpenReference && matchedFormulaRefId && (
                  <button
                    type="button"
                    onClick={() => onOpenReference({ type: 'formula', id: matchedFormulaRefId })}
                    className="px-2.5 py-1.5 border border-[var(--accent-border)] bg-[var(--accent-light)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold text-[var(--accent)] inline-flex items-center gap-1 transition-colors"
                  >
                    <span>浮笺查方</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleOpenSingleFormulaPrint}
                  className="px-2.5 py-1.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] text-xs font-serif text-[var(--text-main)] inline-flex items-center gap-1 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>宣纸笺</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyFormulaRecipe}
                  className="px-2.5 py-1.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] text-xs font-serif text-[var(--text-main)] inline-flex items-center gap-1 transition-colors"
                >
                  {copiedRecipe ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--jade)]" />
                      <span className="text-[var(--jade)] font-semibold">已复制</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>复制抓药单</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="text-xs sm:text-sm font-serif text-[var(--text-main)] leading-relaxed border-b border-[var(--card-border-subtle)] pb-4">
              <span className="text-[var(--text-subtle)] font-bold">仲景原方：</span>
              {selectedFullFormula.originalText}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left">
                <thead>
                  <tr className="border-b border-[var(--card-border)] text-[var(--text-muted)] font-serif">
                    <th className="pb-2.5 font-bold">药味</th>
                    <th className="pb-2.5 font-bold">仲景原量</th>
                    <th className="pb-2.5 font-bold">现代临床抓药量</th>
                    <th className="pb-2.5 font-bold">配伍心法</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--card-border-subtle)] text-[var(--text-main)]">
                  {selectedFullFormula.items.map((it, idx) => (
                    <tr key={idx} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                      <td className="py-2.5 font-bold font-serif text-sm text-[var(--text-main)]">
                        {it.herb}
                      </td>
                      <td className="py-2.5 font-mono tabular-nums text-[var(--text-muted)]">
                        {it.ancientAmount}
                      </td>
                      <td className="py-2.5 font-mono tabular-nums font-bold text-[var(--accent)]">
                        {it.clinicalGrams} 克
                      </td>
                      <td className="py-2.5 text-xs text-[var(--text-muted)]">{it.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="song-marginalia-note space-y-1">
              <div className="text-xs font-serif font-bold text-[var(--accent)]">
                仲景原版煎服法与医嘱
              </div>
              <p className="text-xs sm:text-sm font-serif text-[var(--text-main)] leading-relaxed">
                {selectedFullFormula.instructions}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature 3: Classical Formula Compounding, Modification & Decoction Bench */}
      <section id="compound-bench" ref={compoundBenchRef} className="mb-8 scroll-mt-20">
        <div className="flex items-baseline justify-between flex-wrap gap-2 pb-3 mb-6 border-b border-[var(--card-border)]">
          <div className="flex items-center gap-2">
            <Combine className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)]">
              经方自由合方 · 加减配伍与煎煮水量算盘
            </h3>
          </div>
          <span className="text-xs font-serif text-[var(--text-muted)]">
            双经方自动同名归并累加 · 自由增删调克 · 智能算水与先煎提醒 · 宣纸处方笺导出
          </span>
        </div>

        <div className="song-sheet p-6 sm:p-8 space-y-6">
          {/* Famous 1-Click Classical Combos */}
          <div className="flex items-center gap-2 flex-wrap text-xs pb-4 border-b border-[var(--card-border-subtle)]">
            <span className="font-serif font-bold text-[var(--text-muted)]">经典合方速载：</span>
            {[
              { label: '柴胡桂枝汤', p: 4, s: 0, scale: 1 },
              { label: '桂枝麻黄各半汤 (0.5×)', p: 0, s: 1, scale: 0.5 },
              { label: '小柴胡合半夏泻心', p: 4, s: 13, scale: 1 },
              { label: '当归四逆合真武汤', p: 12, s: 10, scale: 1 },
            ].map(combo => (
              <button
                key={combo.label}
                type="button"
                onClick={() => applyFormulaPair(combo.p, combo.s, combo.scale, combo.label)}
                className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-main)] font-serif hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
              >
                {combo.label}
              </button>
            ))}
          </div>

          {/* Primary + Secondary Formula + Scale + Packets Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-4 space-y-1.5">
              <label className="block text-[11px] font-serif font-bold text-[var(--text-muted)]">主方基底</label>
              <select
                value={primaryFormulaIdx}
                onChange={e => applyFormulaPair(Number(e.target.value), secondaryFormulaIdx, doseScale)}
                className="w-full px-3 py-2 bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-xs font-serif font-bold text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
              >
                {presetFullFormulas.map((f, idx) => (
                  <option key={f.name} value={idx}>
                    {f.name.split(' (')[0]}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-4 space-y-1.5">
              <label className="block text-[11px] font-serif font-bold text-[var(--text-muted)]">合方叠加（同名药自动累加）</label>
              <select
                value={secondaryFormulaIdx === null ? '' : secondaryFormulaIdx}
                onChange={e => {
                  const val = e.target.value === '' ? null : Number(e.target.value);
                  applyFormulaPair(primaryFormulaIdx, val, doseScale);
                }}
                className="w-full px-3 py-2 bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-xs font-serif font-bold text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
              >
                <option value="">不合方（仅单方加减）</option>
                {presetFullFormulas.map((f, idx) => (
                  <option key={f.name} value={idx} disabled={idx === primaryFormulaIdx}>
                    合 {f.name.split(' (')[0]}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2 space-y-1.5">
              <label className="block text-[11px] font-serif font-bold text-[var(--text-muted)]">剂量倍率</label>
              <div className="grid grid-cols-4 border border-[var(--card-border)] divide-x divide-[var(--card-border)]">
                {[0.5, 1, 1.5, 2].map(sc => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => handleScaleChange(sc)}
                    className={`py-2 text-[11px] font-mono font-bold transition-colors ${
                      doseScale === sc
                        ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                        : 'bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {sc}×
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 space-y-1.5">
              <label className="block text-[11px] font-serif font-bold text-[var(--text-muted)]">拟抓贴数</label>
              <div className="flex items-center border border-[var(--card-border)] bg-[var(--bg-surface-soft)]">
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={packetCount}
                  onChange={e => setPacketCount(Math.max(1, Math.min(30, parseInt(e.target.value, 10) || 1)))}
                  className="w-full px-3 py-2 bg-transparent text-xs font-mono font-bold text-[var(--text-main)] focus:outline-none"
                />
                <span className="pr-3 text-xs font-serif text-[var(--text-muted)]">贴</span>
              </div>
            </div>
          </div>

          {/* Prescription Title & Action Bar */}
          <div className="flex items-center justify-between flex-wrap gap-3 pt-2 border-t border-[var(--card-border-subtle)]">
            <div className="flex items-center gap-2 flex-1 min-w-[220px]">
              <span className="vermilion-stamp px-1.5 py-0.5 text-[10px] shrink-0">拟方名</span>
              <input
                type="text"
                value={customTitle}
                onChange={e => setCustomTitle(e.target.value)}
                className="flex-1 max-w-sm px-2.5 py-1 bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-sm font-serif font-bold text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => applyFormulaPair(primaryFormulaIdx, secondaryFormulaIdx, 1)}
                className="px-2.5 py-1.5 border border-[var(--card-border)] text-xs font-serif text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--text-main)] inline-flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>重置原量</span>
              </button>
              <button
                type="button"
                onClick={handleCopyCompound}
                className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] text-xs font-serif text-[var(--text-main)] inline-flex items-center gap-1.5 transition-colors"
              >
                {copiedCompound ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[var(--jade)]" />
                    <span className="text-[var(--jade)] font-bold">已复制处方</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>复制抓药单</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleOpenCompoundPrint}
                className="px-3.5 py-1.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>宣纸处方笺打印</span>
              </button>
            </div>
          </div>

          {/* Editable Herb Table */}
          <div className="overflow-x-auto border-y border-[var(--card-border)]">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead>
                <tr className="border-b border-[var(--card-border)] text-[var(--text-muted)] font-serif bg-[var(--bg-surface-soft)]">
                  <th className="py-2.5 px-2 font-bold">药味</th>
                  <th className="py-2.5 px-2 font-bold">单贴克数</th>
                  <th className="py-2.5 px-2 font-bold">{packetCount}贴总量</th>
                  <th className="py-2.5 px-2 font-bold">特殊煎法</th>
                  <th className="py-2.5 px-2 font-bold">来源归属</th>
                  <th className="py-2.5 px-2 text-right font-bold">减味</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--card-border-subtle)] text-[var(--text-main)]">
                {compoundItems.map(item => (
                  <tr key={item.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                    <td className="py-2 px-2 font-serif font-bold text-[var(--text-main)]">{item.herb}</td>
                    <td className="py-2 px-2">
                      <div className="inline-flex items-center border border-[var(--card-border)] bg-[var(--card-bg)]">
                        <button
                          type="button"
                          onClick={() =>
                            setCompoundItems(prev =>
                              prev.map(i => (i.id === item.id ? { ...i, grams: Math.max(1, i.grams - 3) } : i))
                            )
                          }
                          className="px-2 py-0.5 text-[var(--text-muted)] hover:text-[var(--accent)] font-mono"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={300}
                          value={item.grams}
                          onChange={e => {
                            const val = Math.max(1, parseInt(e.target.value, 10) || 1);
                            setCompoundItems(prev =>
                              prev.map(i => (i.id === item.id ? { ...i, grams: val } : i))
                            );
                          }}
                          className="w-12 text-center font-mono font-bold text-[var(--accent)] bg-transparent focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setCompoundItems(prev =>
                              prev.map(i => (i.id === item.id ? { ...i, grams: i.grams + 3 } : i))
                            )
                          }
                          className="px-2 py-0.5 text-[var(--text-muted)] hover:text-[var(--accent)] font-mono"
                        >
                          +
                        </button>
                      </div>
                      <span className="ml-1 text-[11px] text-[var(--text-subtle)]">g</span>
                    </td>
                    <td className="py-2 px-2 font-mono tabular-nums text-[var(--text-muted)]">
                      {item.grams * packetCount}g
                    </td>
                    <td className="py-2 px-2">
                      <select
                        value={item.prep}
                        onChange={e =>
                          setCompoundItems(prev =>
                            prev.map(i =>
                              i.id === item.id ? { ...i, prep: e.target.value as DecoctionPrep } : i
                            )
                          )
                        }
                        className={`px-2 py-1 border text-[11px] font-serif bg-[var(--card-bg)] focus:outline-none focus:border-[var(--accent)] ${
                          item.prep !== '常规同煎'
                            ? 'border-[var(--accent-border)] text-[var(--accent)] font-bold'
                            : 'border-[var(--card-border)] text-[var(--text-muted)]'
                        }`}
                      >
                        {DECOCTION_PREPS.map(p => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2 px-2 text-[11px] text-[var(--text-muted)] font-serif">{item.sourceTag}</td>
                    <td className="py-2 px-2 text-right">
                      <button
                        type="button"
                        onClick={() => setCompoundItems(prev => prev.filter(i => i.id !== item.id))}
                        className="p-1 text-[var(--text-subtle)] hover:text-[var(--accent)] transition-colors"
                        title="减去此味"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add Custom Herb Row + Quick Chips */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 flex-wrap">
              <input
                type="text"
                placeholder="临证加味药名（如 茯苓）"
                value={newHerbName}
                onChange={e => setNewHerbName(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleAddHerb();
                }}
                className="w-44 px-3 py-1.5 bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-xs font-serif text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
              />
              <input
                type="number"
                min={1}
                max={200}
                value={newHerbGrams}
                onChange={e => setNewHerbGrams(e.target.value)}
                className="w-20 px-2.5 py-1.5 bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-xs font-mono font-bold text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
              />
              <span className="text-xs text-[var(--text-muted)]">克</span>
              <select
                value={newHerbPrep}
                onChange={e => setNewHerbPrep(e.target.value as DecoctionPrep)}
                className="px-2.5 py-1.5 bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-xs font-serif text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
              >
                {DECOCTION_PREPS.map(p => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => handleAddHerb()}
                className="px-3 py-1.5 bg-[var(--jade-solid)] hover:opacity-90 text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center gap-1 transition-opacity"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>加味入方</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
              <span className="text-[var(--text-subtle)] font-serif">常用经方加味速添：</span>
              {[
                { herb: '生附子', grams: 9, prep: '先煎1~2小时' as DecoctionPrep },
                { herb: '干姜', grams: 9, prep: '常规同煎' as DecoctionPrep },
                { herb: '生石膏', grams: 30, prep: '先煎30分' as DecoctionPrep },
                { herb: '茯苓', grams: 12, prep: '常规同煎' as DecoctionPrep },
                { herb: '炒白术', grams: 9, prep: '常规同煎' as DecoctionPrep },
                { herb: '生牡蛎', grams: 15, prep: '先煎30分' as DecoctionPrep },
              ].map(chip => (
                <button
                  key={chip.herb}
                  type="button"
                  onClick={() => handleAddHerb(chip.herb, chip.grams, chip.prep)}
                  className="px-2 py-0.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] font-serif transition-colors"
                >
                  + {chip.herb} {chip.grams}g
                </button>
              ))}
            </div>
          </div>

          {/* Decoction Water Volume & Safety Advisory Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 border-t border-[var(--card-border)]">
            <div className="lg:col-span-5 grid grid-cols-2 gap-px bg-[var(--card-border)] border border-[var(--card-border)] text-center">
              <div className="p-3 bg-[var(--bg-surface-soft)]">
                <div className="text-[11px] font-serif text-[var(--text-muted)]">全方单贴总重</div>
                <div className="font-mono tabular-nums text-xl font-bold text-[var(--accent)] mt-0.5">
                  {compoundSummary.singleDoseGrams}g
                </div>
                <div className="text-[10px] text-[var(--text-subtle)] mt-0.5">
                  共 {compoundItems.length} 味药
                </div>
              </div>
              <div className="p-3 bg-[var(--bg-surface-soft)]">
                <div className="text-[11px] font-serif text-[var(--text-muted)]">{packetCount} 贴总抓药量</div>
                <div className="font-mono tabular-nums text-xl font-bold text-[var(--text-main)] mt-0.5">
                  {compoundSummary.totalPacketsGrams}g
                </div>
                <div className="text-[10px] text-[var(--text-subtle)] mt-0.5">
                  倍率 {doseScale}×
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 song-marginalia-note space-y-2">
              <div className="text-xs font-serif font-bold text-[var(--jade)] flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5" />
                <span>自动煎煮水量换算与安全嘱托</span>
              </div>
              <p className="text-xs text-[var(--text-main)] font-serif leading-relaxed">
                <strong>建议加水：</strong>
                {compoundSummary.waterBowls}，冷水浸泡 30 分钟后煎取{' '}
                <strong className="text-[var(--accent)]">{compoundSummary.yieldBowls}</strong>。
                {compoundSummary.intakeNote}
              </p>
              {compoundSummary.specialNotices.length > 0 && (
                <ul className="space-y-1 text-xs text-[var(--accent)] font-serif leading-relaxed pt-1 border-t border-[var(--card-border-subtle)]">
                  {compoundSummary.specialNotices.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Real-Time 十八反 / 十九畏 Incompatibility Scanner */}
          <div
            className={`border p-4 space-y-2.5 ${
              herbConflicts.length > 0
                ? 'border-[var(--accent-border)] bg-[var(--accent-light)]'
                : 'border-[var(--jade-border)] bg-[var(--jade-soft)]'
            }`}
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div
                className={`text-xs font-serif font-bold flex items-center gap-1.5 ${
                  herbConflicts.length > 0 ? 'text-[var(--accent)]' : 'text-[var(--jade)]'
                }`}
              >
                {herbConflicts.length > 0 ? (
                  <>
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>
                      十八反 / 十九畏实时配伍预警：检出 {herbConflicts.length} 项禁忌提示
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>十八反 / 十九畏实时扫描通过：当前合方与加味未检出反畏冲突</span>
                  </>
                )}
              </div>
              {onOpenSafetyModal && (
                <button
                  type="button"
                  onClick={onOpenSafetyModal}
                  className="text-[11px] font-serif font-bold text-[var(--accent)] hover:underline"
                >
                  查阅完整《十八反十九畏歌诀》
                </button>
              )}
            </div>

            {herbConflicts.length > 0 && (
              <div className="space-y-2 pt-1">
                {herbConflicts.map(alert => (
                  <div
                    key={alert.id}
                    className="border-l-2 border-[var(--accent)] bg-[var(--card-bg)] pl-3 pr-3 py-2 text-xs font-serif space-y-1"
                  >
                    <div className="font-bold text-[var(--accent)]">
                      [{alert.category}] {alert.herbA} × {alert.herbB} · {alert.ruleLabel}
                    </div>
                    <p className="text-[var(--text-main)] leading-relaxed">{alert.explanation}</p>
                    {alert.zhongjingException && (
                      <p className="text-[var(--jade)] leading-relaxed">{alert.zhongjingException}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Personal Compound Prescriptions Vault (个人验方集) */}
          <div className="border-t border-[var(--card-border)] pt-5 space-y-3.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <BookMarked className="w-4 h-4 text-[var(--accent)]" />
                <h4 className="font-serif font-bold text-sm text-[var(--text-main)]">
                  个人验方集（本地持久化 · 随同步口令一并备份）
                </h4>
                <span className="font-mono text-[11px] text-[var(--text-subtle)] tabular-nums">
                  共 {savedPrescriptions.length} 首
                </span>
              </div>
              {rxSavedFeedback && (
                <span className="text-xs font-serif font-bold text-[var(--jade)]">
                  ✓ {rxSavedFeedback}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <input
                type="text"
                placeholder="拟方临证适应证或加减备忘（选填，例如：少阳兼表郁，脉弦微紧）"
                value={rxNotes}
                onChange={e => setRxNotes(e.target.value)}
                className="flex-1 min-w-[220px] px-3 py-1.5 bg-[var(--bg-surface-soft)] border border-[var(--card-border)] text-xs font-serif text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={handleSavePrescription}
                disabled={compoundItems.length === 0}
                className="px-3.5 py-1.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] disabled:opacity-45 text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors shrink-0"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>存入个人验方集</span>
              </button>
            </div>

            {savedPrescriptions.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {savedPrescriptions.map(rx => {
                  const totalG = rx.herbs.reduce((s, h) => s + h.grams, 0);
                  return (
                    <div
                      key={rx.id}
                      className="p-3 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] flex flex-col justify-between gap-2"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif font-bold text-xs text-[var(--text-main)] truncate">
                            {rx.name}
                          </span>
                          <span className="font-mono text-[10px] text-[var(--text-subtle)] tabular-nums shrink-0">
                            {rx.herbs.length}味 · {Math.round(totalG)}g
                          </span>
                        </div>
                        <p className="text-[11px] font-serif text-[var(--text-muted)] line-clamp-1">
                          {rx.herbs.map(h => `${h.herb}${h.grams}g`).join('、')}
                        </p>
                        {rx.notes && (
                          <p className="text-[11px] font-serif text-[var(--text-subtle)] line-clamp-1">
                            注：{rx.notes}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center justify-between pt-1.5 border-t border-[var(--card-border-subtle)] text-[11px]">
                        <button
                          type="button"
                          onClick={() => handleLoadPrescription(rx)}
                          className="font-serif font-bold text-[var(--accent)] hover:underline"
                        >
                          载入配伍台 →
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePrescription(rx.id)}
                          className="text-[var(--text-subtle)] hover:text-[var(--accent)] inline-flex items-center gap-0.5"
                          title="删除此验方"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>删</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Classical Reference Principles & Non-Weight Unit Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="song-sheet p-6 sm:p-8 space-y-4">
          <h4 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug flex items-center gap-2 pb-2.5 border-b border-[var(--card-border-subtle)]">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            <span>倪海厦经方剂量学核心心法</span>
          </h4>
          <ul className="space-y-3 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
            <li className="song-marginalia-note">
              <strong className="text-[var(--text-main)] font-serif">比例重于绝对量：</strong>
              经方最神妙之处在药味间的君臣佐使比例（如桂枝汤桂芍1:1，小建中汤白芍倍于桂枝2:1，麻黄汤麻桂3:2）。只要比例不变，方剂性味方向便分毫不差。
            </li>
            <li className="song-marginalia-note">
              <strong className="text-[var(--text-main)] font-serif">轻重症知常达变：</strong>
              日常轻症外感，古方一两直换一钱（3克）；遇到心衰虚脱、重度阳衰，生附子可由三钱（9g）起步，倍增至五钱、一两（30g），甚至二两（60g）。
            </li>
            <li className="song-marginalia-note">
              <strong className="text-[var(--text-main)] font-serif">特殊药物另包先煎：</strong>
              生附子、乌头等大毒大热之品，必须单独另包先煎1~2小时，以尝之无口舌麻木感为度，配伍生姜、干姜、炙甘草以解其毒性而留其纯阳之性。
            </li>
          </ul>
        </div>

        <div className="song-sheet p-6 sm:p-8 space-y-4">
          <h4 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug flex items-center gap-2 pb-2.5 border-b border-[var(--card-border-subtle)]">
            <Info className="w-4 h-4 text-[var(--accent)]" />
            <span>汉唐经方常用非重量单位对照</span>
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[var(--card-border)] text-[var(--text-muted)] font-serif">
                  <th className="pb-2 font-bold">古代计量</th>
                  <th className="pb-2 font-bold">代表方剂与药物</th>
                  <th className="pb-2 font-bold">倪师现代参考</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--card-border-subtle)] text-[var(--text-main)]">
                <tr>
                  <td className="py-2.5 font-serif font-bold">鸡子大 (枚)</td>
                  <td className="py-2.5 text-[var(--text-main)]">大青龙汤 (石膏如鸡子大)</td>
                  <td className="py-2.5 font-mono tabular-nums text-[var(--accent)]">约 40~60 克</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-serif font-bold">弹丸大</td>
                  <td className="py-2.5 text-[var(--text-main)]">桂枝茯苓丸 (如弹丸大)</td>
                  <td className="py-2.5 font-mono tabular-nums text-[var(--accent)]">约 9~12 克</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-serif font-bold">半升 / 一升</td>
                  <td className="py-2.5 text-[var(--text-main)]">小青龙汤 (五味子/半夏半升)</td>
                  <td className="py-2.5 font-mono tabular-nums text-[var(--accent)]">半升约 15~20 克</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-serif font-bold">十二枚 (大枣)</td>
                  <td className="py-2.5 text-[var(--text-main)]">桂枝汤、小柴胡汤</td>
                  <td className="py-2.5 font-mono tabular-nums text-[var(--accent)]">约 4~6 枚大红枣</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-serif font-bold">三合 (芒硝)</td>
                  <td className="py-2.5 text-[var(--text-main)]">大承气汤、调胃承气汤</td>
                  <td className="py-2.5 font-mono tabular-nums text-[var(--accent)]">约 9~12 克 (冲服)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {exportPayload && (
        <ExportCardModal
          isOpen={!!exportPayload}
          onClose={() => setExportPayload(null)}
          title={exportPayload.title}
          subtitle={exportPayload.subtitle}
          source={exportPayload.source}
          content={exportPayload.content}
          tags={exportPayload.tags}
        />
      )}
    </div>
  );
};
