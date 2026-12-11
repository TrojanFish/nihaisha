import React, { useState } from 'react';
import { fengshuiPalaces, PalaceZone } from '../data/fengshui';
import { PageHeader } from './PageHeader';
import { 
  Compass, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2,
  RotateCw,
  ShieldAlert,
  Home
} from 'lucide-react';

const COMMON_FENGSHUI_TABOOS = [
  {
    title: '火烧天门 (西北乾位设厨房)',
    hazard: '西北为乾卦代表男主人与父亲。厨房火气克乾金，极易引发男主人高血压、脑中风或事业破败。',
    cure: '调整炉灶方位，以黄色/土色系石材陶器泄火生金，加强通风。'
  },
  {
    title: '坤水破败 (西南坤位设厕所/下水)',
    hazard: '西南为坤卦代表母亲与女主人。污秽水汽滞留坤位易致女主人妇科重疾、胃癌或抑郁。',
    cure: '厕所保持干燥常开排气，置放天然大颗黄水晶或粗盐吸湿净化。'
  },
  {
    title: '穿堂煞 (大门直通阳台/后门)',
    hazard: '气流直进直出，财气不能在明堂汇聚，主财来财去不聚财。',
    cure: '设置玄关、实木屏风或置放大型阔叶绿植阻断对流。'
  },
  {
    title: '横梁压顶 (床头/沙发/书桌正上方)',
    hazard: '重力场下压导致气场紊乱，对应部位易见偏头痛、失眠多梦或颈椎病。',
    cure: '移开床位；或以平整吊顶将横梁包裹隐藏化解下压之势。'
  }
];

export const FengShuiCompass: React.FC = () => {
  const [selectedPalace, setSelectedPalace] = useState<PalaceZone>(fengshuiPalaces[0]);
  const [doorOrientation, setDoorOrientation] = useState<string>('south'); // 坐北朝南默认

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      
      <PageHeader
        icon={Compass}
        badgeText="天纪地脉"
        badgeSubtext="阳宅九宫风水 · 房屋朝向立极"
        title="阳宅九宫风水罗盘与家庭健康布局"
        description="以《天纪·地脉道》九宫八卦方位立极，结合房屋坐向动态立极，深度解析西北乾位、西南坤位等对家人身心健康与运势的影响。"
      />

      {/* Door Orientation Selector */}
      <div className="bg-white rounded-2xl border border-[#E5DCD0] p-4 mb-6 shadow-2xs flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <Home className="w-4 h-4 text-[#b9382c]" />
          <span className="text-xs font-bold text-[#2A2421]">房屋大门坐向立极：</span>
          <span className="text-xs text-[#7A6E65]">
            {doorOrientation === 'south' ? '坐北朝南 (坎宅·标准格局)' :
             doorOrientation === 'north' ? '坐南朝北 (离宅)' :
             doorOrientation === 'east' ? '坐西朝东 (兑宅)' : '坐东朝西 (震宅)'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'south', label: '坐北朝南 (大门向南)' },
            { id: 'north', label: '坐南朝北 (大门向北)' },
            { id: 'west', label: '坐东朝西 (大门向西)' },
            { id: 'east', label: '坐西朝东 (大门向东)' },
          ].map(opt => (
            <button
              key={opt.id}
              onClick={() => setDoorOrientation(opt.id)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                doorOrientation === opt.id
                  ? 'bg-[#b9382c] text-white shadow-xs'
                  : 'bg-[#FAF8F5] text-[#5A4F46] border border-[#E5DCD0] hover:border-[#b9382c]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
        
        {/* Left Column: 9-Palace Grid (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="text-xs font-bold text-[#7A6E65] px-1 uppercase tracking-wider">
            点击九宫方位查看吉凶布局
          </div>

          <div className="grid grid-cols-3 gap-2.5 bg-white p-4 rounded-3xl border border-[#E5DCD0] shadow-sm">
            {fengshuiPalaces.map(palace => {
              const isSelected = selectedPalace.direction === palace.direction;
              return (
                <button
                  key={palace.direction}
                  onClick={() => setSelectedPalace(palace)}
                  className={`aspect-square p-2.5 rounded-2xl border flex flex-col items-center justify-center transition-all ${
                    isSelected
                      ? 'bg-[#b9382c] text-white border-[#b9382c] shadow-md font-bold scale-105'
                      : 'bg-[#FAF7F2] text-[#4A3F36] border-[#E5DCD0] hover:border-[#b9382c]'
                  }`}
                >
                  <span className="text-sm font-serif font-bold">{palace.direction}</span>
                  <span className="text-[11px] opacity-80 mt-0.5">{palace.trigram}</span>
                  <span className="text-[9px] opacity-70 mt-1">{palace.member}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Palace Detail (7 cols) */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-8 shadow-sm space-y-6">
            
            <div className="border-b border-[#E5DCD0] pb-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="font-serif font-bold text-2xl text-[#2A2421]">{selectedPalace.direction} · {selectedPalace.trigram}</h3>
                  <span className="px-3 py-1 rounded-full bg-rose-50 text-[#b9382c] font-bold text-xs border border-rose-200">
                    代表家庭成员：{selectedPalace.member}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-1">
              <strong className="text-xs text-emerald-900 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                【大吉吉相布局】
              </strong>
              <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed font-sans">{selectedPalace.masterBedImpact}</p>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50/80 border border-rose-200 space-y-1">
              <strong className="text-xs text-rose-900 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-700" />
                【凶煞与化解指引】
              </strong>
              <p className="text-xs sm:text-sm text-rose-950 leading-relaxed font-sans">{selectedPalace.kitchenImpact + " " + selectedPalace.toiletImpact}</p>
            </div>

          </div>
        </div>

      </div>

      {/* Common Fengshui Taboos Cards */}
      <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-8 shadow-sm space-y-4">
        <h4 className="font-serif font-bold text-lg text-[#2A2421] flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-[#b9382c]" />
          倪师阳宅地脉道 · 四大常见凶局与破煞心法
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {COMMON_FENGSHUI_TABOOS.map((item, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E5DCD0] space-y-2">
              <strong className="text-sm font-serif text-[#b9382c] block">{item.title}</strong>
              <p className="text-xs text-[#5A4F46] leading-relaxed"><strong className="text-[#2A2421]">危害：</strong>{item.hazard}</p>
              <p className="text-xs text-emerald-800 leading-relaxed"><strong className="text-emerald-950">化解：</strong>{item.cure}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
