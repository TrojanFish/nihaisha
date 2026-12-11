// Authentic Classical Acupoint Time-Opening Engine:
// 1. 子午流注纳甲法 (Xu Feng's 66-Point Day-Stem Cycle from 《针灸大成》) + 合日互用补法
// 2. 灵龟八法 (Eight Confluent Points by Day/Hour Stem-Branch Numerology from 《针灸大成》)

import {
  calculateFourPillars,
  HEAVENLY_STEMS,
  EARTHLY_BRANCHES,
  FourPillarsResult,
} from './ziweiEngine';

export interface NajiaOpenPoint {
  isOpen: boolean;
  isHeRiFallback?: boolean;
  heRiSourceStem?: string;
  primaryPoint?: string;
  primaryMeridian?: string;
  primaryCategory?: string;
  secondaryPoint?: string;
  secondaryNote?: string;
  originDayStem?: string;
  verseNote: string;
}

export interface LingguiOpenPoint {
  dayStemNum: number;
  dayBranchNum: number;
  hourStemNum: number;
  hourBranchNum: number;
  totalSum: number;
  isYangDay: boolean;
  divisor: 9 | 6;
  remainder: number;
  trigram: string;
  trigramNum: string;
  primaryPoint: string;
  meridian: string;
  extraVessel: string;
  pairedPoint: string;
  pairedVessel: string;
  indication: string;
  fiveNote?: string;
}

export interface TimedAcupointSummary {
  pillars: FourPillarsResult;
  hourStemIdx: number;
  hourBranchIdx: number;
  najia: NajiaOpenPoint;
  linggui: LingguiOpenPoint;
  daySchedule: Array<{
    branchIdx: number;
    branchName: string;
    hourGanZhi: string;
    najia: NajiaOpenPoint;
    lingguiPoint: string;
  }>;
}

interface RawNajiaSlot {
  primaryPoint: string;
  primaryMeridian: string;
  primaryCategory: string;
  secondaryPoint?: string;
  secondaryNote?: string;
  originDayStem: string;
  verseNote: string;
}

// Authentic 60-slot table of 《针灸大成·徐氏子午流注逐日按时定穴歌》
// Indexed by dayStemIdx (0=甲 .. 9=癸) -> branchIdx (0=子 .. 11=亥)
const NAJIA_TABLE: Record<number, Record<number, RawNajiaSlot>> = {
  // 甲日 (0)
  0: {
    10: {
      primaryPoint: '足窍阴',
      primaryMeridian: '足少阳胆经',
      primaryCategory: '井穴(金)',
      originDayStem: '甲日',
      verseNote: '甲日戌时胆窍阴，阳木启始，开胆经井金。',
    },
  },
  // 乙日 (1)
  1: {
    0: {
      primaryPoint: '前谷',
      primaryMeridian: '手太阳小肠经',
      primaryCategory: '荥穴(水)',
      originDayStem: '甲日流注',
      verseNote: '丙子时中前谷荥，金生水，接续甲日阳经。',
    },
    2: {
      primaryPoint: '陷谷',
      primaryMeridian: '足阳明胃经',
      primaryCategory: '俞穴(木)',
      secondaryPoint: '丘墟',
      secondaryNote: '返本还原 · 胆经原穴',
      originDayStem: '甲日流注',
      verseNote: '戊寅陷谷阳明俞，返本丘墟木在寅。',
    },
    4: {
      primaryPoint: '阳溪',
      primaryMeridian: '手阳明大肠经',
      primaryCategory: '经穴(火)',
      originDayStem: '甲日流注',
      verseNote: '庚辰经注阳溪穴，木生火，阳明经穴当令。',
    },
    6: {
      primaryPoint: '委中',
      primaryMeridian: '足太阳膀胱经',
      primaryCategory: '合穴(土)',
      originDayStem: '甲日流注',
      verseNote: '壬午膀胱委中寻，火生土，阳经合穴开阖。',
    },
    8: {
      primaryPoint: '液门',
      primaryMeridian: '手少阳三焦经',
      primaryCategory: '荥穴(水)',
      originDayStem: '甲日气纳三焦',
      verseNote: '甲申时纳三焦水，荥合天干取液门。',
    },
    9: {
      primaryPoint: '大敦',
      primaryMeridian: '足厥阴肝经',
      primaryCategory: '井穴(木)',
      originDayStem: '乙日',
      verseNote: '乙日酉时肝大敦，阴木启始，开肝经井木。',
    },
    11: {
      primaryPoint: '少府',
      primaryMeridian: '手少阴心经',
      primaryCategory: '荥穴(火)',
      originDayStem: '乙日',
      verseNote: '丁亥时荥少府心，木生火，阴经荥穴开。',
    },
  },
  // 丙日 (2)
  2: {
    1: {
      primaryPoint: '太白',
      primaryMeridian: '足太阴脾经',
      primaryCategory: '俞穴(土)',
      secondaryPoint: '太冲',
      secondaryNote: '返本还原 · 肝经原穴',
      originDayStem: '乙日流注',
      verseNote: '己丑太白太冲穴，火生土，兼返本还原肝原太冲。',
    },
    3: {
      primaryPoint: '经渠',
      primaryMeridian: '手太阴肺经',
      primaryCategory: '经穴(金)',
      originDayStem: '乙日流注',
      verseNote: '辛卯经渠是肺经，土生金，手太阴经穴开。',
    },
    5: {
      primaryPoint: '阴谷',
      primaryMeridian: '足少阴肾经',
      primaryCategory: '合穴(水)',
      originDayStem: '乙日流注',
      verseNote: '癸巳肾宫阴谷合，金生水，足少阴合穴当令。',
    },
    7: {
      primaryPoint: '劳宫',
      primaryMeridian: '手厥阴心包经',
      primaryCategory: '荥穴(火)',
      originDayStem: '乙日血归包络',
      verseNote: '乙未劳宫火穴真，阴日血归包络取荥穴。',
    },
    8: {
      primaryPoint: '少泽',
      primaryMeridian: '手太阳小肠经',
      primaryCategory: '井穴(金)',
      originDayStem: '丙日',
      verseNote: '丙日申时少泽当，阳火启始，开小肠经井金。',
    },
    10: {
      primaryPoint: '内庭',
      primaryMeridian: '足阳明胃经',
      primaryCategory: '荥穴(水)',
      originDayStem: '丙日',
      verseNote: '戊戌内庭治胀康，金生水，胃经荥穴当令。',
    },
  },
  // 丁日 (3)
  3: {
    0: {
      primaryPoint: '三间',
      primaryMeridian: '手阳明大肠经',
      primaryCategory: '俞穴(木)',
      secondaryPoint: '腕骨',
      secondaryNote: '返本还原 · 小肠原穴',
      originDayStem: '丙日流注',
      verseNote: '庚子时在三间俞，本原腕骨可祛黄。',
    },
    2: {
      primaryPoint: '昆仑',
      primaryMeridian: '足太阳膀胱经',
      primaryCategory: '经穴(火)',
      originDayStem: '丙日流注',
      verseNote: '壬寅经火昆仑上，木生火，膀胱经穴开。',
    },
    4: {
      primaryPoint: '阳陵泉',
      primaryMeridian: '足少阳胆经',
      primaryCategory: '合穴(土)',
      originDayStem: '丙日流注',
      verseNote: '甲辰阳陵泉合长，火生土，胆经合穴兼筋会。',
    },
    6: {
      primaryPoint: '中渚',
      primaryMeridian: '手少阳三焦经',
      primaryCategory: '俞穴(木)',
      originDayStem: '丙日气纳三焦',
      verseNote: '丙午时受三焦木，中渚之中仔细详。',
    },
    7: {
      primaryPoint: '少冲',
      primaryMeridian: '手少阴心经',
      primaryCategory: '井穴(木)',
      originDayStem: '丁日',
      verseNote: '丁日未时心少冲，阴火启始，开心经井木。',
    },
    9: {
      primaryPoint: '大都',
      primaryMeridian: '足太阴脾经',
      primaryCategory: '荥穴(火)',
      originDayStem: '丁日',
      verseNote: '己酉大都脾土逢，木生火，足太阴荥火开。',
    },
    11: {
      primaryPoint: '太渊',
      primaryMeridian: '手太阴肺经',
      primaryCategory: '俞穴(土)',
      secondaryPoint: '神门',
      secondaryNote: '返本还原 · 心经原穴',
      originDayStem: '丁日',
      verseNote: '辛亥太渊神门穴，火生土，兼返本还原心原神门。',
    },
  },
  // 戊日 (4)
  4: {
    1: {
      primaryPoint: '复溜',
      primaryMeridian: '足少阴肾经',
      primaryCategory: '经穴(金)',
      originDayStem: '丁日流注',
      verseNote: '癸丑复溜肾水通，土生金，大补肾经经穴。',
    },
    3: {
      primaryPoint: '曲泉',
      primaryMeridian: '足厥阴肝经',
      primaryCategory: '合穴(水)',
      originDayStem: '丁日流注',
      verseNote: '乙卯肝经曲泉合，金生水，足厥阴合穴开。',
    },
    5: {
      primaryPoint: '大陵',
      primaryMeridian: '手厥阴心包经',
      primaryCategory: '俞穴(土)',
      originDayStem: '丁日血归包络',
      verseNote: '丁巳包络大陵中，阴日血归包络取俞原。',
    },
    6: {
      primaryPoint: '厉兑',
      primaryMeridian: '足阳明胃经',
      primaryCategory: '井穴(金)',
      originDayStem: '戊日',
      verseNote: '戊日午时厉兑先，阳土启始，开胃经井金。',
    },
    8: {
      primaryPoint: '二间',
      primaryMeridian: '手阳明大肠经',
      primaryCategory: '荥穴(水)',
      originDayStem: '戊日',
      verseNote: '庚申荥穴二间迁，金生水，手阳明荥水开。',
    },
    10: {
      primaryPoint: '束骨',
      primaryMeridian: '足太阳膀胱经',
      primaryCategory: '俞穴(木)',
      secondaryPoint: '冲阳',
      secondaryNote: '返本还原 · 胃经原穴',
      originDayStem: '戊日',
      verseNote: '壬戌膀胱寻束骨，冲阳土穴必还原。',
    },
  },
  // 己日 (5)
  5: {
    0: {
      primaryPoint: '阳辅',
      primaryMeridian: '足少阳胆经',
      primaryCategory: '经穴(火)',
      originDayStem: '戊日流注',
      verseNote: '甲子胆经阳辅是，木生火，足少阳经穴开。',
    },
    2: {
      primaryPoint: '小海',
      primaryMeridian: '手太阳小肠经',
      primaryCategory: '合穴(土)',
      originDayStem: '戊日流注',
      verseNote: '丙寅小海穴安然，火生土，小肠合穴当令。',
    },
    4: {
      primaryPoint: '支沟',
      primaryMeridian: '手少阳三焦经',
      primaryCategory: '经穴(火)',
      originDayStem: '戊日气纳三焦',
      verseNote: '戊辰气纳三焦脉，经穴支沟刺必痊。',
    },
    5: {
      primaryPoint: '隐白',
      primaryMeridian: '足太阴脾经',
      primaryCategory: '井穴(木)',
      originDayStem: '己日',
      verseNote: '己日巳时隐白始，阴土启始，开脾经井木。',
    },
    7: {
      primaryPoint: '鱼际',
      primaryMeridian: '手太阴肺经',
      primaryCategory: '荥穴(火)',
      originDayStem: '己日',
      verseNote: '辛未时中鱼际取，木生火，手太阴荥火开。',
    },
    9: {
      primaryPoint: '太溪',
      primaryMeridian: '足少阴肾经',
      primaryCategory: '俞穴(土)',
      secondaryPoint: '太白',
      secondaryNote: '返本还原 · 脾经原穴',
      originDayStem: '己日',
      verseNote: '癸酉太溪太白原，火生土，兼返本还原脾原太白。',
    },
    11: {
      primaryPoint: '中封',
      primaryMeridian: '足厥阴肝经',
      primaryCategory: '经穴(金)',
      originDayStem: '己日',
      verseNote: '乙亥中封内踝比，土生金，足厥阴经穴开。',
    },
  },
  // 庚日 (6)
  6: {
    1: {
      primaryPoint: '少海',
      primaryMeridian: '手少阴心经',
      primaryCategory: '合穴(水)',
      originDayStem: '己日流注',
      verseNote: '丁丑时合少海心，金生水，手少阴合穴当令。',
    },
    3: {
      primaryPoint: '间使',
      primaryMeridian: '手厥阴心包经',
      primaryCategory: '经穴(金)',
      originDayStem: '己日血归包络',
      verseNote: '己卯间使包络止，阴日血归包络取经穴。',
    },
    4: {
      primaryPoint: '商阳',
      primaryMeridian: '手阳明大肠经',
      primaryCategory: '井穴(金)',
      originDayStem: '庚日',
      verseNote: '庚日辰时商阳居，阳金启始，开大肠井金。',
    },
    6: {
      primaryPoint: '足通谷',
      primaryMeridian: '足太阳膀胱经',
      primaryCategory: '荥穴(水)',
      originDayStem: '庚日',
      verseNote: '壬午膀胱通谷之，金生水，足太阳荥水开。',
    },
    8: {
      primaryPoint: '足临泣',
      primaryMeridian: '足少阳胆经',
      primaryCategory: '俞穴(木)',
      secondaryPoint: '合谷',
      secondaryNote: '返本还原 · 大肠原穴',
      originDayStem: '庚日',
      verseNote: '甲申临泣为俞木，合谷金原返本归。',
    },
    10: {
      primaryPoint: '阳谷',
      primaryMeridian: '手太阳小肠经',
      primaryCategory: '经穴(火)',
      originDayStem: '庚日',
      verseNote: '丙戌小肠阳谷火，木生火，手太阳经穴开。',
    },
  },
  // 辛日 (7)
  7: {
    0: {
      primaryPoint: '足三里',
      primaryMeridian: '足阳明胃经',
      primaryCategory: '合穴(土)',
      originDayStem: '庚日流注',
      verseNote: '戊子时居三里宜，火生土，阳明合穴长寿要穴。',
    },
    2: {
      primaryPoint: '天井',
      primaryMeridian: '手少阳三焦经',
      primaryCategory: '合穴(土)',
      originDayStem: '庚日气纳三焦',
      verseNote: '庚寅气纳三焦合，天井之中不用疑。',
    },
    3: {
      primaryPoint: '少商',
      primaryMeridian: '手太阴肺经',
      primaryCategory: '井穴(木)',
      originDayStem: '辛日',
      verseNote: '辛日卯时少商本，阴金启始，开肺经井木。',
    },
    5: {
      primaryPoint: '然谷',
      primaryMeridian: '足少阴肾经',
      primaryCategory: '荥穴(火)',
      originDayStem: '辛日',
      verseNote: '癸巳然谷何须忖，木生火，足少阴荥火开。',
    },
    7: {
      primaryPoint: '太冲',
      primaryMeridian: '足厥阴肝经',
      primaryCategory: '俞穴(土)',
      secondaryPoint: '太渊',
      secondaryNote: '返本还原 · 肺经原穴',
      originDayStem: '辛日',
      verseNote: '乙未太冲原本穴，火生土，兼返本还原肺原太渊。',
    },
    9: {
      primaryPoint: '灵道',
      primaryMeridian: '手少阴心经',
      primaryCategory: '经穴(金)',
      originDayStem: '辛日',
      verseNote: '丁酉心经灵道引，土生金，手少阴经穴开。',
    },
    11: {
      primaryPoint: '阴陵泉',
      primaryMeridian: '足太阴脾经',
      primaryCategory: '合穴(水)',
      originDayStem: '辛日',
      verseNote: '己亥脾合阴陵泉，金生水，足太阴合穴开。',
    },
  },
  // 壬日 (8)
  8: {
    1: {
      primaryPoint: '曲泽',
      primaryMeridian: '手厥阴心包经',
      primaryCategory: '合穴(水)',
      originDayStem: '辛日血归包络',
      verseNote: '辛丑曲泽包络准，阴日血归包络取合水。',
    },
    2: {
      primaryPoint: '至阴',
      primaryMeridian: '足太阳膀胱经',
      primaryCategory: '井穴(金)',
      originDayStem: '壬日',
      verseNote: '壬日寅时起至阴，阳水启始，开膀胱井金。',
    },
    4: {
      primaryPoint: '侠溪',
      primaryMeridian: '足少阳胆经',
      primaryCategory: '荥穴(水)',
      originDayStem: '壬日',
      verseNote: '甲辰胆脉侠溪荥，金生水，足少阳荥水开。',
    },
    6: {
      primaryPoint: '后溪',
      primaryMeridian: '手太阳小肠经',
      primaryCategory: '俞穴(木)',
      secondaryPoint: '京骨',
      secondaryNote: '返本还原 · 膀胱原穴',
      originDayStem: '壬日',
      verseNote: '丙午小肠后溪俞，返求京骨本原寻。',
    },
    8: {
      primaryPoint: '解溪',
      primaryMeridian: '足阳明胃经',
      primaryCategory: '经穴(火)',
      originDayStem: '壬日',
      verseNote: '戊申时注解溪经，木生火，足阳明经火开。',
    },
    10: {
      primaryPoint: '曲池',
      primaryMeridian: '手阳明大肠经',
      primaryCategory: '合穴(土)',
      originDayStem: '壬日',
      verseNote: '庚戌阳明合曲池，火生土，大肠合穴当令。',
    },
  },
  // 癸日 (9)
  9: {
    0: {
      primaryPoint: '关冲',
      primaryMeridian: '手少阳三焦经',
      primaryCategory: '井穴(金)',
      secondaryPoint: '阳池',
      secondaryNote: '三焦原穴同针',
      originDayStem: '壬日气纳三焦',
      verseNote: '壬子关冲三焦井，阳池原穴亦同针。',
    },
    1: {
      primaryPoint: '涌泉',
      primaryMeridian: '足少阴肾经',
      primaryCategory: '井穴(木)',
      originDayStem: '癸日',
      verseNote: '癸日丑时起涌泉，阴水启始，开肾经井木。',
    },
    3: {
      primaryPoint: '行间',
      primaryMeridian: '足厥阴肝经',
      primaryCategory: '荥穴(火)',
      originDayStem: '癸日',
      verseNote: '乙卯肝经行间连，木生火，足厥阴荥火开。',
    },
    5: {
      primaryPoint: '神门',
      primaryMeridian: '手少阴心经',
      primaryCategory: '俞穴(土)',
      secondaryPoint: '太溪',
      secondaryNote: '返本还原 · 肾经原穴',
      originDayStem: '癸日',
      verseNote: '丁巳心俞神门穴，太溪原本是肾原。',
    },
    7: {
      primaryPoint: '商丘',
      primaryMeridian: '足太阴脾经',
      primaryCategory: '经穴(金)',
      originDayStem: '癸日',
      verseNote: '己未脾经商丘脉，土生金，足太阴经穴开。',
    },
    9: {
      primaryPoint: '尺泽',
      primaryMeridian: '手太阴肺经',
      primaryCategory: '合穴(水)',
      originDayStem: '癸日',
      verseNote: '辛酉肺合尺泽宣，金生水，手太阴合水开。',
    },
    11: {
      primaryPoint: '中冲',
      primaryMeridian: '手厥阴心包经',
      primaryCategory: '井穴(木)',
      secondaryPoint: '大陵',
      secondaryNote: '心包原穴同针',
      originDayStem: '癸日血归包络',
      verseNote: '癸亥心包中冲井，并取大陵原穴全。',
    },
  },
};

export function getNajiaOpenPoint(dayStemIdx: number, hourBranchIdx: number): NajiaOpenPoint {
  const direct = NAJIA_TABLE[dayStemIdx]?.[hourBranchIdx];
  if (direct) {
    return {
      isOpen: true,
      ...direct,
    };
  }

  // Classical 合日互用 (甲己合、乙庚合、丙辛合、丁壬合、戊癸合) when direct slot is closed
  const heRiStemIdx = (dayStemIdx + 5) % 10;
  const heRiSlot = NAJIA_TABLE[heRiStemIdx]?.[hourBranchIdx];
  if (heRiSlot) {
    const pairLabel = `${HEAVENLY_STEMS[dayStemIdx]}${HEAVENLY_STEMS[heRiStemIdx]}合`;
    return {
      isOpen: false,
      isHeRiFallback: true,
      heRiSourceStem: `${HEAVENLY_STEMS[heRiStemIdx]}日（${pairLabel}互用）`,
      primaryPoint: heRiSlot.primaryPoint,
      primaryMeridian: heRiSlot.primaryMeridian,
      primaryCategory: heRiSlot.primaryCategory,
      secondaryPoint: heRiSlot.secondaryPoint,
      secondaryNote: heRiSlot.secondaryNote,
      originDayStem: `${HEAVENLY_STEMS[heRiStemIdx]}日互用`,
      verseNote: `本时为纳甲闭穴时，依《针灸大成》「夫妻合日互用」法（${pairLabel}），可借开 ${HEAVENLY_STEMS[heRiStemIdx]}日同时辰之【${heRiSlot.primaryPoint}】，或直取右侧灵龟八法开穴。`,
    };
  }

  return {
    isOpen: false,
    verseNote:
      '本时为纳甲闭穴时（合日同时辰亦无正开穴），临证宜改用右侧「灵龟八法」八脉交会开穴，或依本经五输子母补泻取穴。',
  };
}

// 灵龟八法日干支 / 时干支代数表 (《针灸大成》八法逐日按时定穴歌)
// 甲己辰戌丑未十，乙庚申酉九为期，丁壬寅卯八成数，戊癸巳午七相宜，丙辛亥子亦七数
const LINGGUI_DAY_STEM_NUMS = [10, 9, 7, 8, 7, 10, 9, 7, 8, 7];
const LINGGUI_DAY_BRANCH_NUMS = [7, 10, 8, 8, 10, 7, 7, 10, 9, 9, 10, 7];
// 甲己子午九宜用，乙庚丑未八无疑，丙辛寅申七作数，丁壬卯酉六须知，戊癸辰戌各有五，巳亥单加四共齐
const LINGGUI_HOUR_STEM_NUMS = [9, 8, 7, 6, 5, 9, 8, 7, 6, 5];
const LINGGUI_HOUR_BRANCH_NUMS = [9, 8, 7, 6, 5, 4, 9, 8, 7, 6, 5, 4];

const LINGGUI_MAP: Record<
  number,
  {
    trigram: string;
    trigramNum: string;
    primaryPoint: string;
    meridian: string;
    extraVessel: string;
    pairedPoint: string;
    pairedVessel: string;
    indication: string;
  }
> = {
  1: {
    trigram: '坎卦',
    trigramNum: '坎一',
    primaryPoint: '申脉',
    meridian: '足太阳膀胱经',
    extraVessel: '通阳跷脉',
    pairedPoint: '后溪',
    pairedVessel: '督脉',
    indication: '目内眦、颈项强痛、耳鸣、肩背脊柱、膀胱小肠病（后溪申脉主内眦颈项耳肩膊）',
  },
  2: {
    trigram: '坤卦',
    trigramNum: '坤二',
    primaryPoint: '照海',
    meridian: '足少阴肾经',
    extraVessel: '通阴跷脉',
    pairedPoint: '列缺',
    pairedVessel: '任脉',
    indication: '肺系、咽喉肿痛、胸膈满闷、失眠、肾阴虚诸证（列缺照海主肺系咽喉胸膈）',
  },
  3: {
    trigram: '震卦',
    trigramNum: '震三',
    primaryPoint: '外关',
    meridian: '手少阳三焦经',
    extraVessel: '通阳维脉',
    pairedPoint: '足临泣',
    pairedVessel: '带脉',
    indication: '目锐眦、耳后、偏头痛、颊颈肩痛、寒热往来少阳证（外关临泣主目锐眦耳后颊颈肩）',
  },
  4: {
    trigram: '巽卦',
    trigramNum: '巽四',
    primaryPoint: '足临泣',
    meridian: '足少阳胆经',
    extraVessel: '通带脉',
    pairedPoint: '外关',
    pairedVessel: '阳维脉',
    indication: '少阳偏头痛、目锐眦痛、胸胁苦满、妇科带下及足跗肿痛',
  },
  6: {
    trigram: '乾卦',
    trigramNum: '乾六',
    primaryPoint: '公孙',
    meridian: '足太阴脾经',
    extraVessel: '通冲脉',
    pairedPoint: '内关',
    pairedVessel: '阴维脉',
    indication: '胃脘痛、心悸胸闷、呕吐腹痛、冲脉逆气（公孙内关主胃心胸）',
  },
  7: {
    trigram: '兑卦',
    trigramNum: '兑七',
    primaryPoint: '后溪',
    meridian: '手太阳小肠经',
    extraVessel: '通督脉',
    pairedPoint: '申脉',
    pairedVessel: '阳跷脉',
    indication: '落枕项强、督脉腰脊痛、盗汗、目赤、癫狂痫神志病',
  },
  8: {
    trigram: '艮卦',
    trigramNum: '艮八',
    primaryPoint: '内关',
    meridian: '手厥阴心包经',
    extraVessel: '通阴维脉',
    pairedPoint: '公孙',
    pairedVessel: '冲脉',
    indication: '心胸痹痛、心悸失眠、胃逆呕吐、晕眩郁结（公孙内关主胃心胸）',
  },
  9: {
    trigram: '离卦',
    trigramNum: '离九',
    primaryPoint: '列缺',
    meridian: '手太阴肺经',
    extraVessel: '通任脉',
    pairedPoint: '照海',
    pairedVessel: '阴跷脉',
    indication: '头项强痛、外感风寒咳喘、咽喉不利、任脉胸膈诸证',
  },
};

export function calculateLingguiBafa(
  dayStemIdx: number,
  dayBranchIdx: number,
  hourStemIdx: number,
  hourBranchIdx: number
): LingguiOpenPoint {
  const dayStemNum = LINGGUI_DAY_STEM_NUMS[dayStemIdx];
  const dayBranchNum = LINGGUI_DAY_BRANCH_NUMS[dayBranchIdx];
  const hourStemNum = LINGGUI_HOUR_STEM_NUMS[hourStemIdx];
  const hourBranchNum = LINGGUI_HOUR_BRANCH_NUMS[hourBranchIdx];
  const totalSum = dayStemNum + dayBranchNum + hourStemNum + hourBranchNum;

  const isYangDay = dayStemIdx % 2 === 0;
  const divisor: 9 | 6 = isYangDay ? 9 : 6;
  const rawRem = totalSum % divisor;
  const remainder = rawRem === 0 ? divisor : rawRem;

  if (remainder === 5) {
    // 阳日五寄坤宫开照海（男照海），阴日五寄艮宫开内关（女内关）
    const mapped = isYangDay ? LINGGUI_MAP[2] : LINGGUI_MAP[8];
    return {
      ...mapped,
      dayStemNum,
      dayBranchNum,
      hourStemNum,
      hourBranchNum,
      totalSum,
      isYangDay,
      divisor,
      remainder,
      trigram: isYangDay ? '中五寄坤' : '中五寄艮',
      trigramNum: '中五',
      fiveNote: isYangDay
        ? '余五入中宫：阳日寄坤二开「照海」（临床亦常按男取照海、女取内关）。'
        : '余五入中宫：阴日寄艮八开「内关」（临床亦常按男取照海、女取内关）。',
    };
  }

  const mapped = LINGGUI_MAP[remainder];
  return {
    dayStemNum,
    dayBranchNum,
    hourStemNum,
    hourBranchNum,
    totalSum,
    isYangDay,
    divisor,
    remainder,
    ...mapped,
  };
}

export function calculateTimedAcupoints(
  year: number,
  month: number,
  day: number,
  hourBranchIdx: number
): TimedAcupointSummary {
  const pillars = calculateFourPillars(year, month, day, hourBranchIdx);
  const hourStartStem = (pillars.dayStemIdx % 5) * 2;
  const hourStemIdx = (hourStartStem + hourBranchIdx) % 10;

  const najia = getNajiaOpenPoint(pillars.dayStemIdx, hourBranchIdx);
  const linggui = calculateLingguiBafa(
    pillars.dayStemIdx,
    pillars.dayBranchIdx,
    hourStemIdx,
    hourBranchIdx
  );

  const daySchedule = EARTHLY_BRANCHES.map((branchName, bIdx) => {
    const hStem = (hourStartStem + bIdx) % 10;
    const hGanZhi = `${HEAVENLY_STEMS[hStem]}${branchName}`;
    return {
      branchIdx: bIdx,
      branchName: `${branchName}时`,
      hourGanZhi: hGanZhi,
      najia: getNajiaOpenPoint(pillars.dayStemIdx, bIdx),
      lingguiPoint: calculateLingguiBafa(
        pillars.dayStemIdx,
        pillars.dayBranchIdx,
        hStem,
        bIdx
      ).primaryPoint,
    };
  });

  return {
    pillars,
    hourStemIdx,
    hourBranchIdx,
    najia,
    linggui,
    daySchedule,
  };
}
