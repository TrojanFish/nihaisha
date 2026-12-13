import React, { useState, useMemo, useEffect } from 'react';
import {
  fengshuiPalaces,
  PalaceZone,
  HouseOrientationId,
  getBazhaiStarForPalace,
  calculateMingGua,
  TIANJI_FAMILY_ROLES,
} from '../data/fengshui';
import { PageHeader } from './PageHeader';
import { TabId } from '../utils/navigation';
import {
  Compass,
  ShieldAlert,
  Home,
  Sparkles,
  CheckCircle2,
  XCircle,
  UserCheck,
  LayoutGrid,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

const COMMON_FENGSHUI_TABOOS = [
  {
    title: '火烧天门（西北乾位设厨房）',
    hazard: '西北为乾卦代表男主人与父亲。厨房火气克乾金，极易引发男主人高血压、脑中风或事业破败。',
    cure: '调整炉灶方位，以土色系石材陶器泄火生金，保持干燥通风。',
  },
  {
    title: '坤水破败（西南坤位设厕所下水）',
    hazard: '西南为坤卦代表母亲与女主人。污秽水汽滞留坤位易致女主人妇科重疾、胃疾或郁结。',
    cure: '厕所保持干燥常开排气，可置天然黄玉/陶石或粗盐吸湿净化。',
  },
  {
    title: '穿堂煞（大门直通阳台或后门）',
    hazard: '气流直进直出，生气与财气不能在明堂汇聚，主财来财去不聚。',
    cure: '设置玄关、实木屏风或阔叶绿植柔化阻断直冲气流。',
  },
  {
    title: '横梁压顶（床头/书桌正上方）',
    hazard: '重力气场下压导致经气不畅，对应部位易见偏头痛、失眠多梦或颈椎劳损。',
    cure: '移开床位或书桌；或以平整吊顶将横梁包覆隐藏，化解下压之势。',
  },
];

interface OrientationOption {
  id: HouseOrientationId;
  label: string;
  houseType: string;
  group: '东四宅' | '西四宅';
  /** Compass rotation in degrees so the FACING (朝向/明堂) sits at top (12 o'clock) */
  rotationDeg: number;
}

// Traditional Chinese Luo Pan convention: South (离) at top (0°), North (坎) at bottom (180°), East (震) at left (270°), West (兑) at right (90°).
// Rotating the compass plate aligns the house's FACING direction to the top (明堂朝向) and SITTING mountain to the bottom (靠山坐位).
const ORIENTATION_OPTIONS: OrientationOption[] = [
  { id: 'south', label: '坐北朝南', houseType: '坎宅（坐坎向离）', group: '东四宅', rotationDeg: 0 },
  { id: 'north', label: '坐南朝北', houseType: '离宅（坐离向坎）', group: '东四宅', rotationDeg: 180 },
  { id: 'west', label: '坐东朝西', houseType: '震宅（坐震向兑）', group: '东四宅', rotationDeg: -90 },
  { id: 'northwest', label: '坐东南朝西北', houseType: '巽宅（坐巽向乾）', group: '东四宅', rotationDeg: -135 },
  { id: 'east', label: '坐西朝东', houseType: '兑宅（坐兑向震）', group: '西四宅', rotationDeg: 90 },
  { id: 'southeast', label: '坐西北朝东南', houseType: '乾宅（坐乾向巽）', group: '西四宅', rotationDeg: 45 },
  { id: 'northeast', label: '坐西南朝东北', houseType: '坤宅（坐坤向艮）', group: '西四宅', rotationDeg: 135 },
  { id: 'southwest', label: '坐东北朝西南', houseType: '艮宅（坐艮向坤）', group: '西四宅', rotationDeg: -45 },
];

type RoomAssignmentKey = 'masterBed' | 'kitchen' | 'toilet' | 'study';

const ROOM_SLOTS: Array<{ key: RoomAssignmentKey; label: string; short: string }> = [
  { key: 'masterBed', label: '本人卧室 / 主卧', short: '卧' },
  { key: 'kitchen', label: '厨房灶台', short: '灶' },
  { key: 'toilet', label: '卫生间 / 浴厕', short: '厕' },
  { key: 'study', label: '书房 / 办公案', short: '书' },
];

const DEFAULT_ROOMS: Record<RoomAssignmentKey, PalaceZone['direction']> = {
  masterBed: '西北 (乾)',
  kitchen: '正东 (震)',
  toilet: '正西 (兑)',
  study: '东南 (巽)',
};

interface CompassSectorSpec {
  direction: PalaceZone['direction'];
  shortDir: string;
  trigramGlyph: string;
  trigramName: string;
  /** Center angle in degrees where 0° = top (South/离 in traditional Chinese Luo Pan), increasing clockwise */
  angleDeg: number;
  mountains: [string, string, string];
}

// Traditional Luo Pan layout (South at top = 0°, SW = 45°, West = 90°, NW = 135°, North = 180°, NE = 225°, East = 270°, SE = 315°)
const COMPASS_SECTORS: CompassSectorSpec[] = [
  { direction: '正南 (离)', shortDir: '南', trigramGlyph: '☲', trigramName: '离', angleDeg: 0, mountains: ['丙', '午', '丁'] },
  { direction: '西南 (坤)', shortDir: '西南', trigramGlyph: '☷', trigramName: '坤', angleDeg: 45, mountains: ['未', '坤', '申'] },
  { direction: '正西 (兑)', shortDir: '西', trigramGlyph: '☱', trigramName: '兑', angleDeg: 90, mountains: ['庚', '酉', '辛'] },
  { direction: '西北 (乾)', shortDir: '西北', trigramGlyph: '☰', trigramName: '乾', angleDeg: 135, mountains: ['戌', '乾', '亥'] },
  { direction: '正北 (坎)', shortDir: '北', trigramGlyph: '☵', trigramName: '坎', angleDeg: 180, mountains: ['壬', '子', '癸'] },
  { direction: '东北 (艮)', shortDir: '东北', trigramGlyph: '☶', trigramName: '艮', angleDeg: 225, mountains: ['丑', '艮', '寅'] },
  { direction: '正东 (震)', shortDir: '东', trigramGlyph: '☳', trigramName: '震', angleDeg: 270, mountains: ['甲', '卯', '乙'] },
  { direction: '东南 (巽)', shortDir: '东南', trigramGlyph: '☴', trigramName: '巽', angleDeg: 315, mountains: ['辰', '巽', '巳'] },
];

const CX = 230;
const CY = 230;

function polarToCartesian(cx: number, cy: number, r: number, angleDegFromTop: number) {
  const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function createAnnularSectorPath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  endDeg: number
) {
  const p1 = polarToCartesian(cx, cy, outerR, startDeg);
  const p2 = polarToCartesian(cx, cy, outerR, endDeg);
  const p3 = polarToCartesian(cx, cy, innerR, endDeg);
  const p4 = polarToCartesian(cx, cy, innerR, startDeg);
  return `M${p1.x.toFixed(2)},${p1.y.toFixed(2)} A${outerR},${outerR} 0 0,1 ${p2.x.toFixed(2)},${p2.y.toFixed(2)} L${p3.x.toFixed(2)},${p3.y.toFixed(2)} A${innerR},${innerR} 0 0,0 ${p4.x.toFixed(2)},${p4.y.toFixed(2)} Z`;
}

interface FengShuiCompassProps {
  initialItemId?: string;
  onNavigate?: (tab: TabId, itemId?: string) => void;
}

const parseMingParam = (
  itemId?: string
): { year: number; gender: 'male' | 'female' } | null => {
  if (!itemId || !itemId.startsWith('ming:')) return null;
  const [, yearStr, genderStr] = itemId.split(':');
  const yr = parseInt(yearStr, 10);
  if (isNaN(yr) || yr < 1900 || yr > 2050) return null;
  const g: 'male' | 'female' = genderStr === 'female' ? 'female' : 'male';
  return { year: yr, gender: g };
};

export const FengShuiCompass: React.FC<FengShuiCompassProps> = ({
  initialItemId,
  onNavigate,
}) => {
  const initialMing = parseMingParam(initialItemId);
  const [selectedDirection, setSelectedDirection] = useState<PalaceZone['direction']>('西北 (乾)');
  const [doorOrientation, setDoorOrientation] = useState<HouseOrientationId>('south');
  const [birthYear, setBirthYear] = useState<number>(initialMing?.year ?? 1988);
  const [gender, setGender] = useState<'male' | 'female'>(initialMing?.gender ?? 'male');
  const [familyRoleId, setFamilyRoleId] = useState<string>(
    initialMing?.gender === 'female' ? 'mother' : 'father'
  );
  const [roomLayout, setRoomLayout] = useState<Record<RoomAssignmentKey, PalaceZone['direction']>>(DEFAULT_ROOMS);

  useEffect(() => {
    const parsed = parseMingParam(initialItemId);
    if (!parsed) return;
    setBirthYear(parsed.year);
    setGender(parsed.gender);
    setFamilyRoleId(parsed.gender === 'female' ? 'mother' : 'father');
    const timer = window.setTimeout(() => {
      document.getElementById('tianji-minggua-bench')?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [initialItemId]);

  const currentOrientation = useMemo(
    () => ORIENTATION_OPTIONS.find((o) => o.id === doorOrientation) || ORIENTATION_OPTIONS[0],
    [doorOrientation]
  );

  const selectedPalace = useMemo(
    () => fengshuiPalaces.find((p) => p.direction === selectedDirection) || fengshuiPalaces[0],
    [selectedDirection]
  );

  const selectedBazhai = useMemo(
    () => getBazhaiStarForPalace(doorOrientation, selectedPalace.direction),
    [doorOrientation, selectedPalace.direction]
  );

  const centerPalace = useMemo(
    () => fengshuiPalaces.find((p) => p.direction === '中央 (中宫)')!,
    []
  );

  const mingGua = useMemo(() => calculateMingGua(birthYear, gender), [birthYear, gender]);
  const selectedRole = useMemo(
    () => TIANJI_FAMILY_ROLES.find((r) => r.id === familyRoleId) || TIANJI_FAMILY_ROLES[0],
    [familyRoleId]
  );

  const isHouseMatchMing =
    (mingGua.group === '东四命' && currentOrientation.group === '东四宅') ||
    (mingGua.group === '西四命' && currentOrientation.group === '西四宅');

  const layoutDiagnostics = useMemo(() => {
    const items: Array<{ level: 'good' | 'warn' | 'danger'; title: string; detail: string }> = [];

    // 1. 宅命合参
    if (isHouseMatchMing) {
      items.push({
        level: 'good',
        title: `宅命相配（${mingGua.group} 居 ${currentOrientation.group}）`,
        detail: `您的本命卦为「${mingGua.guaName}卦（${mingGua.group}）」，与当前「${currentOrientation.houseType}」同属一脉，先天宅气相合。`,
      });
    } else {
      items.push({
        level: 'warn',
        title: `宅命分属（${mingGua.group} 居 ${currentOrientation.group}）`,
        detail: `本命为${mingGua.group}而宅属${currentOrientation.group}，建议卧室优先选在本命吉方（${mingGua.auspiciousDirections.map(d => d.split(' ')[0]).join('、')}）以补宅命之偏。`,
      });
    }

    // 2. 天纪长幼名位核验（本人卧室）
    const bedDir = roomLayout.masterBed;
    const bedBazhai = getBazhaiStarForPalace(mingGua.homeOrientationId, bedDir);
    if (bedDir === selectedRole.properDirection) {
      items.push({
        level: 'good',
        title: `名实相符 · ${selectedRole.label}正居「${bedDir}」`,
        detail: `${selectedRole.note}（本命游年落「${bedBazhai.star}」，${bedBazhai.brief}）。`,
      });
    } else if (bedDir === '中央 (中宫)') {
      items.push({
        level: 'warn',
        title: '卧室落于中宫太极位',
        detail: '中宫宜空明通透作为气机枢纽，长居此处易觉气闷思虑过重，建议调整至本位宫。',
      });
    } else {
      const actualPalace = fengshuiPalaces.find(p => p.direction === bedDir);
      items.push({
        level: bedBazhai.auspicious === '凶' ? 'danger' : 'warn',
        title: `长幼易位 · ${selectedRole.label}居「${bedDir}」（原属${actualPalace?.member.split(' / ')[0] || '他宫'}）`,
        detail: `倪师《天纪》重「名位合一」：${selectedRole.label}本位在「${selectedRole.properDirection}」，久居「${bedDir}」易渐呈该宫性情特征；且此方于本命卦为「${bedBazhai.star}（${bedBazhai.auspicious}）」。`,
      });
    }

    // 3. 厨房灶台核验
    const kitDir = roomLayout.kitchen;
    const kitPalace = fengshuiPalaces.find(p => p.direction === kitDir);
    if (kitDir === '西北 (乾)') {
      items.push({ level: 'danger', title: '大凶预警 · 火烧天门（厨房落西北乾宫）', detail: kitPalace?.kitchenImpact || '' });
    } else if (kitDir === '正北 (坎)') {
      items.push({ level: 'danger', title: '大凶预警 · 水火未济（厨房落正北坎宫）', detail: kitPalace?.kitchenImpact || '' });
    } else if (kitDir === '中央 (中宫)') {
      items.push({ level: 'danger', title: '大凶预警 · 火烧中宫（灶台压宅心）', detail: kitPalace?.kitchenImpact || '' });
    } else {
      const kitStar = getBazhaiStarForPalace(doorOrientation, kitDir);
      items.push({
        level: kitStar.auspicious === '凶' ? 'good' : 'warn',
        title: `厨房落「${kitDir}」· 宅星为「${kitStar.star}」`,
        detail:
          kitStar.auspicious === '凶'
            ? `八宅法言「灶压凶方、灶口向吉方」，厨房落于本宅${kitStar.star}位反而可借灶火压煞。${kitPalace?.kitchenImpact || ''}`
            : `灶落本宅吉方，宜保持清爽通风防过燥。${kitPalace?.kitchenImpact || ''}`,
      });
    }

    // 4. 卫生间核验
    const wcDir = roomLayout.toilet;
    const wcPalace = fengshuiPalaces.find(p => p.direction === wcDir);
    if (wcDir === '中央 (中宫)') {
      items.push({ level: 'danger', title: '阳宅第一大忌 · 厕占中宫', detail: wcPalace?.toiletImpact || '' });
    } else if (wcDir === '西南 (坤)' || wcDir === '西北 (乾)' || wcDir === '正南 (离)') {
      items.push({ level: 'danger', title: `凶煞预警 · 卫生间落「${wcDir}」`, detail: wcPalace?.toiletImpact || '' });
    } else {
      const wcStar = getBazhaiStarForPalace(doorOrientation, wcDir);
      items.push({
        level: wcStar.auspicious === '凶' ? 'good' : 'warn',
        title: `卫生间落「${wcDir}」· 宅星为「${wcStar.star}」`,
        detail:
          wcStar.auspicious === '凶'
            ? `卫生间落于本宅${wcStar.star}凶方且避开中宫与乾坤离位，合乎压煞之法，保持干燥通风即可。`
            : `卫生间落于本宅吉方（${wcStar.star}），须常开排风除湿并保持洁净，以免折损吉气。`,
      });
    }

    // 5. 书房核验
    const studyDir = roomLayout.study;
    const studyStar = getBazhaiStarForPalace(mingGua.homeOrientationId, studyDir);
    items.push({
      level: studyDir === '东南 (巽)' || studyStar.auspicious === '吉' ? 'good' : 'warn',
      title: `书房落「${studyDir}」· 本命星为「${studyStar.star}」`,
      detail:
        studyDir === '东南 (巽)'
          ? '东南巽位乃先天风木文昌位，置书房案头最利研读思考与文思通达。'
          : studyStar.auspicious === '吉'
          ? `此方于本命卦得「${studyStar.star}」吉星，气场清朗稳静，宜作书房研习。`
          : `此方于本命卦逢「${studyStar.star}」，久坐易心浮难专，可调整书桌朝向本命吉方。`,
    });

    return items;
  }, [isHouseMatchMing, mingGua, currentOrientation, roomLayout, selectedRole, doorOrientation]);

  const isCenterSelected = selectedPalace.direction === '中央 (中宫)';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <PageHeader
        icon={Compass}
        badgeText="天时象数 · 天纪地脉"
        badgeSubtext="八宅全八向二十四山 · 本命卦 · 九宫户型自查"
        title="阳宅九宫风水罗盘与天纪格局推演台"
        description="以宋明罗盘南上北下传统立极，支持东四宅/西四宅全八向旋转推演，并结合倪师《天纪》长幼名位与个人本命卦，一键核验卧室、厨房、卫浴与书房九宫吉凶。"
      />

      {/* Hairlined Door Orientation Bar */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b border-[#D8C6A8] mb-8">
        <div className="flex items-center gap-2 pb-3 text-xs font-serif">
          <Home className="w-3.5 h-3.5 text-[#A6281D]" />
          <span className="font-bold text-[#2A2016]">房屋立极：</span>
          <span className="text-[#A6281D] font-bold">{currentOrientation.houseType}</span>
          <span className="text-[#8A7662]" aria-hidden="true">·</span>
          <span className="text-[#2C6A4F] font-semibold">{currentOrientation.group}</span>
        </div>

        <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
          {ORIENTATION_OPTIONS.map((opt) => {
            const active = doorOrientation === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDoorOrientation(opt.id)}
                className={`pb-3 pt-1 text-xs sm:text-sm font-serif whitespace-nowrap transition-colors ${
                  active
                    ? 'text-[#A6281D] font-bold border-b-2 border-[#A6281D] -mb-[1px]'
                    : 'text-[#6B5644] hover:text-[#2A2016]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 12-Col Rotating Song/Ming Luo Pan + Song Monograph */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10 items-start">
        {/* Left: Authentic Rotating SVG Luo Pan (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-serif text-[#6B5644]">
            <span className="font-bold text-[#2A2016]">天池八卦 · 二十四山旋转罗盘</span>
            <span>点击八宫或中宫太极</span>
          </div>

          <div className="bronze-plate border border-[#D8C6A8] bg-[#F4EBD9] p-3 sm:p-4 relative">
            {/* Fixed Architectural Facing / Sitting Reference Labels (上向 · 下坐) */}
            <div className="flex items-center justify-between text-[11px] font-serif text-[#6B5644] mb-1 px-1">
              <span>吉星：生气 · 延年 · 天医 · 伏位</span>
              <span className="text-[#A6281D] font-bold">上方为明堂朝向 ↑</span>
            </div>

            <svg
              viewBox="0 0 460 460"
              role="img"
              aria-label={`阳宅九宫二十四山罗盘 - ${currentOrientation.houseType}`}
              className="w-full h-auto max-w-[440px] mx-auto block select-none"
            >
              <defs>
                <radialGradient id="luopanDiskGrad" cx="50%" cy="46%" r="54%">
                  <stop offset="0%" stopColor="var(--plate-bg-inner)" />
                  <stop offset="76%" stopColor="var(--plate-bg-outer)" />
                  <stop offset="100%" stopColor="var(--bronze-mid)" stopOpacity="0.45" />
                </radialGradient>
                <linearGradient id="luopanRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--bronze-light)" />
                  <stop offset="50%" stopColor="var(--bronze-mid)" />
                  <stop offset="100%" stopColor="var(--bronze-deep)" />
                </linearGradient>
              </defs>

              {/* Fixed Square Earth Plate Border (外方地盘 · 天圆地方) */}
              <rect x="6" y="6" width="448" height="448" fill="var(--plate-bg-outer)" stroke="var(--plate-frame)" strokeWidth="1.5" />
              <rect x="11" y="11" width="438" height="438" fill="none" stroke="var(--plate-frame-inner)" strokeWidth="0.7" />

              {/* Fixed Top/Bottom Facing & Sitting Sight Marks (十字天心十道) */}
              <line x1={CX} y1="12" x2={CX} y2="448" stroke="var(--meridian-cinnabar)" strokeWidth="0.7" strokeDasharray="3 4" opacity="0.45" />
              <line x1="12" y1={CY} x2="448" y2={CY} stroke="var(--meridian-cinnabar)" strokeWidth="0.7" strokeDasharray="3 4" opacity="0.45" />
              <polygon points={`${CX},18 ${CX - 5},10 ${CX + 5},10`} fill="var(--meridian-cinnabar)" />
              <text x={CX} y="27" textAnchor="middle" fontSize="9.5" fontFamily="serif" fontWeight="700" fill="var(--meridian-cinnabar)">
                朝向 · 明堂
              </text>
              <text x={CX} y="445" textAnchor="middle" fontSize="9.5" fontFamily="serif" fontWeight="700" fill="var(--plate-ink-muted)">
                靠山 · 坐位
              </text>

              {/* Rotating Heaven Plate (内圆天盘 · 随坐向平滑旋转) */}
              <g
                style={{
                  transform: `rotate(${currentOrientation.rotationDeg}deg)`,
                  transformOrigin: `${CX}px ${CY}px`,
                  transition: 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {/* Outer Engraved Bronze Rim */}
                <circle cx={CX} cy={CY} r="196" fill="url(#luopanRimGrad)" stroke="var(--bronze-stroke)" strokeWidth="1.4" />
                <circle cx={CX} cy={CY} r="190" fill="url(#luopanDiskGrad)" stroke="var(--plate-frame)" strokeWidth="1" />

                {/* Fine Degree Vernier Ticks (周天72分金刻度) */}
                {Array.from({ length: 72 }).map((_, i) => {
                  const deg = i * 5;
                  const isMajor = i % 3 === 0;
                  const p1 = polarToCartesian(CX, CY, isMajor ? 182 : 185, deg);
                  const p2 = polarToCartesian(CX, CY, 190, deg);
                  return (
                    <line
                      key={i}
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke="var(--plate-frame)"
                      strokeWidth={isMajor ? 1 : 0.55}
                      opacity={isMajor ? 0.78 : 0.45}
                    />
                  );
                })}

                {/* Outer Ring: 24 Mountains (二十四山环) */}
                <circle cx={CX} cy={CY} r="160" fill="none" stroke="var(--plate-frame)" strokeWidth="0.9" />
                {COMPASS_SECTORS.map((sec) =>
                  sec.mountains.map((mChar, mIdx) => {
                    const mDeg = sec.angleDeg + (mIdx - 1) * 15;
                    const divDeg = mDeg - 7.5;
                    const d1 = polarToCartesian(CX, CY, 160, divDeg);
                    const d2 = polarToCartesian(CX, CY, 182, divDeg);
                    const pos = polarToCartesian(CX, CY, 171, mDeg);
                    const isCardinal = mIdx === 1;
                    return (
                      <g key={`${sec.direction}-${mChar}`}>
                        <line x1={d1.x} y1={d1.y} x2={d2.x} y2={d2.y} stroke="var(--plate-frame-inner)" strokeWidth="0.6" opacity="0.65" />
                        <text
                          x={pos.x}
                          y={pos.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={isCardinal ? '10.5' : '9.5'}
                          fontFamily="serif"
                          fontWeight={isCardinal ? '700' : '500'}
                          fill={isCardinal ? 'var(--meridian-cinnabar)' : 'var(--plate-ink-muted)'}
                          transform={`rotate(${-currentOrientation.rotationDeg}, ${pos.x}, ${pos.y})`}
                        >
                          {mChar}
                        </text>
                      </g>
                    );
                  })
                )}

                {/* Middle Ring: Interactive 8 Palaces + Trigrams + Dynamic Bazhai Stars */}
                {COMPASS_SECTORS.map((sec) => {
                  const isSelected = selectedPalace.direction === sec.direction;
                  const bazhai = getBazhaiStarForPalace(doorOrientation, sec.direction);
                  const isAuspicious = bazhai.auspicious === '吉';
                  const sectorPath = createAnnularSectorPath(
                    CX,
                    CY,
                    64,
                    160,
                    sec.angleDeg - 22.5,
                    sec.angleDeg + 22.5
                  );
                  const outerPos = polarToCartesian(CX, CY, 137, sec.angleDeg);
                  const midPos = polarToCartesian(CX, CY, 111, sec.angleDeg);
                  const innerPos = polarToCartesian(CX, CY, 85, sec.angleDeg);

                  return (
                    <g
                      key={sec.direction}
                      onClick={() => setSelectedDirection(sec.direction)}
                      className="cursor-pointer group"
                    >
                      <path
                        d={sectorPath}
                        fill={
                          isSelected
                            ? 'var(--meridian-cinnabar)'
                            : isAuspicious
                            ? 'var(--meridian-jade)'
                            : 'var(--plate-bg-inner)'
                        }
                        fillOpacity={isSelected ? 0.92 : isAuspicious ? 0.08 : 0.72}
                        stroke={isSelected ? 'var(--meridian-cinnabar)' : 'var(--plate-frame)'}
                        strokeWidth={isSelected ? 1.6 : 0.9}
                        className="transition-all duration-200 hover:fill-opacity-20"
                      />

                      {/* Direction + Trigram Name (counter-rotated upright) */}
                      <text
                        x={outerPos.x}
                        y={outerPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="11"
                        fontFamily="serif"
                        fontWeight="700"
                        fill={isSelected ? '#FBF6EB' : 'var(--plate-ink)'}
                        transform={`rotate(${-currentOrientation.rotationDeg}, ${outerPos.x}, ${outerPos.y})`}
                      >
                        {sec.shortDir}·{sec.trigramName}
                      </text>

                      {/* Trigram Glyph */}
                      <text
                        x={midPos.x}
                        y={midPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="15"
                        fontFamily="serif"
                        fill={isSelected ? '#FBF6EB' : 'var(--bronze-stroke)'}
                        transform={`rotate(${-currentOrientation.rotationDeg}, ${midPos.x}, ${midPos.y})`}
                      >
                        {sec.trigramGlyph}
                      </text>

                      {/* Live Bazhai Star Label (生气/延年/天医/伏位 vs 绝命/五鬼/六煞/祸害) */}
                      <text
                        x={innerPos.x}
                        y={innerPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="10"
                        fontFamily="serif"
                        fontWeight="700"
                        fill={
                          isSelected
                            ? '#FBF6EB'
                            : isAuspicious
                            ? 'var(--meridian-jade)'
                            : 'var(--meridian-cinnabar)'
                        }
                        transform={`rotate(${-currentOrientation.rotationDeg}, ${innerPos.x}, ${innerPos.y})`}
                      >
                        {bazhai.star}
                      </text>
                    </g>
                  );
                })}

                {/* True Magnetic Meridian Needle (天池指南针 · 始终沿子午线指向正北/正南) */}
                <g className="pointer-events-none">
                  <circle cx={CX} cy={CY} r="64" fill="var(--plate-bg-outer)" stroke="var(--bronze-stroke)" strokeWidth="1.4" />
                  <circle cx={CX} cy={CY} r="58" fill="none" stroke="var(--plate-frame)" strokeWidth="0.7" strokeDasharray="2.5 2.5" />
                </g>
              </g>

              {/* Central Clickable Tianchi Medallion (中央中宫太极立极) */}
              <g
                onClick={() => setSelectedDirection(centerPalace.direction)}
                className="cursor-pointer"
              >
                <circle
                  cx={CX}
                  cy={CY}
                  r="52"
                  fill={isCenterSelected ? 'var(--meridian-cinnabar)' : 'var(--plate-bg-inner)'}
                  stroke={isCenterSelected ? 'var(--meridian-cinnabar)' : 'var(--bronze-stroke)'}
                  strokeWidth="1.5"
                />
                {/* Magnetic Needle Axis (rotates with compass North-South axis) */}
                <g
                  style={{
                    transform: `rotate(${currentOrientation.rotationDeg}deg)`,
                    transformOrigin: `${CX}px ${CY}px`,
                    transition: 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  opacity={isCenterSelected ? 0.45 : 0.85}
                >
                  {/* South tip (red vermilion) */}
                  <polygon points={`${CX},${CY - 44} ${CX - 4.5},${CY} ${CX + 4.5},${CY}`} fill="var(--meridian-cinnabar)" />
                  {/* North tail (bronze ink) */}
                  <polygon points={`${CX},${CY + 44} ${CX - 4.5},${CY} ${CX + 4.5},${CY}`} fill="var(--bronze-stroke)" />
                </g>
                <circle
                  cx={CX}
                  cy={CY}
                  r="23"
                  fill={isCenterSelected ? 'var(--meridian-cinnabar)' : 'var(--plate-bg-inner)'}
                  stroke="var(--plate-frame)"
                  strokeWidth="1"
                />
                <text
                  x={CX}
                  y={CY - 4}
                  textAnchor="middle"
                  fontSize="12"
                  fontFamily="serif"
                  fontWeight="700"
                  fill={isCenterSelected ? '#FBF6EB' : 'var(--plate-ink)'}
                >
                  中宫
                </text>
                <text
                  x={CX}
                  y={CY + 11}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontFamily="serif"
                  fill={isCenterSelected ? '#FBF6EB' : 'var(--plate-ink-muted)'}
                >
                  太极立极
                </text>
              </g>
            </svg>

            {/* Quick 9-Palace Index Bar beneath Luo Pan */}
            <div className="mt-3 pt-2.5 border-t border-[#D8C6A8] grid grid-cols-3 gap-1.5 text-[11px] font-serif">
              {fengshuiPalaces.map((p) => {
                const active = p.direction === selectedPalace.direction;
                const star = getBazhaiStarForPalace(doorOrientation, p.direction);
                const placedTags = ROOM_SLOTS.filter((s) => roomLayout[s.key] === p.direction).map((s) => s.short);
                return (
                  <button
                    key={p.direction}
                    type="button"
                    onClick={() => setSelectedDirection(p.direction)}
                    className={`px-2 py-1.5 border text-left transition-colors flex items-center justify-between gap-1 ${
                      active
                        ? 'bg-[#A6281D] text-[#FBF6EB] border-[#8F2016] font-bold'
                        : 'bg-[#FBF6EB] text-[#2A2016] border-[#D8C6A8] hover:border-[#A6281D]'
                    }`}
                  >
                    <span className="truncate">
                      {p.direction.replace(/\s*\(/, '·').replace(')', '')}
                      {placedTags.length > 0 && (
                        <span className={`ml-1 text-[9px] ${active ? 'text-[#FBF6EB]/90' : 'text-[#B45309] font-bold'}`}>
                          [{placedTags.join('')}]
                        </span>
                      )}
                    </span>
                    <span
                      className={`text-[10px] shrink-0 ${
                        active
                          ? 'text-[#FBF6EB]/90'
                          : star.auspicious === '吉'
                          ? 'text-[#2C6A4F] font-semibold'
                          : star.auspicious === '凶'
                          ? 'text-[#A6281D]'
                          : 'text-[#8A7662]'
                      }`}
                    >
                      {star.star === '太极中枢' ? '立极' : star.star}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Song Monograph (7 cols) */}
        <div className="lg:col-span-7 song-sheet p-6 sm:p-8 sm:pr-12 relative space-y-6">
          <div
            aria-hidden="true"
            className="hidden sm:block absolute top-8 right-4 vertical-marginalia text-[11px] font-serif text-[#8A7662] opacity-60 select-none pointer-events-none"
          >
            阳宅地脉立极笺 · {currentOrientation.label}
          </div>

          <div className="border-b border-[#E8DBC5] pb-4 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-xs font-serif">
                <span className="vermilion-stamp">
                  五行：{selectedPalace.element}
                </span>
                <span className="text-[#6B5644]">对应成员：{selectedPalace.member}</span>
              </div>
              <span
                className={`px-2.5 py-0.5 border text-xs font-serif font-bold ${
                  selectedBazhai.auspicious === '吉'
                    ? 'border-[#2C6A4F]/50 text-[#2C6A4F] bg-[#F4EBD9]/70'
                    : selectedBazhai.auspicious === '凶'
                    ? 'border-[#A6281D]/50 text-[#A6281D] bg-[#F4EBD9]/70'
                    : 'border-[#D8C6A8] text-[#6B5644] bg-[#F4EBD9]/70'
                }`}
              >
                {currentOrientation.label} · {selectedBazhai.star}（{selectedBazhai.auspicious}）
              </span>
            </div>

            <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#2A2016] tracking-tight leading-snug">
              {selectedPalace.direction} · {selectedPalace.trigram}
            </h3>
          </div>

          {/* Dynamic Orientation Bazhai Star Card */}
          <div
            className={`border-l-2 pl-4 py-1 space-y-1 ${
              selectedBazhai.auspicious === '吉'
                ? 'border-[#2C6A4F]'
                : selectedBazhai.auspicious === '凶'
                ? 'border-[#A6281D]'
                : 'border-[#B45309]'
            }`}
          >
            <div className="text-xs font-serif font-bold text-[#2A2016] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#A6281D]" />
              <span>
                本宅游年星象：{selectedBazhai.star}（{selectedBazhai.brief}）
              </span>
            </div>
            <p className="text-xs sm:text-sm font-serif text-[#6B5644] leading-relaxed">
              {selectedBazhai.guidance}
            </p>
          </div>

          {/* Good vs Bad Rooms Two-Column Hairline Split */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-y border-[#E8DBC5] py-4 text-xs font-serif">
            <div className="space-y-1.5">
              <div className="font-bold text-[#2C6A4F] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>本宫宜设空间</span>
              </div>
              <ul className="space-y-1 text-[#2A2016]">
                {selectedPalace.goodRooms.map((r) => (
                  <li key={r} className="leading-relaxed">· {r}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-1.5 sm:border-l sm:border-[#E8DBC5] sm:pl-4">
              <div className="font-bold text-[#A6281D] flex items-center gap-1.5">
                <XCircle className="w-3.5 h-3.5" />
                <span>本宫忌设空间</span>
              </div>
              <ul className="space-y-1 text-[#2A2016]">
                {selectedPalace.badRooms.map((r) => (
                  <li key={r} className="leading-relaxed">· {r}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-l-2 border-[#2C6A4F] pl-4 py-1 space-y-2">
            <div className="text-xs font-serif font-bold text-[#2C6A4F] tracking-[0.1em]">名位正局 · 主卧气场效应</div>
            <p className="text-sm sm:text-[15px] font-serif text-[#2A2016]">
              {selectedPalace.masterBedImpact}
            </p>
          </div>

          <div className="space-y-4 text-sm sm:text-[15px] font-serif">
            <div className="pb-3.5 border-b border-[#E8DBC5] space-y-1.5">
              <div className="text-xs font-bold text-[#A6281D] tracking-[0.1em]">厨房灶火影响</div>
              <p className="text-[#2A2016]">{selectedPalace.kitchenImpact}</p>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#A6281D] tracking-[0.1em]">卫生间水气影响</div>
              <p className="text-[#2A2016]">{selectedPalace.toiletImpact}</p>
            </div>
          </div>

          <div className="song-marginalia-note">
            <div className="text-xs font-serif font-bold text-[#A6281D] flex items-center gap-2 tracking-[0.14em]">
              <span className="song-kicker-mark" aria-hidden="true" />
              <span>倪师地脉道化解心法</span>
            </div>
            <p className="text-sm sm:text-[15px] font-serif text-[#2A2016]">
              {selectedPalace.niAdvice}
            </p>
          </div>
        </div>
      </div>

      {/* Tianji Ming Gua & 9-Palace Room Layout Diagnostic Bench */}
      <section id="tianji-minggua-bench" className="song-sheet p-6 sm:p-8 space-y-6 mb-8">
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[#D8C6A8] pb-3.5">
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-[#A6281D]" />
            <h4 className="font-serif font-bold text-base sm:text-lg text-[#2A2016]">
              天纪本命卦合参 · 九宫户型格局自查台
            </h4>
          </div>
          <div className="flex items-center gap-4">
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('tianji_calc')}
                className="text-xs font-serif font-bold text-[#2C6A4F] hover:underline"
              >
                前往紫微斗数排盘 ↗
              </button>
            )}
            <button
              type="button"
              onClick={() => setRoomLayout(DEFAULT_ROOMS)}
              className="text-xs font-serif text-[#6B5644] hover:text-[#A6281D] inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>重置示例户型</span>
            </button>
          </div>
        </div>

        {/* Row 1: Ming Gua & Family Role Inputs + Live Result */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start border-b border-[#E8DBC5] pb-5">
          <div className="lg:col-span-5 grid grid-cols-3 gap-3 text-xs font-serif">
            <div className="space-y-1">
              <label className="text-[#6B5644] block">出生年份</label>
              <input
                type="number"
                min={1920}
                max={2035}
                value={birthYear}
                onChange={(e) => setBirthYear(parseInt(e.target.value, 10) || 1988)}
                className="w-full px-2.5 py-2 bg-[#FBF6EB] border border-[#D8C6A8] font-mono tabular-nums font-bold text-[#2A2016] focus:outline-none focus:border-[#A6281D]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[#6B5644] block">性别</label>
              <div className="grid grid-cols-2 border border-[#D8C6A8]">
                {(
                  [
                    { id: 'male', label: '乾造男' },
                    { id: 'female', label: '坤造女' },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGender(g.id)}
                    className={`py-2 text-center transition-colors ${
                      gender === g.id
                        ? 'bg-[#A6281D] text-[#FBF6EB] font-bold'
                        : 'bg-[#FBF6EB] text-[#6B5644] hover:text-[#2A2016]'
                    }`}
                  >
                    {g.label.slice(2)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[#6B5644] block">家中长幼位</label>
              <select
                value={familyRoleId}
                onChange={(e) => setFamilyRoleId(e.target.value)}
                className="w-full px-2 py-2 bg-[#FBF6EB] border border-[#D8C6A8] text-[#2A2016] font-bold focus:outline-none focus:border-[#A6281D]"
              >
                {TIANJI_FAMILY_ROLES.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-7 border-l-0 lg:border-l border-[#E8DBC5] lg:pl-6 space-y-1.5 text-xs sm:text-sm font-serif">
            <div className="flex items-center flex-wrap gap-2">
              <UserCheck className="w-4 h-4 text-[#A6281D]" />
              <span className="font-bold text-[#2A2016]">
                本命卦：{mingGua.guaGlyph} {mingGua.guaName}命（五行属{mingGua.element}）
              </span>
              <span className="vermilion-stamp">{mingGua.group}</span>
              <span
                className={`px-2 py-0.5 border text-[11px] font-bold ${
                  isHouseMatchMing
                    ? 'border-[#2C6A4F]/50 text-[#2C6A4F]'
                    : 'border-[#B45309]/50 text-[#B45309]'
                }`}
              >
                {isHouseMatchMing ? '宅命相配' : '宅命分属 · 宜选本命吉方安床'}
              </span>
            </div>
            <p className="text-xs text-[#6B5644] leading-relaxed">{mingGua.summary}</p>
            <p className="text-xs text-[#2A2016]">
              <strong className="text-[#A6281D]">天纪本位：</strong>
              {selectedRole.label}对应「{selectedRole.properDirection} · {selectedRole.trigram}」——{selectedRole.note}
            </p>
          </div>
        </div>

        {/* Row 2: Assign 4 Key Functional Spaces to 9 Palaces */}
        <div className="space-y-2.5">
          <div className="text-xs font-serif font-bold text-[#6B5644]">
            点选您家实际方位（系统实时结合八宅星象、本命卦与倪师天纪法则生成吉凶诊断）：
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-serif">
            {ROOM_SLOTS.map((slot) => (
              <div key={slot.key} className="border border-[#D8C6A8] bg-[#FBF6EB] p-3 space-y-1.5">
                <label className="font-bold text-[#2A2016] flex items-center justify-between">
                  <span>{slot.label}</span>
                  <span className="text-[10px] text-[#A6281D] font-mono">[{slot.short}]</span>
                </label>
                <select
                  value={roomLayout[slot.key]}
                  onChange={(e) => {
                    const nextDir = e.target.value as PalaceZone['direction'];
                    setRoomLayout((prev) => ({ ...prev, [slot.key]: nextDir }));
                    setSelectedDirection(nextDir);
                  }}
                  className="w-full px-2.5 py-1.5 bg-[#F4EBD9]/70 border border-[#D8C6A8] text-xs font-serif font-bold text-[#2A2016] focus:outline-none focus:border-[#A6281D]"
                >
                  {fengshuiPalaces.map((p) => (
                    <option key={p.direction} value={p.direction}>
                      {p.direction}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Row 3: Live Diagnostic Verdict Cards */}
        <div className="space-y-2.5">
          {layoutDiagnostics.map((d, idx) => (
            <div
              key={idx}
              className={`border-l-2 pl-4 py-2 text-xs sm:text-sm font-serif space-y-0.5 ${
                d.level === 'good'
                  ? 'border-[#2C6A4F] bg-[#2C6A4F]/[0.04]'
                  : d.level === 'danger'
                  ? 'border-[#A6281D] bg-[#A6281D]/[0.05]'
                  : 'border-[#B45309] bg-[#B45309]/[0.04]'
              }`}
            >
              <div
                className={`font-bold flex items-center gap-1.5 ${
                  d.level === 'good'
                    ? 'text-[#2C6A4F]'
                    : d.level === 'danger'
                    ? 'text-[#A6281D]'
                    : 'text-[#B45309]'
                }`}
              >
                {d.level === 'good' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{d.title}</span>
              </div>
              <p className="text-xs text-[#2A2016] leading-relaxed">{d.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Common Fengshui Taboos Hairlined Ledger */}
      <section className="song-sheet p-6 sm:p-8 space-y-5">
        <h4 className="font-serif font-bold text-base sm:text-lg text-[#2A2016] flex items-center gap-2 pb-3 border-b border-[#E8DBC5]">
          <ShieldAlert className="w-4 h-4 text-[#A6281D]" />
          <span>倪师阳宅地脉道 · 四大常见凶局与破煞心法</span>
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[#E8DBC5] border border-[#E8DBC5]">
          {COMMON_FENGSHUI_TABOOS.map((item, idx) => (
            <div key={idx} className="p-5 bg-[#FBF6EB] space-y-2">
              <strong className="text-sm font-serif font-bold text-[#A6281D] block">
                {item.title}
              </strong>
              <p className="text-xs text-[#6B5644] leading-relaxed">
                <strong className="text-[#2A2016]">危害：</strong>
                {item.hazard}
              </p>
              <p className="text-xs text-[#2C6A4F] leading-relaxed">
                <strong className="font-serif">化解：</strong>
                {item.cure}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
