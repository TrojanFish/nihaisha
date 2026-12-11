import React from 'react';
import { X, ShieldAlert, AlertTriangle, Sparkles, CheckCircle2, Flame } from 'lucide-react';

interface HerbSafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HerbSafetyModal: React.FC<HerbSafetyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-3xl bg-white rounded-3xl border border-[#E5DCD0] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-[#E5DCD0] flex items-center justify-between bg-[#FAF7F2]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 text-[#b9382c] flex items-center justify-center font-bold border border-rose-200">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-[#2A2421]">中药配伍禁忌与安全用药知识库</h3>
              <p className="text-xs text-[#7A6E65]">十八反 · 十九畏 · 倪师纯阳大药煎服法</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-[#EAE3D6] text-[#7A6E65]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Section 1: 十八反 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-600"></span>
              <h4 className="font-serif font-bold text-base text-[#2A2421]">经典中药【十八反】歌诀与配伍禁忌</h4>
            </div>
            <div className="p-4 bg-rose-50/60 rounded-2xl border border-rose-200 text-xs sm:text-sm text-rose-950 font-serif leading-relaxed">
              本草明言十八反，半蒌贝蔹芨攻乌；<br />
              藻戟遂芫俱战草，诸参辛芍叛藜芦。
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E5DCD0] space-y-1">
                <strong className="text-[#b9382c] block">乌头 (川乌/草乌/附子) 反：</strong>
                <p className="text-[#5A4F46]">半夏、瓜蒌、贝母、白蔹、白及</p>
              </div>
              <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E5DCD0] space-y-1">
                <strong className="text-[#b9382c] block">甘草 反：</strong>
                <p className="text-[#5A4F46]">海藻、大戟、甘遂、芫花</p>
              </div>
              <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E5DCD0] space-y-1">
                <strong className="text-[#b9382c] block">藜芦 反：</strong>
                <p className="text-[#5A4F46]">人参、党参、沙参、丹参、玄参、细辛、芍药</p>
              </div>
            </div>
          </div>

          {/* Section 2: 十九畏 */}
          <div className="space-y-3 pt-2 border-t border-[#E5DCD0]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-600"></span>
              <h4 className="font-serif font-bold text-base text-[#2A2421]">经典中药【十九畏】歌诀</h4>
            </div>
            <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200 text-xs sm:text-sm text-amber-950 font-serif leading-relaxed">
              硫黄原是火中精，朴硝一见便相争。水银莫与砒霜见，狼毒最怕密陀僧。<br />
              巴豆性烈最为上，偏与牵牛不顺情。丁香莫与郁金见，牙硝难合京三棱。<br />
              川乌草乌不顺犀，人参最怕五灵脂。官桂善能调冷气，若逢石脂便相欺。
            </div>
          </div>

          {/* Section 3: 倪师纯阳有毒药物煎服心法 */}
          <div className="space-y-3 pt-2 border-t border-[#E5DCD0]">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#b9382c]" />
              <h4 className="font-serif font-bold text-base text-[#2A2421]">倪师【生附子/生乌头/生硫黄】安全煎服铁律</h4>
            </div>
            <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#E5DCD0] space-y-2 text-xs sm:text-sm text-[#5A4F46]">
              <p><strong className="text-[#2A2421]">1. 生附子另包先煎：</strong>生附子破阴实救心衰有奇效，但必须单独以棉布另包，大火煮沸后文火慢熬1~2小时，再下其他诸药。以尝之舌尖无任何麻木感为安全标准。</p>
              <p><strong className="text-[#2A2421]">2. 配伍生姜、干姜、炙甘草：</strong>甘草善解百毒，干姜生姜温胃降逆，仲景四逆汤、通脉四逆汤之配伍结构自带解毒与增效双重机制。</p>
              <p><strong className="text-[#2A2421]">3. 知常达变，中病即止：</strong>手足转温、下利止、脉起神清即为阳回之征，不可过量过汗。</p>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-[#FAF7F2] border-t border-[#E5DCD0] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#b9382c] text-white text-xs font-bold hover:bg-[#a12f24]"
          >
            我已知晓
          </button>
        </div>

      </div>
    </div>
  );
};
