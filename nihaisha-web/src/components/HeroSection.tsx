import React from 'react';
import { 
  BookOpen, 
  FlaskConical, 
  Compass, 
  FileText, 
  Activity, 
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Bot,
  Scale,
  Clock,
  Sun,
  Globe,
  Sparkles
} from 'lucide-react';

interface HeroSectionProps {
  onNavigate: (tabId: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate }) => {
  const stats = [
    { label: '收录典籍', val: '12部专论', desc: '人纪+天纪+扶阳+仲景心法' },
    { label: '经典经方', val: '320+首', desc: '全量剂量勘误与原方对照' },
    { label: '实战医案', val: '1,257例', desc: '佛州汉唐12列结构化真案' },
    { label: '本草穴位', val: '465药/408穴', desc: '神农本草+十四经脉透针' },
    { label: 'AI智能会诊', val: 'Agent Skill', desc: '纯前端直连·七步六经辨证' },
  ];

  return (
    <section className="relative overflow-hidden py-10 sm:py-16 bg-gradient-to-b bg-[#F4EBD9]">
      {/* Background Decorative Seals */}
      <div className="absolute top-6 right-8 text-[#A6281D]/5 font-serif text-9xl select-none pointer-events-none hidden lg:block">
        經方
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Top Tag */}
        <div className="flex items-center gap-2 mb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#A6281D]/10 text-[#A6281D] border border-[#A6281D]/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            正统中医道统 · 经方大家学术典藏
          </span>
          <span className="text-xs text-[#6B5644] hidden sm:inline">
            依东汉张仲景《伤寒杂病论》与《黄帝内经》为宗
          </span>
        </div>

        {/* Main Headline */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-[#2A2016] leading-tight tracking-tight">
              阳化气，阴成形。<br />
              <span className="text-[#A6281D]">上医治未病，万病回春在经方。</span>
            </h1>
            <p className="mt-4 sm:mt-6 text-base sm:text-lg text-[#6B5644] leading-relaxed max-w-3xl">
              本平台系统融合了开源社区前沿成果（<strong className="text-[#2A2016]">1257例结构化医案库、322首经方与258方剂量勘误、六经辨证推导决策树、经方度量衡换算、子午流注动态取穴与 经方 AI 智能研习助手</strong>）。
              全方位赋能中医经方学者与爱好者，传承纯正中医精髓。
            </p>

            {/* Quick Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
              <button
                onClick={() => onNavigate('ai_assistant')}
                className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#A6281D] hover:bg-[#8F2016] text-white font-bold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
              >
                <Bot className="w-5 h-5" />
                <span>🤖 经方 AI 智能助研</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('matcher')}
                className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white border border-[#D8C6A8] hover:border-[#A6281D] text-[#2A2016] hover:text-[#A6281D] font-medium shadow-sm hover:shadow transition-all"
              >
                <FlaskConical className="w-5 h-5 text-[#A6281D]" />
                <span>六经推导与经方反查</span>
              </button>

              <button
                onClick={() => onNavigate('cases')}
                className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#FAF8F5] border border-[#D8C6A8] hover:border-[#A6281D] text-[#2A2016] font-medium shadow-2xs transition-all"
              >
                <FileText className="w-5 h-5 text-[#A6281D]" />
                <span>1,257 例实战医案</span>
              </button>
            </div>
          </div>

          {/* Right Quote Card */}
          <div className="lg:col-span-4">
            <div className="bg-white/80 backdrop-blur rounded-3xl p-6 border border-[#E8DFD1] shadow-md relative overflow-hidden space-y-3">
              <div className="text-xs uppercase tracking-widest text-[#A6281D] font-bold">
                倪师临床心法
              </div>
              <blockquote className="font-serif text-sm sm:text-base text-[#2A2016] italic leading-relaxed">
                “西医是化学医学，见微不见著；中医是物理医学，重温度、速度、压力与时间。肚脐以下冰冷，体内的水液就凝为坚冰结为肿瘤。只要让心火下暖小肠，下焦如沸水化气升腾，人身自安。”
              </blockquote>
              <div className="pt-3 border-t border-[#E8DFD1] flex items-center justify-between text-xs text-[#6B5644]">
                <span>—— 倪海厦 汉唐中医</span>
                <span className="text-emerald-700 flex items-center gap-1 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 物理医学
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mt-12 pt-8 border-t border-[#D8C6A8]">
          {stats.map((s, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-white/70 border border-[#D8C6A8] text-center">
              <div className="text-xs text-[#6B5644]">{s.label}</div>
              <div className="text-lg sm:text-xl font-serif font-bold text-[#A6281D] mt-0.5">{s.val}</div>
              <div className="text-[11px] text-[#6B5644] mt-1">{s.desc}</div>
            </div>
          ))}
        </div>

        {/* Key Feature Entrances */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {[
            { id: 'converter', title: '经方剂量换算器', desc: '古代两/升/铢/分 ↔ 现代克数，倪师临床一两直换一钱', icon: Scale },
            { id: 'meridian_clock', title: '子午流注时辰开穴', desc: '十二时辰气血当令，五输穴子母补泻取穴指导', icon: Clock },
            { id: 'solar_terms', title: '24 节气养生与自测', desc: '四时调摄指南，结合倪海厦健康六大金标准', icon: Sun },
            { id: 'tianji_calc', title: '天纪紫微四柱排盘', desc: '输入生辰八字精准推导天纪四柱命卦与紫微命盘', icon: Compass },
          ].map(f => {
            const Icon = f.icon;
            return (
              <div
                key={f.id}
                onClick={() => onNavigate(f.id)}
                className="p-5 rounded-2xl bg-white border border-[#D8C6A8] hover:border-[#A6281D] hover:shadow-md cursor-pointer transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#A6281D] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="font-serif font-bold text-base text-[#2A2016] group-hover:text-[#A6281D] transition-colors">
                  {f.title}
                </h4>
                <p className="text-xs text-[#6B5644] mt-1 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
