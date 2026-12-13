import React, { useMemo, useState } from 'react';
import { calculateFourPillars } from '../../utils/ziweiEngine';
import { BookOpen, X } from 'lucide-react';

interface NajiaMnemonicSheetProps {
  onClose: () => void;
  activeLowerTrigram?: string;
  activeUpperTrigram?: string;
  activeRankLabel?: string;
}

type MnemonicTab = 'najia' | 'shiyin' | 'beasts';

const NAJIA_TRIGRAM_ROWS = [
  {
    key: '天 (乾)',
    group: '阳',
    glyph: '☰',
    name: '乾',
    element: '金',
    lowerStem: '甲',
    lowerBranches: '子 · 寅 · 辰',
    upperStem: '壬',
    upperBranches: '午 · 申 · 戌',
    note: '阳顺起子',
  },
  {
    key: '雷 (震)',
    group: '阳',
    glyph: '☳',
    name: '震',
    element: '木',
    lowerStem: '庚',
    lowerBranches: '子 · 寅 · 辰',
    upperStem: '庚',
    upperBranches: '午 · 申 · 戌',
    note: '长男同乾支',
  },
  {
    key: '水 (坎)',
    group: '阳',
    glyph: '☵',
    name: '坎',
    element: '水',
    lowerStem: '戊',
    lowerBranches: '寅 · 辰 · 午',
    upperStem: '戊',
    upperBranches: '申 · 戌 · 子',
    note: '阳顺起寅',
  },
  {
    key: '山 (艮)',
    group: '阳',
    glyph: '☶',
    name: '艮',
    element: '土',
    lowerStem: '丙',
    lowerBranches: '辰 · 午 · 申',
    upperStem: '丙',
    upperBranches: '戌 · 子 · 寅',
    note: '阳顺起辰',
  },
  {
    key: '地 (坤)',
    group: '阴',
    glyph: '☷',
    name: '坤',
    element: '土',
    lowerStem: '乙',
    lowerBranches: '未 · 巳 · 卯',
    upperStem: '癸',
    upperBranches: '丑 · 亥 · 酉',
    note: '阴逆起未',
  },
  {
    key: '风 (巽)',
    group: '阴',
    glyph: '☴',
    name: '巽',
    element: '木',
    lowerStem: '辛',
    lowerBranches: '丑 · 亥 · 酉',
    upperStem: '辛',
    upperBranches: '未 · 巳 · 卯',
    note: '阴逆起丑',
  },
  {
    key: '火 (离)',
    group: '阴',
    glyph: '☲',
    name: '离',
    element: '火',
    lowerStem: '己',
    lowerBranches: '卯 · 丑 · 亥',
    upperStem: '己',
    upperBranches: '酉 · 未 · 巳',
    note: '阴逆起卯',
  },
  {
    key: '泽 (兑)',
    group: '阴',
    glyph: '☱',
    name: '兑',
    element: '金',
    lowerStem: '丁',
    lowerBranches: '巳 · 卯 · 丑',
    upperStem: '丁',
    upperBranches: '亥 · 酉 · 未',
    note: '阴逆起巳',
  },
] as const;

const SHIYING_RANK_ROWS = [
  { rank: '本宫', shi: '上爻（六）', ying: '三爻', rule: '纯卦八首，世居上爻' },
  { rank: '一世', shi: '初爻（一）', ying: '四爻', rule: '初爻变，世立初' },
  { rank: '二世', shi: '二爻（二）', ying: '五爻', rule: '再变二爻，世立二' },
  { rank: '三世', shi: '三爻（三）', ying: '上爻', rule: '再变三爻，世立三' },
  { rank: '四世', shi: '四爻（四）', ying: '初爻', rule: '入外卦变四，世立四' },
  { rank: '五世', shi: '五爻（五）', ying: '二爻', rule: '再变五爻，世立五' },
  { rank: '游魂', shi: '四爻（四）', ying: '初爻', rule: '五世后退变四爻，世归四' },
  { rank: '归魂', shi: '三爻（三）', ying: '上爻', rule: '下卦复本宫原象，世归三' },
] as const;

const SIX_RELATION_RULES = [
  { rel: '父母', rule: '生我者', meaning: '庇护、文书、长辈、方药之源' },
  { rel: '子孙', rule: '我生者', meaning: '福神、解忧、良医医药、克制官鬼' },
  { rel: '官鬼', rule: '克我者', meaning: '功名、官司、亦主病邪忧患' },
  { rel: '妻财', rule: '我克者', meaning: '财禄、饮食、物用、克父母' },
  { rel: '兄弟', rule: '同我者', meaning: '同辈、竞争、阻滞劫财' },
] as const;

const SIX_BEAST_ROWS = [
  {
    stems: ['甲', '乙'],
    stemLabel: '甲 · 乙日',
    order: ['青龙', '朱雀', '勾陈', '螣蛇', '白虎', '玄武'],
  },
  {
    stems: ['丙', '丁'],
    stemLabel: '丙 · 丁日',
    order: ['朱雀', '勾陈', '螣蛇', '白虎', '玄武', '青龙'],
  },
  {
    stems: ['戊'],
    stemLabel: '戊日',
    order: ['勾陈', '螣蛇', '白虎', '玄武', '青龙', '朱雀'],
  },
  {
    stems: ['己'],
    stemLabel: '己日',
    order: ['螣蛇', '白虎', '玄武', '青龙', '朱雀', '勾陈'],
  },
  {
    stems: ['庚', '辛'],
    stemLabel: '庚 · 辛日',
    order: ['白虎', '玄武', '青龙', '朱雀', '勾陈', '螣蛇'],
  },
  {
    stems: ['壬', '癸'],
    stemLabel: '壬 · 癸日',
    order: ['玄武', '青龙', '朱雀', '勾陈', '螣蛇', '白虎'],
  },
] as const;

const YAO_COL_LABELS = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

export const NajiaMnemonicSheet: React.FC<NajiaMnemonicSheetProps> = ({
  onClose,
  activeLowerTrigram,
  activeUpperTrigram,
  activeRankLabel,
}) => {
  const [tab, setTab] = useState<MnemonicTab>('najia');

  const todayPillars = useMemo(() => {
    const now = new Date();
    const h = now.getHours();
    const shichenIdx = h === 23 ? 0 : Math.floor((h + 1) / 2) % 12;
    return calculateFourPillars(now.getFullYear(), now.getMonth() + 1, now.getDate(), shichenIdx);
  }, []);

  const todayDayStem = todayPillars.day.charAt(0);

  return (
    <section
      aria-label="京房纳甲口诀速查折页"
      className="song-sheet border-2 border-double border-[var(--accent-border)] p-4 sm:p-6 space-y-4 song-yao-emerge"
    >
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--card-border)] pb-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <BookOpen className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <h3 className="font-serif font-bold text-sm sm:text-base text-[var(--text-main)]">
            京房纳甲案头口诀折页
          </h3>
          <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">
            今日日辰 · {todayPillars.day}
          </span>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 flex-wrap">
          <div className="inline-flex border border-[var(--card-border)] divide-x divide-[var(--card-border)] text-xs font-serif">
            {(
              [
                { id: 'najia', label: '一 · 八卦纳甲支干' },
                { id: 'shiyin', label: '二 · 寻世与六亲诀' },
                { id: 'beasts', label: '三 · 日干起六神' },
              ] as const
            ).map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3 py-1 transition-colors whitespace-nowrap ${
                  tab === item.id
                    ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                    : 'bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)] text-xs font-serif text-[var(--text-muted)] hover:text-[var(--accent)] inline-flex items-center gap-1 transition-colors"
            title="收起口诀折页"
          >
            <X className="w-3.5 h-3.5" />
            <span>收起</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Bagua Najia Stems & Branches */}
      {tab === 'najia' && (
        <div className="space-y-3">
          <p className="song-xuan-plaque px-3.5 py-2 text-xs font-serif text-[var(--text-main)] leading-relaxed">
            <span className="font-bold text-[var(--accent)] mr-1.5">【浑天甲子歌诀】</span>
            乾金甲子外壬午，坎水戊寅外戊申；艮土丙辰外丙戌，震木庚子外庚午。巽木辛丑外辛未，离火己卯外己酉；坤土乙未外癸丑，兑金丁巳外丁亥。
            <span className="text-[var(--text-subtle)] ml-1.5">（阳四卦隔位顺行，阴四卦隔位逆行）</span>
          </p>

          <div className="overflow-x-auto border border-[var(--card-border)]">
            <table className="w-full border-collapse text-xs font-serif">
              <thead>
                <tr className="bg-[var(--bg-surface-soft)] border-b border-[var(--card-border)] text-[var(--text-muted)]">
                  <th className="py-2 px-2.5 text-left font-bold">经卦</th>
                  <th className="py-2 px-2 text-center font-bold">阴阳 · 五行</th>
                  <th className="py-2 px-2.5 text-left font-bold">内卦（初 · 二 · 三爻）</th>
                  <th className="py-2 px-2.5 text-left font-bold">外卦（四 · 五 · 上爻）</th>
                  <th className="py-2 px-2.5 text-left font-bold">顺逆要诀</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--card-border-subtle)]">
                {NAJIA_TRIGRAM_ROWS.map(row => {
                  const isLower = activeLowerTrigram === row.key;
                  const isUpper = activeUpperTrigram === row.key;
                  const isActive = isLower || isUpper;
                  return (
                    <tr
                      key={row.key}
                      className={
                        isActive
                          ? 'bg-[var(--accent-light)] text-[var(--text-main)]'
                          : 'bg-[var(--card-bg)] text-[var(--text-main)]'
                      }
                    >
                      <td className="py-1.5 px-2.5 font-bold whitespace-nowrap">
                        <span className="mr-1.5">{row.glyph}</span>
                        <span>{row.name}卦</span>
                        {isLower && (
                          <span className="ml-1.5 text-[10px] text-[var(--accent)] font-bold">
                            [现下]
                          </span>
                        )}
                        {isUpper && (
                          <span className="ml-1.5 text-[10px] text-[var(--jade)] font-bold">
                            [现上]
                          </span>
                        )}
                      </td>
                      <td className="py-1.5 px-2 text-center whitespace-nowrap text-[var(--text-muted)]">
                        {row.group} · <span className="font-bold text-[var(--text-main)]">{row.element}</span>
                      </td>
                      <td className="py-1.5 px-2.5 font-mono whitespace-nowrap">
                        <span className="font-serif font-bold text-[var(--accent)] mr-1">
                          {row.lowerStem}
                        </span>
                        <span>{row.lowerBranches}</span>
                      </td>
                      <td className="py-1.5 px-2.5 font-mono whitespace-nowrap">
                        <span className="font-serif font-bold text-[var(--jade)] mr-1">
                          {row.upperStem}
                        </span>
                        <span>{row.upperBranches}</span>
                      </td>
                      <td className="py-1.5 px-2.5 text-[var(--text-muted)] whitespace-nowrap">
                        {row.note}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Eight Palaces Shi-Ying & Six Relations */}
      {tab === 'shiyin' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="song-xuan-plaque px-3 py-2 text-xs font-serif text-[var(--text-main)]">
              <span className="font-bold text-[var(--accent)] mr-1.5">【安世应诀】</span>
              八卦之首世六当，以下初爻轮上扬；游魂八卦四爻立，归魂八卦三爻详。（应爻恒与世爻隔二位）
            </div>

            <div className="overflow-x-auto border border-[var(--card-border)]">
              <table className="w-full border-collapse text-xs font-serif">
                <thead>
                  <tr className="bg-[var(--bg-surface-soft)] border-b border-[var(--card-border)] text-[var(--text-muted)]">
                    <th className="py-1.5 px-2.5 text-left font-bold">宫序</th>
                    <th className="py-1.5 px-2 text-left font-bold text-[var(--accent)]">世爻</th>
                    <th className="py-1.5 px-2 text-left font-bold text-[var(--jade)]">应爻</th>
                    <th className="py-1.5 px-2.5 text-left font-bold">变卦规律</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--card-border-subtle)]">
                  {SHIYING_RANK_ROWS.map(row => {
                    const isCurrent = activeRankLabel === row.rank;
                    return (
                      <tr
                        key={row.rank}
                        className={
                          isCurrent
                            ? 'bg-[var(--accent-light)] text-[var(--text-main)] font-bold'
                            : 'bg-[var(--card-bg)] text-[var(--text-main)]'
                        }
                      >
                        <td className="py-1.5 px-2.5 font-bold whitespace-nowrap">
                          {row.rank}
                          {isCurrent && (
                            <span className="ml-1 text-[10px] text-[var(--accent)]">[现]</span>
                          )}
                        </td>
                        <td className="py-1.5 px-2 text-[var(--accent)] font-bold whitespace-nowrap">
                          {row.shi}
                        </td>
                        <td className="py-1.5 px-2 text-[var(--jade)] font-bold whitespace-nowrap">
                          {row.ying}
                        </td>
                        <td className="py-1.5 px-2.5 text-[var(--text-muted)]">{row.rule}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2.5">
            <div className="song-xuan-plaque px-3 py-2 text-xs font-serif text-[var(--text-main)]">
              <span className="font-bold text-[var(--jade)] mr-1.5">【配六亲法】</span>
              以所归八宫之五行为「我」，与各爻地支五行论生克比和。
            </div>

            <div className="border border-[var(--card-border)] divide-y divide-[var(--card-border-subtle)] bg-[var(--card-bg)] text-xs font-serif">
              {SIX_RELATION_RULES.map(item => (
                <div key={item.rel} className="px-3 py-2 flex items-start gap-2.5">
                  <span className="font-bold text-[var(--accent)] w-9 shrink-0">{item.rel}</span>
                  <span className="font-bold text-[var(--jade)] w-12 shrink-0">{item.rule}</span>
                  <span className="text-[var(--text-muted)] leading-snug">{item.meaning}</span>
                </div>
              ))}
            </div>

            <div className="border border-[var(--card-border-subtle)] bg-[var(--bg-surface-soft)] px-3 py-2 text-[11px] font-serif text-[var(--text-muted)]">
              地支五行：亥子水 · 寅卯木 · 巳午火 · 申酉金 · 辰戌丑未土
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Six Beasts by Day Heavenly Stem */}
      {tab === 'beasts' && (
        <div className="space-y-3">
          <p className="song-xuan-plaque px-3.5 py-2 text-xs font-serif text-[var(--text-main)] leading-relaxed">
            <span className="font-bold text-[var(--jade)] mr-1.5">【安六神歌诀】</span>
            甲乙起青龙，丙丁起朱雀；戊日起勾陈，己日起螣蛇；庚辛起白虎，壬癸起玄武。
            <span className="text-[var(--text-subtle)] ml-1.5">（由初爻起，自下而上顺排至上爻）</span>
          </p>

          <div className="overflow-x-auto border border-[var(--card-border)]">
            <table className="w-full border-collapse text-xs font-serif">
              <thead>
                <tr className="bg-[var(--bg-surface-soft)] border-b border-[var(--card-border)] text-[var(--text-muted)]">
                  <th className="py-2 px-2.5 text-left font-bold">起卦日干</th>
                  {YAO_COL_LABELS.map(col => (
                    <th key={col} className="py-2 px-2 text-center font-bold">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--card-border-subtle)]">
                {SIX_BEAST_ROWS.map(row => {
                  const isToday = (row.stems as readonly string[]).includes(todayDayStem);
                  return (
                    <tr
                      key={row.stemLabel}
                      className={
                        isToday
                          ? 'bg-[var(--jade-soft)] text-[var(--text-main)] font-bold'
                          : 'bg-[var(--card-bg)] text-[var(--text-main)]'
                      }
                    >
                      <td className="py-2 px-2.5 font-bold whitespace-nowrap">
                        <span className={isToday ? 'text-[var(--jade)]' : ''}>{row.stemLabel}</span>
                        {isToday && (
                          <span className="ml-1.5 text-[10px] text-[var(--jade)]">
                            [今日·{todayPillars.day}]
                          </span>
                        )}
                      </td>
                      {row.order.map((beast, idx) => (
                        <td
                          key={idx}
                          className={`py-2 px-2 text-center whitespace-nowrap ${
                            idx === 0
                              ? isToday
                                ? 'text-[var(--jade)] font-bold'
                                : 'text-[var(--accent)] font-bold'
                              : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {beast}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
