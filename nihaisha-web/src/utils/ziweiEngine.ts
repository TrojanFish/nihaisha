// Authentic Chinese Lunar Calendar (1900–2050), Astronomical Solar Terms,
// Four Pillars (四柱八字) & Zi Wei Dou Shu (紫微斗数) Engine.

export const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
export const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;
export const SHICHEN_RANGES = [
  '23:00-01:00',
  '01:00-03:00',
  '03:00-05:00',
  '05:00-07:00',
  '07:00-09:00',
  '09:00-11:00',
  '11:00-13:00',
  '13:00-15:00',
  '15:00-17:00',
  '17:00-19:00',
  '19:00-21:00',
  '21:00-23:00',
] as const;

export const PALACE_NAMES_12 = [
  '命宫',
  '兄弟宫',
  '夫妻宫',
  '子女宫',
  '财帛宫',
  '疾厄宫',
  '迁移宫',
  '奴仆宫',
  '官禄宫',
  '田宅宫',
  '福德宫',
  '父母宫',
] as const;

export const PALACE_MEANINGS: Record<string, string> = {
  命宫: '先天格局器量与性情根基，统摄一生总运势与处事格局。',
  兄弟宫: '手足缘分、平辈助力，亦观现金流储备与事业合伙人情义。',
  夫妻宫: '婚配正缘、伴侣特质与情感互动模式，兼察事业对宫外缘。',
  子女宫: '子嗣缘分、教养吉凶，亦主桃花生殖气机与晚辈部属缘。',
  财帛宫: '求财正道、理财风格与资金周转能力，与命宫、官禄宫成三合。',
  疾厄宫: '先天脏腑五行偏颇、易患病机与体质根基，乃医易合参核心宫位。',
  迁移宫: '外出发展、贵人机遇、社会际遇与外在表象，直冲对宫命宫。',
  奴仆宫: '交友广狭、部属得力程度与人际是非助力（亦称交友宫）。',
  官禄宫: '事业气数、职业定位、行业贵贱与行事担当（亦称事业宫）。',
  田宅宫: '阳宅风水气象、家运兴衰、不动产与财库积蓄厚薄。',
  福德宫: '精神修养、潜意识心境、福泽厚薄与晚年寿元安康。',
  父母宫: '长辈庇佑、上司提携、文书契约及先天遗传体质（疾厄对宫）。',
};

// Standard packed lunar data for 1900–2050 (Hong Kong Observatory table)
// Bits 0..3: leap month (0 = none), Bits 4..15: 12 regular months (1=30d, 0=29d), Bit 16: leap month days (1=30d, 0=29d)
const LUNAR_INFO = [
  0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
  0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
  0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
  0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
  0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
  0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0,
  0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
  0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6,
  0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
  0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x05ac0, 0x0ab60, 0x096d5, 0x092e0,
  0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
  0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
  0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
  0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
  0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0,
  0x14b63,
];

const LUNAR_MONTH_NAMES = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
const LUNAR_DAY_NAMES = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
];

function leapMonthOfYear(y: number): number {
  return LUNAR_INFO[y - 1900] & 0xf;
}

function leapDaysOfYear(y: number): number {
  if (leapMonthOfYear(y) === 0) return 0;
  return (LUNAR_INFO[y - 1900] & 0x10000) !== 0 ? 30 : 29;
}

function monthDaysOfYear(y: number, m: number): number {
  return (LUNAR_INFO[y - 1900] & (0x10000 >> m)) !== 0 ? 30 : 29;
}

function lunarYearDays(y: number): number {
  let sum = 348;
  for (let i = 0x8000; i > 0x8; i >>= 1) {
    sum += (LUNAR_INFO[y - 1900] & i) !== 0 ? 1 : 0;
  }
  return sum + leapDaysOfYear(y);
}

export interface LunarDateInfo {
  lunarYear: number;
  lunarMonth: number; // 1..12
  lunarDay: number; // 1..30
  isLeap: boolean;
  label: string;
}

export function solarToLunar(year: number, month: number, day: number): LunarDateInfo {
  const clampedYear = Math.max(1901, Math.min(2049, year));
  const baseUtc = Date.UTC(1900, 0, 31);
  const targetUtc = Date.UTC(clampedYear, month - 1, day);
  let offset = Math.floor((targetUtc - baseUtc) / 86400000);

  let lunarYear = 1900;
  for (let i = 1900; i < 2050 && offset > 0; i++) {
    const days = lunarYearDays(i);
    if (offset < days) {
      lunarYear = i;
      break;
    }
    offset -= days;
    lunarYear = i + 1;
  }

  const leap = leapMonthOfYear(lunarYear);
  let isLeap = false;
  let lunarMonth = 1;

  for (let m = 1; m <= 12 && offset > 0; m++) {
    if (leap > 0 && m === leap + 1 && !isLeap) {
      m--;
      isLeap = true;
      const days = leapDaysOfYear(lunarYear);
      if (offset < days) {
        lunarMonth = m;
        break;
      }
      offset -= days;
      isLeap = false;
    } else {
      const days = monthDaysOfYear(lunarYear, m);
      if (offset < days) {
        lunarMonth = m;
        break;
      }
      offset -= days;
      lunarMonth = m + 1;
    }
  }

  if (offset === 0 && leap > 0 && lunarMonth === leap + 1) {
    if (isLeap) {
      isLeap = false;
    } else {
      isLeap = true;
      lunarMonth--;
    }
  }
  if (lunarMonth > 12) lunarMonth = 12;
  const lunarDay = Math.max(1, Math.min(30, offset + 1));
  const label = `农历 ${lunarYear}年${isLeap ? '闰' : ''}${LUNAR_MONTH_NAMES[lunarMonth - 1]}月${LUNAR_DAY_NAMES[lunarDay - 1]}`;
  return { lunarYear, lunarMonth, lunarDay, isLeap, label };
}

// 24 Solar Term constants (20th & 21st century C values)
// Index 0 = 小寒 (Jan), 1 = 大寒 (Jan), 2 = 立春 (Feb) ... 23 = 冬至 (Dec)
const TERM_C_20 = [
  6.11, 20.84, 4.6295, 19.4599, 6.3826, 21.4155,
  5.59, 20.888, 6.318, 21.86, 6.5, 22.2,
  7.928, 23.65, 8.35, 23.95, 8.44, 23.822,
  9.098, 24.218, 8.218, 23.08, 7.9, 22.6,
];

const TERM_C_21 = [
  5.4055, 20.12, 3.87, 18.73, 5.63, 20.646,
  4.81, 20.1, 5.52, 21.04, 5.678, 21.37,
  7.108, 22.83, 7.5, 23.13, 7.646, 23.042,
  8.318, 23.438, 7.438, 22.36, 7.18, 21.94,
];

export const SOLAR_TERM_NAMES_BY_JAN = [
  '小寒', '大寒', '立春', '雨水', '惊蛰', '春分',
  '清明', '谷雨', '立夏', '小满', '芒种', '夏至',
  '小暑', '大暑', '立秋', '处暑', '白露', '秋分',
  '寒露', '霜降', '立冬', '小雪', '大雪', '冬至',
] as const;

export function getSolarTermDay(year: number, termIdxFromXiaoHan: number): { month: number; day: number } {
  const c = year >= 2000 ? TERM_C_21[termIdxFromXiaoHan] : TERM_C_20[termIdxFromXiaoHan];
  const y = year % 100;
  const leapCount = Math.floor((y - 1) / 4);
  const day = Math.floor(y * 0.2422 + c) - (year === 2000 ? 0 : leapCount);
  const month = Math.floor(termIdxFromXiaoHan / 2) + 1;
  return { month, day };
}

export interface FourPillarsResult {
  year: string;
  month: string;
  day: string;
  hour: string;
  yearStemIdx: number;
  yearBranchIdx: number;
  dayStemIdx: number;
  dayBranchIdx: number;
}

export function calculateFourPillars(
  year: number,
  month: number,
  day: number,
  hourBranchIdx: number
): FourPillarsResult {
  // 1. Year pillar switches at 立春 (index 2)
  const liChun = getSolarTermDay(year, 2);
  const beforeLiChun = month < liChun.month || (month === liChun.month && day < liChun.day);
  const baziYear = beforeLiChun ? year - 1 : year;
  const yearStemIdx = (((baziYear - 4) % 10) + 10) % 10;
  const yearBranchIdx = (((baziYear - 4) % 12) + 12) % 12;

  // 2. Month pillar switches at the 12 Jie (even indices: 0=小寒, 2=立春, 4=惊蛰...)
  // Solar-term month 1 = 寅 (立春..惊蛰), ..., 11 = 子 (大雪..小寒), 12 = 丑 (小寒..立春)
  const jieDates = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22].map(idx => {
    const d = getSolarTermDay(year, idx);
    return { idx, month: d.month, day: d.day };
  });
  let solarMonthOrder = 12; // default 丑月 before 立春
  const dateNum = month * 100 + day;
  if (dateNum < jieDates[0].month * 100 + jieDates[0].day) {
    // Jan 1..4 before 小寒 -> 子月 (11)
    solarMonthOrder = 11;
  } else {
    for (let i = jieDates.length - 1; i >= 0; i--) {
      if (dateNum >= jieDates[i].month * 100 + jieDates[i].day) {
        // i=0 (小寒)->12(丑), i=1 (立春)->1(寅), i=2 (惊蛰)->2(卯)... i=11 (大雪)->11(子)
        solarMonthOrder = i === 0 ? 12 : i;
        break;
      }
    }
  }
  const monthBranchIdx = (solarMonthOrder + 1) % 12; // 1->寅(2), 11->子(0), 12->丑(1)
  const monthStartStem = (yearStemIdx % 5) * 2 + 2; // 五虎遁
  const monthStemIdx = (monthStartStem + solarMonthOrder - 1) % 10;

  // 3. Day pillar via exact UTC day delta from verified epoch 2000-01-01 = 戊午 (54)
  const epochUtc = Date.UTC(2000, 0, 1);
  const targetUtc = Date.UTC(year, month - 1, day);
  const diffDays = Math.floor((targetUtc - epochUtc) / 86400000);
  const jiaziIdx = (((54 + diffDays) % 60) + 60) % 60;
  const dayStemIdx = jiaziIdx % 10;
  const dayBranchIdx = jiaziIdx % 12;

  // 4. Hour pillar via 五鼠遁
  const hourStartStem = (dayStemIdx % 5) * 2;
  const hourStemIdx = (hourStartStem + hourBranchIdx) % 10;

  return {
    year: `${HEAVENLY_STEMS[yearStemIdx]}${EARTHLY_BRANCHES[yearBranchIdx]}`,
    month: `${HEAVENLY_STEMS[monthStemIdx]}${EARTHLY_BRANCHES[monthBranchIdx]}`,
    day: `${HEAVENLY_STEMS[dayStemIdx]}${EARTHLY_BRANCHES[dayBranchIdx]}`,
    hour: `${HEAVENLY_STEMS[hourStemIdx]}${EARTHLY_BRANCHES[hourBranchIdx]}`,
    yearStemIdx,
    yearBranchIdx,
    dayStemIdx,
    dayBranchIdx,
  };
}

// 60-Jiazi NaYin Five-Element Bureau (水2 / 木3 / 金4 / 土5 / 火6)
const NAYIN_BUREAU_30: Array<{ num: 2 | 3 | 4 | 5 | 6; name: string }> = [
  { num: 4, name: '金四局' }, // 甲子 乙丑 海中金
  { num: 6, name: '火六局' }, // 丙寅 丁卯 炉中火
  { num: 3, name: '木三局' }, // 戊辰 己巳 大林木
  { num: 5, name: '土五局' }, // 庚午 辛未 路旁土
  { num: 4, name: '金四局' }, // 壬申 癸酉 剑锋金
  { num: 6, name: '火六局' }, // 甲戌 乙亥 山头火
  { num: 2, name: '水二局' }, // 丙子 丁丑 涧下水
  { num: 5, name: '土五局' }, // 戊寅 己卯 城头土
  { num: 4, name: '金四局' }, // 庚辰 辛巳 白蜡金
  { num: 3, name: '木三局' }, // 壬午 癸未 杨柳木
  { num: 2, name: '水二局' }, // 甲申 乙酉 泉中水
  { num: 5, name: '土五局' }, // 丙戌 丁亥 屋上土
  { num: 6, name: '火六局' }, // 戊子 己丑 霹雳火
  { num: 3, name: '木三局' }, // 庚寅 辛卯 松柏木
  { num: 2, name: '水二局' }, // 壬辰 癸巳 长流水
  { num: 4, name: '金四局' }, // 甲午 乙未 砂中金
  { num: 6, name: '火六局' }, // 丙申 丁酉 山下火
  { num: 3, name: '木三局' }, // 戊戌 己亥 平地木
  { num: 5, name: '土五局' }, // 庚子 辛丑 壁上土
  { num: 4, name: '金四局' }, // 壬寅 癸卯 金箔金
  { num: 6, name: '火六局' }, // 甲辰 乙巳 覆灯火
  { num: 2, name: '水二局' }, // 丙午 丁未 天河水
  { num: 5, name: '土五局' }, // 戊申 己酉 大驿土
  { num: 4, name: '金四局' }, // 庚戌 辛亥 钗钏金
  { num: 3, name: '木三局' }, // 壬子 癸丑 桑柘木
  { num: 2, name: '水二局' }, // 甲寅 乙卯 大溪水
  { num: 5, name: '土五局' }, // 丙辰 丁巳 沙中土
  { num: 6, name: '火六局' }, // 戊午 己未 天上火
  { num: 3, name: '木三局' }, // 庚申 辛酉 石榴木
  { num: 2, name: '水二局' }, // 壬戌 癸亥 大海水
];

function getJiaziIndex(stemIdx: number, branchIdx: number): number {
  for (let i = 0; i < 60; i++) {
    if (i % 10 === stemIdx && i % 12 === branchIdx) return i;
  }
  return 0;
}

export const SI_HUA_TABLE: Record<
  string,
  { lu: string; quan: string; ke: string; ji: string; desc: string }
> = {
  甲: { lu: '廉贞', quan: '破军', ke: '武曲', ji: '太阳', desc: '主开创进取、威权显赫；太阳化忌防心阳过亢耗损心血，留意头目血压与心血管调摄。' },
  乙: { lu: '天机', quan: '天梁', ke: '紫微', ji: '太阴', desc: '主机谋智慧、长者荫庇；太阴化忌注意下焦水湿、肾阴不足、眼目劳损与情志抑郁。' },
  丙: { lu: '天同', quan: '天机', ke: '文昌', ji: '廉贞', desc: '主福禄温润、才思敏捷；廉贞化忌需防血分郁热、心火偏旺与文书是非纠葛。' },
  丁: { lu: '太阴', quan: '天同', ke: '天机', ji: '巨门', desc: '主财帛温厚、艺文精进；巨门化忌防口舌暗耗与脾胃消化道郁滞痞满。' },
  戊: { lu: '贪狼', quan: '太阴', ke: '右弼', ji: '天机', desc: '主交际人缘、求财果决；天机化忌防思虑过甚伤肝脾、神经衰弱失眠。' },
  己: { lu: '武曲', quan: '贪狼', ke: '天梁', ji: '文曲', desc: '主实干立业、财权在握；文曲化忌防文书契约疏漏与水饮停聚。' },
  庚: { lu: '太阳', quan: '武曲', ke: '太阴', ji: '天同', desc: '主名利双收、刚毅果断；天同化忌防劳心耗气及膀胱泌尿系统虚寒不利。' },
  辛: { lu: '巨门', quan: '太阳', ke: '文曲', ji: '文昌', desc: '主辩才无碍、声名显达；文昌化忌注意肺金燥郁、精神紧绷与文书考运。' },
  壬: { lu: '天梁', quan: '紫微', ke: '左辅', ji: '武曲', desc: '主荫庇尊贵、统御群伦；武曲化忌防财帛周转受阻与肺金大肠系统疾患。' },
  癸: { lu: '破军', quan: '巨门', ke: '太阴', ji: '贪狼', desc: '主大破大立、革故鼎新；贪狼化忌须节欲养精，防肝胆郁火与肾水亏虚。' },
};

const MING_ZHU_BY_BRANCH = ['贪狼', '巨门', '禄存', '文曲', '廉贞', '武曲', '破军', '武曲', '廉贞', '文曲', '禄存', '巨门'];
const SHEN_ZHU_BY_YEAR_BRANCH = ['火星', '天相', '天梁', '天同', '文昌', '天机', '火星', '天相', '天梁', '天同', '文昌', '天机'];

const LU_CUN_BRANCH = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0]; // 甲寅 乙卯 丙戊巳 丁己午 庚申 辛酉 壬亥 癸子
const KUI_BRANCH = [1, 0, 11, 11, 1, 0, 1, 6, 3, 3]; // 天魁
const YUE_BRANCH = [7, 8, 9, 9, 7, 8, 7, 2, 5, 5]; // 天钺

export type StarBrightness = '庙' | '旺' | '得' | '利' | '平' | '不' | '陷';

// Authentic Zi Wei Dou Shu 14 Major + Core Auxiliary Brightness Table indexed by Earthly Branch 0(子)..11(亥)
export const STAR_BRIGHTNESS_TABLE: Record<string, readonly StarBrightness[]> = {
  //            子    丑    寅    卯    辰    巳    午    未    申    酉    戌    亥
  紫微: ['平', '庙', '庙', '旺', '得', '旺', '庙', '庙', '旺', '平', '得', '旺'],
  天机: ['庙', '陷', '得', '旺', '利', '平', '庙', '陷', '得', '旺', '利', '平'],
  太阳: ['陷', '不', '旺', '庙', '旺', '旺', '庙', '得', '得', '平', '不', '陷'],
  武曲: ['旺', '庙', '得', '利', '庙', '平', '旺', '庙', '得', '利', '庙', '平'],
  天同: ['旺', '不', '利', '平', '平', '庙', '陷', '不', '旺', '平', '平', '庙'],
  廉贞: ['平', '利', '庙', '平', '利', '陷', '平', '利', '庙', '平', '利', '陷'],
  天府: ['庙', '庙', '庙', '得', '庙', '得', '旺', '庙', '得', '旺', '庙', '得'],
  太阴: ['庙', '庙', '旺', '陷', '陷', '陷', '不', '不', '利', '旺', '旺', '庙'],
  贪狼: ['旺', '庙', '平', '利', '庙', '陷', '旺', '庙', '平', '利', '庙', '陷'],
  巨门: ['旺', '不', '庙', '庙', '陷', '旺', '旺', '不', '庙', '庙', '陷', '旺'],
  天相: ['庙', '庙', '庙', '陷', '得', '得', '庙', '得', '庙', '陷', '得', '得'],
  天梁: ['庙', '旺', '庙', '庙', '旺', '陷', '庙', '旺', '陷', '得', '旺', '陷'],
  七杀: ['旺', '庙', '庙', '旺', '庙', '平', '旺', '庙', '庙', '旺', '庙', '平'],
  破军: ['庙', '旺', '得', '陷', '旺', '平', '庙', '旺', '得', '陷', '旺', '平'],
  文昌: ['得', '庙', '陷', '利', '得', '庙', '陷', '利', '得', '庙', '陷', '利'],
  文曲: ['得', '庙', '平', '旺', '得', '庙', '陷', '旺', '得', '庙', '平', '旺'],
  擎羊: ['陷', '庙', '平', '陷', '庙', '平', '平', '庙', '平', '陷', '庙', '平'],
  陀罗: ['平', '庙', '陷', '平', '庙', '陷', '平', '庙', '陷', '平', '庙', '陷'],
  火星: ['平', '得', '庙', '利', '陷', '得', '庙', '利', '陷', '得', '庙', '利'],
  铃星: ['陷', '陷', '庙', '庙', '旺', '旺', '庙', '旺', '旺', '陷', '庙', '庙'],
};

export function getStarBrightness(starName: string, branchIdx: number): StarBrightness | undefined {
  const row = STAR_BRIGHTNESS_TABLE[starName];
  if (!row) return undefined;
  return row[((branchIdx % 12) + 12) % 12];
}

// 火星与铃星起宫表 (依生年地支三合局，再顺数生时)
const HUO_XING_START: Record<number, number> = {
  // 寅午戌起丑(1), 申子辰起寅(2), 巳酉丑起卯(3), 亥卯未起酉(9)
  2: 1, 6: 1, 10: 1,
  8: 2, 0: 2, 4: 2,
  5: 3, 9: 3, 1: 3,
  11: 9, 3: 9, 7: 9,
};
const LING_XING_START: Record<number, number> = {
  // 寅午戌起卯(3), 其余申子辰/巳酉丑/亥卯未皆起戌(10)
  2: 3, 6: 3, 10: 3,
  8: 10, 0: 10, 4: 10,
  5: 10, 9: 10, 1: 10,
  11: 10, 3: 10, 7: 10,
};
// 天马星 (依生年地支三合局冲马位)
const TIAN_MA_BRANCH: Record<number, number> = {
  2: 8, 6: 8, 10: 8, // 寅午戌马在申(8)
  8: 2, 0: 2, 4: 2,  // 申子辰马在寅(2)
  5: 11, 9: 11, 1: 11, // 巳酉丑马在亥(11)
  11: 5, 3: 5, 7: 5, // 亥卯未马在巳(5)
};
// 小限起宫 (1岁虚岁所在宫位地支)
const XIAOXIAN_START_BRANCH: Record<number, number> = {
  2: 4, 6: 4, 10: 4,   // 寅午戌起辰(4)
  8: 10, 0: 10, 4: 10, // 申子辰起戌(10)
  5: 7, 9: 7, 1: 7,    // 巳酉丑起未(7)
  11: 1, 3: 1, 7: 1,   // 亥卯未起丑(1)
};

export interface ZiweiStar {
  name: string;
  tier: 'major' | 'auspicious' | 'malefic';
  sihua?: '禄' | '权' | '科' | '忌';
  brightness?: StarBrightness;
}

export interface ZiweiPalace {
  branchIdx: number; // 0=子 .. 11=亥
  branch: string;
  stem: string;
  ganzhi: string;
  palaceName: string;
  palaceOrder: number; // 0=命宫 .. 11=父母宫
  isBodyPalace: boolean;
  majorStars: ZiweiStar[];
  minorStars: ZiweiStar[];
  daxianRange: string; // e.g. "4–13岁"
}

export interface ZiweiMedicalInsight {
  focusStar: string;
  borrowedFromOpposite: boolean;
  organElement: string;
  pathologyNote: string;
  formulas: string[];
  acupoints: string[];
}

export interface ZiweiChartResult {
  fourPillars: FourPillarsResult;
  lunar: LunarDateInfo;
  gender: 'male' | 'female';
  lunarYearBranchIdx: number;
  bureauNum: 2 | 3 | 4 | 5 | 6;
  bureauName: string;
  mingBranchIdx: number;
  shenBranchIdx: number;
  mingZhu: string;
  shenZhu: string;
  daxianDirection: '顺行' | '逆行';
  sihua: { stem: string; lu: string; quan: string; ke: string; ji: string; desc: string };
  palacesByBranch: ZiweiPalace[]; // length 12, indexed by branchIdx 0(子)..11(亥)
  medicalInsight: ZiweiMedicalInsight;
}

const STAR_MEDICAL_MAP: Record<
  string,
  { organElement: string; pathologyNote: string; formulas: string[]; acupoints: string[] }
> = {
  紫微: {
    organElement: '己土 · 脾胃中焦',
    pathologyNote: '紫微属阴土，主脾胃运化与中气升降；若遇煞忌易见胃脘痞满、消化失调或思虑耗脾。',
    formulas: ['理中汤 (人参汤)', '半夏泻心汤'],
    acupoints: ['足三里', '中脘', '太白'],
  },
  天机: {
    organElement: '乙木 · 肝胆神经',
    pathologyNote: '天机属阴木，主肝胆疏泄与筋脉神思；易见失眠多梦、偏头痛、肢体拘挛或肝郁气滞。',
    formulas: ['小柴胡汤', '柴胡加龙骨牡蛎汤'],
    acupoints: ['太冲', '阳陵泉', '风池'],
  },
  太阳: {
    organElement: '丙火 · 心阳头目',
    pathologyNote: '太阳属阳火，主心阳温煦与目窍血压；亢则头晕目赤心烦，陷则心阳不足畏寒倦怠。',
    formulas: ['瓜蒌薤白半夏汤', '炙甘草汤 (复脉汤)', '白虎汤'],
    acupoints: ['内关', '膻中', '百会'],
  },
  武曲: {
    organElement: '辛金 · 肺金呼吸',
    pathologyNote: '武曲属阴金，主肺系呼吸、鼻咽与胸廓气机；化忌逢煞须防咳喘痰饮、鼻渊及筋骨损伤。',
    formulas: ['小青龙汤', '麻黄汤', '葶苈大枣泻肺汤'],
    acupoints: ['列缺', '尺泽', '肺俞'],
  },
  天同: {
    organElement: '壬水 · 肾与膀胱气化',
    pathologyNote: '天同属阳水，主水液代谢、膀胱气化与耳窍；易见下焦水湿停聚、浮肿小便不利或虚胖痰饮。',
    formulas: ['五苓散', '真武汤', '猪苓汤'],
    acupoints: ['水分', '阴陵泉', '太溪'],
  },
  廉贞: {
    organElement: '丁火 · 心血脉络',
    pathologyNote: '廉贞属阴火带木，主心血循环与情绪郁火；化忌易见血分郁热、心烦不寐、口疮或瘀血阻滞。',
    formulas: ['黄连阿胶汤', '桂枝茯苓丸'],
    acupoints: ['神门', '血海', '劳宫'],
  },
  天府: {
    organElement: '戊土 · 阳明胃腑',
    pathologyNote: '天府属阳土，主胃腑受纳与后天营养；过盛易生阳明积热痞满，偏虚则中焦湿困倦怠。',
    formulas: ['调胃承气汤', '半夏泻心汤', '理中汤 (人参汤)'],
    acupoints: ['足三里', '天枢', '中脘'],
  },
  太阴: {
    organElement: '癸水 · 肾阴冲任',
    pathologyNote: '太阴属阴水，主肾阴精血、妇科冲任与下焦寒湿；逢忌易见手足厥冷、经期不调、夜寐多梦。',
    formulas: ['温经汤', '当归四逆汤', '真武汤'],
    acupoints: ['三阴交', '关元', '复溜'],
  },
  贪狼: {
    organElement: '甲木带水 · 肝肾风木',
    pathologyNote: '贪狼属阳木兼水，主肝肾相火与生殖机能；过耗易致上热下寒、肝郁化火或肾水亏虚。',
    formulas: ['乌梅丸', '小柴胡汤', '四逆汤'],
    acupoints: ['太冲', '肾俞', '关元'],
  },
  巨门: {
    organElement: '癸水带土 · 脾胃咽喉',
    pathologyNote: '巨门主口舌食道与脾胃气滞，逢忌易见梅核气、咽喉梗阻、胃脘胀闷、反酸嗳气。',
    formulas: ['半夏泻心汤', '小柴胡汤', '理中汤 (人参汤)'],
    acupoints: ['天突', '内关', '公孙'],
  },
  天相: {
    organElement: '壬水 · 膀胱皮肤水湿',
    pathologyNote: '天相属阳水，主三焦水道与肌表津液；逢煞忌易见水湿停蓄、皮肤湿疹瘙痒或头面浮肿。',
    formulas: ['防己黄芪汤', '五苓散', '苓桂术甘汤'],
    acupoints: ['阴陵泉', '曲池', '合谷'],
  },
  天梁: {
    organElement: '戊土 · 脾胃筋骨',
    pathologyNote: '天梁属阳土荫星，主脾胃运化与胸胁调畅；偏滞易见心下痞满、胁胀不舒或筋骨酸楚。',
    formulas: ['桂枝加芍药汤', '大柴胡汤', '芍药甘草汤 (去杖汤)'],
    acupoints: ['阳陵泉', '足三里', '委中'],
  },
  七杀: {
    organElement: '庚金带火 · 肺与大肠',
    pathologyNote: '七杀属阳金肃杀之气，主肺大肠气机与血脉劲急；逢煞须防燥结便秘、咳喘急症或筋脉外伤。',
    formulas: ['大承气汤', '大青龙汤', '麻黄汤'],
    acupoints: ['合谷', '曲池', '大椎'],
  },
  破军: {
    organElement: '癸水 · 肾阳水火耗散',
    pathologyNote: '破军属阴水耗星，主破旧立新而易耗真阳肾气；留意下焦虚寒、水饮凌心或气血骤耗。',
    formulas: ['四逆汤', '真武汤', '炙甘草汤 (复脉汤)'],
    acupoints: ['关元', '命门', '涌泉'],
  },
};

export function getSanFangSiZheng(branchIdx: number): {
  self: number;
  opposite: number;
  trineA: number;
  trineB: number;
} {
  return {
    self: branchIdx,
    opposite: (branchIdx + 6) % 12,
    trineA: (branchIdx + 4) % 12,
    trineB: (branchIdx + 8) % 12,
  };
}

export function calculateZiweiChart(
  year: number,
  month: number,
  day: number,
  hourBranchIdx: number,
  gender: 'male' | 'female'
): ZiweiChartResult {
  const fourPillars = calculateFourPillars(year, month, day, hourBranchIdx);
  const lunar = solarToLunar(year, month, day);

  // Use lunarYear stem/branch for Zi Wei Dou Shu classical placement
  const lyStemIdx = (((lunar.lunarYear - 4) % 10) + 10) % 10;
  const lyBranchIdx = (((lunar.lunarYear - 4) % 12) + 12) % 12;

  // 1. 命宫 & 身宫 (寅=2 起正月顺数生月，逆数生时为命宫，顺数生时为身宫)
  const mingBranchIdx = (((2 + (lunar.lunarMonth - 1) - hourBranchIdx) % 12) + 12) % 12;
  const shenBranchIdx = (2 + (lunar.lunarMonth - 1) + hourBranchIdx) % 12;

  // 2. 十二宫干 (五虎遁起于寅宫)
  const yinStartStem = (lyStemIdx % 5) * 2 + 2;
  const getPalaceStemIdx = (branchIdx: number) => {
    const offsetFromYin = (branchIdx - 2 + 12) % 12;
    return (yinStartStem + offsetFromYin) % 10;
  };

  // 3. 命宫纳音定五行局
  const mingStemIdx = getPalaceStemIdx(mingBranchIdx);
  const mingJiazi = getJiaziIndex(mingStemIdx, mingBranchIdx);
  const bureau = NAYIN_BUREAU_30[Math.floor(mingJiazi / 2)];

  // 4. 安紫微星 (标准紫微斗数口诀)
  const d = lunar.lunarDay;
  const b = bureau.num;
  const rem = d % b;
  const x = rem === 0 ? 0 : b - rem;
  const q = (d + x) / b; // 1-based step from 寅(2)
  const ziweiBranchIdx =
    x === 0
      ? (2 + q - 1) % 12
      : x % 2 === 0
      ? (2 + q - 1 + x) % 12
      : (((2 + q - 1 - x) % 12) + 12) % 12;

  // 5. 安天府星 (与紫微关于寅申轴对称)
  const tianfuBranchIdx = (4 - ziweiBranchIdx + 12) % 12;

  // 6. 安十四主星
  const majorByBranch: string[][] = Array.from({ length: 12 }, () => []);
  const putMajor = (branchIdx: number, name: string) => {
    majorByBranch[((branchIdx % 12) + 12) % 12].push(name);
  };

  // 紫微星系 (逆布)
  putMajor(ziweiBranchIdx, '紫微');
  putMajor(ziweiBranchIdx - 1, '天机');
  putMajor(ziweiBranchIdx - 3, '太阳');
  putMajor(ziweiBranchIdx - 4, '武曲');
  putMajor(ziweiBranchIdx - 5, '天同');
  putMajor(ziweiBranchIdx - 8, '廉贞');

  // 天府星系 (顺布)
  putMajor(tianfuBranchIdx, '天府');
  putMajor(tianfuBranchIdx + 1, '太阴');
  putMajor(tianfuBranchIdx + 2, '贪狼');
  putMajor(tianfuBranchIdx + 3, '巨门');
  putMajor(tianfuBranchIdx + 4, '天相');
  putMajor(tianfuBranchIdx + 5, '天梁');
  putMajor(tianfuBranchIdx + 6, '七杀');
  putMajor(tianfuBranchIdx + 10, '破军');

  // 7. 安六吉星、六煞星与禄马鸾喜 (昌曲辅弼魁钺、羊陀火铃空劫、禄存天马红鸾天喜)
  const minorByBranch: Array<{ name: string; tier: 'auspicious' | 'malefic' }>[] = Array.from(
    { length: 12 },
    () => []
  );
  const putMinor = (branchIdx: number, name: string, tier: 'auspicious' | 'malefic') => {
    minorByBranch[((branchIdx % 12) + 12) % 12].push({ name, tier });
  };

  // 六吉星
  putMinor(4 + (lunar.lunarMonth - 1), '左辅', 'auspicious');
  putMinor(10 - (lunar.lunarMonth - 1), '右弼', 'auspicious');
  putMinor(10 - hourBranchIdx, '文昌', 'auspicious');
  putMinor(4 + hourBranchIdx, '文曲', 'auspicious');
  putMinor(KUI_BRANCH[lyStemIdx], '天魁', 'auspicious');
  putMinor(YUE_BRANCH[lyStemIdx], '天钺', 'auspicious');

  // 禄存 + 擎羊 + 陀罗
  const lucunPos = LU_CUN_BRANCH[lyStemIdx];
  putMinor(lucunPos, '禄存', 'auspicious');
  putMinor(lucunPos + 1, '擎羊', 'malefic');
  putMinor(lucunPos - 1, '陀罗', 'malefic');

  // 火星 + 铃星 + 地空 + 地劫 (完备六煞星)
  putMinor(HUO_XING_START[lyBranchIdx] + hourBranchIdx, '火星', 'malefic');
  putMinor(LING_XING_START[lyBranchIdx] + hourBranchIdx, '铃星', 'malefic');
  putMinor(11 - hourBranchIdx, '地空', 'malefic');
  putMinor(11 + hourBranchIdx, '地劫', 'malefic');

  // 天马 + 红鸾 + 天喜
  putMinor(TIAN_MA_BRANCH[lyBranchIdx], '天马', 'auspicious');
  const hongluanPos = (((3 - lyBranchIdx) % 12) + 12) % 12;
  putMinor(hongluanPos, '红鸾', 'auspicious');
  putMinor(hongluanPos + 6, '天喜', 'auspicious');

  // 8. 生年四化
  const yearStemChar = HEAVENLY_STEMS[lyStemIdx];
  const sihuaRaw = SI_HUA_TABLE[yearStemChar];
  const findSihuaTag = (starName: string): '禄' | '权' | '科' | '忌' | undefined => {
    if (sihuaRaw.lu === starName) return '禄';
    if (sihuaRaw.quan === starName) return '权';
    if (sihuaRaw.ke === starName) return '科';
    if (sihuaRaw.ji === starName) return '忌';
    return undefined;
  };

  // 9. 大限顺逆 (阳男阴女顺行，阴男阳女逆行)
  const isYangYear = lyStemIdx % 2 === 0;
  const isClockwiseDaxian = (isYangYear && gender === 'male') || (!isYangYear && gender === 'female');

  const palacesByBranch: ZiweiPalace[] = Array.from({ length: 12 }, (_, branchIdx) => {
    // 十二宫逆布: 命宫在 mingBranchIdx -> 兄弟在 mingBranchIdx - 1 ...
    const palaceOrder = (((mingBranchIdx - branchIdx) % 12) + 12) % 12;
    const stemIdx = getPalaceStemIdx(branchIdx);
    const stem = HEAVENLY_STEMS[stemIdx];
    const branch = EARTHLY_BRANCHES[branchIdx];

    // 大限序数 (0 = 命宫起运)
    const daxianStep = isClockwiseDaxian
      ? (((branchIdx - mingBranchIdx) % 12) + 12) % 12
      : (((mingBranchIdx - branchIdx) % 12) + 12) % 12;
    const startAge = bureau.num + daxianStep * 10;

    return {
      branchIdx,
      branch,
      stem,
      ganzhi: `${stem}${branch}`,
      palaceName: PALACE_NAMES_12[palaceOrder],
      palaceOrder,
      isBodyPalace: branchIdx === shenBranchIdx,
      majorStars: majorByBranch[branchIdx].map(name => ({
        name,
        tier: 'major' as const,
        sihua: findSihuaTag(name),
        brightness: getStarBrightness(name, branchIdx),
      })),
      minorStars: minorByBranch[branchIdx].map(st => ({
        name: st.name,
        tier: st.tier,
        sihua: findSihuaTag(st.name),
        brightness: getStarBrightness(st.name, branchIdx),
      })),
      daxianRange: `${startAge}–${startAge + 9}岁`,
    };
  });

  // 10. 疾厄宫医易合参 (若疾厄空宫，依古法借对宫父母宫主星参断)
  const jiePalace = palacesByBranch.find(p => p.palaceName === '疾厄宫')!;
  const oppPalace = palacesByBranch[(jiePalace.branchIdx + 6) % 12];
  const borrowedFromOpposite = jiePalace.majorStars.length === 0;
  const focusStarName =
    jiePalace.majorStars[0]?.name || oppPalace.majorStars[0]?.name || '紫微';
  const medMeta = STAR_MEDICAL_MAP[focusStarName] || STAR_MEDICAL_MAP['紫微'];

  return {
    fourPillars,
    lunar,
    gender,
    lunarYearBranchIdx: lyBranchIdx,
    bureauNum: bureau.num,
    bureauName: bureau.name,
    mingBranchIdx,
    shenBranchIdx,
    mingZhu: MING_ZHU_BY_BRANCH[mingBranchIdx],
    shenZhu: SHEN_ZHU_BY_YEAR_BRANCH[lyBranchIdx],
    daxianDirection: isClockwiseDaxian ? '顺行' : '逆行',
    sihua: {
      stem: yearStemChar,
      lu: `${sihuaRaw.lu}化禄`,
      quan: `${sihuaRaw.quan}化权`,
      ke: `${sihuaRaw.ke}化科`,
      ji: `${sihuaRaw.ji}化忌`,
      desc: sihuaRaw.desc,
    },
    palacesByBranch,
    medicalInsight: {
      focusStar: focusStarName,
      borrowedFromOpposite,
      ...medMeta,
    },
  };
}

export interface ZiweiTransitInfo {
  targetYear: number;
  nominalAge: number;
  daxianIndex: number; // 0..11
  daxianPalace: ZiweiPalace;
  daxianStartAge: number;
  daxianEndAge: number;
  daxianSihua: { stem: string; lu: string; quan: string; ke: string; ji: string; desc: string };
  liunianBranchIdx: number;
  liunianStem: string;
  liunianGanzhi: string;
  liunianPalace: ZiweiPalace;
  liunianSihua: { stem: string; lu: string; quan: string; ke: string; ji: string; desc: string };
  xiaoxianBranchIdx: number;
  xiaoxianPalace: ZiweiPalace;
}

export function getZiweiTransitForYear(
  chart: ZiweiChartResult,
  birthYear: number,
  targetYear: number
): ZiweiTransitInfo {
  const nominalAge = Math.max(1, targetYear - birthYear + 1);
  const isClockwise = chart.daxianDirection === '顺行';

  // Determine active Daxian step (0..11) from nominalAge and bureauNum
  let daxianIndex = Math.floor((nominalAge - chart.bureauNum) / 10);
  if (daxianIndex < 0) daxianIndex = 0;
  if (daxianIndex > 11) daxianIndex = 11;

  const daxianBranchIdx = isClockwise
    ? (chart.mingBranchIdx + daxianIndex) % 12
    : (((chart.mingBranchIdx - daxianIndex) % 12) + 12) % 12;
  const daxianPalace = chart.palacesByBranch[daxianBranchIdx];
  const daxianStartAge = chart.bureauNum + daxianIndex * 10;
  const daxianEndAge = daxianStartAge + 9;
  const daxianRaw = SI_HUA_TABLE[daxianPalace.stem] || SI_HUA_TABLE['甲'];

  const liunianStemIdx = (((targetYear - 4) % 10) + 10) % 10;
  const liunianBranchIdx = (((targetYear - 4) % 12) + 12) % 12;
  const liunianStem = HEAVENLY_STEMS[liunianStemIdx];
  const liunianBranch = EARTHLY_BRANCHES[liunianBranchIdx];
  const liunianPalace = chart.palacesByBranch[liunianBranchIdx];
  const liunianRaw = SI_HUA_TABLE[liunianStem] || SI_HUA_TABLE['甲'];

  // 小限: 男顺女逆，1岁起于三合对宫起限地支
  const xiaoStart = XIAOXIAN_START_BRANCH[chart.lunarYearBranchIdx] ?? 4;
  const ageStep = (nominalAge - 1) % 12;
  const xiaoxianBranchIdx =
    chart.gender === 'male'
      ? (xiaoStart + ageStep) % 12
      : (((xiaoStart - ageStep) % 12) + 12) % 12;
  const xiaoxianPalace = chart.palacesByBranch[xiaoxianBranchIdx];

  return {
    targetYear,
    nominalAge,
    daxianIndex,
    daxianPalace,
    daxianStartAge,
    daxianEndAge,
    daxianSihua: {
      stem: daxianPalace.stem,
      lu: `${daxianRaw.lu}化禄`,
      quan: `${daxianRaw.quan}化权`,
      ke: `${daxianRaw.ke}化科`,
      ji: `${daxianRaw.ji}化忌`,
      desc: daxianRaw.desc,
    },
    liunianBranchIdx,
    liunianStem,
    liunianGanzhi: `${liunianStem}${liunianBranch}`,
    liunianPalace,
    liunianSihua: {
      stem: liunianStem,
      lu: `${liunianRaw.lu}化禄`,
      quan: `${liunianRaw.quan}化权`,
      ke: `${liunianRaw.ke}化科`,
      ji: `${liunianRaw.ji}化忌`,
      desc: liunianRaw.desc,
    },
    xiaoxianBranchIdx,
    xiaoxianPalace,
  };
}

export interface PalaceFlyingStarItem {
  type: '禄' | '权' | '科' | '忌';
  starName: string;
  targetBranchIdx: number;
  targetPalaceName: string;
  targetGanzhi: string;
  isSelfOutward: boolean; // 离心自化：飞入本宫
  isIntoOpposite: boolean; // 冲照对宫
}

export interface PalaceFlyingSihuaResult {
  sourceBranchIdx: number;
  sourcePalaceName: string;
  sourceStem: string;
  flights: PalaceFlyingStarItem[];
  inwardFromOpposite: Array<{ type: '禄' | '权' | '科' | '忌'; starName: string; fromPalaceName: string }>;
}

export function getPalaceFlyingSihua(
  chart: ZiweiChartResult,
  sourceBranchIdx: number
): PalaceFlyingSihuaResult {
  const source = chart.palacesByBranch[sourceBranchIdx];
  const oppIdx = (sourceBranchIdx + 6) % 12;
  const oppPalace = chart.palacesByBranch[oppIdx];
  const raw = SI_HUA_TABLE[source.stem] || SI_HUA_TABLE['甲'];

  const locateStarPalace = (starName: string): ZiweiPalace => {
    const found = chart.palacesByBranch.find(
      p => p.majorStars.some(s => s.name === starName) || p.minorStars.some(s => s.name === starName)
    );
    return found || source;
  };

  const pairs: Array<{ type: '禄' | '权' | '科' | '忌'; starName: string }> = [
    { type: '禄', starName: raw.lu },
    { type: '权', starName: raw.quan },
    { type: '科', starName: raw.ke },
    { type: '忌', starName: raw.ji },
  ];

  const flights: PalaceFlyingStarItem[] = pairs.map(({ type, starName }) => {
    const target = locateStarPalace(starName);
    return {
      type,
      starName,
      targetBranchIdx: target.branchIdx,
      targetPalaceName: target.palaceName,
      targetGanzhi: target.ganzhi,
      isSelfOutward: target.branchIdx === sourceBranchIdx,
      isIntoOpposite: target.branchIdx === oppIdx,
    };
  });

  // 向心自化：对宫宫干四化飞入本宫
  const oppRaw = SI_HUA_TABLE[oppPalace.stem] || SI_HUA_TABLE['甲'];
  const oppPairs: Array<{ type: '禄' | '权' | '科' | '忌'; starName: string }> = [
    { type: '禄', starName: oppRaw.lu },
    { type: '权', starName: oppRaw.quan },
    { type: '科', starName: oppRaw.ke },
    { type: '忌', starName: oppRaw.ji },
  ];
  const inwardFromOpposite = oppPairs
    .filter(({ starName }) => locateStarPalace(starName).branchIdx === sourceBranchIdx)
    .map(({ type, starName }) => ({
      type,
      starName,
      fromPalaceName: oppPalace.palaceName,
    }));

  return {
    sourceBranchIdx,
    sourcePalaceName: source.palaceName,
    sourceStem: source.stem,
    flights,
    inwardFromOpposite,
  };
}


