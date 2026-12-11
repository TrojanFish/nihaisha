import React, { useState } from 'react';
import { acupunctureData, Acupoint } from '../data/acupuncture';
import { PageHeader } from './PageHeader';
import { HumanBodyMap } from './HumanBodyMap';
import { matchPinyinQuery } from '../utils/pinyin';
import { 
  Activity, 
  Search, 
  Sparkles, 
  Flame, 
  Zap,
  Layers,
  MapPin,
  Award,
  Copy,
  Check,
  CheckCircle2
} from 'lucide-react';

const classicPairs = [
  { name: '开四关 (合谷 + 太冲)', desc: '气血阴阳大开，调畅一身气机，止剧痛、解郁结、平肝熄风。' },
  { name: '公孙 + 内关 (八脉交会)', desc: '公孙通冲脉，内关通阴维脉，治一切胃脘痛、心胸痞闷、恶心呕吐。' },
  { name: '足三里 + 三阴交 (后天之本)', desc: '健脾益胃，培补气血，调经利湿，长寿要穴。' },
  { name: '申脉 + 照海 (阴阳跷脉)', desc: '申脉通阳跷，照海通阴跷，主治失眠、嗜睡及癫痫昼夜发作。' },
  { name: '后溪 + 申脉 (通督脉阳维)', desc: '后溪通督脉，主治颈项项强、脊柱痛、癫狂。' },
  { name: '委中 + 承山 (腰背四总穴)', desc: '腰背委中求，治腰肌劳损、坐骨神经痛、小腿转筋痉挛。' },
  { name: '复溜 + 太溪 (金水相生)', desc: '复溜大补肾阳之母穴，太溪滋肾阴，肾阳衰微、水肿必用。' }
];

export const AcupunctureAtlas: React.FC = () => {
  const [selectedPoint, setSelectedPoint] = useState<Acupoint>(acupunctureData[0]);
  const [activeMeridian, setActiveMeridian] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [showBodyMap, setShowBodyMap] = useState(true);
  const [copied, setCopied] = useState(false);

  const meridians = [
    { id: 'all', name: '全部穴位 (' + acupunctureData.length + ')' },
    { id: '任脉', name: '任脉 (腹部/胸)' },
    { id: '督脉', name: '督脉 (脊背/头)' },
    { id: '足太阳膀胱经', name: '足太阳膀胱经 (腰背/腿)' },
    { id: '足阳明胃经', name: '足阳明胃经 (腹/腿前)' },
    { id: '足太阴脾经', name: '足太阴脾经 (腿内/腹)' },
    { id: '足少阴肾经', name: '足少阴肾经 (足底/踝)' },
    { id: '足少阳胆经', name: '足少阳胆经 (头/胁/腿外)' },
    { id: '足厥阴肝经', name: '足厥阴肝经 (足/腿内/胁)' },
    { id: '手太阴肺经', name: '手太阴肺经 (臂/掌)' },
    { id: '手阳明大肠经', name: '手阳明大肠经 (手/臂/面)' },
    { id: '手厥阴心包经', name: '手厥阴心包经 (心胸/臂)' },
    { id: '手少阳三焦经', name: '手少阳三焦经 (手/臂/耳)' },
    { id: '手少阴心经', name: '手少阴心经' },
    { id: '手太阳小肠经', name: '手太阳小肠经' }
  ];

  const filteredPoints = acupunctureData.filter(p => {
    if (activeMeridian !== 'all' && p.meridian !== activeMeridian) return false;
    if (query) {
      if (matchPinyinQuery(p.name, query)) return true;
      if (matchPinyinQuery(p.indications, query)) return true;
      if (matchPinyinQuery(p.location, query)) return true;
      if (matchPinyinQuery(p.meridian, query)) return true;
      if (matchPinyinQuery(p.category, query)) return true;
      return false;
    }
    return true;
  });

  const handleCopyPoint = () => {
    const text = `【穴位名称】${selectedPoint.name} (${selectedPoint.meridian})\n【定位】${selectedPoint.location}\n【主治】${selectedPoint.indications}\n【倪师心法】${selectedPoint.niNeedleMethod}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      
      <PageHeader
        icon={Activity}
        badgeText="针灸大成"
        badgeSubtext="十四经脉全量大典 · 经典对穴处方"
        title="针灸经络穴位全图鉴与急救九针图谱"
        description="系统收录十四经脉（涵盖腰部、背俞、下肢腿足、胸腹五官）核心要穴全库，支持 5 大视角交互式人体图谱、经典对穴配伍与拼音首字母秒查。"
        rightAction={
          <button
            onClick={() => setShowBodyMap(!showBodyMap)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
              showBodyMap ? 'bg-[#A6281D] text-white border-[#A6281D]' : 'bg-white text-[#6B5644] border-[#D8C6A8]'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{showBodyMap ? '收起人体图' : '展开交互人体图'}</span>
          </button>
        }
      />

      {/* Interactive Human Body Map Canvas */}
      {showBodyMap && (
        <div className="mb-8">
          <HumanBodyMap 
            selectedPoint={selectedPoint}
            onSelectPoint={(pt) => setSelectedPoint(pt)}
          />
        </div>
      )}

      {/* Classic Acupoints Pairs Banner */}
      <div className="bg-white rounded-3xl border border-[#D8C6A8] p-5 mb-8 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#A6281D]">
          <Award className="w-4 h-4" />
          <span>倪师临床最常用 · 七大经典对穴处方速查</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {classicPairs.map((p, idx) => (
            <div key={idx} className="p-3 bg-[#FBF6EB] rounded-2xl border border-[#D8C6A8] space-y-1">
              <strong className="text-xs text-[#2A2016] block font-serif">{p.name}</strong>
              <p className="text-[11px] text-[#6B5644] leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: 14 Meridian Filter & Points List (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Meridian Category Tabs */}
          <div className="flex flex-wrap gap-1.5 p-3 rounded-2xl bg-white border border-[#D8C6A8] max-h-40 overflow-y-auto">
            {meridians.map(m => (
              <button
                key={m.id}
                onClick={() => setActiveMeridian(m.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  activeMeridian === m.id
                    ? 'bg-[#A6281D] text-white shadow-xs font-bold'
                    : 'text-[#6B5644] hover:bg-[#F4EBD9]'
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#6B5644]" />
            <input
              type="text"
              placeholder="搜索穴名/拼音/主治 (如: ZSL、足三里、合谷、腰痛)..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white rounded-2xl border border-[#D8C6A8] text-xs sm:text-sm focus:outline-none focus:border-[#A6281D] shadow-2xs"
            />
          </div>

          <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {filteredPoints.map(p => {
              const isSelected = selectedPoint.name === p.name;
              return (
                <div
                  key={p.name}
                  onClick={() => setSelectedPoint(p)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-white border-[#A6281D] shadow-md ring-2 ring-[#b9382c]/20'
                      : 'bg-white/80 border-[#D8C6A8] hover:bg-white hover:border-[#A6281D]/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif font-bold text-base text-[#2A2016]">{p.name}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {p.meridian}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B5644] mt-1 line-clamp-1">{p.location}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Acupoint Detail (7 cols) */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl border border-[#D8C6A8] p-6 sm:p-8 shadow-sm space-y-6">
            
            <div className="border-b border-[#D8C6A8] pb-4 flex items-center justify-between flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="font-serif font-bold text-2xl sm:text-3xl text-[#2A2016]">{selectedPoint.name}</h3>
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs">
                    {selectedPoint.meridian}
                  </span>
                </div>
                <div className="text-xs text-[#6B5644] mt-1 font-serif">
                  穴位属性：{selectedPoint.category || '经穴'}
                </div>
              </div>

              <button
                onClick={handleCopyPoint}
                className="px-3 py-1.5 rounded-xl border border-[#D8C6A8] bg-[#FBF6EB] text-xs font-bold text-[#6B5644] hover:border-[#A6281D] hover:text-[#A6281D] flex items-center gap-1.5 transition-all shadow-2xs"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">已复制穴位</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>复制穴位卡</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#F4EBD9] border border-[#D8C6A8] space-y-1">
              <div className="text-xs font-bold text-[#6B5644] uppercase">精准解剖取穴定位</div>
              <p className="text-xs sm:text-sm text-[#2A2016] leading-relaxed font-sans">{selectedPoint.location}</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FBF6EB] border border-[#D8C6A8] space-y-1">
              <div className="text-xs font-bold text-[#6B5644] uppercase">主治病症与功效</div>
              <p className="text-xs sm:text-sm text-[#2A2016] leading-relaxed font-sans">{selectedPoint.indications}</p>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-1.5">
              <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-700" />
                倪海厦针灸临证心法与下针手法
              </div>
              <p className="text-xs sm:text-sm text-amber-950 leading-relaxed font-sans">
                {selectedPoint.niNeedleMethod}
              </p>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
