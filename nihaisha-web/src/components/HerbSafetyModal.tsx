import React, { useEffect, useState, useMemo } from 'react';
import { X, ShieldAlert, Flame, CheckCircle2 } from 'lucide-react';
import { checkHerbConflicts } from '../utils/herbSafetyEngine';
import { useBodyScrollLock } from '../utils/useBodyScrollLock';

interface HerbSafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HerbSafetyModal: React.FC<HerbSafetyModalProps> = ({ isOpen, onClose }) => {
  useBodyScrollLock(isOpen);
  const [checkInput, setCheckInput] = useState<string>('生附子、法半夏、炙甘草');

  const liveConflicts = useMemo(() => {
    const herbs = checkInput
      .split(/[、,，\s+＋/]+/)
      .map(s => s.trim())
      .filter(Boolean);
    return {
      herbs,
      alerts: checkHerbConflicts(herbs),
    };
  }, [checkInput]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl song-sheet shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--card-border)] flex items-center justify-between bg-[var(--bg-surface-soft)]">
          <div className="flex items-center gap-3">
            <span className="vermilion-stamp w-9 h-9 text-xs shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)]">
                中药配伍禁忌与纯阳大药煎服铁律
              </h3>
              <p className="text-xs font-serif text-[var(--text-muted)]">十八反 · 十九畏 · 生附子先煎规范</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
            aria-label="关闭用药禁忌窗口"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Interactive Instant Pair Checker */}
          <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-serif font-bold text-[var(--accent)]">
                实时方药「十八反 / 十九畏」核验栏
              </span>
              <div className="flex items-center gap-1.5 text-[11px]">
                {['生附子、半夏', '甘草、海藻', '人参、五灵脂', '桂枝、白芍、炙甘草'].map(sample => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setCheckInput(sample)}
                    className="px-1.5 py-0.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] font-serif"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              value={checkInput}
              onChange={e => setCheckInput(e.target.value)}
              placeholder="输入多味药名（以空格或顿号隔开），即时扫描反畏冲突..."
              className="w-full px-3 py-2 bg-[var(--card-bg)] border border-[var(--card-border)] text-xs sm:text-sm font-serif text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
            />
            {liveConflicts.herbs.length >= 2 && (
              liveConflicts.alerts.length === 0 ? (
                <div className="flex items-center gap-1.5 text-xs font-serif text-[var(--jade)]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>未检出「十八反 / 十九畏」配伍禁忌冲突。</span>
                </div>
              ) : (
                <div className="space-y-2">
                  {liveConflicts.alerts.map(alert => (
                    <div
                      key={alert.id}
                      className="border-l-2 border-[var(--accent)] bg-[var(--card-bg)] pl-3 pr-2.5 py-2 text-xs font-serif space-y-1"
                    >
                      <div className="font-bold text-[var(--accent)]">
                        [{alert.category}] {alert.herbA} × {alert.herbB} · {alert.ruleLabel}
                      </div>
                      <p className="text-[var(--text-muted)] leading-relaxed">{alert.explanation}</p>
                      {alert.zhongjingException && (
                        <p className="text-[var(--jade)] leading-relaxed">{alert.zhongjingException}</p>
                      )}
                    </div>
                  ))}
                </div>
              )
            )}
          </div>

          {/* Section 1: 十八反 */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug flex items-center gap-2">
              <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">壹</span>
              <span>经典中药「十八反」歌诀与配伍禁忌</span>
            </h4>
            <div className="song-marginalia-note font-serif text-sm text-[var(--text-main)] leading-relaxed">
              本草明言十八反，半蒌贝蔹芨攻乌；
              <br />
              藻戟遂芫俱战草，诸参辛芍叛藜芦。
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[var(--card-border)] border border-[var(--card-border)] text-xs">
              <div className="p-3.5 bg-[var(--card-bg)] space-y-1">
                <strong className="font-serif text-[var(--accent)] block">乌头（川乌/草乌/附子）反：</strong>
                <p className="text-[var(--text-muted)]">半夏、瓜蒌、贝母、白蔹、白及</p>
              </div>
              <div className="p-3.5 bg-[var(--card-bg)] space-y-1">
                <strong className="font-serif text-[var(--accent)] block">甘草反：</strong>
                <p className="text-[var(--text-muted)]">海藻、大戟、甘遂、芫花</p>
              </div>
              <div className="p-3.5 bg-[var(--card-bg)] space-y-1">
                <strong className="font-serif text-[var(--accent)] block">藜芦反：</strong>
                <p className="text-[var(--text-muted)]">人参、党参、沙参、丹参、玄参、细辛、芍药</p>
              </div>
            </div>
          </div>

          {/* Section 2: 十九畏 */}
          <div className="space-y-3 pt-4 border-t border-[var(--card-border-subtle)]">
            <h4 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug flex items-center gap-2">
              <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">贰</span>
              <span>经典中药「十九畏」歌诀</span>
            </h4>
            <div className="border-l-2 border-[var(--gold)] pl-4 py-1 text-xs sm:text-sm text-[var(--text-main)] font-serif leading-relaxed">
              硫黄原是火中精，朴硝一见便相争。水银莫与砒霜见，狼毒最怕密陀僧。
              <br />
              巴豆性烈最为上，偏与牵牛不顺情。丁香莫与郁金见，牙硝难合京三棱。
              <br />
              川乌草乌不顺犀，人参最怕五灵脂。官桂善能调冷气，若逢石脂便相欺。
            </div>
          </div>

          {/* Section 3: 倪师纯阳有毒药物煎服心法 */}
          <div className="space-y-3 pt-4 border-t border-[var(--card-border-subtle)]">
            <h4 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] leading-snug flex items-center gap-2">
              <Flame className="w-4 h-4 text-[var(--accent)]" />
              <span>倪师「生附子 / 生乌头 / 生硫黄」安全煎服铁律</span>
            </h4>
            <div className="divide-y divide-[var(--card-border-subtle)] border-y border-[var(--card-border-subtle)] text-xs sm:text-sm text-[var(--text-muted)]">
              <p className="py-2.5 leading-relaxed">
                <strong className="text-[var(--text-main)] font-serif">1. 生附子另包先煎：</strong>
                生附子破阴实救心衰有奇效，必须单独以棉布另包，大火煮沸后文火慢熬 1~2 小时再下诸药，以尝之舌尖无麻木感为安全标准。
              </p>
              <p className="py-2.5 leading-relaxed">
                <strong className="text-[var(--text-main)] font-serif">2. 配伍生姜、干姜、炙甘草：</strong>
                甘草善解百毒，干姜生姜温胃降逆，仲景四逆汤、通脉四逆汤之配伍结构自带解毒与增效双重机制。
              </p>
              <p className="py-2.5 leading-relaxed">
                <strong className="text-[var(--text-main)] font-serif">3. 知常达变，中病即止：</strong>
                手足转温、下利止、脉起神清即为阳回之征，不可过量过汗。
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[var(--bg-surface-soft)] border-t border-[var(--card-border)] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-[var(--accent-solid)] text-[var(--accent-on-solid)] text-xs font-serif font-bold hover:bg-[var(--accent-hover)] transition-colors"
          >
            我已知晓
          </button>
        </div>
      </div>
    </div>
  );
};
