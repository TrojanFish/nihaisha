import React, { useMemo, useState, useEffect } from 'react';
import { PageHeader } from './PageHeader';
import { ReferenceTarget } from './ReferenceDrawer';
import { TabId } from '../utils/navigation';
import { getSolarTermDay, SOLAR_TERM_NAMES_BY_JAN } from '../utils/ziweiEngine';
import { resolveVerifiedFormulas } from '../data/acupointShanghan';
import { Sun, ArrowUpRight, Compass, Clock } from 'lucide-react';

interface SolarTermsHealthProps {
  initialItemId?: string;
  onOpenReference?: (target: ReferenceTarget) => void;
  onNavigate?: (tab: TabId, itemId?: string) => void;
}

interface SolarTerm {
  name: string;
  season: '春' | '夏' | '秋' | '冬';
  dateRange: string;
  organ: string;
  sanHou: [string, string, string];
  hexagramNum: number;
  hexagramName: string;
  hexagramSymbol: string;
  formulas: string[];
  acupoints: string[];
  dietAdvice: string;
  lifestyleAdvice: string;
  niInsight: string;
}

const solarTermsData: SolarTerm[] = [
  {
    name: '立春',
    season: '春',
    dateRange: '2月3-5日',
    organ: '肝',
    sanHou: ['东风解冻', '蛰虫始振', '鱼陟负冰'],
    hexagramNum: 11,
    hexagramName: '地天泰',
    hexagramSymbol: '䷊',
    formulas: ['小柴胡汤', '桂枝汤'],
    acupoints: ['太冲', '大椎', '风池'],
    dietAdvice: '少酸增辛，食葱豉、韭菜、豆芽以助春阳升发',
    lifestyleAdvice: '早起散步，披发缓行，勿过早减衣避春风',
    niInsight: '春生之始，肝气生发。阳气升发时若受寒则郁结成肝风，小柴胡汤此期最常备。',
  },
  {
    name: '雨水',
    season: '春',
    dateRange: '2月18-20日',
    organ: '脾/肝',
    sanHou: ['獭祭鱼', '鸿雁来', '草木萌动'],
    hexagramNum: 11,
    hexagramName: '地天泰',
    hexagramSymbol: '䷊',
    formulas: ['理中汤 (人参汤)', '苓桂术甘汤'],
    acupoints: ['足三里', '阴陵泉', '章门'],
    dietAdvice: '山药、茯苓、大枣健脾利湿，少食生冷黏腻',
    lifestyleAdvice: '春捂防寒，特别保护膝盖脚踝与后项',
    niInsight: '湿气渐起，脾土易被肝木克制。见肝之病当先实脾，温中健脾化湿为要。',
  },
  {
    name: '惊蛰',
    season: '春',
    dateRange: '3月5-7日',
    organ: '肝/胆',
    sanHou: ['桃始华', '仓庚鸣', '鹰化为鸠'],
    hexagramNum: 34,
    hexagramName: '雷天大壮',
    hexagramSymbol: '䷡',
    formulas: ['小柴胡汤', '大柴胡汤'],
    acupoints: ['阳陵泉', '行间', '期门'],
    dietAdvice: '生梨清热润肺，荠菜菠菜疏肝清郁',
    lifestyleAdvice: '防风邪中经络，避免剧烈大汗伤表',
    niInsight: '万物苏醒阳气振奋，体内潜伏之郁火易发为口苦、目赤与胁肋胀痛。',
  },
  {
    name: '春分',
    season: '春',
    dateRange: '3月20-22日',
    organ: '肝/心',
    sanHou: ['玄鸟至', '雷乃发声', '始电'],
    hexagramNum: 34,
    hexagramName: '雷天大壮',
    hexagramSymbol: '䷡',
    formulas: ['小柴胡汤', '柴胡加龙骨牡蛎汤'],
    acupoints: ['太冲', '合谷', '百会'],
    dietAdvice: '膳食阴阳平补，寒热并用，勿偏嗜辛辣',
    lifestyleAdvice: '昼夜均分，顺应天时调和情志戒暴怒',
    niInsight: '阴阳平衡节点，高血压、失眠患者易波动，重在调和肝阴与心火。',
  },
  {
    name: '清明',
    season: '春',
    dateRange: '4月4-6日',
    organ: '脾/肝',
    sanHou: ['桐始华', '田鼠化为鴽', '虹始见'],
    hexagramNum: 43,
    hexagramName: '泽天夬',
    hexagramSymbol: '䷪',
    formulas: ['桂枝加芍药汤', '半夏泻心汤'],
    acupoints: ['足三里', '中脘', '公孙'],
    dietAdvice: '荠菜、蒿菜、山药粥，避免过食肥甘厚味',
    lifestyleAdvice: '踏青舒展肝气，清明时节忌大悲伤肺肝',
    niInsight: '木旺克土，慢性胃炎肠炎易发，温中缓急护脾胃以防肝木横逆。',
  },
  {
    name: '谷雨',
    season: '春',
    dateRange: '4月19-21日',
    organ: '脾',
    sanHou: ['萍始生', '鸣鸠拂其羽', '戴胜降于桑'],
    hexagramNum: 43,
    hexagramName: '泽天夬',
    hexagramSymbol: '䷪',
    formulas: ['苓桂术甘汤', '五苓散', '防己黄芪汤'],
    acupoints: ['阴陵泉', '丰隆', '水分'],
    dietAdvice: '赤小豆、薏苡仁、茯苓健脾除湿',
    lifestyleAdvice: '注意关节防潮防湿，切忌雨淋涉水后吹风',
    niInsight: '春夏之交湿热渐盛，关节酸痛者当温通阳气，苓桂术甘汤化中焦水饮。',
  },
  {
    name: '立夏',
    season: '夏',
    dateRange: '5月5-7日',
    organ: '心',
    sanHou: ['蝼蝈鸣', '蚯蚓出', '王瓜生'],
    hexagramNum: 1,
    hexagramName: '乾为天',
    hexagramSymbol: '䷀',
    formulas: ['黄连阿胶汤', '炙甘草汤 (复脉汤)'],
    acupoints: ['内关', '神门', '劳宫'],
    dietAdvice: '莲子、麦冬、百合清心养阴，忌过食燥热',
    lifestyleAdvice: '晚睡早起，午时（11–13点）静坐小憩养心阳',
    niInsight: '夏火主心。心阳需旺而不浮躁，手足心热者需防心火移热小肠。',
  },
  {
    name: '小满',
    season: '夏',
    dateRange: '5月20-22日',
    organ: '脾/胃',
    sanHou: ['苦菜秀', '靡草死', '麦秋至'],
    hexagramNum: 1,
    hexagramName: '乾为天',
    hexagramSymbol: '䷀',
    formulas: ['茵陈蒿汤', '五苓散'],
    acupoints: ['曲池', '血海', '阴陵泉'],
    dietAdvice: '苦瓜、绿豆、冬瓜清暑利湿，忌海鲜发物',
    lifestyleAdvice: '防皮肤湿疹风疹发痒，保持居室干爽通风',
    niInsight: '湿热相搏于肌肉，皮肤风疹与下焦湿热多发，当清热利湿通水道。',
  },
  {
    name: '芒种',
    season: '夏',
    dateRange: '6月5-7日',
    organ: '心/脾',
    sanHou: ['螳螂生', '鵙始鸣', '反舌无声'],
    hexagramNum: 44,
    hexagramName: '天风姤',
    hexagramSymbol: '䷫',
    formulas: ['白虎加人参汤', '五苓散'],
    acupoints: ['合谷', '复溜', '内关'],
    dietAdvice: '乌梅饮、酸梅汤生津止渴，切戒冰水冷饮',
    lifestyleAdvice: '防中暑嗜睡，不可大汗后直吹冷气',
    niInsight: '汗出过多必伤心阳（汗为心之液）。夏天贪冷饮空调是秋冬重病元凶。',
  },
  {
    name: '夏至',
    season: '夏',
    dateRange: '6月21-22日',
    organ: '心/肾',
    sanHou: ['鹿角解', '蜩始鸣', '半夏生'],
    hexagramNum: 44,
    hexagramName: '天风姤',
    hexagramSymbol: '䷫',
    formulas: ['理中汤 (人参汤)', '半夏泻心汤'],
    acupoints: ['中脘', '足三里', '关元'],
    dietAdvice: '冬吃萝卜夏吃姜，生姜红枣茶温中散内寒',
    lifestyleAdvice: '一阴初生，不可大汗淋漓与露宿贪凉',
    niInsight: '夏至一阴生（姤卦）。外热内寒，体内脾胃反虚冷，必须食生姜温胃。',
  },
  {
    name: '小暑',
    season: '夏',
    dateRange: '7月6-8日',
    organ: '心/小肠',
    sanHou: ['温风至', '蟋蟀居宇', '鹰始鸷'],
    hexagramNum: 33,
    hexagramName: '天山遁',
    hexagramSymbol: '䷠',
    formulas: ['真武汤', '白虎汤'],
    acupoints: ['膻中', '巨阙', '太溪'],
    dietAdvice: '茯苓莲子汤清心健脾，忌冰镇啤酒西瓜过量',
    lifestyleAdvice: '少动多静，防心阳外越致心悸胸闷',
    niInsight: '大热蒸腾，心衰水肿患者危急时刻，真武汤温肾水以护心阳。',
  },
  {
    name: '大暑',
    season: '夏',
    dateRange: '7月22-24日',
    organ: '脾/胃',
    sanHou: ['腐草为萤', '土润溽暑', '大雨时行'],
    hexagramNum: 33,
    hexagramName: '天山遁',
    hexagramSymbol: '䷠',
    formulas: ['白虎加人参汤', '四逆汤'],
    acupoints: ['大椎', '关元', '足三里'],
    dietAdvice: '清暑利湿兼顾中焦温煦，避免冰冻饮食',
    lifestyleAdvice: '冬病夏治（三伏灸）借纯阳驱陈寒最佳时期',
    niInsight: '一年阳气最盛，伏阳入骨，借天时纯阳之性艾灸关元大椎以驱痼冷阴实。',
  },
  {
    name: '立秋',
    season: '秋',
    dateRange: '8月7-9日',
    organ: '肺',
    sanHou: ['凉风至', '白露生', '寒蝉鸣'],
    hexagramNum: 12,
    hexagramName: '天地否',
    hexagramSymbol: '䷋',
    formulas: ['小柴胡汤', '理中汤 (人参汤)'],
    acupoints: ['太渊', '肺俞', '足三里'],
    dietAdvice: '少辛增酸，多食百合、银耳、莲藕、生梨',
    lifestyleAdvice: '早睡早起，收敛神气以应秋金肃降',
    niInsight: '秋金当令，金克木。肝病患者在立秋常有一关，须急固护中焦胃气。',
  },
  {
    name: '处暑',
    season: '秋',
    dateRange: '8月22-24日',
    organ: '肺/脾',
    sanHou: ['鹰乃祭鸟', '天地始肃', '禾乃登'],
    hexagramNum: 12,
    hexagramName: '天地否',
    hexagramSymbol: '䷋',
    formulas: ['白虎加人参汤', '小青龙汤'],
    acupoints: ['尺泽', '列缺', '中府'],
    dietAdvice: '健脾润燥，蜂蜜、白芝麻、百合粥养肺津',
    lifestyleAdvice: '早晚添衣，防秋凉贼风直犯肺经皮毛',
    niInsight: '暑气渐退秋燥来临，咳喘患者当防燥邪伤肺阴，津伤干咳尤宜护肺胃津液。',
  },
  {
    name: '白露',
    season: '秋',
    dateRange: '9月7-9日',
    organ: '肺/肾',
    sanHou: ['鸿雁来', '玄鸟归', '群鸟养羞'],
    hexagramNum: 20,
    hexagramName: '风地观',
    hexagramSymbol: '䷓',
    formulas: ['桂枝汤', '小青龙汤'],
    acupoints: ['涌泉', '太溪', '风池'],
    dietAdvice: '温润平补，银杏、莲子、核桃、山药',
    lifestyleAdvice: '白露身不露，脚暖头凉，夜间温水泡脚',
    niInsight: '夜凉水汽凝露，寒从脚底生。手足冰凉者晚上必须温水泡脚引火归元。',
  },
  {
    name: '秋分',
    season: '秋',
    dateRange: '9月22-24日',
    organ: '肺',
    sanHou: ['雷始收声', '蛰虫坯户', '水始涸'],
    hexagramNum: 20,
    hexagramName: '风地观',
    hexagramSymbol: '䷓',
    formulas: ['小青龙汤', '麻黄汤'],
    acupoints: ['列缺', '肺俞', '太渊'],
    dietAdvice: '阴阳调和，清润甘淡，忌辛辣发散过度',
    lifestyleAdvice: '调摄情志，防秋悲伤肺，早卧收敛阳气',
    niInsight: '阴阳再分，燥金肃杀之气渐浓，哮喘老慢支当备小青龙汤温化寒饮。',
  },
  {
    name: '寒露',
    season: '秋',
    dateRange: '10月8-9日',
    organ: '肾/肺',
    sanHou: ['鸿雁来宾', '雀入大水为蛤', '菊有黄华'],
    hexagramNum: 23,
    hexagramName: '山地剥',
    hexagramSymbol: '䷖',
    formulas: ['真武汤', '桂枝加附子汤'],
    acupoints: ['复溜', '肾俞', '照海'],
    dietAdvice: '黑芝麻、核桃、山药滋肾润燥',
    lifestyleAdvice: '足部保暖，勿赤脚着凉，登高舒畅胸怀',
    niInsight: '寒气逼人，金水相生。肾阳不足者易见腰痛频尿，宜温阳化气护肾水。',
  },
  {
    name: '霜降',
    season: '秋',
    dateRange: '10月23-24日',
    organ: '脾/胃/肾',
    sanHou: ['豺乃祭兽', '草木黄落', '蛰虫咸俯'],
    hexagramNum: 23,
    hexagramName: '山地剥',
    hexagramSymbol: '䷖',
    formulas: ['当归四逆汤', '理中汤 (人参汤)'],
    acupoints: ['足三里', '关元', '中脘'],
    dietAdvice: '板栗、羊肉生姜汤温补中下二焦',
    lifestyleAdvice: '深秋防寒，护腹暖胃以防寒邪直中胃痉挛',
    niInsight: '秋末向冬过渡，脾胃虚寒与血虚寒厥者易见腹痛手足冰冷，宜温血散寒。',
  },
  {
    name: '立冬',
    season: '冬',
    dateRange: '11月7-8日',
    organ: '肾',
    sanHou: ['水始冰', '地始冻', '雉入大水为蜃'],
    hexagramNum: 2,
    hexagramName: '坤为地',
    hexagramSymbol: '䷁',
    formulas: ['四逆汤', '真武汤'],
    acupoints: ['关元', '命门', '太溪'],
    dietAdvice: '黑芝麻、黑豆、核桃、羊肉温补肾阳',
    lifestyleAdvice: '早睡晚起，必待日光，忌冬季剧烈大汗泄阳',
    niInsight: '冬三月闭藏。阳气伏藏于肾，不可妄泄精气，不可剧烈大汗伤阳。',
  },
  {
    name: '小雪',
    season: '冬',
    dateRange: '11月22-23日',
    organ: '肾',
    sanHou: ['虹藏不见', '天气上升地气下降', '闭塞而成冬'],
    hexagramNum: 2,
    hexagramName: '坤为地',
    hexagramSymbol: '䷁',
    formulas: ['瓜蒌薤白半夏汤', '当归四逆汤'],
    acupoints: ['膻中', '内关', '巨阙'],
    dietAdvice: '温阳散寒，适度食肉桂、生姜、羊肉',
    lifestyleAdvice: '防心脑血管突发胸痹中风，忌清晨冷风直冲',
    niInsight: '天寒地冻，血遇寒则凝。冠心病胸痹患者应常备瓜蒌薤白半夏汤通阳豁痰。',
  },
  {
    name: '大雪',
    season: '冬',
    dateRange: '12月6-8日',
    organ: '肾',
    sanHou: ['鹖鴠不鸣', '虎始交', '荔挺出'],
    hexagramNum: 24,
    hexagramName: '地雷复',
    hexagramSymbol: '䷗',
    formulas: ['四逆汤', '通脉四逆汤', '当归四逆汤'],
    acupoints: ['关元', '神阙', '涌泉'],
    dietAdvice: '温补命门，羊肉汤、枸杞、生姜桂枝炖补',
    lifestyleAdvice: '头颈背脚全面保暖，晚间艾灸关元涌泉护阳',
    niInsight: '阴寒极盛，手足厥冷至膝者为四逆汤证，温补先天真火以御严寒。',
  },
  {
    name: '冬至',
    season: '冬',
    dateRange: '12月21-23日',
    organ: '肾',
    sanHou: ['蚯蚓结', '麋角解', '水泉动'],
    hexagramNum: 24,
    hexagramName: '地雷复',
    hexagramSymbol: '䷗',
    formulas: ['四逆汤', '温经汤', '真武汤'],
    acupoints: ['关元', '神阙', '气海'],
    dietAdvice: '冬至一阳生，当归生姜羊肉汤大补气血真阳',
    lifestyleAdvice: '节欲固精，静养微弱胎阳，重灸关元神阙',
    niInsight: '阴极阳生之大节（地雷复卦）。天地间一阳来复，最宜艾灸关元、神阙助真火升腾。',
  },
  {
    name: '小寒',
    season: '冬',
    dateRange: '1月5-7日',
    organ: '肾/脾',
    sanHou: ['雁北乡', '鹊始巢', '雉始雊'],
    hexagramNum: 19,
    hexagramName: '地泽临',
    hexagramSymbol: '䷒',
    formulas: ['四逆汤', '通脉四逆汤', '理中汤 (人参汤)'],
    acupoints: ['命门', '肾俞', '关元'],
    dietAdvice: '温热软烂食物，姜枣糯米粥补益脾肾',
    lifestyleAdvice: '避免极寒清晨外出锻炼，防阳气骤耗',
    niInsight: '一年极寒之季，心肺衰弱老人最难过关，温补命门真阳以度寒关。',
  },
  {
    name: '大寒',
    season: '冬',
    dateRange: '1月20-21日',
    organ: '肾/肝',
    sanHou: ['鸡始乳', '征鸟厉疾', '水泽腹坚'],
    hexagramNum: 19,
    hexagramName: '地泽临',
    hexagramSymbol: '䷒',
    formulas: ['桂枝汤', '小柴胡汤', '理中汤 (人参汤)'],
    acupoints: ['足三里', '太冲', '关元'],
    dietAdvice: '温补渐减，略加辛甘葱姜为春阳生发蓄力',
    lifestyleAdvice: '防寒防冻，疏理肝脾准备迎接立春',
    niInsight: '大寒迎春，冬去春来。阴寒即将退散，阳气渐动，调和肝脾待立春。',
  },
];

// Wheel ordering: clockwise starting from 冬至 (90° bottom = North / Peak Yin / First Yang)
// -> 小寒 -> 大寒 -> 立春 -> ... -> 春分 (180° left) -> ... -> 夏至 (270° top) -> ... -> 秋分 (0° right) -> ... -> 大雪
const WHEEL_ORDER_NAMES = [
  '冬至', '小寒', '大寒', '立春', '雨水', '惊蛰',
  '春分', '清明', '谷雨', '立夏', '小满', '芒种',
  '夏至', '小暑', '大暑', '立秋', '处暑', '白露',
  '秋分', '寒露', '霜降', '立冬', '小雪', '大雪',
];

const SOVEREIGN_HEXAGRAMS_12 = [
  { name: '复', symbol: '䷗', num: 24, angleDeg: 82.5 },  // 大雪-冬至
  { name: '临', symbol: '䷒', num: 19, angleDeg: 112.5 }, // 小寒-大寒
  { name: '泰', symbol: '䷊', num: 11, angleDeg: 142.5 }, // 立春-雨水
  { name: '大壮', symbol: '䷡', num: 34, angleDeg: 172.5 }, // 惊蛰-春分
  { name: '夬', symbol: '䷪', num: 43, angleDeg: 202.5 }, // 清明-谷雨
  { name: '乾', symbol: '䷀', num: 1, angleDeg: 232.5 },  // 立夏-小满
  { name: '姤', symbol: '䷫', num: 44, angleDeg: 262.5 }, // 芒种-夏至
  { name: '遁', symbol: '䷠', num: 33, angleDeg: 292.5 }, // 小暑-大暑
  { name: '否', symbol: '䷋', num: 12, angleDeg: 322.5 }, // 立秋-处暑
  { name: '观', symbol: '䷓', num: 20, angleDeg: 352.5 }, // 白露-秋分
  { name: '剥', symbol: '䷖', num: 23, angleDeg: 22.5 },  // 寒露-霜降
  { name: '坤', symbol: '䷁', num: 2, angleDeg: 52.5 },   // 立冬-小雪
];

const SEASON_TEXT_TONE: Record<SolarTerm['season'], string> = {
  春: 'text-[var(--jade)]',
  夏: 'text-[var(--accent)]',
  秋: 'text-[var(--gold)]',
  冬: 'text-[var(--text-muted)]',
};

function detectLiveSolarTerm(now: Date): {
  currentName: string;
  nextName: string;
  daysUntilNext: number;
  currentDateLabel: string;
} {
  const year = now.getFullYear();
  const todayUtc = Date.UTC(year, now.getMonth(), now.getDate());

  const schedule: Array<{ name: string; utc: number }> = [];
  // Previous year's 冬至 (index 23)
  const prevDz = getSolarTermDay(year - 1, 23);
  schedule.push({ name: '冬至', utc: Date.UTC(year - 1, prevDz.month - 1, prevDz.day) });

  for (let i = 0; i < 24; i++) {
    const d = getSolarTermDay(year, i);
    schedule.push({
      name: SOLAR_TERM_NAMES_BY_JAN[i],
      utc: Date.UTC(year, d.month - 1, d.day),
    });
  }
  // Next year's 小寒 (index 0)
  const nextXh = getSolarTermDay(year + 1, 0);
  schedule.push({ name: '小寒', utc: Date.UTC(year + 1, nextXh.month - 1, nextXh.day) });

  let currentIdx = 0;
  for (let i = 0; i < schedule.length - 1; i++) {
    if (todayUtc >= schedule[i].utc && todayUtc < schedule[i + 1].utc) {
      currentIdx = i;
      break;
    }
  }
  const nextItem = schedule[currentIdx + 1];
  const daysUntilNext = Math.max(1, Math.round((nextItem.utc - todayUtc) / 86400000));
  return {
    currentName: schedule[currentIdx].name,
    nextName: nextItem.name,
    daysUntilNext,
    currentDateLabel: `${year}年${now.getMonth() + 1}月${now.getDate()}日`,
  };
}

export const SolarTermsHealth: React.FC<SolarTermsHealthProps> = ({
  initialItemId,
  onOpenReference,
  onNavigate,
}) => {
  const liveInfo = useMemo(() => detectLiveSolarTerm(new Date()), []);

  const [selectedTerm, setSelectedTerm] = useState<SolarTerm>(
    () =>
      (initialItemId && solarTermsData.find(t => t.name === initialItemId)) ||
      solarTermsData.find(t => t.name === liveInfo.currentName) ||
      solarTermsData[0]
  );
  const [selectedSeason, setSelectedSeason] = useState<string>('all');

  useEffect(() => {
    if (!initialItemId) return;
    const found = solarTermsData.find(t => t.name === initialItemId);
    if (found) {
      setSelectedSeason('all');
      setSelectedTerm(found);
    }
  }, [initialItemId]);

  const filteredTerms = solarTermsData.filter(t => {
    if (selectedSeason === 'all') return true;
    return t.season === selectedSeason;
  });

  const linkedFormulas = useMemo(
    () => resolveVerifiedFormulas(selectedTerm.formulas),
    [selectedTerm.formulas]
  );

  const selectedWheelIdx = WHEEL_ORDER_NAMES.indexOf(selectedTerm.name);
  const liveWheelIdx = WHEEL_ORDER_NAMES.indexOf(liveInfo.currentName);
  const pointerAngleDeg = 90 + selectedWheelIdx * 15;
  const pointerRad = (pointerAngleDeg * Math.PI) / 180;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <PageHeader
        icon={Sun}
        badgeText="天时象数 · 活历四时"
        badgeSubtext="二十四节气 · 七十二候 · 十二消息卦"
        title="二十四节气天时浑天历与上医调摄"
        description="按真实天文节气自动锁定今日当令时令，整合宋刻二十四节气太极圆轮、十二消息卦、七十二候物候与经方艾灸朱批浮笺直连。"
        rightAction={
          selectedTerm.name !== liveInfo.currentName ? (
            <button
              type="button"
              onClick={() => {
                const live = solarTermsData.find(t => t.name === liveInfo.currentName);
                if (live) {
                  setSelectedSeason('all');
                  setSelectedTerm(live);
                }
              }}
              className="px-3 py-1.5 border border-[var(--accent-border)] bg-[var(--card-bg)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold text-[var(--accent)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>回今日当令「{liveInfo.currentName}」</span>
            </button>
          ) : undefined
        }
      />

      {/* Live Today Solar Term Banner */}
      <div className="song-sheet px-5 py-3.5 mb-8 flex items-center justify-between flex-wrap gap-3 text-xs font-serif">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">今日当令</span>
          <span className="text-[var(--text-main)] font-bold text-sm">{liveInfo.currentName}</span>
          <span className="text-[var(--text-muted)]">（公历 {liveInfo.currentDateLabel}）</span>
        </div>
        <div className="text-[var(--jade)] font-bold">
          距下一节气「{liveInfo.nextName}」尚余 {liveInfo.daysUntilNext} 日
        </div>
      </div>

      {/* Top Hero Split: Interactive 24-Solar-Term & 12-Hexagram Taiji Wheel (Left) + Selected Term Monograph (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-8">
        {/* Left: Song-Edition Astronomical Taiji Wheel SVG (5 cols) */}
        <section className="lg:col-span-5 song-sheet p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--card-border-subtle)] pb-2.5 text-xs font-serif">
            <span className="font-bold text-[var(--text-main)] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>二十四节气 · 十二消息卦太极圆轮</span>
            </span>
            <span className="text-[11px] text-[var(--text-subtle)]">南上夏至 · 北下冬至</span>
          </div>

          <div className="bronze-plate border border-[var(--card-border)] p-2 sm:p-3">
            <svg
              viewBox="0 0 360 360"
              role="img"
              aria-label="二十四节气与十二消息卦太极圆轮"
              className="w-full max-w-[360px] mx-auto h-auto block select-none"
            >
              {/* Outer Almanac Backdrop */}
              <circle cx="180" cy="180" r="172" fill="var(--plate-bg-inner)" stroke="var(--bronze-stroke)" strokeWidth="1.5" />
              <circle cx="180" cy="180" r="168" fill="none" stroke="var(--bronze-detail)" strokeWidth="0.6" opacity="0.5" />

              {/* Ring Dividers */}
              <circle cx="180" cy="180" r="126" fill="none" stroke="var(--bronze-stroke)" strokeWidth="1" opacity="0.7" />
              <circle cx="180" cy="180" r="82" fill="none" stroke="var(--bronze-stroke)" strokeWidth="1" opacity="0.7" />

              {/* 24 Radial Sector Spokes + Clickable Solar Terms */}
              {WHEEL_ORDER_NAMES.map((termName, idx) => {
                const angleDeg = 90 + idx * 15;
                const rad = (angleDeg * Math.PI) / 180;
                const spokeRad = ((angleDeg - 7.5) * Math.PI) / 180;
                const isSelected = selectedTerm.name === termName;
                const isLive = idx === liveWheelIdx;
                const isMajor = idx % 6 === 0; // 冬至/春分/夏至/秋分

                const tx = 180 + Math.cos(rad) * 149;
                const ty = 180 + Math.sin(rad) * 149;

                // Highlight wedge for selected term
                const a1 = ((angleDeg - 7.5) * Math.PI) / 180;
                const a2 = ((angleDeg + 7.5) * Math.PI) / 180;
                const wedgePath = [
                  `M ${180 + Math.cos(a1) * 126} ${180 + Math.sin(a1) * 126}`,
                  `L ${180 + Math.cos(a1) * 168} ${180 + Math.sin(a1) * 168}`,
                  `A 168 168 0 0 1 ${180 + Math.cos(a2) * 168} ${180 + Math.sin(a2) * 168}`,
                  `L ${180 + Math.cos(a2) * 126} ${180 + Math.sin(a2) * 126}`,
                  `A 126 126 0 0 0 ${180 + Math.cos(a1) * 126} ${180 + Math.sin(a1) * 126} Z`,
                ].join(' ');

                return (
                  <g
                    key={termName}
                    onClick={() => {
                      const found = solarTermsData.find(t => t.name === termName);
                      if (found) setSelectedTerm(found);
                    }}
                    className="cursor-pointer"
                  >
                    <path
                      d={wedgePath}
                      fill={
                        isSelected
                          ? 'var(--meridian-cinnabar)'
                          : isLive
                          ? 'var(--meridian-jade)'
                          : 'transparent'
                      }
                      fillOpacity={isSelected ? 0.16 : isLive ? 0.14 : 0}
                    />
                    <line
                      x1={180 + Math.cos(spokeRad) * 126}
                      y1={180 + Math.sin(spokeRad) * 126}
                      x2={180 + Math.cos(spokeRad) * 168}
                      y2={180 + Math.sin(spokeRad) * 168}
                      stroke="var(--bronze-detail)"
                      strokeWidth={idx % 2 === 0 ? '0.85' : '0.45'}
                      opacity={idx % 2 === 0 ? 0.65 : 0.35}
                    />
                    <text
                      x={tx}
                      y={ty}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={isMajor ? '10.5' : '9.2'}
                      fontFamily="serif"
                      fontWeight={isSelected || isMajor || isLive ? '700' : '500'}
                      fill={
                        isSelected
                          ? 'var(--meridian-cinnabar)'
                          : isLive
                          ? 'var(--meridian-jade)'
                          : 'var(--plate-ink)'
                      }
                    >
                      {termName}
                    </text>
                    {isLive && (
                      <circle
                        cx={180 + Math.cos(rad) * 131}
                        cy={180 + Math.sin(rad) * 131}
                        r="2.4"
                        fill="var(--meridian-jade)"
                      />
                    )}
                  </g>
                );
              })}

              {/* Middle Ring: 12 Sovereign Hexagrams (十二消息卦) */}
              {SOVEREIGN_HEXAGRAMS_12.map(hx => {
                const rad = (hx.angleDeg * Math.PI) / 180;
                const isActiveHex = selectedTerm.hexagramNum === hx.num;
                const x = 180 + Math.cos(rad) * 104;
                const y = 180 + Math.sin(rad) * 104;
                return (
                  <g
                    key={hx.name}
                    onClick={() => {
                      if (onOpenReference) {
                        onOpenReference({ type: 'hexagram', id: String(hx.num) });
                      } else if (onNavigate) {
                        onNavigate('hexagrams', String(hx.num));
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <text
                      x={x}
                      y={y - 4.5}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="12"
                      fill={isActiveHex ? 'var(--meridian-cinnabar)' : 'var(--plate-ink)'}
                    >
                      {hx.symbol}
                    </text>
                    <text
                      x={x}
                      y={y + 8}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="8.5"
                      fontFamily="serif"
                      fontWeight={isActiveHex ? '700' : '500'}
                      fill={isActiveHex ? 'var(--meridian-cinnabar)' : 'var(--plate-ink-muted)'}
                    >
                      {hx.name}
                    </text>
                  </g>
                );
              })}

              {/* Inner Taiji Yin-Yang Core (Top Yang / Bottom Yin) */}
              <g opacity="0.9">
                <circle cx="180" cy="180" r="46" fill="var(--plate-bg-inner)" stroke="var(--bronze-stroke)" strokeWidth="1.2" />
                {/* Yin half (right-bottom dark) */}
                <path
                  d="M 180,134 A 46,46 0 0,1 180,226 A 23,23 0 0,1 180,180 A 23,23 0 0,0 180,134 Z"
                  fill="var(--bronze-stroke)"
                  opacity="0.22"
                />
                <circle cx="180" cy="157" r="5" fill="var(--bronze-stroke)" opacity="0.28" />
                <circle cx="180" cy="203" r="5" fill="var(--plate-bg-inner)" stroke="var(--bronze-stroke)" strokeWidth="0.8" />
              </g>

              {/* Ecliptic Pointer Needle toward Selected Solar Term */}
              <line
                x1="180"
                y1="180"
                x2={180 + Math.cos(pointerRad) * 124}
                y2={180 + Math.sin(pointerRad) * 124}
                stroke="var(--meridian-cinnabar)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="180" cy="180" r="4.2" fill="var(--meridian-cinnabar)" />

              {/* Center Active Label Pill-free Readout */}
              <text
                x="180"
                y="174"
                textAnchor="middle"
                fontSize="11"
                fontFamily="serif"
                fontWeight="700"
                fill="var(--meridian-cinnabar)"
              >
                {selectedTerm.name}
              </text>
              <text
                x="180"
                y="191"
                textAnchor="middle"
                fontSize="8.5"
                fontFamily="serif"
                fill="var(--plate-ink-muted)"
              >
                主脏 · {selectedTerm.organ}
              </text>
            </svg>
          </div>

          <div className="flex items-center justify-between text-[11px] font-serif text-[var(--text-muted)]">
            <span>外圈点选 24 节气 · 中圈点击消息卦直开易经浮笺</span>
            <span className="text-[var(--jade)] font-bold">● 绿点为今日</span>
          </div>
        </section>

        {/* Right: Selected Term Song Monograph (7 cols) */}
        <section className="lg:col-span-7 song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-5">
          <div
            aria-hidden="true"
            className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[var(--text-subtle)] opacity-60 pointer-events-none"
          >
            二十四节气调摄笺
          </div>

          <div className="flex items-start justify-between flex-wrap gap-3 border-b border-[var(--card-border-subtle)] pb-4">
            <div className="flex items-center gap-3.5">
              <span className="vermilion-stamp w-11 h-11 text-base shrink-0">
                {selectedTerm.name}
              </span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] tracking-tight leading-snug">
                    {selectedTerm.name} · 四时调摄要诀
                  </h3>
                  {selectedTerm.name === liveInfo.currentName && (
                    <span className="px-1.5 py-0.5 border border-[var(--jade-border)] bg-[var(--bg-surface-soft)] text-[10px] font-serif font-bold text-[var(--jade)]">
                      今日当令
                    </span>
                  )}
                </div>
                <div className="text-xs text-[var(--text-muted)] font-mono tabular-nums mt-0.5">
                  公历约 {selectedTerm.dateRange} · {selectedTerm.season}令 · 主脏：{selectedTerm.organ}
                </div>
              </div>
            </div>

            {/* 12 Sovereign Hexagram Link Button */}
            <button
              type="button"
              onClick={() => {
                if (onOpenReference) {
                  onOpenReference({ type: 'hexagram', id: String(selectedTerm.hexagramNum) });
                } else if (onNavigate) {
                  onNavigate('hexagrams', String(selectedTerm.hexagramNum));
                }
              }}
              className="px-2.5 py-1.5 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] hover:border-[var(--accent)] text-xs font-serif font-bold text-[var(--text-main)] hover:text-[var(--accent)] inline-flex items-center gap-1.5 transition-colors"
            >
              <span className="text-base leading-none">{selectedTerm.hexagramSymbol}</span>
              <span>消息卦 · {selectedTerm.hexagramName}</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          {/* 72 Hou (三候物候) Strip */}
          <div className="grid grid-cols-3 gap-px bg-[var(--card-border-subtle)] border border-[var(--card-border-subtle)] text-center">
            {selectedTerm.sanHou.map((hou, i) => (
              <div key={hou} className="bg-[var(--bg-surface-soft)] py-2.5 px-2 space-y-0.5">
                <div className="text-[10px] font-serif text-[var(--text-subtle)]">
                  {i === 0 ? '初候' : i === 1 ? '二候' : '三候'}
                </div>
                <div className="text-xs sm:text-sm font-serif font-bold text-[var(--text-main)]">{hou}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 border border-[var(--card-border-subtle)] divide-y md:divide-y-0 md:divide-x divide-[var(--card-border-subtle)] bg-[var(--bg-surface-soft)]">
            <div className="p-4 sm:p-5 space-y-2">
              <div className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-[0.1em]">饮食营养调养</div>
              <p className="text-sm sm:text-[15px] font-serif text-[var(--text-main)]">
                {selectedTerm.dietAdvice}
              </p>
            </div>
            <div className="p-4 sm:p-5 space-y-2">
              <div className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-[0.1em]">起居动静防病</div>
              <p className="text-sm sm:text-[15px] font-serif text-[var(--text-main)]">
                {selectedTerm.lifestyleAdvice}
              </p>
            </div>
          </div>

          <div className="song-marginalia-note">
            <div className="text-xs font-serif font-bold text-[var(--accent)] flex items-center gap-2 tracking-[0.14em]">
              <span className="song-kicker-mark" aria-hidden="true" />
              <span>倪海厦节气病机与经方心悟</span>
            </div>
            <p className="text-sm sm:text-[15px] font-serif text-[var(--text-main)]">
              {selectedTerm.niInsight}
            </p>
          </div>

          {/* Clickable Seasonal Jingfang & Acupoints -> ReferenceDrawer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--card-border-subtle)]">
            <div className="space-y-1.5">
              <div className="text-[11px] font-serif font-bold text-[var(--text-muted)]">
                应季常备经方（点击开浮笺）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {linkedFormulas.map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      if (onOpenReference) {
                        onOpenReference({ type: 'formula', id: f.id });
                      } else if (onNavigate) {
                        onNavigate('matcher', f.id);
                      }
                    }}
                    className="px-2.5 py-1 border border-[var(--accent-border)] bg-[var(--card-bg)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold text-[var(--accent)] inline-flex items-center gap-1 transition-colors"
                  >
                    <span>{f.name.replace(/\s*\(.*?\)/g, '')}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-serif font-bold text-[var(--text-muted)]">
                当令推荐灸刺要穴（点击查定位）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedTerm.acupoints.map(pt => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => {
                      if (onOpenReference) {
                        onOpenReference({ type: 'acupoint', id: pt });
                      } else if (onNavigate) {
                        onNavigate('acupuncture', pt);
                      }
                    }}
                    className="px-2.5 py-1 border border-[var(--jade-border)] bg-[var(--bg-surface-soft)] hover:bg-[var(--jade-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold text-[var(--jade)] inline-flex items-center gap-1 transition-colors"
                  >
                    <span>{pt}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Hairlined Season Tabs */}
      <div className="flex items-center gap-6 mb-5 border-b border-[var(--card-border)] overflow-x-auto no-scrollbar">
        {[
          { id: 'all', label: '全部 24 节气' },
          { id: '春', label: '春 · 生发养肝' },
          { id: '夏', label: '夏 · 盛长养心' },
          { id: '秋', label: '秋 · 收敛养肺' },
          { id: '冬', label: '冬 · 闭藏养肾' },
        ].map(s => {
          const active = selectedSeason === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedSeason(s.id)}
              className={`pb-3 pt-1 text-xs sm:text-sm font-serif whitespace-nowrap transition-colors ${
                active
                  ? 'text-[var(--accent)] font-bold border-b-2 border-[var(--accent)] -mb-[1px]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Classical Woodblock Hairline 24-Term Calendar Matrix */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-px bg-[var(--card-border)] border border-[var(--card-border)] mb-10">
        {filteredTerms.map(t => {
          const isSelected = selectedTerm.name === t.name;
          const isLive = t.name === liveInfo.currentName;
          return (
            <button
              key={t.name}
              type="button"
              onClick={() => setSelectedTerm(t)}
              className={`text-left p-3.5 transition-colors border-t-2 ${
                isSelected
                  ? 'bg-[var(--bg-surface-soft)] border-t-[var(--accent)]'
                  : isLive
                  ? 'bg-[var(--card-bg)] border-t-[var(--jade)]'
                  : 'bg-[var(--card-bg)] border-t-transparent hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-1">
                <span
                  className={`font-serif font-bold text-base ${
                    isSelected ? 'text-[var(--accent)]' : 'text-[var(--text-main)]'
                  }`}
                >
                  {t.name}
                </span>
                <span className={`text-[11px] font-serif font-bold ${SEASON_TEXT_TONE[t.season]}`}>
                  {isLive ? '当令' : t.season}
                </span>
              </div>
              <div className="text-[11px] text-[var(--text-subtle)] font-mono tabular-nums mt-1">
                {t.dateRange}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-1 font-serif flex items-center justify-between">
                <span>
                  养：<strong className="text-[var(--text-main)]">{t.organ}</strong>
                </span>
                <span className="text-[11px] text-[var(--text-subtle)]">{t.hexagramSymbol}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Ni Haisha Six Golden Health Standards Baseline */}
      <section className="song-sheet p-6 sm:p-8 space-y-6">
        <div className="flex items-start justify-between flex-wrap gap-3 border-b border-[var(--card-border-subtle)] pb-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-[var(--accent)] font-serif font-bold">
              <span className="vermilion-stamp">上医基线</span>
              <span>终生自核 · 阴阳常态</span>
            </div>
            <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] tracking-tight leading-snug">
              倪海厦判定正常人的「六大健康金标准」
            </h3>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('health')}
              className="px-3 py-1.5 border border-[var(--accent-border)] bg-[var(--card-bg)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-xs font-serif font-bold text-[var(--accent)] inline-flex items-center gap-1 transition-colors"
            >
              <span>进入六大金标准自测</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--card-border-subtle)] border border-[var(--card-border-subtle)]">
          {[
            { num: '一', title: '一觉到天亮，无失眠夜醒', desc: '心阳充足，血能归肝。夜间1~3点（肝经）或3~5点（肺经）不无故惊醒盗汗。' },
            { num: '二', title: '胃口正常，三餐知饱饿', desc: '胃气健旺。早晨知饿、中午知饱，不暴饮暴食，饭后不胃脘胀满嘈杂。' },
            { num: '三', title: '每日清晨大便，沉入水中', desc: '大肠经当令排便。大便成形且沉入水底，说明体内毒素废料正常排出。' },
            { num: '四', title: '小便淡清黄，日行5-7次', desc: '肾阳气化正常。夜尿0~1次，小便色淡黄清亮，排尿通畅无灼痛无泡沫。' },
            { num: '五', title: '头面额头凉，手脚常温热', desc: '心火下行小肠。额头为阳之汇宜凉，四肢末梢为阳气之所达宜温。' },
            { num: '六', title: '晨起阳反应 / 妇人经期准', desc: '男子晨起阳气生发勃然，女子月经周期28天色鲜红无黑块、经前无胀痛。' },
          ].map((item, idx) => (
            <div key={idx} className="p-5 bg-[var(--card-bg)] space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="vermilion-stamp w-6 h-6 text-xs shrink-0">{item.num}</span>
                <h5 className="font-serif font-bold text-sm text-[var(--text-main)]">{item.title}</h5>
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed pl-8">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
