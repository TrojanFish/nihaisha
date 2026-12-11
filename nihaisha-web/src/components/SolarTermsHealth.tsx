import React, { useState } from 'react';
import { PageHeader } from './PageHeader';
import { Sun, Leaf, Heart, CheckCircle, AlertTriangle, ShieldCheck, Sparkles } from 'lucide-react';

interface SolarTerm {
  name: string;
  season: '春' | '夏' | '秋' | '冬';
  dateRange: string;
  organ: string;
  dietAdvice: string;
  lifestyleAdvice: string;
  niInsight: string;
}

const solarTermsData: SolarTerm[] = [
  { name: '立春', season: '春', dateRange: '2月3-5日', organ: '肝', dietAdvice: '少酸增辛，食葱豉、韭菜、豆芽', lifestyleAdvice: '早起散步，披发缓行，勿过早减衣', niInsight: '春生之始，肝气生发。阳气升发时若受寒则郁结成肝风，小柴胡汤此期最常备。' },
  { name: '雨水', season: '春', dateRange: '2月18-20日', organ: '脾/肝', dietAdvice: '山药、茯苓、大枣健脾利湿', lifestyleAdvice: '春捂防寒，特别保护膝盖脚踝', niInsight: '湿气渐起，脾土易被肝木克制。见肝之病当先实脾，茯苓四逆温中化湿。' },
  { name: '惊蛰', season: '春', dateRange: '3月5-7日', organ: '肝/胆', dietAdvice: '生梨清热润肺，蒲公英清肝', lifestyleAdvice: '防风邪中经络，避免剧烈大汗', niInsight: '万物苏醒阳气振奋，体内潜伏之郁火易发为口苦、目赤。' },
  { name: '春分', season: '春', dateRange: '3月20-22日', organ: '肝/心', dietAdvice: '膳食平衡，阴阳平补', lifestyleAdvice: '昼夜均分，顺应天时调和情志', niInsight: '阴阳平衡节点，高血压、失眠患者易波动，重在调和肝阴与心火。' },
  { name: '清明', season: '春', dateRange: '4月4-6日', organ: '脾/肺', dietAdvice: '荠菜、蒿菜，避免过食肥甘', lifestyleAdvice: '踏青吸纳生发阳气', niInsight: '木旺克土，慢性胃炎肠炎易发，小建中汤温中护脾胃。' },
  { name: '谷雨', season: '春', dateRange: '4月19-21日', organ: '脾', dietAdvice: '赤小豆、薏苡仁、茯苓除湿', lifestyleAdvice: '注意关节防潮防湿', niInsight: '春夏之交湿热渐盛，关节酸痛者当温通阳气，苓桂术甘汤化中焦饮。' },
  { name: '立夏', season: '夏', dateRange: '5月5-7日', organ: '心', dietAdvice: '莲子、麦冬、百合清心火', lifestyleAdvice: '晚睡早起，适度午休养心', niInsight: '夏火主心。心阳需旺而不浮躁，手足心热者需防心火移热小肠。' },
  { name: '小满', season: '夏', dateRange: '5月20-22日', organ: '脾/胃', dietAdvice: '苦瓜、绿豆、冬瓜清暑湿', lifestyleAdvice: '防皮肤湿疹发痒', niInsight: '湿热相搏于肌肉，麻杏薏甘汤去皮毛经络之湿。' },
  { name: '芒种', season: '夏', dateRange: '6月5-7日', organ: '心/脾', dietAdvice: '乌梅汤、西瓜皮消暑生津', lifestyleAdvice: '防中暑嗜睡，不可长开冷气', niInsight: '汗出过多必伤心阳（汗为心之液）。夏天贪冷饮空调是秋冬重病元凶。' },
  { name: '夏至', season: '夏', dateRange: '6月21-22日', organ: '心/肾', dietAdvice: '冬吃萝卜夏吃姜，生姜温中散内寒', lifestyleAdvice: '一阴初生，不可大汗淋漓', niInsight: '夏至一阴生。外热内寒，体内脾胃反虚冷，必须食生姜温胃。' },
  { name: '小暑', season: '夏', dateRange: '7月6-8日', organ: '心/小肠', dietAdvice: '绿豆薏米汤、清心茯苓饮', lifestyleAdvice: '少动多静，防心绞痛发作', niInsight: '大热蒸腾，心衰水肿患者危急时刻，真武汤温肾水以护心阳。' },
  { name: '大暑', season: '夏', dateRange: '7月22-24日', organ: '脾/胃', dietAdvice: '清暑利湿，避免冰冻饮食', lifestyleAdvice: '冬病夏治敷贴艾灸最佳时期', niInsight: '一年阳气最盛，伏阳入骨，借天时纯阳之性驱陈年痼冷阴实。' },
  { name: '立秋', season: '秋', dateRange: '8月7-9日', organ: '肺', dietAdvice: '少辛增酸，多食百合银耳生梨', lifestyleAdvice: '早睡早起，收敛神气', niInsight: '秋金当令，金克木。肝癌患者在立秋常有一关，须急固护胃气。' },
  { name: '处暑', season: '秋', dateRange: '8月22-24日', organ: '肺/脾', dietAdvice: '健脾润燥，蜂蜜、芝麻', lifestyleAdvice: '早晚添衣，防秋凉犯肺', niInsight: '暑气渐退秋燥来临，咳喘患者当防燥邪伤肺阴，麦门冬汤清养润胃肺。' },
  { name: '白露', season: '秋', dateRange: '9月7-9日', organ: '肺/肾', dietAdvice: '温润食物，银杏、莲子', lifestyleAdvice: '白露身不露，脚暖头凉', niInsight: '夜凉水汽凝露，寒从脚底生。手足冰凉者晚上必须温水泡脚。' },
  { name: '秋分', season: '秋', dateRange: '9月22-24日', organ: '肺', dietAdvice: '阴阳调和，清润甘淡', lifestyleAdvice: '调摄情志，防秋悲伤肺', niInsight: '阴阳再分，燥金肃杀之气渐浓，哮喘老慢支当备小青龙汤。' },
  { name: '寒露', season: '秋', dateRange: '10月8-9日', organ: '肾/肺', dietAdvice: '芝麻、核桃、山药滋肾润燥', lifestyleAdvice: '足部保暖，勿赤脚着凉', niInsight: '寒气逼人，金水相生。肾阳不足者易见腰痛频尿，金匮肾气丸温阳化气。' },
  { name: '霜降', season: '秋', dateRange: '10月23-24日', organ: '脾/胃/肾', dietAdvice: '柿子、栗子、羊肉温补', lifestyleAdvice: '深秋防寒，防胃痉挛胃痛', niInsight: '秋末向冬过渡，脾胃虚寒者腹痛腹满，当归生姜羊肉汤大补虚寒。' },
  { name: '立冬', season: '冬', dateRange: '11月7-8日', organ: '肾', dietAdvice: '黑芝麻、黑豆、核桃、羊肉', lifestyleAdvice: '早睡晚起，必待日光', niInsight: '冬三月闭藏。阳气伏藏于肾，不可妄泄精气，不可剧烈大汗伤阳。' },
  { name: '小雪', season: '冬', dateRange: '11月22-23日', organ: '肾', dietAdvice: '温阳散寒，适度食肉桂、羊肉', lifestyleAdvice: '防心脑血管突发中风', niInsight: '天寒地冻，血遇寒则凝。高血压冠心病患者应常备瓜蒌薤白半夏汤。' },
  { name: '大雪', season: '冬', dateRange: '12月6-8日', organ: '肾', dietAdvice: '温补命门，枸杞、肉苁蓉', lifestyleAdvice: '头颈手脚全面保暖', niInsight: '阴寒极盛，手足厥冷至膝者为四逆汤证，温补真火以御严寒。' },
  { name: '冬至', season: '冬', dateRange: '12月21-23日', organ: '肾', dietAdvice: '冬至一阳生，羊肉生姜汤大补', lifestyleAdvice: '节欲固精，静养胎阳', niInsight: '阴极阳生之大节。天地间一阳来复，最宜艾灸关元、神阙以助真火升腾。' },
  { name: '小寒', season: '冬', dateRange: '1月5-7日', organ: '肾/脾', dietAdvice: '温热软烂食物，补气血', lifestyleAdvice: '避免极寒清晨外出锻炼', niInsight: '一年极寒之季，心肺衰弱老人最难过关，大剂回阳救逆保命门。' },
  { name: '大寒', season: '冬', dateRange: '1月20-21日', organ: '肾/肝', dietAdvice: '略加辛甘，为春阳生发蓄力', lifestyleAdvice: '防寒防冻，准备迎春', niInsight: '大寒迎春，冬去春来。阴寒即将退散，阳气渐动，调和肝脾待立春。' },
];

export const SolarTermsHealth: React.FC = () => {
  const [selectedTerm, setSelectedTerm] = useState<SolarTerm>(solarTermsData[0]);
  const [selectedSeason, setSelectedSeason] = useState<string>('all');

  const filteredTerms = solarTermsData.filter(t => {
    if (selectedSeason === 'all') return true;
    return t.season === selectedSeason;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <PageHeader
        icon={Sun}
        badgeText="天人相应 · 四时调摄"
        badgeSubtext="24节气养生 · 倪氏健康六大基线"
        title="二十四节气养生要诀与倪海厦健康自测"
        description="天有二十四节气，人有十二经络与五脏六腑。顺应天时阴阳升降，结合倪海厦健康六大标准，做自己最好的上医。"
      />

      {/* Season Tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
        {[
          { id: 'all', label: '全部 24 节气' },
          { id: '春', label: '春季 (生发·养肝)' },
          { id: '夏', label: '夏季 (盛长·养心)' },
          { id: '秋', label: '秋季 (收敛·养肺)' },
          { id: '冬', label: '冬季 (闭藏·养肾)' },
        ].map(s => (
          <button
            key={s.id}
            onClick={() => setSelectedSeason(s.id)}
            className={`px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              selectedSeason === s.id
                ? 'bg-[#b9382c] text-white shadow-xs'
                : 'bg-white text-[#5A4F46] border border-[#E5DCD0] hover:border-[#b9382c]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* 24 Terms Carousel / Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mb-8">
        {filteredTerms.map((t, idx) => {
          const isSelected = selectedTerm.name === t.name;
          return (
            <div
              key={idx}
              onClick={() => setSelectedTerm(t)}
              className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                isSelected
                  ? 'bg-white border-[#b9382c] ring-2 ring-[#b9382c]/20 shadow-md'
                  : 'bg-white/80 border-[#E5DCD0] hover:bg-white hover:border-[#b9382c]/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-serif font-bold text-base text-[#2A2421]">{t.name}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                  t.season === '春' ? 'bg-emerald-100 text-emerald-800' :
                  t.season === '夏' ? 'bg-rose-100 text-rose-800' :
                  t.season === '秋' ? 'bg-amber-100 text-amber-800' :
                  'bg-blue-100 text-blue-800'
                }`}>{t.season}</span>
              </div>
              <div className="text-[11px] text-[#7A6E65] font-mono mt-1">{t.dateRange}</div>
              <div className="text-xs text-[#b9382c] font-bold mt-1">当令养：{t.organ}</div>
            </div>
          );
        })}
      </div>

      {/* Selected Term Detail Box */}
      <div className="bg-white rounded-3xl border border-[#E5DCD0] p-6 sm:p-8 shadow-sm mb-12 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#E5DCD0] pb-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-rose-50 text-[#b9382c] flex items-center justify-center font-serif font-bold text-lg border border-rose-200">
              {selectedTerm.name}
            </span>
            <div>
              <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#2A2421]">
                {selectedTerm.name} · 四时调摄指南
              </h3>
              <span className="text-xs text-[#7A6E65] font-mono">公历公推：{selectedTerm.dateRange} · 当令主脏：{selectedTerm.organ}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E5DCD0] space-y-2">
            <strong className="text-xs text-[#7A6E65] uppercase block">【饮食营养调养】</strong>
            <p className="text-sm text-[#2A2421] leading-relaxed">{selectedTerm.dietAdvice}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E5DCD0] space-y-2">
            <strong className="text-xs text-[#7A6E65] uppercase block">【起居运动防病】</strong>
            <p className="text-sm text-[#2A2421] leading-relaxed">{selectedTerm.lifestyleAdvice}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-1.5">
          <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-700" />
            倪海厦节气病机与经方心悟
          </div>
          <p className="text-xs sm:text-sm text-amber-950 leading-relaxed font-sans">
            {selectedTerm.niInsight}
          </p>
        </div>
      </div>

      {/* Ni Haisha Six Golden Health Standards Baseline */}
      <div className="bg-[#FAF7F2] rounded-3xl border border-[#E5DCD0] p-6 sm:p-10 space-y-6">
        <div className="border-b border-[#E5DCD0] pb-4">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#b9382c] text-white">
            上医治未病 · 终生自检
          </span>
          <h3 className="font-serif font-bold text-2xl text-[#2A2421] mt-2">
            倪海厦判定正常人的「六大健康金标准」
          </h3>
          <p className="text-xs sm:text-sm text-[#5A4F46] mt-1">
            倪师强调：不管西医指标如何，只要这六个标准都在，你的生命系统就处于健康常态；若有任何一项缺失，便是阳气受阻、阴实初萌的早期警报。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { num: '一', title: '一觉到天亮，无失眠夜醒', desc: '心阳充足，血能归肝。夜间1~3点（肝经）或3~5点（肺经）不无故惊醒盗汗。' },
            { num: '二', title: '胃口正常，三餐知饱饿', desc: '胃气健旺。早晨知饿、中午知饱，不暴饮暴食，饭后不胃脘胀满嘈杂。' },
            { num: '三', title: '每日清晨大便，沉入水中', desc: '大肠经当令排便。大便成形且沉入水底（说明体内毒素废料正常排出，浮起多属毒素未尽）。' },
            { num: '四', title: '小便淡清黄，日行5-7次', desc: '肾阳气化正常。夜尿0~1次，小便色淡黄清亮，排尿通畅无灼痛无泡沫。' },
            { num: '五', title: '头面额头凉，手脚常温热', desc: '心火下行小肠（掌背额温差）。额头为阳之汇宜凉，四肢末梢为阳气之所达宜温。' },
            { num: '六', title: '晨起阳反应 / 妇人经期准', desc: '男子晨起阳气生发勃然，女子月经周期28天色鲜红无黑块、经前无胀痛。' },
          ].map((item, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-white border border-[#E5DCD0] space-y-1.5 shadow-xs">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-rose-50 text-[#b9382c] font-bold text-xs flex items-center justify-center border border-rose-200">
                  {item.num}
                </span>
                <h5 className="font-serif font-bold text-sm text-[#2A2421]">{item.title}</h5>
              </div>
              <p className="text-xs text-[#5A4F46] leading-relaxed pl-8">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
