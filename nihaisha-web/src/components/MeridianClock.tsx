import React, { useState, useEffect } from 'react';
import { PageHeader } from './PageHeader';
import { Clock, Sun, Moon, Sparkles, Compass, Shield, Activity, MapPin } from 'lucide-react';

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

export const MeridianClock: React.FC = () => {
  const [longitude, setLongitude] = useState<number>(120); // 默认东经120度(北京时间标准)
  const [useSolarTime, setUseSolarTime] = useState<boolean>(false);
  const [currentHour, setCurrentHour] = useState<number>(new Date().getHours());
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  // Calculate adjusted solar time hour
  const calculateEffectiveHour = () => {
    const now = new Date();
    if (!useSolarTime || longitude === 120) {
      return now.getHours();
    }
    // 经度每相差1度，时间相差4分钟
    const offsetMinutes = (longitude - 120) * 4;
    const adjustedDate = new Date(now.getTime() + offsetMinutes * 60 * 1000);
    return adjustedDate.getHours();
  };

  useEffect(() => {
    const updateTime = () => {
      const h = calculateEffectiveHour();
      setCurrentHour(h);
    };
    updateTime();
    const timer = setInterval(updateTime, 30000);
    return () => clearInterval(timer);
  }, [useSolarTime, longitude]);

  // Calculate current shichen index
  const getCurrentShichenIndex = (hour: number) => {
    if (hour >= 23 || hour < 1) return 0; // 子
    if (hour >= 1 && hour < 3) return 1;  // 丑
    if (hour >= 3 && hour < 5) return 2;  // 寅
    if (hour >= 5 && hour < 7) return 3;  // 卯
    if (hour >= 7 && hour < 9) return 4;  // 辰
    if (hour >= 9 && hour < 11) return 5; // 巳
    if (hour >= 11 && hour < 13) return 6;// 午
    if (hour >= 13 && hour < 15) return 7;// 未
    if (hour >= 15 && hour < 17) return 8;// 申
    if (hour >= 17 && hour < 19) return 9;// 酉
    if (hour >= 19 && hour < 21) return 10;// 戌
    return 11; // 亥
  };

  const currentIdx = getCurrentShichenIndex(currentHour);

  useEffect(() => {
    setSelectedIdx(currentIdx);
  }, [currentIdx]);

  const activeItem = meridianData[selectedIdx];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <PageHeader
        icon={Clock}
        badgeText="子午流注针法"
        badgeSubtext="时辰开穴 · 五输穴子母补泻 · 真太阳时校正"
        title="十二时辰子午流注动态开穴与五输穴速查"
        description="实时对应人体十二经络气血昼夜流注时刻，支持地理经度真太阳时校准，动态解析当前时辰当令脏腑、五输穴（井荥俞经合）属性规律与《针灸大成》子母补泻取穴大法。"
      />

      {/* Solar Time Correction Panel */}
      <div className="bg-white rounded-2xl border border-[#E5DCD0] p-4 mb-6 shadow-2xs flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#b9382c]" />
          <span className="text-xs font-bold text-[#2A2421]">真太阳时地理经度校准：</span>
          <span className="text-xs text-[#7A6E65]">
            {useSolarTime ? `当前按东经 ${longitude}° 计算 (时差约 ${((longitude - 120) * 4)} 分钟)` : '当前使用标准北京时间 (东经120°)'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs text-[#5A4F46] cursor-pointer">
            <input
              type="checkbox"
              checked={useSolarTime}
              onChange={e => setUseSolarTime(e.target.checked)}
              className="rounded border-[#D5C7B3] text-[#b9382c] focus:ring-[#b9382c]"
            />
            <span>启用真太阳时</span>
          </label>

          {useSolarTime && (
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min="70"
                max="140"
                value={longitude}
                onChange={e => setLongitude(parseFloat(e.target.value) || 120)}
                className="w-16 px-2 py-1 border border-[#D5C7B3] rounded-lg text-xs font-mono font-bold"
              />
              <span className="text-xs text-[#7A6E65]">°E</span>
            </div>
          )}
        </div>
      </div>

      {/* 12 Shichen Carousel Navigation */}
      <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-2 mb-8">
        {meridianData.map((m, idx) => {
          const isCurrent = idx === currentIdx;
          const isSelected = idx === selectedIdx;
          return (
            <button
              key={idx}
              onClick={() => setSelectedIdx(idx)}
              className={`p-3 rounded-2xl border text-center transition-all relative flex flex-col items-center justify-between ${
                isSelected
                  ? 'bg-white border-[#b9382c] ring-2 ring-[#b9382c]/20 shadow-md'
                  : 'bg-white/80 border-[#E5DCD0] hover:bg-white hover:border-[#b9382c]/40'
              }`}
            >
              {isCurrent && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-1.5 py-0.2 bg-[#b9382c] text-white text-[9px] font-bold rounded-full animate-pulse shadow-xs">
                  当前当令
                </span>
              )}
              <span className="text-xs font-serif font-bold text-[#2A2421]">
                {m.shichen}
              </span>
              <span className="text-[10px] text-[#7A6E65] font-mono mt-0.5">
                {m.timeRange.split(' - ')[0]}
              </span>
              <span className={`text-[11px] font-bold mt-1 px-1.5 py-0.5 rounded-md ${
                m.yinYang === '阴经' ? 'bg-rose-50 text-rose-800' : 'bg-amber-50 text-amber-800'
              }`}>
                {m.organ}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Detail Display */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Meridian & Shichen Details (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E5DCD0] pb-4">
            <div>
              <span className="text-xs font-bold text-[#7A6E65] uppercase">时辰流注当令</span>
              <h3 className="font-serif font-bold text-2xl text-[#2A2421] mt-0.5">
                {activeItem.shichen} · {activeItem.meridian}
              </h3>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono font-bold text-[#b9382c] px-3 py-1 bg-rose-50 rounded-full border border-rose-200">
                {activeItem.timeRange}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#E5DCD0]">
              <div className="text-[10px] text-[#7A6E65]">脏腑归属</div>
              <div className="text-sm font-bold text-[#2A2421] mt-0.5">{activeItem.organ}</div>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#E5DCD0]">
              <div className="text-[10px] text-[#7A6E65]">阴阳属性</div>
              <div className="text-sm font-bold text-[#2A2421] mt-0.5">{activeItem.yinYang}</div>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#E5DCD0]">
              <div className="text-[10px] text-[#7A6E65]">五行定位</div>
              <div className="text-sm font-bold text-[#2A2421] mt-0.5">{activeItem.element}</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-1.5">
            <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-700" />
              倪师时辰脏腑病机心悟
            </div>
            <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
              {activeItem.niHealthTips}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E5DCD0] space-y-2">
            <div className="text-xs font-bold text-[#7A6E65] uppercase">当令关键穴位推荐</div>
            <div className="text-sm font-bold text-[#b9382c] flex items-center gap-1.5">
              <Activity className="w-4 h-4" /> {activeItem.keyPoint}
            </div>
          </div>
        </div>

        {/* Right Column: Wushu Points & Mother-Child Rule (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Wushu Points Grid */}
          <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-8 space-y-4 shadow-sm">
            <h4 className="font-serif font-bold text-lg text-[#2A2421] flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#b9382c]" />
              {activeItem.meridian} · 五输穴全表 (井荥俞经合)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DCD0]">
                <div className="text-xs font-bold text-[#7A6E65]">井穴 (所出为井·急救)</div>
                <div className="text-base font-serif font-bold text-[#2A2421] mt-1">{activeItem.wushu.jing}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DCD0]">
                <div className="text-xs font-bold text-[#7A6E65]">荥穴 (所溜为荥·清热)</div>
                <div className="text-base font-serif font-bold text-[#2A2421] mt-1">{activeItem.wushu.ying}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DCD0]">
                <div className="text-xs font-bold text-[#7A6E65]">俞穴 (所注为俞·体重节痛)</div>
                <div className="text-base font-serif font-bold text-[#2A2421] mt-1">{activeItem.wushu.shu}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DCD0]">
                <div className="text-xs font-bold text-[#7A6E65]">原穴 (脏腑本经原气)</div>
                <div className="text-base font-serif font-bold text-[#b9382c] mt-1">{activeItem.wushu.yuan}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DCD0]">
                <div className="text-xs font-bold text-[#7A6E65]">经穴 (所行为经·喘咳寒热)</div>
                <div className="text-base font-serif font-bold text-[#2A2421] mt-1">{activeItem.wushu.jing2}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E5DCD0]">
                <div className="text-xs font-bold text-[#7A6E65]">合穴 (所入为合·逆气而泄)</div>
                <div className="text-base font-serif font-bold text-[#2A2421] mt-1">{activeItem.wushu.he}</div>
              </div>
            </div>
          </div>

          {/* Mother-Child Tonification / Sedation */}
          <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-8 space-y-4 shadow-sm">
            <h4 className="font-serif font-bold text-lg text-[#2A2421] flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#b9382c]" />
              《难经》子母补泻取穴法则（虚则补其母，实则泻其子）
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-1">
                <span className="text-xs font-bold text-emerald-800">【本经补穴·虚证用】</span>
                <div className="text-base font-serif font-bold text-emerald-950">{activeItem.motherChild.mother}</div>
                <p className="text-xs text-emerald-800">用于久病体虚、经气不足之虚证，顺经补之。</p>
              </div>
              <div className="p-4 rounded-2xl bg-rose-50/80 border border-rose-200 space-y-1">
                <span className="text-xs font-bold text-rose-800">【本经泻穴·实证用】</span>
                <div className="text-base font-serif font-bold text-rose-950">{activeItem.motherChild.child}</div>
                <p className="text-xs text-rose-800">用于初病暴痛、红肿热痛之实证，逆经泻之。</p>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
