import React, { useState } from 'react';
import { PageHeader } from './PageHeader';
import { Scale, ArrowRightLeft, Sparkles, Info, CheckCircle2, ListOrdered, Check } from 'lucide-react';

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

export const DosageConverter: React.FC = () => {
  const [inputValue, setInputValue] = useState<number>(3);
  const [selectedUnit, setSelectedUnit] = useState<string>('liang');
  const [mode, setMode] = useState<'clinical' | 'archaeological'>('clinical');
  const [selectedFullFormula, setSelectedFullFormula] = useState<ClassicalFormulaDosage>(presetFullFormulas[0]);
  const [copiedRecipe, setCopiedRecipe] = useState(false);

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
        case 'liang': return val * 3; // 倪师临床：古方一两换算为现代一钱(3克)
        case 'qian': return val * 3;
        case 'fen': return +(val * 0.3).toFixed(2);
        case 'zhu': return +(val * (3 / 24)).toFixed(2);
        case 'sheng': return val * 20; // 约20克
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <PageHeader
        icon={Scale}
        badgeText="经方计量学"
        badgeSubtext="倪师临床直换法则 · 汉制度量衡 · 整方公制折算清单"
        title="张仲景经方度量衡与现代剂量换算器"
        description="精准换算东汉《伤寒论》《金匮要略》古代度量衡（两/升/铢/分）为现代临床公制克数，对比倪师实战直换铁律与汉代考古学术换算双轨标准，支持经典全方一键批量折算。"
      />

      {/* Mode Toggle Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div 
          onClick={() => setMode('clinical')}
          className={`p-5 rounded-3xl border-2 cursor-pointer transition-all ${
            mode === 'clinical'
              ? 'bg-white border-[#b9382c] shadow-md ring-2 ring-[#b9382c]/20'
              : 'bg-white/80 border-[#E5DCD0] hover:bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-[#b9382c] border border-rose-200">
              ⭐ 倪师临床实战直换法（推荐）
            </span>
            <span className="text-xs font-mono text-[#7A6E65]">1两 = 1钱 = 3克</span>
          </div>
          <h4 className="font-serif font-bold text-lg text-[#2A2421] mt-2">
            古方一两 直换 临床一钱 (3g)
          </h4>
          <p className="text-xs text-[#5A4F46] mt-1.5 leading-relaxed">
            倪海厦师承铁律：日常开方将古方一两直接换算为现代一钱（3克）；君臣佐使比例完全锁定，安全有效。重症心衰或阴实危候时，生附子可由三钱逐渐加至一两（30g）。
          </p>
        </div>

        <div 
          onClick={() => setMode('archaeological')}
          className={`p-5 rounded-3xl border-2 cursor-pointer transition-all ${
            mode === 'archaeological'
              ? 'bg-white border-[#b9382c] shadow-md ring-2 ring-[#b9382c]/20'
              : 'bg-white/80 border-[#E5DCD0] hover:bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-stone-100 text-stone-700 border border-stone-200">
              🏛️ 汉代度量衡考古学术法
            </span>
            <span className="text-xs font-mono text-[#7A6E65]">1两 ≈ 15.625克</span>
          </div>
          <h4 className="font-serif font-bold text-lg text-[#2A2421] mt-2">
            汉代度量衡考古折算法 (15.625g)
          </h4>
          <p className="text-xs text-[#5A4F46] mt-1.5 leading-relaxed">
            基于柯雪帆教授及国家中医药管理局出土东汉权衡实物考证：汉代一斤（250g）合十六两，一两合15.625克。用于研究古方总剂量与古今体质药力对比。
          </p>
        </div>
      </div>

      {/* Main Interactive Converter Box */}
      <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-10 shadow-sm mb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Input Area (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <label className="block text-xs font-bold text-[#7A6E65] uppercase tracking-wider">
              单味药剂量换算：输入古代方剂剂量数值
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="0.1"
                step="0.5"
                value={inputValue === 0 ? '' : inputValue}
                onChange={e => setInputValue(parseFloat(e.target.value) || 0)}
                className="w-32 px-4 py-3 rounded-2xl border-2 border-[#D5C7B3] text-xl font-bold text-[#2A2421] focus:outline-none focus:border-[#b9382c]"
              />
              <select
                value={selectedUnit}
                onChange={e => setSelectedUnit(e.target.value)}
                className="flex-1 px-4 py-3 rounded-2xl border-2 border-[#D5C7B3] text-sm font-bold text-[#2A2421] bg-white focus:outline-none focus:border-[#b9382c]"
              >
                {Object.keys(unitLabels).map(u => (
                  <option key={u} value={u}>
                    {unitLabels[u].name}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs text-[#7A6E65]">
              {unitLabels[selectedUnit]?.desc}
            </p>

            {/* Quick Chips */}
            <div className="pt-2">
              <div className="text-[11px] text-[#7A6E65] mb-2">常见单味经方剂量快捷选择：</div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: '桂枝3两', val: 3, unit: 'liang' },
                  { label: '麻黄3两', val: 3, unit: 'liang' },
                  { label: '麻黄6两 (大青龙)', val: 6, unit: 'liang' },
                  { label: '石膏1斤 (白虎)', val: 16, unit: 'liang' },
                  { label: '细辛3两 (小青龙)', val: 3, unit: 'liang' },
                  { label: '生附子1枚 (四逆)', val: 1, unit: 'mei' },
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setInputValue(item.val);
                      setSelectedUnit(item.unit);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#E5DCD0] text-[11px] text-[#5A4F46] hover:border-[#b9382c] hover:text-[#b9382c]"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Transfer Icon (2 cols) */}
          <div className="lg:col-span-2 flex justify-center py-2">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-[#b9382c] flex items-center justify-center border border-rose-200">
              <ArrowRightLeft className="w-6 h-6" />
            </div>
          </div>

          {/* Result Output (5 cols) */}
          <div className="lg:col-span-5 bg-[#FAF7F2] p-6 rounded-3xl border border-[#E5DCD0] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#7A6E65] uppercase">
                {mode === 'clinical' ? '倪师临床实战换算结果' : '汉代考古学术折算结果'}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#b9382c] text-white">
                {mode === 'clinical' ? '一两直换一钱 (3g)' : '1两 = 15.625g'}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-mono font-black text-[#b9382c]">
                {calculatedGrams}
              </span>
              <span className="text-base font-bold text-[#5A4F46]">
                {selectedUnit === 'sheng' && mode === 'archaeological' ? '毫升 (ml)' : '克 (g)'}
              </span>
            </div>

            <div className="pt-3 border-t border-[#E5DCD0] space-y-1.5 text-xs text-[#5A4F46]">
              <div className="flex items-center justify-between">
                <span>对照模式 ({mode === 'clinical' ? '考古学术法' : '倪师实战法'}):</span>
                <strong className="font-mono text-[#2A2421]">{comparisonGrams} {selectedUnit === 'sheng' && mode === 'clinical' ? 'ml' : 'g'}</strong>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-emerald-800 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>煎药调服建议：一剂水煎三碗，分早中晚或早晚温服。</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Feature 2: Full Classic Formula Batch Conversion */}
      <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-8 shadow-sm mb-10 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#E5DCD0] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-[#b9382c] flex items-center justify-center font-bold">
              <ListOrdered className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-lg text-[#2A2421]">
                经典经方整方一键公制清单折算（倪师临床抓药标准）
              </h4>
              <p className="text-xs text-[#7A6E65]">一键查看整首名方古代原量 ➔ 现代公制克数换算清单与原版煎服法</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {presetFullFormulas.map((f, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedFullFormula(f)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedFullFormula.name === f.name
                    ? 'bg-[#b9382c] text-white shadow-xs'
                    : 'bg-[#FAF8F5] text-[#5A4F46] border border-[#E5DCD0] hover:border-[#b9382c]'
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Full Formula Detail */}
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-50 text-[#b9382c] font-bold border border-rose-200">
                {selectedFullFormula.source}
              </span>
              <h3 className="font-serif font-bold text-xl text-[#2A2421] mt-1.5">{selectedFullFormula.name} · 全方剂量清单</h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyFormulaRecipe}
                className="px-3 py-1.5 rounded-xl border border-[#D8C6A8] bg-[#FBF6EB] hover:border-[#A6281D] hover:text-[#A6281D] text-xs font-bold text-[#6B5644] flex items-center gap-1 shadow-2xs transition-all"
              >
                {copiedRecipe ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">已复制抓药单</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-[#A6281D]" />
                    <span>复制抓药清单</span>
                  </>
                )}
              </button>
            </div>
            <div className="text-xs text-[#7A6E65] font-mono">
              全方总重量约：<strong className="text-[#b9382c] font-bold">{selectedFullFormula.items.reduce((acc, item) => acc + item.clinicalGrams, 0)} 克</strong> / 剂
            </div>
          </div>

          <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#E5DCD0] text-xs text-[#5A4F46]">
            <strong>张仲景原方条文：</strong>{selectedFullFormula.originalText}
          </div>

          {/* Table of Herbs */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead>
                <tr className="border-b border-[#E5DCD0] text-[#7A6E65]">
                  <th className="pb-2 font-bold">药味名称</th>
                  <th className="pb-2 font-bold">张仲景原方剂量</th>
                  <th className="pb-2 font-bold">倪师现代临床抓药量</th>
                  <th className="pb-2 font-bold">配伍心法与作用</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DCD0]/60 text-[#2A2421]">
                {selectedFullFormula.items.map((it, idx) => (
                  <tr key={idx} className="hover:bg-[#FAF8F5]/50">
                    <td className="py-2.5 font-bold font-serif text-sm text-[#2A2421]">{it.herb}</td>
                    <td className="py-2.5 font-mono text-[#7A6E65]">{it.ancientAmount}</td>
                    <td className="py-2.5 font-mono font-bold text-[#b9382c] text-sm">{it.clinicalGrams} 克 (g)</td>
                    <td className="py-2.5 text-xs text-[#5A4F46]">{it.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-4 bg-amber-50/80 rounded-2xl border border-amber-200 text-xs text-amber-950">
            <strong>【仲景原版煎服法与医嘱】</strong>{selectedFullFormula.instructions}
          </div>
        </div>
      </div>

      {/* Classical Reference Table & Ni Haisha Principles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 space-y-4 shadow-sm">
          <h4 className="font-serif font-bold text-base text-[#2A2421] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#b9382c]" />
            倪海厦经方剂量学核心心法
          </h4>
          <ul className="space-y-2.5 text-xs sm:text-sm text-[#5A4F46] leading-relaxed list-disc list-inside">
            <li><strong className="text-[#2A2421]">比例重于绝对量：</strong>经方最神妙之处在药味间的君臣佐使比例（如桂枝汤桂芍1:1，小建中汤白芍倍于桂枝2:1，麻黄汤麻桂3:2）。只要比例不变，方剂性味方向便分毫不差。</li>
            <li><strong className="text-[#2A2421]">轻重症知常达变：</strong>日常轻症外感，古方一两直换一钱（3克）；遇到心衰虚脱、重度阳衰，生附子可由三钱（9g）起步，倍增至五钱、一两（30g），甚至二两（60g）。</li>
            <li><strong className="text-[#2A2421]">特殊药物另包先煎：</strong>生附子、乌头等大毒大热之品，必须单独另包先煎1~2小时，以尝之无口舌麻木感为度，配伍生姜、干姜、炙甘草以解其毒性而留其纯阳之性。</li>
          </ul>
        </div>

        <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 space-y-4 shadow-sm">
          <h4 className="font-serif font-bold text-base text-[#2A2421] flex items-center gap-2">
            <Info className="w-4 h-4 text-[#b9382c]" />
            汉唐经方常用非重量单位对照
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[#E5DCD0] text-[#7A6E65]">
                  <th className="pb-2 font-bold">古代计量</th>
                  <th className="pb-2 font-bold">代表方剂与药物</th>
                  <th className="pb-2 font-bold">倪师临床现代参考</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DCD0]/60 text-[#2A2421]">
                <tr>
                  <td className="py-2 font-bold">鸡子大 (枚)</td>
                  <td className="py-2">大青龙汤 (石膏如鸡子大)</td>
                  <td className="py-2 font-mono text-[#b9382c]">约 40~60 克</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold">弹丸大</td>
                  <td className="py-2">桂枝茯苓丸 (如弹丸大)</td>
                  <td className="py-2 font-mono text-[#b9382c]">约 9~12 克</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold">半升 / 一升</td>
                  <td className="py-2">小青龙汤 (五味子/半夏半升)</td>
                  <td className="py-2 font-mono text-[#b9382c]">半升约 15~20 克</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold">十二枚 (大枣)</td>
                  <td className="py-2">桂枝汤、小柴胡汤</td>
                  <td className="py-2 font-mono text-[#b9382c]">约 4~6 枚大红枣掰开</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold">三合 (芒硝)</td>
                  <td className="py-2">大承气汤、调胃承气汤</td>
                  <td className="py-2 font-mono text-[#b9382c]">约 9~12 克 (冲服)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  );
};
