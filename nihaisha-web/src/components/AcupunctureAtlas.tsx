import React, { useState, useEffect } from 'react';
import { acupunctureData, Acupoint } from '../data/acupuncture';
import { getAcupointSafetyGuide } from '../data/acupointSafety';
import {
  getAcupointShanghanSynergy,
  resolveVerifiedFormulas,
  SIX_MERIDIAN_STYLE,
} from '../data/acupointShanghan';
import { PageHeader } from './PageHeader';
import { MobileBackBar } from './MobileBackBar';
import { BookmarkButton } from './BookmarkButton';
import { HumanBodyMap } from './HumanBodyMap';
import { AcupointPairingStudio } from './AcupointPairingStudio';
import { ReferenceTarget } from './ReferenceDrawer';
import { matchPinyinQuery } from '../utils/pinyin';
import { TabId, RecentStudyItem, recordRecentStudyItem } from '../utils/navigation';
import { 
  Activity, 
  Search, 
  MapPin,
  Award,
  Copy,
  Check,
  ChevronRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clock,
  ShieldAlert
} from 'lucide-react';

const classicPairs = [
  { name: '开四关', points: ['合谷', '太冲'], desc: '气血阴阳大开，调畅一身气机，止剧痛、解郁结、平肝熄风。' },
  { name: '八脉交会', points: ['公孙', '内关'], desc: '公孙通冲脉，内关通阴维脉，治一切胃脘痛、心胸痞闷、恶心呕吐。' },
  { name: '后天之本', points: ['足三里', '三阴交'], desc: '健脾益胃，培补气血，调经利湿，长寿要穴。' },
  { name: '阴阳跷脉', points: ['申脉', '照海'], desc: '申脉通阳跷，照海通阴跷，主治失眠、嗜睡及癫痫昼夜发作。' },
  { name: '通督脉阳维', points: ['后溪', '申脉'], desc: '后溪通督脉，主治颈项项强、脊柱痛、癫狂。' },
  { name: '腰背四总穴', points: ['委中', '承山'], desc: '腰背委中求，治腰肌劳损、坐骨神经痛、小腿转筋痉挛。' },
  { name: '金水相生', points: ['复溜', '太溪'], desc: '复溜大补肾阳之母穴，太溪滋肾阴，肾阳衰微、水肿必用。' }
];

const findPointById = (itemId?: string): Acupoint | undefined => {
  if (!itemId) return undefined;
  const normalized = itemId.replace(/穴$/, '');
  return acupunctureData.find(
    p => p.name === itemId || p.name.replace(/穴$/, '') === normalized
  );
};

interface AcupunctureAtlasProps {
  initialItemId?: string;
  onNavigate?: (tab: TabId, itemId?: string, meta?: Omit<RecentStudyItem, 'timestamp'>) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
}

const parseInitialMeridian = (itemId?: string): string => {
  if (itemId?.startsWith('meridian:')) {
    return itemId.slice('meridian:'.length);
  }
  return 'all';
};

export const AcupunctureAtlas: React.FC<AcupunctureAtlasProps> = ({
  initialItemId,
  onNavigate,
  onOpenReference,
}) => {
  const [selectedPoint, setSelectedPoint] = useState<Acupoint>(() => {
    if (initialItemId?.startsWith('meridian:')) {
      const m = initialItemId.slice('meridian:'.length);
      return acupunctureData.find((p) => p.meridian === m) || acupunctureData[0];
    }
    return findPointById(initialItemId) || acupunctureData[0];
  });
  const [activeMeridian, setActiveMeridian] = useState<string>(() =>
    parseInitialMeridian(initialItemId)
  );
  const [atlasMode, setAtlasMode] = useState<'atlas' | 'pairing'>(() =>
    initialItemId === 'pairing' ? 'pairing' : 'atlas'
  );
  const [query, setQuery] = useState('');
  const [showBodyMap, setShowBodyMap] = useState(true);
  const [showClassicPairs, setShowClassicPairs] = useState(false);
  const [activePairName, setActivePairName] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [mobilePane, setMobilePane] = useState<'list' | 'detail'>(() =>
    initialItemId && !initialItemId.startsWith('meridian:') && initialItemId !== 'pairing' ? 'detail' : 'list'
  );

  useEffect(() => {
    if (!initialItemId) return;
    if (initialItemId === 'pairing') {
      setAtlasMode('pairing');
      return;
    }
    setAtlasMode('atlas');
    if (initialItemId.startsWith('meridian:')) {
      const m = initialItemId.slice('meridian:'.length);
      setActiveMeridian(m);
      setQuery('');
      setShowBodyMap(true);
      setActivePairName(null);
      const firstInMeridian = acupunctureData.find((p) => p.meridian === m);
      if (firstInMeridian) {
        setSelectedPoint(firstInMeridian);
      }
      return;
    }
    const found = findPointById(initialItemId);
    if (found) {
      setSelectedPoint(found);
      setActiveMeridian('all');
      setQuery('');
      setMobilePane('detail');
    }
  }, [initialItemId]);

  const selectPointAndTrack = (pt: Acupoint) => {
    setSelectedPoint(pt);
    setMobilePane('detail');
    recordRecentStudyItem({
      tab: 'acupuncture',
      itemId: pt.name,
      title: `${pt.name} · ${pt.meridian}`,
      subtitle: pt.indications,
      categoryLabel: '针灸图鉴',
    });
  };

  const meridians = [
    { id: 'all', name: `全部 (${acupunctureData.length})` },
    { id: '任脉', name: '任脉' },
    { id: '督脉', name: '督脉' },
    { id: '足太阳膀胱经', name: '膀胱经' },
    { id: '足阳明胃经', name: '胃经' },
    { id: '足太阴脾经', name: '脾经' },
    { id: '足少阴肾经', name: '肾经' },
    { id: '足少阳胆经', name: '胆经' },
    { id: '足厥阴肝经', name: '肝经' },
    { id: '手太阴肺经', name: '肺经' },
    { id: '手阳明大肠经', name: '大肠经' },
    { id: '手厥阴心包经', name: '心包经' },
    { id: '手少阳三焦经', name: '三焦经' },
    { id: '手少阴心经', name: '心经' },
    { id: '手太阳小肠经', name: '小肠经' },
    { id: '经外奇穴', name: '奇穴' }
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      
      <PageHeader
        icon={Activity}
        badgeText="针灸大成"
        badgeSubtext="十四经脉要穴 · 人体交互图谱"
        title="针灸经络穴位全图鉴与急救九针"
        description="收录十四经脉核心要穴全库，支持六视角天圣铜人明堂图谱（含侧身少阳图）、经典对穴连线演示、涂蜡试针考校与拼音首字母速查。"
        rightAction={
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex border border-[var(--card-border)] bg-[var(--card-bg)] divide-x divide-[var(--card-border)]">
              <button
                type="button"
                onClick={() => setAtlasMode('atlas')}
                className={`px-3 py-1.5 text-xs font-serif font-bold whitespace-nowrap transition-colors ${
                  atlasMode === 'atlas'
                    ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                铜人寻穴图鉴
              </button>
              <button
                type="button"
                onClick={() => setAtlasMode('pairing')}
                className={`px-3 py-1.5 text-xs font-serif font-bold whitespace-nowrap transition-colors ${
                  atlasMode === 'pairing'
                    ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                五大配穴心法推演
              </button>
            </div>
            {atlasMode === 'atlas' && (
              <>
                <button
                  type="button"
                  onClick={() => setShowClassicPairs(prev => !prev)}
                  className={`px-3 py-1.5 border text-xs font-serif font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                    showClassicPairs || activePairName
                      ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--accent)]'
                      : 'bg-[var(--card-bg)] text-[var(--text-muted)] border-[var(--card-border)] hover:border-[var(--accent)]'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>七大对穴</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowBodyMap(!showBodyMap)}
                  className={`px-3 py-1.5 border text-xs font-serif font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                    showBodyMap
                      ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--accent)]'
                      : 'bg-[var(--card-bg)] text-[var(--text-muted)] border-[var(--card-border)] hover:border-[var(--accent)]'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{showBodyMap ? '收起人体图' : '展开人体图'}</span>
                </button>
              </>
            )}
          </div>
        }
      />

      {atlasMode === 'pairing' ? (
        <AcupointPairingStudio
          onSelectPointByName={ptName => {
            const found = findPointById(ptName);
            if (found) {
              setAtlasMode('atlas');
              setActiveMeridian('all');
              setQuery('');
              selectPointAndTrack(found);
            }
          }}
          onOpenReference={onOpenReference}
        />
      ) : (
        <>
      {/* Collapsible Classic Acupoints Pairs Sheet */}
      {showClassicPairs && (
        <div className="song-sheet p-5 sm:p-6 mb-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--accent)] font-serif tracking-wider border-b border-[var(--card-border-subtle)] pb-2">
            <span className="flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>倪师临床常用 · 七大经典对穴处方（点击「铜人连线」即时演示双穴气机联动）</span>
            </span>
            {activePairName && (
              <button
                type="button"
                onClick={() => setActivePairName(null)}
                className="text-[11px] text-[var(--text-muted)] hover:text-[var(--accent)] font-normal underline"
              >
                清除对穴连线
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {classicPairs.map((p, idx) => {
              const isPairActive = activePairName === p.name;
              return (
                <div
                  key={idx}
                  className={`border-t pt-2.5 space-y-1.5 transition-colors ${
                    isPairActive
                      ? 'border-t-2 border-[var(--accent)] bg-[var(--bg-surface-soft)] px-2.5 pb-2.5 -mx-2.5'
                      : 'border-[var(--card-border-subtle)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className={`text-xs font-serif ${isPairActive ? 'text-[var(--accent)]' : 'text-[var(--text-main)]'}`}>
                      {p.name}
                    </strong>
                    <div className="flex items-center gap-1">
                      {p.points.map(ptName => {
                        const found = findPointById(ptName);
                        return found ? (
                          <button
                            key={ptName}
                            type="button"
                            onClick={() => {
                              setActiveMeridian('all');
                              setQuery('');
                              setShowBodyMap(true);
                              setActivePairName(p.name);
                              selectPointAndTrack(found);
                            }}
                            className="px-1.5 py-0.5 border border-[var(--accent-border)] text-[10px] font-serif font-bold text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] transition-colors"
                          >
                            {ptName}
                          </button>
                        ) : (
                          <span key={ptName} className="text-[10px] text-[var(--text-muted)]">{ptName}</span>
                        );
                      })}
                    </div>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{p.desc}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowBodyMap(true);
                      setActivePairName(isPairActive ? null : p.name);
                    }}
                    className={`text-[11px] font-serif font-bold transition-colors ${
                      isPairActive
                        ? 'text-[var(--jade)]'
                        : 'text-[var(--accent)] hover:underline'
                    }`}
                  >
                    {isPairActive ? '✓ 铜人连线演示中' : '铜人连线演示 →'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Interactive Human Body Map Canvas */}
      {showBodyMap && (
        <div className="mb-6">
          <HumanBodyMap 
            selectedPoint={selectedPoint}
            onSelectPoint={(pt) => selectPointAndTrack(pt)}
            onOpenReference={onOpenReference}
            activeAtlasMeridian={activeMeridian}
            activePairName={activePairName}
            onSelectPairName={setActivePairName}
          />
        </div>
      )}

      {/* Hairlined Meridian Category Bar */}
      <div className={`${mobilePane === 'detail' ? 'hidden lg:flex' : 'flex'} items-center gap-5 mb-6 border-b border-[var(--card-border)] overflow-x-auto no-scrollbar`}>
        {meridians.map(m => (
          <button
            key={m.id}
            onClick={() => setActiveMeridian(m.id)}
            className={`py-2.5 text-xs sm:text-sm font-serif whitespace-nowrap transition-colors border-b-2 -mb-[1px] ${
              activeMeridian === m.id
                ? 'border-[var(--accent)] text-[var(--accent)] font-bold'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            {m.name}
          </button>
        ))}
      </div>

      {/* Mobile Back Bar */}
      {mobilePane === 'detail' && (
        <MobileBackBar
          onBack={() => setMobilePane('list')}
          backLabel={`返回穴位列表 (${filteredPoints.length})`}
          currentTitle={selectedPoint.name}
          meta={selectedPoint.meridian}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Hairlined Acupoints Ledger (5 cols) */}
        <aside className={`${mobilePane === 'detail' ? 'hidden lg:block' : 'block'} lg:col-span-5 lg:border-r lg:border-[var(--card-border)] lg:pr-6 space-y-3`}>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[var(--text-subtle)]" />
            <input
              type="text"
              placeholder="搜索穴名/拼音/主治 (如: ZSL、足三里、合谷、腰痛)..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[var(--card-bg)] border border-[var(--card-border)] text-xs sm:text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-serif text-[var(--text-subtle)] tracking-widest">
            <span>经络穴目</span>
            <span className="font-mono tabular-nums">共 {filteredPoints.length} 穴</span>
          </div>

          <div className="border-y border-[var(--card-border)] divide-y divide-[var(--card-border-subtle)] lg:max-h-[580px] lg:overflow-y-auto custom-scrollbar">
            {filteredPoints.map(p => {
              const isSelected = selectedPoint.name === p.name;
              return (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => selectPointAndTrack(p)}
                  className={`w-full text-left py-3 pr-2 transition-colors block ${
                    isSelected
                      ? 'border-l-2 border-[var(--accent)] pl-3 bg-[var(--card-bg)]'
                      : 'border-l-2 border-transparent pl-2.5 hover:bg-[var(--bg-surface-hover)]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className={`font-serif text-base ${isSelected ? 'font-bold text-[var(--accent)]' : 'font-bold text-[var(--text-main)]'}`}>
                      {p.name}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] font-serif text-[var(--jade)]">{p.meridian}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-[var(--text-subtle)] lg:hidden" />
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-1">{p.location}</p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Column: Song-Edition Acupoint Monograph (7 cols) */}
        <div className={`${mobilePane === 'list' ? 'hidden lg:block' : 'block'} lg:col-span-7 lg:sticky lg:top-[76px]`}>
          <article className="song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-6">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[var(--text-subtle)] opacity-60 select-none pointer-events-none"
            >
              针灸大成要穴考 · {selectedPoint.meridian}
            </div>

            <header className="border-b border-[var(--card-border)] pb-4 flex items-start justify-between flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="vermilion-stamp">{selectedPoint.meridian}</span>
                  <span className="text-xs text-[var(--text-muted)] font-serif">
                    属性：{selectedPoint.category || '经穴'}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] mt-2 tracking-tight leading-snug">
                  {selectedPoint.name}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {onOpenReference && (
                  <button
                    type="button"
                    onClick={() => onOpenReference({ type: 'acupoint', id: selectedPoint.name })}
                    className="px-2.5 py-1.5 border border-[var(--card-border)] hover:border-[var(--accent)] text-xs font-serif font-medium text-[var(--accent)] transition-colors whitespace-nowrap"
                  >
                    朱批浮笺
                  </button>
                )}
                <BookmarkButton
                  tab="acupuncture"
                  itemId={selectedPoint.name}
                  title={`${selectedPoint.name} · ${selectedPoint.meridian}`}
                  subtitle={selectedPoint.indications}
                  categoryLabel="针灸图鉴"
                />
                <button
                  onClick={handleCopyPoint}
                  className="px-2.5 py-1.5 border border-[var(--card-border)] text-xs font-serif font-medium text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--jade)]" />
                      <span className="text-[var(--jade)]">已复制</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>复制</span>
                    </>
                  )}
                </button>
              </div>
            </header>

            <section className="space-y-4 text-sm sm:text-[15px]">
              <div>
                <div className="text-xs font-bold text-[var(--accent)] font-serif tracking-[0.14em] mb-2">
                  【精准解剖取穴定位】
                </div>
                <p className="text-[var(--text-main)] font-serif">{selectedPoint.location}</p>
              </div>

              <div className="pt-4 border-t border-[var(--card-border-subtle)]">
                <div className="text-xs font-bold text-[var(--text-muted)] font-serif tracking-[0.14em] mb-2">
                  【主治病症与功效】
                </div>
                <p className="text-[var(--text-main)] font-serif">{selectedPoint.indications}</p>
              </div>
            </section>

            <section className="song-marginalia-note">
              <div className="text-xs font-bold text-[var(--accent)] flex items-center gap-2 font-serif tracking-[0.14em]">
                <span className="song-kicker-mark" aria-hidden="true" />
                <span>倪海厦针灸临证心法与下针手法</span>
              </div>
              <p className="text-sm sm:text-[15px] text-[var(--text-main)] font-serif">
                {selectedPoint.niNeedleMethod}
              </p>
            </section>

            {(() => {
              const shanghan = getAcupointShanghanSynergy(selectedPoint);
              const sixStyle = SIX_MERIDIAN_STYLE[shanghan.sixMeridian];
              const linkedFormulas = resolveVerifiedFormulas(shanghan.formulas);
              return (
                <section className="border-t border-[var(--card-border-subtle)] pt-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-bold text-[var(--accent)] flex items-center gap-1.5 font-serif tracking-wider">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>《伤寒论》六经辨证与经方针药合参</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className={`px-1.5 py-0.5 border text-[10px] font-serif font-bold ${sixStyle.badgeClass}`}>
                        {shanghan.sixMeridian}
                      </span>
                      {shanghan.secondaryTag && (
                        <span className="px-1.5 py-0.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-[10px] font-serif text-[var(--text-muted)]">
                          {shanghan.secondaryTag}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-[var(--text-main)] font-serif font-semibold">
                    {shanghan.syndromeTitle}
                  </p>
                  {linkedFormulas.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-serif text-[var(--text-muted)]">关联经方：</span>
                      {linkedFormulas.map(f => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            if (onOpenReference) {
                              onOpenReference({ type: 'formula', id: f.id });
                            } else if (onNavigate) {
                              onNavigate('matcher', f.id);
                            }
                          }}
                          className="px-2 py-0.5 border border-[var(--accent-border)] bg-[var(--card-bg)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] text-[11px] font-serif font-bold text-[var(--accent)] transition-colors inline-flex items-center gap-0.5"
                        >
                          <span>{f.name.replace(/\s*\(.*?\)/g, '')}</span>
                          <ArrowUpRight className="w-3 h-3 opacity-80" />
                        </button>
                      ))}
                    </div>
                  )}
                  <p className="text-[var(--text-main)] leading-relaxed font-serif">
                    <strong className="text-[var(--jade)]">辨证眼目：</strong>
                    {shanghan.jingfangTip}
                  </p>
                  <p className="text-[var(--text-muted)] leading-relaxed font-serif">
                    <strong className="text-[var(--text-main)]">针药并用批注：</strong>
                    {shanghan.synergyNote}
                  </p>
                </section>
              );
            })()}

            {(() => {
              const safety = getAcupointSafetyGuide(selectedPoint);
              return (
                <section className="border-t border-[var(--card-border-subtle)] pt-4 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[var(--accent)] flex items-center gap-1.5 font-serif tracking-wider">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>针灸操作禁忌 · {safety.cautionTitle}</span>
                    </span>
                    <span className="font-serif text-[11px] text-[var(--text-muted)]">
                      安全等级：{safety.riskLevel}
                    </span>
                  </div>
                  <p className="text-[var(--text-main)] leading-relaxed font-serif">
                    {safety.contraindications}
                  </p>
                  <p className="text-[var(--text-muted)] leading-relaxed font-serif">
                    <strong className="text-[var(--text-main)]">进针规范：</strong>
                    {safety.needleDepthRule}
                  </p>
                </section>
              );
            })()}

            {onNavigate && (
              <footer className="pt-4 border-t border-[var(--card-border-subtle)] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-serif">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('cases', `q:${selectedPoint.name.replace(/穴$/, '')}`, {
                      tab: 'cases',
                      itemId: `q:${selectedPoint.name.replace(/穴$/, '')}`,
                      title: `医案检索 · ${selectedPoint.name}`,
                      subtitle: `检索 1,257 例医案中使用「${selectedPoint.name}」针灸配穴的记录`,
                      categoryLabel: '临证医案',
                    })
                  }
                  className="inline-flex items-center gap-1 text-[var(--accent)] font-bold hover:underline"
                >
                  <span>查阅含本穴针灸医案</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('reader', 'zhenjiu', {
                      tab: 'reader',
                      itemId: 'zhenjiu',
                      title: '人纪·针灸大成',
                      subtitle: `对照精读「${selectedPoint.name}」原著针灸心法`,
                      categoryLabel: '典籍经阁',
                    })
                  }
                  className="inline-flex items-center gap-1 text-[var(--text-main)] hover:text-[var(--accent)] transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>精读《针灸大成》</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('meridian_clock')}
                  className="inline-flex items-center gap-1 text-[var(--text-main)] hover:text-[var(--accent)] transition-colors"
                >
                  <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>对照子午流注开穴</span>
                </button>
              </footer>
            )}
          </article>
        </div>

      </div>
        </>
      )}

    </div>
  );
};
