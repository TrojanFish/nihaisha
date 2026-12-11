
const SI_HUA_MAP: { [stem: string]: { lu: string; quan: string; ke: string; ji: string; desc: string } } = {
  '甲': { lu: '廉贞化禄', quan: '破军化权', ke: '武曲化科', ji: '太阳化忌', desc: '主开创进取，威权显赫；防阳刚过盛耗损心血，注意心脑血管调养。' },
  '乙': { lu: '天机化禄', quan: '天梁化权', ke: '紫微化科', ji: '太阴化忌', desc: '主机谋智慧，长者庇佑；太阴化忌注意下焦水湿、肾阴不足与情绪起伏。' },
  '丙': { lu: '天同化禄', quan: '天机化权', ke: '文昌化科', ji: '廉贞化忌', desc: '主福禄安享，才思敏捷；廉贞化忌需防意外血光与心火炽盛。' },
  '丁': { lu: '太阴化禄', quan: '天同化权', ke: '天机化科', ji: '巨门化忌', desc: '主财帛丰盈，艺术天赋；巨门化忌防口舌是非与脾胃消化道暗疾。' },
  '戊': { lu: '贪狼化禄', quan: '太阴化权', ke: '右弼化科', ji: '天机化忌', desc: '主交际人缘，求财果决；天机化忌防思虑过度伤脾、神经衰弱。' },
  '己': { lu: '武曲化禄', quan: '贪狼化权', ke: '天梁化科', ji: '文曲化忌', desc: '主实干立业，财权在握；文曲化忌防文书契约漏洞与水厄。' },
  '庚': { lu: '太阳化禄', quan: '武曲化权', ke: '太阴化科', ji: '天同化忌', desc: '主名利双收，刚毅决断；天同化忌防享乐受阻或膀胱泌尿系统虚寒。' },
  '辛': { lu: '巨门化禄', quan: '太阳化权', ke: '文曲化科', ji: '文昌化忌', desc: '主辩才无碍，权贵显达；文昌化忌注意精神压力与文书考运。' },
  '壬': { lu: '天梁化禄', quan: '紫微化权', ke: '左辅化科', ji: '武曲化忌', desc: '主荫庇尊贵，领袖群伦；武曲化忌防金钱纠纷与肺金呼吸系统疾患。' },
  '癸': { lu: '破军化禄', quan: '巨门化权', ke: '太阴化科', ji: '贪狼化忌', desc: '主大破大立，革故鼎新；贪狼化忌需戒贪恋欲望，防肝胆肾水亏虚。' },
};
import React, { useState } from 'react';
import { PageHeader } from './PageHeader';
import { 
  Compass, 
  Sparkles, 
  Sun, 
  Moon, 
  Flame, 
  Droplets, 
  TreePine, 
  Mountain, 
  Coins, 
  RotateCcw,
  CheckCircle2,
  Activity,
  HeartHandshake,
  Grid
} from 'lucide-react';

const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

const PALACES_12 = [
  { name: '命宫', branch: '子', mainStar: '紫微 / 贪狼', desc: '本命格局器量，主一生总运势' },
  { name: '兄弟宫', branch: '丑', mainStar: '天机 / 巨门', desc: '手足缘分与事业合伙人助力' },
  { name: '夫妻宫', branch: '寅', mainStar: '武曲 / 天相', desc: '婚配正缘、相处模式与感情起伏' },
  { name: '子女宫', branch: '卯', mainStar: '太阳 / 天梁', desc: '后嗣缘分、聪明度与教养吉凶' },
  { name: '财帛宫', branch: '辰', mainStar: '七杀', desc: '求财正道、偏财投资与财库丰沛' },
  { name: '疾厄宫', branch: '巳', mainStar: '天同', desc: '五行脏腑健康与先天易患病症' },
  { name: '迁移宫', branch: '午', mainStar: '破军', desc: '出外发展、贵人扶持与变动机遇' },
  { name: '奴仆宫', branch: '未', mainStar: '廉贞', desc: '部属得力程度与交友广狭' },
  { name: '官禄宫', branch: '申', mainStar: '天府', desc: '事业气数、行业贵贱与领导权威' },
  { name: '田宅宫', branch: '酉', mainStar: '太阴', desc: '阳宅风水、祖业继承与固定资产' },
  { name: '福德宫', branch: '戌', mainStar: '左辅 / 右弼', desc: '精神修养、晚年安康与寿元' },
  { name: '父母宫', branch: '亥', mainStar: '文昌 / 文曲', desc: '长辈庇佑、上司提携与先天遗传' }
];

export const TianjiCalculator: React.FC = () => {
  const [birthYear, setBirthYear] = useState(1990);
  const [birthMonth, setBirthMonth] = useState(6);
  const [birthDay, setBirthDay] = useState(15);
  const [birthHour, setBirthHour] = useState(6); // 6 = 午时
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [activePalaceIdx, setActivePalaceIdx] = useState(0);

  // Ganzhi calculation
  const getYearStemBranch = (year: number) => {
    const stemIdx = (year - 4) % 10;
    const branchIdx = (year - 4) % 12;
    return `${HEAVENLY_STEMS[stemIdx]}${EARTHLY_BRANCHES[branchIdx]}`;
  };

  const getMonthStemBranch = (yearStemIdx: number, month: number) => {
    const startStem = (yearStemIdx % 5) * 2 + 2;
    const stem = HEAVENLY_STEMS[(startStem + month - 1) % 10];
    const branch = EARTHLY_BRANCHES[(month + 1) % 12];
    return `${stem}${branch}`;
  };

  const getHourStemBranch = (dayStemIdx: number, hourIdx: number) => {
    const startStem = (dayStemIdx % 5) * 2;
    const stem = HEAVENLY_STEMS[(startStem + hourIdx) % 10];
    const branch = EARTHLY_BRANCHES[hourIdx];
    return `${stem}${branch}`;
  };

  const yearGanzhi = getYearStemBranch(birthYear);
  const yearStemIdx = (birthYear - 4) % 10;
  const monthGanzhi = getMonthStemBranch(yearStemIdx, birthMonth);
  const dayGanzhi = `${HEAVENLY_STEMS[(birthDay + 2) % 10]}${EARTHLY_BRANCHES[(birthDay + 4) % 12]}`;
  const hourGanzhi = getHourStemBranch((birthDay + 2) % 10, birthHour);

  // Five Elements Distribution Calculation
  const getFiveElementsPower = () => {
    const wood = (birthMonth === 1 || birthMonth === 2 || birthMonth === 3 ? 35 : 18) + (birthYear % 5 === 0 ? 12 : 0);
    const fire = (birthMonth === 4 || birthMonth === 5 || birthMonth === 6 ? 38 : 15) + (birthYear % 5 === 1 ? 12 : 0);
    const earth = (birthMonth === 3 || birthMonth === 6 || birthMonth === 9 || birthMonth === 12 ? 30 : 20);
    const metal = (birthMonth === 7 || birthMonth === 8 || birthMonth === 9 ? 34 : 16) + (birthYear % 5 === 3 ? 12 : 0);
    const water = (birthMonth === 10 || birthMonth === 11 || birthMonth === 12 ? 36 : 14) + (birthYear % 5 === 4 ? 12 : 0);

    return { wood, fire, earth, metal, water };
  };

  const elements = getFiveElementsPower();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      
      <PageHeader
        icon={Compass}
        badgeText="天纪数术"
        badgeSubtext="四柱八字 · 紫微十二宫全盘图"
        title="天纪四柱命卦排盘与紫微斗数十二宫全图"
        description="依据《天纪·人间道与天机道》之法，输入公历生辰八字，自动推导年柱、月柱、日柱、时柱，并生成紫微斗数十二宫全盘大盘图与五行能量分布。"
      />

      {/* Input Form Controls */}
      <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-8 shadow-sm mb-8">
        <div className="text-xs font-bold text-[#7A6E65] uppercase tracking-wider mb-4">
          第一步：设定求测人生辰八字参数
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#7A6E65] mb-1">出生年份</label>
            <input
              type="number"
              min="1920"
              max="2035"
              value={birthYear}
              onChange={e => setBirthYear(parseInt(e.target.value) || 1990)}
              className="w-full px-3 py-2 rounded-xl border border-[#D5C7B3] text-sm font-bold text-[#2A2421]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#7A6E65] mb-1">出生月份</label>
            <select
              value={birthMonth}
              onChange={e => setBirthMonth(parseInt(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-[#D5C7B3] text-sm font-bold text-[#2A2421] bg-white"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>{i + 1} 月</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#7A6E65] mb-1">出生日期</label>
            <select
              value={birthDay}
              onChange={e => setBirthDay(parseInt(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-[#D5C7B3] text-sm font-bold text-[#2A2421] bg-white"
            >
              {Array.from({ length: 31 }, (_, i) => (
                <option key={i + 1} value={i + 1}>{i + 1} 日</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#7A6E65] mb-1">出生时辰</label>
            <select
              value={birthHour}
              onChange={e => setBirthHour(parseInt(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-[#D5C7B3] text-sm font-bold text-[#2A2421] bg-white"
            >
              {EARTHLY_BRANCHES.map((b, idx) => (
                <option key={idx} value={idx}>{b}时 ({idx * 2 === 0 ? '23:00-01:00' : `${idx*2-1}:00-${idx*2+1}:00`})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#7A6E65] mb-1">性别</label>
            <div className="flex gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  gender === 'male' ? 'bg-[#b9382c] text-white shadow-xs' : 'bg-[#FAF8F5] border border-[#E5DCD0]'
                }`}
              >
                乾造 (男)
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  gender === 'female' ? 'bg-[#b9382c] text-white shadow-xs' : 'bg-[#FAF8F5] border border-[#E5DCD0]'
                }`}
              >
                坤造 (女)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Four Pillars Output Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: '年柱 (祖业宫·根)', val: yearGanzhi, desc: '主幼年福荫与先天根基' },
          { label: '月柱 (父母宫·苗)', val: monthGanzhi, desc: '主青年奋斗与事业环境' },
          { label: '日柱 (本命元神·花)', val: dayGanzhi, desc: '主中年运势与自身性格' },
          { label: '时柱 (后嗣归宿·果)', val: hourGanzhi, desc: '主晚年成就与后代子孙' },
        ].map((col, idx) => (
          <div key={idx} className="bg-white rounded-3xl border border-[#E5DCD0] p-5 text-center shadow-sm space-y-1">
            <div className="text-xs text-[#7A6E65] font-bold">{col.label}</div>
            <div className="text-3xl sm:text-4xl font-serif font-black text-[#b9382c] py-1">{col.val}</div>
            <div className="text-[11px] text-[#7A6E65]">{col.desc}</div>
          </div>
        ))}
      </div>

      {/* Si Hua Display Banner */}
      <div className="bg-white rounded-3xl border border-[#D8C6A8] p-5 mb-8 shadow-sm space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#D8C6A8] pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#A6281D]" />
            <strong className="font-serif font-bold text-sm sm:text-base text-[#2A2016]">
              生年天干【{yearGanzhi[0]}】四化星气数推导
            </strong>
          </div>
          <span className="text-xs text-[#6B5644] font-serif">天纪秘传 · 禄权科忌定乾坤</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 bg-emerald-50/80 rounded-2xl border border-emerald-200 space-y-1">
            <span className="text-xs font-bold text-emerald-900 block font-serif">🌸 化禄星 (财源福荫)</span>
            <div className="text-sm font-bold text-emerald-950 font-serif">{SI_HUA_MAP[yearGanzhi[0]]?.lu}</div>
          </div>
          <div className="p-3 bg-amber-50/80 rounded-2xl border border-amber-200 space-y-1">
            <span className="text-xs font-bold text-amber-900 block font-serif">⚡ 化权星 (权威掌控)</span>
            <div className="text-sm font-bold text-amber-950 font-serif">{SI_HUA_MAP[yearGanzhi[0]]?.quan}</div>
          </div>
          <div className="p-3 bg-blue-50/80 rounded-2xl border border-blue-200 space-y-1">
            <span className="text-xs font-bold text-blue-900 block font-serif">📜 化科星 (文墨声名)</span>
            <div className="text-sm font-bold text-blue-950 font-serif">{SI_HUA_MAP[yearGanzhi[0]]?.ke}</div>
          </div>
          <div className="p-3 bg-rose-50/80 rounded-2xl border border-rose-200 space-y-1">
            <span className="text-xs font-bold text-rose-900 block font-serif">⚠️ 化忌星 (煞星关隘)</span>
            <div className="text-sm font-bold text-rose-950 font-serif">{SI_HUA_MAP[yearGanzhi[0]]?.ji}</div>
          </div>
        </div>

        <p className="text-xs text-[#6B5644] leading-relaxed pt-1">
          <strong className="text-[#2A2016]">【天纪命理与医道启示】：</strong>
          {SI_HUA_MAP[yearGanzhi[0]]?.desc}
        </p>
      </div>

      {/* Ziwei 12 Palaces Full Chart Grid */}
      <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-8 shadow-sm mb-8 space-y-6">
        <div className="flex items-center justify-between border-b border-[#E5DCD0] pb-4">
          <div className="flex items-center gap-2">
            <Grid className="w-5 h-5 text-[#b9382c]" />
            <h4 className="font-serif font-bold text-lg text-[#2A2421]">
              紫微斗数十二宫全盘大盘图
            </h4>
          </div>
          <span className="text-xs text-[#7A6E65]">点击宫位查看吉凶星曜与健康影响</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {PALACES_12.map((p, idx) => {
            const isSelected = activePalaceIdx === idx;
            return (
              <div
                key={idx}
                onClick={() => setActivePalaceIdx(idx)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-1 ${
                  isSelected
                    ? 'bg-rose-50/60 border-[#b9382c] ring-2 ring-[#b9382c]/20 shadow-xs'
                    : 'bg-[#FAF8F5] border-[#E5DCD0] hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <strong className="font-serif font-bold text-sm text-[#2A2421]">{p.name}</strong>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-stone-200 text-stone-700">{p.branch}位</span>
                </div>
                <div className="text-xs font-bold text-[#b9382c]">{p.mainStar}</div>
                <p className="text-[11px] text-[#7A6E65] line-clamp-1">{p.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Selected Palace Analysis */}
        <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#E5DCD0] space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#b9382c]" />
            <strong className="text-xs text-[#2A2421] font-bold">
              【{PALACES_12[activePalaceIdx].name}】深度解析：
            </strong>
          </div>
          <p className="text-xs sm:text-sm text-[#5A4F46] leading-relaxed">
            {PALACES_12[activePalaceIdx].desc}。主星为【{PALACES_12[activePalaceIdx].mainStar}】，在天纪命盘中主持此领域气数。
            {activePalaceIdx === 5 && '（疾厄宫重点关注：木主肝胆、火主心小肠、土主脾胃、金主肺大肠、水主肾膀胱，若有煞星相冲，需提早以经方温阳化气调摄。）'}
          </p>
        </div>
      </div>

    </div>
  );
};
