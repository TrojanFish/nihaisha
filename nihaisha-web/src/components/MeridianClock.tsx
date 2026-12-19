import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from './PageHeader';
import { ShichenDial } from './ShichenDial';
import { ReferenceTarget } from './ReferenceDrawer';
import { acupunctureData } from '../data/acupuncture';
import { TabId } from '../utils/navigation';
import { Clock, Compass, Shield, Activity, MapPin, ArrowUpRight, Calendar, RotateCcw } from 'lucide-react';
import { calculateTimedAcupoints } from '../utils/meridianOpenEngine';

const resolveLibraryAcupointName = (rawText: string): string | null => {
  const token = rawText.split(/[\s(（/]/)[0].replace(/穴$/, '').trim();
  if (!token) return null;
  const candidates = [token];
  if (token === '临泣') candidates.unshift('足临泣');
  if (token === '窍阴') candidates.unshift('足窍阴');
  if (token === '通谷') candidates.unshift('足通谷');
  if (token.startsWith('足') || token.startsWith('手')) {
    candidates.push(token.slice(1));
  }
  for (const cand of candidates) {
    const matched = acupunctureData.find((a) => {
      const clean = a.name.replace(/（.*?）|\(.*?\)/g, '').replace(/穴$/, '').trim();
      return clean === cand;
    });
    if (matched) return matched.name;
  }
  return null;
};

interface MeridianInfo {
  shichen: string;
  timeRange: string;
  meridian: string;
  organ: string;
  yinYang: '阴经' | '阳经';
  element: '金' | '木' | '水' | '火' | '土' | '相火';
  keyPoint: string;
  wushu: { jing: string; ying: string; shu: string; jing2: string; he: string; yuan: string };
  motherChild: { mother: string; child: string };
  niHealthTips: string;
}

const meridianData: MeridianInfo[] = [
  {
    shichen: '子时',
    timeRange: '23:00 - 01:00',
    meridian: '足少阳胆经',
    organ: '胆',
    yinYang: '阳经',
    element: '木',
    keyPoint: '阳陵泉 (合穴/筋会)',
    wushu: { jing: '窍阴(金)', ying: '侠溪(水)', shu: '临泣(木)', yuan: '丘墟', jing2: '阳辅(火)', he: '阳陵泉(土)' },
    motherChild: { mother: '侠溪 (水生木-虚则补其母)', child: '阳辅 (木生火-实则泻其子)' },
    niHealthTips: '子时一阳生，胆气生发。此时必须熟睡，胆汁代谢更新，十一脏腑皆取决于胆。胆结石患者常在此时胸胁刺痛发作。'
  },
  {
    shichen: '丑时',
    timeRange: '01:00 - 03:00',
    meridian: '足厥阴肝经',
    organ: '肝',
    yinYang: '阴经',
    element: '木',
    keyPoint: '太冲 (原穴/俞穴)',
    wushu: { jing: '大敦(木)', ying: '行间(火)', shu: '太冲(土)', yuan: '太冲', jing2: '中封(金)', he: '曲泉(水)' },
    motherChild: { mother: '曲泉 (水生木-补穴)', child: '行间 (木生火-泻穴)' },
    niHealthTips: '人卧则血归于肝。丑时夜醒或盗汗，提示肝经积毒或阴实（肝炎/肝硬化/肝癌早期预警点）。'
  },
  {
    shichen: '寅时',
    timeRange: '03:00 - 05:00',
    meridian: '手太阴肺经',
    organ: '肺',
    yinYang: '阴经',
    element: '金',
    keyPoint: '尺泽 (合穴/泻穴) / 列缺 (络穴)',
    wushu: { jing: '少商(木)', ying: '鱼际(火)', shu: '太渊(土)', yuan: '太渊', jing2: '经渠(金)', he: '尺泽(水)' },
    motherChild: { mother: '太渊 (土生金-补穴)', child: '尺泽 (金生水-泻穴)' },
    niHealthTips: '肺朝百脉，气血重新分配。寅时3~5点必醒伴剧咳，为肺部病变（肺阴实/肺癌）重要指针。'
  },
  {
    shichen: '卯时',
    timeRange: '05:00 - 07:00',
    meridian: '手阳明大肠经',
    organ: '大肠',
    yinYang: '阳经',
    element: '金',
    keyPoint: '合谷 (原穴/四总穴) / 曲池 (合穴)',
    wushu: { jing: '商阳(金)', ying: '二间(水)', shu: '三间(木)', yuan: '合谷', jing2: '阳溪(火)', he: '曲池(土)' },
    motherChild: { mother: '曲池 (土生金-补穴)', child: '二间 (金生水-泻穴)' },
    niHealthTips: '大肠当令，天门开地户开。晨起必须排便，排出前日浊毒，大便正常沉底是健康标志。'
  },
  {
    shichen: '辰时',
    timeRange: '07:00 - 09:00',
    meridian: '足阳明胃经',
    organ: '胃',
    yinYang: '阳经',
    element: '土',
    keyPoint: '足三里 (合穴/长寿第一要穴)',
    wushu: { jing: '厉兑(金)', ying: '内庭(水)', shu: '陷谷(木)', yuan: '冲阳', jing2: '解溪(火)', he: '足三里(土)' },
    motherChild: { mother: '解溪 (火生土-补穴)', child: '厉兑 (土生金-泻穴)' },
    niHealthTips: '胃经当令，此时进食早餐消化吸收力最强。足三里常灸，脾胃健旺，阳气充足。'
  },
  {
    shichen: '巳时',
    timeRange: '09:00 - 11:00',
    meridian: '足太阴脾经',
    organ: '脾',
    yinYang: '阴经',
    element: '土',
    keyPoint: '三阴交 / 阴陵泉 (合穴/利水要穴)',
    wushu: { jing: '隐白(木)', ying: '大都(火)', shu: '太白(土)', yuan: '太白', jing2: '商丘(金)', he: '阴陵泉(水)' },
    motherChild: { mother: '大都 (火生土-补穴)', child: '商丘 (土生金-泻穴)' },
    niHealthTips: '脾主运化，统摄血液。巳时脾运化水谷精微化生气血输送全身。'
  },
  {
    shichen: '午时',
    timeRange: '11:00 - 13:00',
    meridian: '手少阴心经',
    organ: '心',
    yinYang: '阴经',
    element: '火',
    keyPoint: '神门 (原穴/安神) / 少海 (合穴)',
    wushu: { jing: '少冲(木)', ying: '少府(火)', shu: '神门(土)', yuan: '神门', jing2: '灵道(金)', he: '少海(水)' },
    motherChild: { mother: '少冲 (木生火-补穴)', child: '神门 (火生土-泻穴)' },
    niHealthTips: '心为君主之官。午时阳气极盛而阴气初生，宜小憩半小时以养心神、强心火。'
  },
  {
    shichen: '未时',
    timeRange: '13:00 - 15:00',
    meridian: '手太阳小肠经',
    organ: '小肠',
    yinYang: '阳经',
    element: '火',
    keyPoint: '后溪 (八脉交会穴/通督脉)',
    wushu: { jing: '少泽(金)', ying: '前谷(水)', shu: '后溪(木)', yuan: '腕骨', jing2: '阳谷(火)', he: '小海(土)' },
    motherChild: { mother: '后溪 (木生火-补穴)', child: '小海 (火生土-泻穴)' },
    niHealthTips: '小肠受盛之官，泌别清浊。小肠热度来自心火，小肠温热则下焦温暖，水化为气。'
  },
  {
    shichen: '申时',
    timeRange: '15:00 - 17:00',
    meridian: '足太阳膀胱经',
    organ: '膀胱',
    yinYang: '阳经',
    element: '水',
    keyPoint: '委中 (合穴/血会/腰背委中求)',
    wushu: { jing: '至阴(金)', ying: '通谷(水)', shu: '束骨(木)', yuan: '京骨', jing2: '昆仑(火)', he: '委中(土)' },
    motherChild: { mother: '至阴 (金生水-补穴)', child: '束骨 (水生木-泻穴)' },
    niHealthTips: '膀胱经为人体最大阳气防御屏障。日晡申时潮热出汗多属阳明腑实；此时宜多饮温水利排毒。'
  },
  {
    shichen: '酉时',
    timeRange: '17:00 - 19:00',
    meridian: '足少阴肾经',
    organ: '肾',
    yinYang: '阴经',
    element: '水',
    keyPoint: '太溪 (原穴/真水真火) / 复溜 (经穴/补肾要穴)',
    wushu: { jing: '涌泉(木)', ying: '然谷(火)', shu: '太溪(土)', yuan: '太溪', jing2: '复溜(金)', he: '阴谷(水)' },
    motherChild: { mother: '复溜 (金生水-大补肾阳金穴)', child: '涌泉 (水生木-降浊气下引)' },
    niHealthTips: '肾主藏精，封藏之本。酉时肾气收敛，复溜配太溪是经方补肾纳气第一要穴。'
  },
  {
    shichen: '戌时',
    timeRange: '19:00 - 21:00',
    meridian: '手厥阴心包经',
    organ: '心包',
    yinYang: '阴经',
    element: '相火',
    keyPoint: '内关 (八脉交会穴/公孙内关胃心胸)',
    wushu: { jing: '中冲(木)', ying: '劳宫(火)', shu: '大陵(土)', yuan: '大陵', jing2: '间使(金)', he: '曲泽(水)' },
    motherChild: { mother: '中冲 (木生火-补穴)', child: '大陵 (火生土-泻穴)' },
    niHealthTips: '心包代心受邪。戌时心包经旺，宜心胸愉悦、放松身心。公孙配合内关可解一切胸痞心痛。'
  },
  {
    shichen: '亥时',
    timeRange: '21:00 - 23:00',
    meridian: '手少阳三焦经',
    organ: '三焦',
    yinYang: '阳经',
    element: '相火',
    keyPoint: '外关 (八脉交会穴/通阳维脉) / 支沟 (经穴/便秘特效)',
    wushu: { jing: '关冲(金)', ying: '液门(水)', shu: '中渚(木)', yuan: '阳池', jing2: '支沟(火)', he: '天井(土)' },
    motherChild: { mother: '中渚 (木生火-补穴)', child: '天井 (火生土-泻穴)' },
    niHealthTips: '三焦主持诸气，通调水道。亥时人定，百脉休养生息，此时间入睡则阴阳气血和谐。'
  }
];

interface MeridianClockProps {
  onNavigate?: (tab: TabId, itemId?: string) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
}

export const MeridianClock: React.FC<MeridianClockProps> = ({
  onNavigate,
  onOpenReference,
}) => {
  const [longitude, setLongitude] = useState<number>(120);
  const [useSolarTime, setUseSolarTime] = useState<boolean>(false);
  const [now, setNow] = useState<Date>(() => new Date());
  const [customDateStr, setCustomDateStr] = useState<string>('');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const effectiveDate = useMemo(() => {
    if (!useSolarTime || longitude === 120) return now;
    const offsetMinutes = (longitude - 120) * 4;
    return new Date(now.getTime() + offsetMinutes * 60 * 1000);
  }, [now, useSolarTime, longitude]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const getCurrentShichenIndex = (hour: number) => {
    if (hour >= 23 || hour < 1) return 0;
    if (hour >= 1 && hour < 3) return 1;
    if (hour >= 3 && hour < 5) return 2;
    if (hour >= 5 && hour < 7) return 3;
    if (hour >= 7 && hour < 9) return 4;
    if (hour >= 9 && hour < 11) return 5;
    if (hour >= 11 && hour < 13) return 6;
    if (hour >= 13 && hour < 15) return 7;
    if (hour >= 15 && hour < 17) return 8;
    if (hour >= 17 && hour < 19) return 9;
    if (hour >= 19 && hour < 21) return 10;
    return 11;
  };

  const currentIdx = getCurrentShichenIndex(effectiveDate.getHours());

  useEffect(() => {
    setSelectedIdx(currentIdx);
  }, [currentIdx]);

  const activeItem = meridianData[selectedIdx];
  const primaryKeyPoint = activeItem.keyPoint.split(/[\s(/]/)[0].trim();

  const targetDateParts = useMemo(() => {
    if (customDateStr) {
      const [y, m, d] = customDateStr.split('-').map(Number);
      if (y && m && d) return { year: y, month: m, day: d, isCustom: true };
    }
    return {
      year: effectiveDate.getFullYear(),
      month: effectiveDate.getMonth() + 1,
      day: effectiveDate.getDate(),
      isCustom: false,
    };
  }, [customDateStr, effectiveDate]);

  const timedOpen = useMemo(
    () =>
      calculateTimedAcupoints(
        targetDateParts.year,
        targetDateParts.month,
        targetDateParts.day,
        selectedIdx
      ),
    [targetDateParts.year, targetDateParts.month, targetDateParts.day, selectedIdx]
  );

  const openPointDrawer = (rawPoint: string) => {
    const matched = resolveLibraryAcupointName(rawPoint) || rawPoint;
    if (onOpenReference) {
      onOpenReference({ type: 'acupoint', id: matched });
    } else if (onNavigate) {
      onNavigate('acupuncture', matched);
    }
  };

  const wushuRows = [
    { type: '井穴', meaning: '所出为井 · 急救开窍', value: activeItem.wushu.jing },
    { type: '荥穴', meaning: '所溜为荥 · 清泄实热', value: activeItem.wushu.ying },
    { type: '俞穴', meaning: '所注为俞 · 体重节痛', value: activeItem.wushu.shu },
    { type: '原穴', meaning: '脏腑本经原气所聚', value: activeItem.wushu.yuan, highlight: true },
    { type: '经穴', meaning: '所行为经 · 喘咳寒热', value: activeItem.wushu.jing2 },
    { type: '合穴', meaning: '所入为合 · 逆气而泄', value: activeItem.wushu.he },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <PageHeader
        icon={Clock}
        badgeText="子午流注针法"
        badgeSubtext="纳甲法 · 灵龟八法 · 十二经纳支 · 真太阳时校正"
        title="十二时辰子午流注 · 纳甲法与灵龟八法按时开穴"
        description="实时演算日时干支，双轨呈现《针灸大成》徐氏子午流注纳甲法（含夫妻合日互用）与灵龟八法八脉交会按时开穴，并联动十二经纳支罗盘、五输穴与《难经》子母补泻大法。"
      />

      {/* Hairlined Solar Time & Custom Date Calibration Bar */}
      <div className="pb-4 mb-6 border-b border-[var(--card-border)] flex items-center justify-between flex-wrap gap-4 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span className="font-serif font-bold text-[var(--text-main)]">真太阳时与干支校准：</span>
          <span className="text-[var(--text-muted)]">
            {useSolarTime
              ? `东经 ${longitude}°（时差约 ${(longitude - 120) * 4} 分钟）`
              : '标准北京时间（东经 120°）'}
          </span>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <label className="flex items-center gap-1.5 text-[var(--text-muted)] cursor-pointer font-serif">
            <input
              type="checkbox"
              checked={useSolarTime}
              onChange={e => setUseSolarTime(e.target.checked)}
              className="border-[var(--card-border)] text-[var(--accent)] focus:ring-[var(--accent)]"
            />
            <span>真太阳时</span>
          </label>

          {useSolarTime && (
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="70"
                max="140"
                value={longitude}
                onChange={e => setLongitude(parseFloat(e.target.value) || 120)}
                className="w-16 px-2 py-1 bg-[var(--card-bg)] border border-[var(--card-border)] text-xs font-mono font-bold text-[var(--text-main)]"
              />
              <span className="text-[var(--text-muted)]">°E</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 border-l border-[var(--card-border)] pl-3">
            <Calendar className="w-3.5 h-3.5 text-[var(--text-subtle)]" />
            <input
              type="date"
              aria-label="试算日期"
              value={
                customDateStr ||
                `${targetDateParts.year}-${String(targetDateParts.month).padStart(2, '0')}-${String(targetDateParts.day).padStart(2, '0')}`
              }
              onChange={e => setCustomDateStr(e.target.value)}
              className="px-2 py-1 bg-[var(--card-bg)] border border-[var(--card-border)] text-xs font-mono text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
            />
            {targetDateParts.isCustom && (
              <button
                type="button"
                onClick={() => {
                  setCustomDateStr('');
                  setSelectedIdx(currentIdx);
                }}
                className="px-2 py-1 border border-[var(--card-border)] text-[11px] font-serif text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] transition-colors inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>回此刻</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Hairlined 12-Shichen Ribbon */}
      <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 border-t border-l border-[var(--card-border)] mb-6">
        {meridianData.map((m, idx) => {
          const isCurrent = !targetDateParts.isCustom && idx === currentIdx;
          const isSelected = idx === selectedIdx;
          const slot = timedOpen.daySchedule[idx];
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`py-2.5 px-1.5 border-r border-b border-[var(--card-border)] text-center transition-colors relative flex flex-col items-center justify-center ${
                isSelected
                  ? 'bg-[var(--accent-solid)]/[0.08] text-[var(--accent)]'
                  : 'bg-[var(--card-bg)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-main)]'
              }`}
            >
              {isCurrent && (
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-solid)] absolute top-1.5 right-1.5" title="当前当令" />
              )}
              <span className={`text-xs font-serif ${isSelected ? 'font-bold text-[var(--accent)]' : 'font-bold text-[var(--text-main)]'}`}>
                {m.shichen}
              </span>
              <span className="text-[10px] text-[var(--text-subtle)] font-mono tabular-nums mt-0.5">
                {slot.hourGanZhi}时
              </span>
              <span className="text-[11px] font-serif text-[var(--text-muted)] mt-0.5">
                {m.organ}
              </span>
              {slot.najia.isOpen && (
                <span className="text-[10px] font-serif text-[var(--jade)] mt-0.5 truncate max-w-full">
                  {slot.najia.primaryPoint}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Real-Time Timed Opening Panel: 子午流注纳甲法 + 灵龟八法 */}
      <section className="song-sheet p-5 sm:p-6 mb-8 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[var(--card-border)] pb-3.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">按时开穴</span>
            <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)]">
              子午流注纳甲法 · 灵龟八法双轨实时开穴台
            </h3>
          </div>
          <div className="flex items-center gap-2 text-xs font-serif text-[var(--text-muted)] flex-wrap">
            <span className="font-mono text-[var(--text-main)] font-bold">
              {targetDateParts.year}-{String(targetDateParts.month).padStart(2, '0')}-{String(targetDateParts.day).padStart(2, '0')}
            </span>
            <span className="text-[var(--text-subtle)]">|</span>
            <span>
              <strong className="text-[var(--text-main)]">{timedOpen.pillars.year}</strong>年{' '}
              <strong className="text-[var(--text-main)]">{timedOpen.pillars.month}</strong>月{' '}
              <strong className="text-[var(--accent)]">{timedOpen.pillars.day}</strong>日{' '}
              <strong className="text-[var(--accent)]">{timedOpen.pillars.hour}</strong>时
            </span>
            <span className="archival-tag">
              {timedOpen.linggui.isYangDay ? '阳日（除九）' : '阴日（除六）'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Left: 子午流注纳甲法 */}
          <div className="space-y-3 lg:border-r lg:border-[var(--card-border-subtle)] lg:pr-6">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-wider">
                一、徐氏子午流注纳甲法（按日干六十六穴）
              </div>
              {timedOpen.najia.isOpen ? (
                <span className="text-[11px] font-serif font-bold text-[var(--jade)] border border-[var(--jade-border)] bg-[var(--jade-solid)]/[0.06] px-2 py-0.5">
                  正开穴 · {timedOpen.najia.originDayStem}
                </span>
              ) : timedOpen.najia.isHeRiFallback ? (
                <span className="text-[11px] font-serif font-bold text-[var(--gold)] border border-[var(--gold-border)] bg-[var(--gold-solid)]/[0.06] px-2 py-0.5">
                  闭穴 · {timedOpen.najia.heRiSourceStem}
                </span>
              ) : (
                <span className="text-[11px] font-serif text-[var(--text-subtle)] border border-[var(--card-border)] px-2 py-0.5">
                  闭穴时 · 宜转灵龟八法
                </span>
              )}
            </div>

            {timedOpen.najia.primaryPoint ? (
              <div className="flex items-baseline justify-between flex-wrap gap-3 py-1">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={() => openPointDrawer(timedOpen.najia.primaryPoint!)}
                    className={`font-serif font-bold text-2xl sm:text-3xl inline-flex items-center gap-1 hover:underline ${
                      timedOpen.najia.isOpen ? 'text-[var(--accent)]' : 'text-[var(--gold)]'
                    }`}
                  >
                    <span>{timedOpen.najia.primaryPoint}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </button>
                  <span className="text-xs font-serif text-[var(--text-main)]">
                    {timedOpen.najia.primaryMeridian} · <strong>{timedOpen.najia.primaryCategory}</strong>
                  </span>
                </div>

                {timedOpen.najia.secondaryPoint && (
                  <button
                    type="button"
                    onClick={() => openPointDrawer(timedOpen.najia.secondaryPoint!)}
                    className="px-2.5 py-1 border border-[var(--jade-border)] text-xs font-serif font-bold text-[var(--jade)] hover:bg-[var(--jade-solid)] hover:text-[var(--accent-on-solid)] transition-colors inline-flex items-center gap-1"
                  >
                    <span>同开：{timedOpen.najia.secondaryPoint}</span>
                    <span className="font-normal opacity-85">({timedOpen.najia.secondaryNote})</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0" />
                  </button>
                )}
              </div>
            ) : (
              <div className="py-1 font-serif text-lg font-bold text-[var(--text-subtle)]">
                本时辰纳甲闭穴（无正开经穴）
              </div>
            )}

            <p className="text-xs text-[var(--text-muted)] leading-relaxed font-serif border-l-2 border-[var(--card-border)] pl-3">
              {timedOpen.najia.verseNote}
            </p>
          </div>

          {/* Right: 灵龟八法 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="text-xs font-serif font-bold text-[var(--text-muted)] tracking-wider">
                二、灵龟八法实时开穴（奇经八脉交会穴）
              </div>
              <span className="text-[11px] font-serif font-bold text-[var(--accent)] border border-[var(--accent-border)] bg-[var(--accent-solid)]/[0.06] px-2 py-0.5">
                {timedOpen.linggui.trigramNum} · {timedOpen.linggui.trigram}
              </span>
            </div>

            <div className="flex items-baseline justify-between flex-wrap gap-3 py-1">
              <div className="flex items-baseline gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => openPointDrawer(timedOpen.linggui.primaryPoint)}
                  className="font-serif font-bold text-2xl sm:text-3xl text-[var(--jade)] hover:text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                >
                  <span>{timedOpen.linggui.primaryPoint}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </button>
                <span className="text-xs font-serif text-[var(--text-main)]">
                  {timedOpen.linggui.meridian} · <strong>{timedOpen.linggui.extraVessel}</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={() => openPointDrawer(timedOpen.linggui.pairedPoint)}
                className="px-2.5 py-1 border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-xs font-serif font-bold text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors inline-flex items-center gap-1"
              >
                <span>客穴配伍：{timedOpen.linggui.pairedPoint}（{timedOpen.linggui.pairedVessel}）</span>
                <ArrowUpRight className="w-3 h-3 shrink-0" />
              </button>
            </div>

            <div className="text-[11px] font-mono text-[var(--text-muted)] bg-[var(--bg-surface-soft)] border border-[var(--card-border-subtle)] px-3 py-1.5 flex items-center justify-between flex-wrap gap-2">
              <span>
                日干({timedOpen.linggui.dayStemNum}) + 日支({timedOpen.linggui.dayBranchNum}) + 时干({timedOpen.linggui.hourStemNum}) + 时支({timedOpen.linggui.hourBranchNum}) = <strong className="text-[var(--text-main)]">{timedOpen.linggui.totalSum}</strong>
              </span>
              <span>
                ÷ {timedOpen.linggui.divisor} 余 <strong className="text-[var(--accent)]">{timedOpen.linggui.remainder}</strong>
              </span>
            </div>

            <p className="text-xs text-[var(--text-muted)] leading-relaxed font-serif">
              <strong className="text-[var(--text-main)]">主治合参：</strong>
              {timedOpen.linggui.indication}
              {timedOpen.linggui.fiveNote && (
                <span className="block mt-1 text-[var(--gold)]">{timedOpen.linggui.fiveNote}</span>
              )}
            </p>
          </div>
        </div>

        {/* Today's Open Hours Quick Jump Strip */}
        <div className="pt-3 border-t border-[var(--card-border-subtle)] flex items-center gap-2 flex-wrap text-xs">
          <span className="font-serif font-bold text-[var(--text-muted)] shrink-0">
            {timedOpen.pillars.day}日纳甲正开时刻：
          </span>
          {timedOpen.daySchedule
            .filter(s => s.najia.isOpen)
            .map(slot => (
              <button
                key={slot.branchIdx}
                type="button"
                onClick={() => setSelectedIdx(slot.branchIdx)}
                className={`px-2 py-0.5 border text-[11px] font-serif transition-colors ${
                  selectedIdx === slot.branchIdx
                    ? 'border-[var(--accent)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                    : 'border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                }`}
              >
                {slot.hourGanZhi}（{slot.branchName}）· {slot.najia.primaryPoint}
              </button>
            ))}
        </div>
      </section>

      {/* Main Split: Left Interactive SVG Astronomical Dial + Right Song-Edition Meridian Monograph */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Interactive SVG ShichenDial (5 cols) */}
        <aside className="lg:col-span-5 lg:border-r lg:border-[var(--card-border)] lg:pr-6 flex flex-col items-center space-y-5">
          <div className="w-full text-center border-b border-[var(--card-border-subtle)] pb-2">
            <span className="text-[11px] font-serif text-[var(--text-subtle)] tracking-[0.2em]">
              十二时辰天时流注罗盘 · 点击地支切换
            </span>
          </div>

          <ShichenDial
            now={effectiveDate}
            onNavigate={(tab, itemId) => onNavigate && onNavigate(tab, itemId)}
            onOpenReference={onOpenReference}
            selectedIndex={selectedIdx}
            onSelectIndex={setSelectedIdx}
            hideFooterLink
          />

          {selectedIdx !== currentIdx && (
            <button
              type="button"
              onClick={() => setSelectedIdx(currentIdx)}
              className="text-xs font-serif text-[var(--accent)] hover:underline"
            >
              回归此刻当令（{meridianData[currentIdx].shichen} · {meridianData[currentIdx].organ}经）
            </button>
          )}
        </aside>

        {/* Right Column: Song-Edition Meridian, Wushu & Mother-Child Sheet (7 cols) */}
        <div className="lg:col-span-7">
          <article className="song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-6">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[var(--text-subtle)] opacity-60 select-none pointer-events-none"
            >
              子午流注开穴考 · {activeItem.shichen}
            </div>

            <header className="border-b border-[var(--card-border)] pb-4 flex items-start justify-between flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="vermilion-stamp">{activeItem.shichen}当令</span>
                  <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                    {activeItem.timeRange}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] mt-2 tracking-tight leading-snug">
                  {activeItem.meridian}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('acupuncture', `meridian:${activeItem.meridian}`)}
                    className="px-3 py-1.5 bg-[var(--jade-solid)] hover:opacity-90 text-[var(--accent-on-solid)] text-xs font-serif font-bold transition-opacity flex items-center gap-1.5"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>铜人演练本经流注</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    onOpenReference
                      ? onOpenReference({ type: 'acupoint', id: primaryKeyPoint })
                      : onNavigate && onNavigate('acupuncture', primaryKeyPoint)
                  }
                  className="px-3 py-1.5 border border-[var(--accent-border)] text-xs font-serif font-bold text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] transition-colors flex items-center gap-1.5"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>要穴浮笺：{primaryKeyPoint}</span>
                </button>
              </div>
            </header>

            {/* 3-Column Hairline Attribute Strip */}
            <dl className="grid grid-cols-3 border-b border-[var(--card-border-subtle)] pb-4 text-center">
              <div>
                <dt className="text-[11px] font-serif text-[var(--text-subtle)]">脏腑归属</dt>
                <dd className="text-base font-serif font-bold text-[var(--text-main)] mt-0.5">{activeItem.organ}</dd>
              </div>
              <div className="border-x border-[var(--card-border-subtle)]">
                <dt className="text-[11px] font-serif text-[var(--text-subtle)]">阴阳属性</dt>
                <dd className="text-base font-serif font-bold text-[var(--text-main)] mt-0.5">{activeItem.yinYang}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-serif text-[var(--text-subtle)]">五行定位</dt>
                <dd className="text-base font-serif font-bold text-[var(--accent)] mt-0.5">{activeItem.element}</dd>
              </div>
            </dl>

            {/* Ni Health Tips Marginalia */}
            <section className="song-marginalia-note">
              <div className="text-xs font-bold text-[var(--accent)] flex items-center gap-2 font-serif tracking-[0.14em]">
                <span className="song-kicker-mark" aria-hidden="true" />
                <span>倪师时辰脏腑病机心悟</span>
              </div>
              <p className="text-sm sm:text-[15px] text-[var(--text-main)] font-serif">
                {activeItem.niHealthTips}
              </p>
            </section>

            {/* Wushu Points Precision Table (clickable acupoints open ReferenceDrawer) */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="font-serif font-bold text-sm text-[var(--text-main)] flex items-center gap-1.5 tracking-wider">
                  <Compass className="w-4 h-4 text-[var(--accent)]" />
                  <span>{activeItem.meridian} · 五输穴全表（井荥俞经合原）</span>
                </h4>
                <span className="text-[11px] font-serif text-[var(--text-subtle)]">带「↗」者可直开朱批浮笺</span>
              </div>
              <div className="border-y border-[var(--card-border)]">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <tbody className="divide-y divide-[var(--card-border-subtle)]">
                    {wushuRows.map((row) => {
                      const matchedName = resolveLibraryAcupointName(row.value);
                      return (
                        <tr key={row.type}>
                          <td className="py-2 font-serif font-bold text-[var(--text-muted)] w-16">{row.type}</td>
                          <td className="py-2 text-xs text-[var(--text-subtle)]">{row.meaning}</td>
                          <td className="py-2 text-right font-serif font-bold">
                            {matchedName && (onOpenReference || onNavigate) ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenReference
                                    ? onOpenReference({ type: 'acupoint', id: matchedName })
                                    : onNavigate?.('acupuncture', matchedName)
                                }
                                className={`inline-flex items-center gap-1 hover:underline transition-colors ${
                                  row.highlight ? 'text-[var(--accent)]' : 'text-[var(--jade)] hover:text-[var(--accent)]'
                                }`}
                              >
                                <span>{row.value}</span>
                                <ArrowUpRight className="w-3 h-3 shrink-0" />
                              </button>
                            ) : (
                              <span className={row.highlight ? 'text-[var(--accent)]' : 'text-[var(--text-main)]'}>
                                {row.value}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Mother-Child Tonification / Sedation */}
            <section className="space-y-3 pt-2">
              <h4 className="font-serif font-bold text-sm text-[var(--text-main)] flex items-center gap-1.5 tracking-wider">
                <Shield className="w-4 h-4 text-[var(--accent)]" />
                <span>《难经》子母补泻取穴法则（虚则补其母 · 实则泻其子）</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {(() => {
                  const motherName = resolveLibraryAcupointName(activeItem.motherChild.mother);
                  const childName = resolveLibraryAcupointName(activeItem.motherChild.child);
                  return (
                    <>
                      <div className="border-l-2 border-[var(--jade)] pl-3.5 py-1 space-y-1">
                        <span className="text-[11px] font-serif font-bold text-[var(--jade)]">【本经补穴 · 虚证用】</span>
                        <div className="text-sm sm:text-base font-serif font-bold text-[var(--text-main)]">
                          {motherName && (onOpenReference || onNavigate) ? (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenReference
                                  ? onOpenReference({ type: 'acupoint', id: motherName })
                                  : onNavigate?.('acupuncture', motherName)
                              }
                              className="text-left hover:text-[var(--jade)] hover:underline inline-flex items-center gap-1"
                            >
                              <span>{activeItem.motherChild.mother}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--jade)] shrink-0" />
                            </button>
                          ) : (
                            activeItem.motherChild.mother
                          )}
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">久病体虚、经气不足之虚证，顺经补之。</p>
                      </div>
                      <div className="border-l-2 border-[var(--accent)] pl-3.5 py-1 space-y-1">
                        <span className="text-[11px] font-serif font-bold text-[var(--accent)]">【本经泻穴 · 实证用】</span>
                        <div className="text-sm sm:text-base font-serif font-bold text-[var(--text-main)]">
                          {childName && (onOpenReference || onNavigate) ? (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenReference
                                  ? onOpenReference({ type: 'acupoint', id: childName })
                                  : onNavigate?.('acupuncture', childName)
                              }
                              className="text-left hover:text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                            >
                              <span>{activeItem.motherChild.child}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                            </button>
                          ) : (
                            activeItem.motherChild.child
                          )}
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">初病暴痛、红肿热痛之实证，逆经泻之。</p>
                      </div>
                    </>
                  );
                })()}
              </div>
            </section>
          </article>
        </div>

      </div>

    </div>
  );
};
