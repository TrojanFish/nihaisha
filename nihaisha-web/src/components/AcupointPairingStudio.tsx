import React, { useMemo, useState } from 'react';
import {
  SHU_MU_PAIRS,
  YUAN_LUO_PAIRS,
  WUSHU_MERIDIANS,
  HUI_XI_PAIRS,
  SYMMETRY_EXTRA_RULES,
  deduceWuShuMotherChild,
} from '../data/acupointPairing';
import { acupunctureData } from '../data/acupuncture';
import { ReferenceTarget } from './ReferenceDrawer';
import { ArrowUpRight, Compass, Layers, Repeat, Zap, Sparkles, ClipboardPlus, Check } from 'lucide-react';
import { pinAcupointToCase } from '../utils/clinicalCaseSession';

interface AcupointPairingStudioProps {
  onSelectPointByName: (pointName: string) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
}

type PairingLawTab = 'wushu' | 'shumu' | 'yuanluo' | 'huixi' | 'symmetry';

function findAcupointId(name: string): string | null {
  const clean = name.replace(/穴$/, '').trim();
  const hit = acupunctureData.find(
    p => p.name === name || p.name.replace(/穴$/, '') === clean
  );
  return hit ? hit.name : null;
}

export const AcupointPairingStudio: React.FC<AcupointPairingStudioProps> = ({
  onSelectPointByName,
  onOpenReference,
}) => {
  const [lawTab, setLawTab] = useState<PairingLawTab>('wushu');
  const [selectedMeridian, setSelectedMeridian] = useState<string>(WUSHU_MERIDIANS[0].meridian);
  const [condition, setCondition] = useState<'deficiency' | 'excess'>('deficiency');
  const [yuanLuoHostMode, setYuanLuoHostMode] = useState<'yinHost' | 'yangHost'>('yinHost');
  const [pinnedNotice, setPinnedNotice] = useState<string | null>(null);

  const wushuResult = useMemo(
    () => deduceWuShuMotherChild(selectedMeridian, condition),
    [selectedMeridian, condition]
  );

  const handlePinWushuPoints = () => {
    const modeLabel = condition === 'deficiency' ? '虚则补母' : '实则泻子';
    pinAcupointToCase({
      name: wushuResult.primaryPoint,
      meridian: wushuResult.meridianRow.shortName,
      methodNote: `五输${modeLabel}·本经主穴`,
    });
    pinAcupointToCase({
      name: wushuResult.crossMeridianPoint,
      meridian: wushuResult.crossMeridianName,
      methodNote: `五输${modeLabel}·他经配穴`,
    });
    const key = `${selectedMeridian}-${condition}`;
    setPinnedNotice(key);
    window.setTimeout(() => setPinnedNotice(prev => (prev === key ? null : prev)), 2000);
  };

  const handleOpenPoint = (name: string) => {
    const resolved = findAcupointId(name);
    if (resolved && onOpenReference) {
      onOpenReference({ type: 'acupoint', id: resolved });
    } else if (resolved) {
      onSelectPointByName(resolved);
    }
  };

  const renderPointButton = (name: string, accentStyle?: 'accent' | 'jade' | 'default') => {
    const exists = Boolean(findAcupointId(name));
    const cls =
      accentStyle === 'accent'
        ? 'border-[var(--accent-border)] bg-[var(--accent-light)] text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)]'
        : accentStyle === 'jade'
        ? 'border-[var(--jade)] bg-[var(--jade-soft)] text-[var(--jade)] hover:bg-[var(--jade-solid)] hover:text-[var(--accent-on-solid)]'
        : 'border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)]';

    if (!exists) {
      return (
        <span
          key={name}
          className="px-2 py-0.5 border border-[var(--card-border-subtle)] bg-[var(--bg-surface-soft)] text-xs font-serif text-[var(--text-muted)]"
        >
          {name}
        </span>
      );
    }

    return (
      <button
        key={name}
        type="button"
        onClick={() => handleOpenPoint(name)}
        className={`px-2.5 py-1 border text-xs font-serif font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${cls}`}
      >
        <span>{name}</span>
        <ArrowUpRight className="w-3 h-3" />
      </button>
    );
  };

  return (
    <div className="space-y-6">
      {/* 5-Law Sub-Navigation Bar */}
      <div className="border border-[var(--card-border)] bg-[var(--card-bg)] p-2 flex flex-wrap gap-1.5">
        {(
          [
            { id: 'wushu', label: '五输穴母子补泻推演', icon: <Compass className="w-3.5 h-3.5" /> },
            { id: 'shumu', label: '俞募治疗法（12脏腑）', icon: <Layers className="w-3.5 h-3.5" /> },
            { id: 'yuanluo', label: '主客原络配穴法', icon: <Repeat className="w-3.5 h-3.5" /> },
            { id: 'huixi', label: '会郄治痛急救法', icon: <Zap className="w-3.5 h-3.5" /> },
            { id: 'symmetry', label: '对称针法与奇穴实战', icon: <Sparkles className="w-3.5 h-3.5" /> },
          ] as const
        ).map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setLawTab(tab.id)}
            className={`px-3.5 py-2 text-xs font-serif font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              lawTab === tab.id
                ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                : 'bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 1. 五输穴母子补泻推演器 */}
      {lawTab === 'wushu' && (
        <div className="space-y-6">
          <section className="song-sheet p-5 sm:p-7 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--card-border-subtle)] pb-4">
              <div>
                <h3 className="font-serif font-bold text-lg text-[var(--text-main)]">
                  五输穴「虚则补其母 · 实则泻其子」实时推演器
                </h3>
                <p className="text-xs font-serif text-[var(--text-muted)] mt-1">
                  阴经井木荥火输土经金合水，阳经井金荥水输木经火合土；择定病经与虚实，即得本经与跨经补泻要穴。
                </p>
              </div>
              <div className="inline-flex border border-[var(--card-border)] bg-[var(--bg-surface-soft)] divide-x divide-[var(--card-border)] shrink-0">
                <button
                  type="button"
                  onClick={() => setCondition('deficiency')}
                  className={`px-4 py-2 text-xs font-serif font-bold whitespace-nowrap transition-colors ${
                    condition === 'deficiency'
                      ? 'bg-[var(--jade-solid)] text-[var(--accent-on-solid)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  虚证（久病喜按 · 补母）
                </button>
                <button
                  type="button"
                  onClick={() => setCondition('excess')}
                  className={`px-4 py-2 text-xs font-serif font-bold whitespace-nowrap transition-colors ${
                    condition === 'excess'
                      ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  实证（新病拒按 · 泻子）
                </button>
              </div>
            </div>

            {/* 12 Meridians Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
              {WUSHU_MERIDIANS.map(row => {
                const active = row.meridian === selectedMeridian;
                return (
                  <button
                    key={row.meridian}
                    type="button"
                    onClick={() => setSelectedMeridian(row.meridian)}
                    className={`p-2.5 text-left transition-colors ${
                      active
                        ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                        : 'bg-[var(--card-bg)] text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    <div className="text-xs font-serif font-bold truncate">{row.shortName}</div>
                    <div
                      className={`text-[10px] font-serif mt-0.5 ${
                        active ? 'opacity-90' : 'text-[var(--text-subtle)]'
                      }`}
                    >
                      母:{row.motherPoint} · 子:{row.childPoint}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Deduction Result Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
              <div className="bg-[var(--card-bg)] p-4 space-y-2">
                <div className="text-[11px] font-serif text-[var(--text-subtle)]">
                  {wushuResult.primaryRole}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xl font-serif font-bold text-[var(--accent)]">
                    {wushuResult.primaryPoint}
                  </span>
                  {renderPointButton(
                    wushuResult.primaryPoint,
                    condition === 'deficiency' ? 'jade' : 'accent'
                  )}
                </div>
                <div className="text-xs font-serif text-[var(--text-muted)]">
                  本经五行属「{wushuResult.meridianRow.element}」（{wushuResult.meridianRow.polarity}）· 本穴：{wushuResult.meridianRow.benPoint}
                </div>
              </div>

              <div className="bg-[var(--card-bg)] p-4 space-y-2">
                <div className="text-[11px] font-serif text-[var(--text-subtle)]">
                  {wushuResult.crossRole}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xl font-serif font-bold text-[var(--jade)]">
                    {wushuResult.crossMeridianPoint}
                  </span>
                  {renderPointButton(wushuResult.crossMeridianPoint, 'jade')}
                </div>
                <div className="text-xs font-serif text-[var(--text-muted)]">
                  所涉他经：{wushuResult.crossMeridianName}
                </div>
              </div>

              <div className="bg-[var(--bg-surface-soft)] p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="text-[11px] font-serif font-bold text-[var(--accent)]">
                    迎随补泻与实操口诀
                  </div>
                  <p className="text-xs font-serif text-[var(--text-main)] leading-relaxed">
                    {wushuResult.needleGuidance}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handlePinWushuPoints}
                  className="self-start px-3 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--jade)] hover:text-[var(--jade)] text-xs font-serif font-bold text-[var(--text-main)] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  {pinnedNotice === `${selectedMeridian}-${condition}` ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--jade)]" />
                      <span className="text-[var(--jade)]">主配两穴已入案笺</span>
                    </>
                  ) : (
                    <>
                      <ClipboardPlus className="w-3.5 h-3.5 text-[var(--jade)]" />
                      <span>将主配两穴加入案笺</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Complete 12-Meridian Wu-Shu Matrix Table */}
            <div className="overflow-x-auto border border-[var(--card-border)]">
              <table className="w-full text-left border-collapse text-xs font-serif">
                <thead>
                  <tr className="bg-[var(--bg-surface-soft)] border-b border-[var(--card-border)] text-[var(--text-muted)]">
                    <th className="py-2.5 px-3 font-bold">经脉 (五行)</th>
                    <th className="py-2.5 px-3 font-bold">井</th>
                    <th className="py-2.5 px-3 font-bold">荥</th>
                    <th className="py-2.5 px-3 font-bold">输</th>
                    <th className="py-2.5 px-3 font-bold">经</th>
                    <th className="py-2.5 px-3 font-bold">合</th>
                    <th className="py-2.5 px-3 font-bold text-[var(--jade)]">母穴(补)</th>
                    <th className="py-2.5 px-3 font-bold text-[var(--accent)]">子穴(泻)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--card-border-subtle)] bg-[var(--card-bg)]">
                  {WUSHU_MERIDIANS.map(row => {
                    const isSelected = row.meridian === selectedMeridian;
                    return (
                      <tr
                        key={row.meridian}
                        onClick={() => setSelectedMeridian(row.meridian)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[var(--accent-light)]'
                            : 'hover:bg-[var(--bg-surface-hover)]'
                        }`}
                      >
                        <td className="py-2.5 px-3 font-bold text-[var(--text-main)] whitespace-nowrap">
                          {row.shortName}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text-muted)]">{row.jing}</td>
                        <td className="py-2.5 px-3 text-[var(--text-muted)]">{row.ying}</td>
                        <td className="py-2.5 px-3 text-[var(--text-muted)]">{row.shu}</td>
                        <td className="py-2.5 px-3 text-[var(--text-muted)]">{row.jingRiver}</td>
                        <td className="py-2.5 px-3 text-[var(--text-muted)]">{row.he}</td>
                        <td className="py-2.5 px-3 font-bold text-[var(--jade)]">{row.motherPoint}</td>
                        <td className="py-2.5 px-3 font-bold text-[var(--accent)]">{row.childPoint}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 2. 俞募治疗法 */}
      {lawTab === 'shumu' && (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
          {SHU_MU_PAIRS.map(pair => (
            <div key={pair.organ} className="bg-[var(--card-bg)] p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 border-b border-[var(--card-border-subtle)] pb-2">
                  <span className="font-serif font-bold text-base text-[var(--text-main)]">
                    {pair.organ}之俞募
                  </span>
                  <span className="text-[11px] font-serif text-[var(--text-subtle)]">
                    {pair.meridian}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-serif text-[var(--text-muted)]">背俞：</span>
                  {renderPointButton(pair.shuPoint, 'accent')}
                  <span className="text-[11px] font-serif text-[var(--text-muted)] ml-1">腹募：</span>
                  {renderPointButton(pair.muPoint, 'jade')}
                </div>
                <p className="text-xs font-serif text-[var(--text-main)] leading-relaxed">
                  {pair.niMethod}
                </p>
              </div>
              <div className="text-[11px] font-serif text-[var(--text-subtle)] pt-2 border-t border-[var(--card-border-subtle)]">
                主治：{pair.indications}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 3. 原络配穴法 */}
      {lawTab === 'yuanluo' && (
        <section className="song-sheet p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--card-border-subtle)] pb-4">
            <div>
              <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)]">
                十二经「主客原络配穴」互动对照表
              </h3>
              <p className="text-xs font-serif text-[var(--text-muted)] mt-1">
                先病为主取其原穴，后病为客取表里经络穴；可一键切换以阴经为主或以阳经为主。
              </p>
            </div>
            <div className="inline-flex border border-[var(--card-border)] bg-[var(--bg-surface-soft)] divide-x divide-[var(--card-border)] shrink-0">
              <button
                type="button"
                onClick={() => setYuanLuoHostMode('yinHost')}
                className={`px-3 py-1.5 text-xs font-serif font-bold whitespace-nowrap transition-colors ${
                  yuanLuoHostMode === 'yinHost'
                    ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                阴经为主（阴原 + 阳络）
              </button>
              <button
                type="button"
                onClick={() => setYuanLuoHostMode('yangHost')}
                className={`px-3 py-1.5 text-xs font-serif font-bold whitespace-nowrap transition-colors ${
                  yuanLuoHostMode === 'yangHost'
                    ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                阳经为主（阳原 + 阴络）
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
            {YUAN_LUO_PAIRS.map(pair => {
              const hostYuan = yuanLuoHostMode === 'yinHost' ? pair.yinYuan : pair.yangYuan;
              const guestLuo = yuanLuoHostMode === 'yinHost' ? pair.yangLuo : pair.yinLuo;
              const hostName = yuanLuoHostMode === 'yinHost' ? pair.yinMeridian : pair.yangMeridian;
              const guestName = yuanLuoHostMode === 'yinHost' ? pair.yangMeridian : pair.yinMeridian;

              return (
                <div key={pair.yinMeridian} className="bg-[var(--card-bg)] p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs font-serif border-b border-[var(--card-border-subtle)] pb-2">
                    <span className="font-bold text-[var(--text-main)]">
                      {pair.yinMeridian} ⇄ {pair.yangMeridian}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-serif text-[var(--text-muted)]">
                      主({hostName.slice(-3)})原穴：
                    </span>
                    {renderPointButton(hostYuan, 'accent')}
                    <span className="text-[11px] font-serif text-[var(--text-muted)] ml-1">
                      客({guestName.slice(-3)})络穴：
                    </span>
                    {renderPointButton(guestLuo, 'jade')}
                  </div>
                  <p className="text-xs font-serif text-[var(--text-muted)] leading-relaxed">
                    {pair.niNote}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. 会郄治疗法 */}
      {lawTab === 'huixi' && (
        <section className="space-y-5">
          {HUI_XI_PAIRS.map(group => (
            <div key={group.category} className="song-sheet p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--card-border-subtle)] pb-3">
                <div>
                  <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)]">
                    {group.category}
                  </h3>
                  <p className="text-xs font-serif text-[var(--text-muted)] mt-0.5">
                    {group.huiDesc}
                  </p>
                </div>
                <span className="px-2.5 py-1 border border-[var(--accent-border)] bg-[var(--accent-light)] text-xs font-serif font-bold text-[var(--accent)] shrink-0">
                  八会主穴：{group.huiPoint}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--card-border)] border border-[var(--card-border)]">
                {group.xiPoints.map(xi => (
                  <div key={xi.point} className="bg-[var(--card-bg)] p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      {renderPointButton(xi.point, 'accent')}
                      <span className="text-[11px] font-serif text-[var(--text-subtle)]">
                        {xi.meridian}
                      </span>
                    </div>
                    <p className="text-xs font-serif text-[var(--text-muted)] leading-relaxed">
                      {xi.emergencyUse}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border border-[var(--card-border-subtle)] bg-[var(--bg-surface-soft)] p-3 text-xs font-serif text-[var(--text-main)] leading-relaxed">
                <strong className="text-[var(--accent)]">倪师会郄口诀：</strong>
                {group.niComboNote}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 5. 对称针法与经外奇穴 */}
      {lawTab === 'symmetry' && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {SYMMETRY_EXTRA_RULES.map(rule => (
            <div key={rule.title} className="song-sheet p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--text-main)] border-b border-[var(--card-border-subtle)] pb-2.5">
                  {rule.title}
                </h3>
                <p className="text-xs font-serif text-[var(--text-muted)] leading-relaxed">
                  <strong className="text-[var(--text-main)]">法理：</strong>
                  {rule.principle}
                </p>
                <p className="text-xs sm:text-sm font-serif text-[var(--text-main)] leading-relaxed">
                  <strong className="text-[var(--jade)]">临床实战：</strong>
                  {rule.clinicalApplication}
                </p>
                <div className="border border-[var(--card-border-subtle)] bg-[var(--bg-surface-soft)] p-3 text-xs font-serif text-[var(--text-muted)] leading-relaxed">
                  <strong className="text-[var(--accent)]">倪师亲传：</strong>
                  {rule.niTip}
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--card-border-subtle)] flex flex-wrap gap-1.5">
                {rule.points.map(pt => renderPointButton(pt, 'default'))}
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};
