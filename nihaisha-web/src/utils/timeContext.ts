export interface LiveShichenInfo {
  shichen: string;
  timeRange: string;
  meridian: string;
  keyPoint: string;
  tip: string;
}

export interface LiveSolarTermInfo {
  name: string;
  season: string;
  organ: string;
  tip: string;
}

export const SHICHEN_LIST: LiveShichenInfo[] = [
  { shichen: '子时', timeRange: '23:00–01:00', meridian: '足少阳胆经', keyPoint: '阳陵泉', tip: '一阳初生，宜熟睡养胆气' },
  { shichen: '丑时', timeRange: '01:00–03:00', meridian: '足厥阴肝经', keyPoint: '太冲', tip: '人卧血归于肝，丑时易醒察肝阴' },
  { shichen: '寅时', timeRange: '03:00–05:00', meridian: '手太阴肺经', keyPoint: '尺泽 / 太渊', tip: '肺朝百脉，深度睡眠护肺阳' },
  { shichen: '卯时', timeRange: '05:00–07:00', meridian: '手阳明大肠经', keyPoint: '合谷 / 曲池', tip: '天门开地户开，宜晨起排浊便' },
  { shichen: '辰时', timeRange: '07:00–09:00', meridian: '足阳明胃经', keyPoint: '足三里', tip: '胃经受纳最旺，宜温热早餐' },
  { shichen: '巳时', timeRange: '09:00–11:00', meridian: '足太阴脾经', keyPoint: '三阴交 / 阴陵泉', tip: '脾主运化精微，忌生冷饮品' },
  { shichen: '午时', timeRange: '11:00–13:00', meridian: '手少阴心经', keyPoint: '神门 / 少府', tip: '心火当令，宜静坐小憩养心阴' },
  { shichen: '未时', timeRange: '13:00–15:00', meridian: '手太阳小肠经', keyPoint: '后溪 / 腕骨', tip: '小肠分清泌浊，温水助运化' },
  { shichen: '申时', timeRange: '15:00–17:00', meridian: '足太阳膀胱经', keyPoint: '委中 / 昆仑', tip: '膀胱气化津液，宜舒展腰背' },
  { shichen: '酉时', timeRange: '17:00–19:00', meridian: '足少阴肾经', keyPoint: '太溪 / 涌泉', tip: '肾藏精纳气，宜清淡晚餐节劳' },
  { shichen: '戌时', timeRange: '19:00–21:00', meridian: '手厥阴心包经', keyPoint: '内关 / 劳宫', tip: '心包护心，宜缓步舒志安神' },
  { shichen: '亥时', timeRange: '21:00–23:00', meridian: '手少阳三焦经', keyPoint: '支沟 / 中渚', tip: '三焦通百脉，宜温水泡脚入眠' },
];

const SOLAR_TERM_SCHEDULE: Array<{ month: number; day: number; info: LiveSolarTermInfo }> = [
  { month: 1, day: 5, info: { name: '小寒', season: '冬', organ: '肾 / 脾', tip: '极寒护心肾，温补命门防寒邪' } },
  { month: 1, day: 20, info: { name: '大寒', season: '冬', organ: '肾 / 肝', tip: '冬去春来，固护肾阳待春生' } },
  { month: 2, day: 4, info: { name: '立春', season: '春', organ: '肝', tip: '春生之始，少酸增辛舒肝气' } },
  { month: 2, day: 19, info: { name: '雨水', season: '春', organ: '脾 / 肝', tip: '湿气渐起，春捂护踝先实脾' } },
  { month: 3, day: 5, info: { name: '惊蛰', season: '春', organ: '肝 / 胆', tip: '阳气振奋，防风邪动肝火' } },
  { month: 3, day: 20, info: { name: '春分', season: '春', organ: '肝 / 心', tip: '昼夜均分，调和阴阳平肝心' } },
  { month: 4, day: 4, info: { name: '清明', season: '春', organ: '脾 / 肺', tip: '木旺克土，饮食清淡护中焦' } },
  { month: 4, day: 20, info: { name: '谷雨', season: '春', organ: '脾', tip: '湿热渐盛，温阳利湿护关节' } },
  { month: 5, day: 5, info: { name: '立夏', season: '夏', organ: '心', tip: '夏火主心，适度午休静养心阳' } },
  { month: 5, day: 21, info: { name: '小满', season: '夏', organ: '脾 / 胃', tip: '湿热交织，健脾除湿防皮肤痒' } },
  { month: 6, day: 5, info: { name: '芒种', season: '夏', organ: '心 / 脾', tip: '汗为心之液，切忌久吹冷气' } },
  { month: 6, day: 21, info: { name: '夏至', season: '夏', organ: '心 / 肾', tip: '外热内寒，宜食生姜温中焦' } },
  { month: 7, day: 7, info: { name: '小暑', season: '夏', organ: '心 / 小肠', tip: '大热蒸腾，护心阳忌大汗虚脱' } },
  { month: 7, day: 22, info: { name: '大暑', season: '夏', organ: '脾 / 胃', tip: '伏阳最盛，冬病夏治驱沉寒' } },
  { month: 8, day: 7, info: { name: '立秋', season: '秋', organ: '肺', tip: '秋金当令，少辛增酸润肺护胃' } },
  { month: 8, day: 23, info: { name: '处暑', season: '秋', organ: '肺 / 脾', tip: '暑退秋燥，早晚添衣防凉犯肺' } },
  { month: 9, day: 7, info: { name: '白露', season: '秋', organ: '肺 / 肾', tip: '寒从脚底生，宜温水泡脚暖下焦' } },
  { month: 9, day: 23, info: { name: '秋分', season: '秋', organ: '肺', tip: '燥金肃杀，调情志防咳喘旧疾' } },
  { month: 10, day: 8, info: { name: '寒露', season: '秋', organ: '肾 / 肺', tip: '金水相生，足部保暖滋肾润燥' } },
  { month: 10, day: 23, info: { name: '霜降', season: '秋', organ: '脾 / 胃 / 肾', tip: '深秋转寒，温养脾胃防腹冷痛' } },
  { month: 11, day: 7, info: { name: '立冬', season: '冬', organ: '肾', tip: '冬三月闭藏，早睡晚起固肾精' } },
  { month: 11, day: 22, info: { name: '小雪', season: '冬', organ: '肾', tip: '寒凝血脉，温通胸阳护心脑' } },
  { month: 12, day: 7, info: { name: '大雪', season: '冬', organ: '肾', tip: '阴寒渐盛，温补命门护手足温热' } },
  { month: 12, day: 21, info: { name: '冬至', season: '冬', organ: '肾', tip: '阴极一阳生，宜灸关元助真火' } },
];

export function getCurrentShichen(date: Date = new Date()): LiveShichenInfo {
  const hour = date.getHours();
  if (hour === 23 || hour === 0) return SHICHEN_LIST[0];
  const idx = Math.floor((hour + 1) / 2);
  return SHICHEN_LIST[idx] || SHICHEN_LIST[0];
}

export function getCurrentSolarTerm(date: Date = new Date()): LiveSolarTermInfo {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const key = month * 100 + day;

  let current = SOLAR_TERM_SCHEDULE[SOLAR_TERM_SCHEDULE.length - 1].info;
  for (const entry of SOLAR_TERM_SCHEDULE) {
    if (key >= entry.month * 100 + entry.day) {
      current = entry.info;
    }
  }
  return current;
}
