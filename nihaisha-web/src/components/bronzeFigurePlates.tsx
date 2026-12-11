import React from 'react';

export type PlateKind = 'front' | 'back' | 'side' | 'head' | 'hand' | 'foot';

interface BronzePlateArtworkProps {
  kind: PlateKind;
  showMeridians: boolean;
  isEmergencyOverview?: boolean;
}

const PLATE_INSCRIPTIONS: Record<PlateKind, { title: string; subtitle: string; scaleTicks: { y: number; label: string }[] }> = {
  front: {
    title: '明堂正人铜像图',
    subtitle: '北宋天圣五年 · 王惟一铸',
    scaleTicks: [
      { y: 166, label: '天突' },
      { y: 234, label: '胸剑' },
      { y: 294, label: '神阙 8寸' },
      { y: 352, label: '曲骨 5寸' },
      { y: 448, label: '犊鼻' },
      { y: 562, label: '外踝 16寸' },
    ],
  },
  back: {
    title: '明堂伏人铜像图',
    subtitle: '督脉脊柱 · 膀胱背俞',
    scaleTicks: [
      { y: 154, label: '大椎 C7' },
      { y: 188, label: 'T3 肺俞' },
      { y: 240, label: 'T7 膈俞' },
      { y: 318, label: 'L2 命门' },
      { y: 344, label: 'L4 髂嵴' },
      { y: 448, label: '腘横纹' },
    ],
  },
  side: {
    title: '明堂侧人少阳铜像图',
    subtitle: '胆经三焦 · 侧胁股外',
    scaleTicks: [
      { y: 120, label: '风池枕下' },
      { y: 162, label: '肩井' },
      { y: 242, label: '期门 6肋' },
      { y: 300, label: '带脉平脐' },
      { y: 354, label: '环跳髀枢' },
      { y: 458, label: '阳陵泉' },
      { y: 562, label: '外踝尖' },
    ],
  },
  head: {
    title: '明堂头面五官图',
    subtitle: '诸阳之会 · 督脉胆经',
    scaleTicks: [
      { y: 108, label: '百会顶' },
      { y: 174, label: '前发际' },
      { y: 232, label: '两眉中' },
      { y: 348, label: '人中沟' },
      { y: 408, label: '枕下凹' },
    ],
  },
  hand: {
    title: '明堂手掌前臂图',
    subtitle: '虎口合谷 · 腕上内关',
    scaleTicks: [
      { y: 104, label: '十指端' },
      { y: 286, label: '虎口骨' },
      { y: 392, label: '腕横纹' },
      { y: 448, label: '上二寸' },
      { y: 530, label: '前臂中' },
    ],
  },
  foot: {
    title: '明堂足底涌泉图',
    subtitle: '肾经井穴 · 前一后二',
    scaleTicks: [
      { y: 176, label: '趾缝端' },
      { y: 272, label: '前1/3处' },
      { y: 416, label: '足心弓' },
      { y: 560, label: '足跟缘' },
    ],
  },
};

export const BronzePlateDefs: React.FC = () => (
  <defs>
    {/* Aged Paper / Dark Vitrine Radial Backdrop */}
    <radialGradient id="plateBackdrop" cx="50%" cy="44%" r="62%">
      <stop offset="0%" stopColor="var(--plate-bg-inner)" />
      <stop offset="100%" stopColor="var(--plate-bg-outer)" />
    </radialGradient>

    {/* Museum Cast-Bronze Cylindrical Volumetric Shading */}
    <linearGradient id="bronzeBodyGrad" x1="12%" y1="0%" x2="88%" y2="0%">
      <stop offset="0%" stopColor="var(--bronze-deep)" />
      <stop offset="22%" stopColor="var(--bronze-mid)" />
      <stop offset="46%" stopColor="var(--bronze-light)" />
      <stop offset="56%" stopColor="var(--bronze-specular)" />
      <stop offset="76%" stopColor="var(--bronze-mid)" />
      <stop offset="100%" stopColor="var(--bronze-shadow)" />
    </linearGradient>

    {/* Subtle Vertical Sculpting Highlight */}
    <linearGradient id="bronzeVertGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="var(--bronze-specular)" stopOpacity="0.45" />
      <stop offset="45%" stopColor="var(--bronze-light)" stopOpacity="0.08" />
      <stop offset="100%" stopColor="var(--bronze-shadow)" stopOpacity="0.32" />
    </linearGradient>

    {/* Limb Metallic Cylinder Gradient */}
    <linearGradient id="bronzeLimbLeft" x1="0%" y1="0%" x2="100%" y2="10%">
      <stop offset="0%" stopColor="var(--bronze-shadow)" />
      <stop offset="35%" stopColor="var(--bronze-light)" />
      <stop offset="65%" stopColor="var(--bronze-mid)" />
      <stop offset="100%" stopColor="var(--bronze-deep)" />
    </linearGradient>

    <linearGradient id="bronzeLimbRight" x1="0%" y1="0%" x2="100%" y2="10%">
      <stop offset="0%" stopColor="var(--bronze-deep)" />
      <stop offset="35%" stopColor="var(--bronze-mid)" />
      <stop offset="65%" stopColor="var(--bronze-light)" />
      <stop offset="100%" stopColor="var(--bronze-shadow)" />
    </linearGradient>

    {/* Radial Cranium / Face Sculpting */}
    <radialGradient id="bronzeHeadGrad" cx="46%" cy="38%" r="58%">
      <stop offset="0%" stopColor="var(--bronze-specular)" />
      <stop offset="48%" stopColor="var(--bronze-light)" />
      <stop offset="82%" stopColor="var(--bronze-mid)" />
      <stop offset="100%" stopColor="var(--bronze-deep)" />
    </radialGradient>

    {/* Subtle Bronze Plinth Gradient */}
    <linearGradient id="bronzePlinthGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="var(--bronze-shadow)" stopOpacity="0.1" />
      <stop offset="25%" stopColor="var(--bronze-plinth)" stopOpacity="0.55" />
      <stop offset="50%" stopColor="var(--bronze-light)" stopOpacity="0.7" />
      <stop offset="75%" stopColor="var(--bronze-plinth)" stopOpacity="0.55" />
      <stop offset="100%" stopColor="var(--bronze-shadow)" stopOpacity="0.1" />
    </linearGradient>

    {/* Subtle Classical Engraving Shadow */}
    <filter id="bronzeReliefShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#1A120A" floodOpacity="0.16" />
    </filter>

    {/* Classical Meridian Qi-Flow Direction Arrowhead */}
    <marker
      id="qiArrow"
      viewBox="0 0 10 10"
      refX="6"
      refY="5"
      markerWidth="5.5"
      markerHeight="5.5"
      orient="auto-start-reverse"
    >
      <path d="M1,1.5 L8.5,5 L1,8.5 L3,5 Z" fill="var(--meridian-cinnabar)" opacity="0.92" />
    </marker>
  </defs>
);

export const SongPlateFrame: React.FC<{
  kind: PlateKind;
  isEmergencyOverview?: boolean;
  isExamMode?: boolean;
  activeMeridianTitle?: string;
}> = ({ kind, isEmergencyOverview, isExamMode, activeMeridianTitle }) => {
  const meta = PLATE_INSCRIPTIONS[kind];
  const titleText = isExamMode
    ? '宋太医局 · 涂蜡试针图'
    : isEmergencyOverview
    ? '急救九针明堂全图'
    : meta.title;
  const subText = isExamMode
    ? '涂蜡注水 · 中穴则水出'
    : activeMeridianTitle
    ? `当前流注 · ${activeMeridianTitle}`
    : isEmergencyOverview
    ? '人纪针灸 · 急证救逆'
    : meta.subtitle;

  return (
    <g className="pointer-events-none select-none">
      {/* Paper / Dark Museum Vitrine Backdrop */}
      <rect x="0" y="0" width="560" height="660" fill="url(#plateBackdrop)" />

      {/* Faint Classical Proportional Grid Lines */}
      <line x1="280" y1="26" x2="280" y2="634" stroke="var(--plate-grid)" strokeWidth="0.75" strokeDasharray="3 5" />
      {[140, 260, 380, 500].map((gy) => (
        <line key={gy} x1="26" y1={gy} x2="534" y2={gy} stroke="var(--plate-grid)" strokeWidth="0.6" />
      ))}

      {/* Song Woodblock Double Border (四周双栏线) */}
      <rect x="10" y="10" width="540" height="640" fill="none" stroke="var(--plate-frame)" strokeWidth="1.6" />
      <rect x="15" y="15" width="530" height="630" fill="none" stroke="var(--plate-frame-inner)" strokeWidth="0.75" />

      {/* Four Classical Corner Brackets (回纹边角) */}
      {[
        'M15,28 L28,28 L28,15',
        'M545,28 L532,28 L532,15',
        'M15,632 L28,632 L28,645',
        'M545,632 L532,632 L532,645',
      ].map((d, i) => (
        <path key={i} d={d} fill="none" stroke="var(--plate-frame)" strokeWidth="1" opacity="0.7" />
      ))}

      {/* Top-Left Classical Plate Title Cartouche */}
      <g transform="translate(26, 26)">
        <text
          x="0"
          y="12"
          fontSize="11.5"
          fontFamily="serif"
          fontWeight="700"
          letterSpacing="2"
          fill="var(--plate-ink)"
        >
          {titleText}
        </text>
        <text
          x="0"
          y="26"
          fontSize="8.5"
          fontFamily="serif"
          letterSpacing="1"
          fill="var(--plate-ink-muted)"
        >
          {subText}
        </text>
      </g>

      {/* Top-Right Vermilion Seal Mark (朱砂方印) */}
      <g transform="translate(504, 24)">
        <rect
          x="0"
          y="0"
          width="30"
          height="30"
          rx="1.5"
          fill="none"
          stroke="var(--meridian-cinnabar)"
          strokeWidth="1.2"
          opacity="0.82"
        />
        <text
          x="15"
          y="13"
          textAnchor="middle"
          fontSize="9"
          fontFamily="serif"
          fontWeight="700"
          fill="var(--meridian-cinnabar)"
          opacity="0.88"
        >
          {isExamMode ? '试针' : '天圣'}
        </text>
        <text
          x="15"
          y="25"
          textAnchor="middle"
          fontSize="9"
          fontFamily="serif"
          fontWeight="700"
          fill="var(--meridian-cinnabar)"
          opacity="0.88"
        >
          {isExamMode ? '考校' : '铜人'}
        </text>
      </g>

      {/* Left-Edge Subtle 《灵枢·骨度》 Proportional Reference Ticks */}
      <g opacity="0.62">
        <line x1="21" y1="88" x2="21" y2="594" stroke="var(--plate-frame)" strokeWidth="0.7" />
        {meta.scaleTicks.map((tk, idx) => (
          <g key={idx}>
            <line x1="16" y1={tk.y} x2="24" y2={tk.y} stroke="var(--plate-frame)" strokeWidth="0.9" />
            <text
              x="27"
              y={tk.y + 3}
              fontSize="7.5"
              fontFamily="serif"
              fill="var(--plate-ink-muted)"
            >
              {tk.label}
            </text>
          </g>
        ))}
      </g>

      {/* Subtle Bottom Center Plate Legend */}
      <text
        x="280"
        y="636"
        textAnchor="middle"
        fontSize="8"
        fontFamily="serif"
        letterSpacing="2.5"
        fill="var(--plate-ink-muted)"
        opacity="0.75"
      >
        {isExamMode
          ? '宋制《铜人腧穴针灸图经》试针考校 · 请于铜人躯干点刺目标穴位'
          : '《铜人腧穴针灸图经》明堂流注 · 点击穴点展开朱批浮笺详论'}
      </text>
    </g>
  );
};

export interface ActiveMeridianFlowProps {
  mainPath: string;
  mirrorPath?: string;
  colorVar: string;
  meridianKey: string;
}

export const MeridianFlowOverlay: React.FC<ActiveMeridianFlowProps> = ({
  mainPath,
  mirrorPath,
  colorVar,
  meridianKey,
}) => (
  <g key={meridianKey} className="pointer-events-none">
    {/* Soft Luminous Under-Track */}
    <path
      d={mainPath}
      fill="none"
      stroke={colorVar}
      strokeWidth="5"
      strokeLinecap="round"
      opacity="0.18"
    />
    {/* Flowing Directional Qi Dashes */}
    <path
      d={mainPath}
      fill="none"
      stroke={colorVar}
      strokeWidth="2.1"
      strokeLinecap="round"
      markerEnd="url(#qiArrow)"
      className="meridian-flow-active"
      opacity="0.95"
    />
    {/* Traveling Qi Luminous Beads (气血循行游珠) */}
    <circle r="3.4" fill="var(--plate-pin-ring)" stroke={colorVar} strokeWidth="1.8" opacity="0.95">
      <animateMotion dur="4.2s" repeatCount="indefinite" path={mainPath} />
    </circle>
    <circle r="2.5" fill={colorVar} opacity="0.82">
      <animateMotion dur="4.2s" begin="-2.1s" repeatCount="indefinite" path={mainPath} />
    </circle>

    {/* Bilateral Contralateral Mirror Channel Flow (对称经脉气血共振) */}
    {mirrorPath && (
      <>
        <path
          d={mirrorPath}
          fill="none"
          stroke={colorVar}
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.12"
        />
        <path
          d={mirrorPath}
          fill="none"
          stroke={colorVar}
          strokeWidth="1.5"
          strokeLinecap="round"
          className="meridian-flow-active"
          opacity="0.62"
        />
        <circle r="2.6" fill={colorVar} opacity="0.65">
          <animateMotion dur="4.2s" begin="-0.7s" repeatCount="indefinite" path={mirrorPath} />
        </circle>
      </>
    )}
  </g>
);

export const BronzePlateArtwork: React.FC<BronzePlateArtworkProps> = ({
  kind,
  showMeridians,
}) => {
  if (kind === 'front') {
    return (
      <g filter="url(#bronzeReliefShadow)">
        {/* Museum Octagonal Pedestal Base (铜人底座) */}
        <ellipse cx="280" cy="602" rx="78" ry="11" fill="url(#bronzePlinthGrad)" stroke="var(--bronze-stroke)" strokeWidth="0.9" opacity="0.8" />
        <ellipse cx="280" cy="599" rx="64" ry="7" fill="none" stroke="var(--bronze-detail)" strokeWidth="0.7" opacity="0.55" />

        {/* === SCULPTED ARMS & HANDS (Continuous Anatomical Paths) === */}
        {/* Viewer's Left Arm (Patient's Right Arm) */}
        <path
          d="M225,172 C210,178 201,196 196,222 C192,246 189,264 185,282 C180,305 174,332 172,350 C168,358 164,369 166,381 C167,388 171,394 174,394 C176,394 177,384 178,376 C179,383 180,396 183,397 C186,397 186,383 187,376 C189,383 190,393 193,393 C196,392 195,378 194,368 C196,363 198,356 194,347 C196,326 203,300 208,280 C214,256 219,232 224,210 Z"
          fill="url(#bronzeLimbLeft)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        {/* Viewer's Right Arm (Patient's Left Arm) */}
        <path
          d="M335,172 C350,178 359,196 364,222 C368,246 371,264 375,282 C380,305 386,332 388,350 C392,358 396,369 394,381 C393,388 389,394 386,394 C384,394 383,384 382,376 C381,383 380,396 377,397 C374,397 374,383 373,376 C371,383 370,393 367,393 C364,392 365,378 366,368 C364,363 362,356 366,347 C364,326 357,300 352,280 C346,256 341,232 336,210 Z"
          fill="url(#bronzeLimbRight)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />

        {/* === SCULPTED LEGS & FEET === */}
        {/* Viewer's Left Leg */}
        <path
          d="M230,336 C224,368 225,406 232,438 C234,447 233,456 231,466 C227,488 228,512 234,536 C237,548 238,558 236,568 C231,578 225,588 229,595 C235,600 256,600 264,595 C268,590 265,580 262,570 C261,558 263,544 267,528 C272,506 273,484 270,464 C269,454 270,444 272,434 C277,406 278,378 279,356 Z"
          fill="url(#bronzeLimbLeft)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        {/* Viewer's Right Leg */}
        <path
          d="M330,336 C336,368 335,406 328,438 C326,447 327,456 329,466 C333,488 332,512 326,536 C323,548 322,558 324,568 C329,578 335,588 331,595 C325,600 304,600 296,595 C292,590 295,580 298,570 C299,558 297,544 293,528 C288,506 287,484 290,464 C291,454 290,444 288,434 C283,406 282,378 281,356 Z"
          fill="url(#bronzeLimbRight)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />

        {/* === SCULPTED TORSO, NECK & PELVIS === */}
        <path
          d="M264,132 L263,152 C254,158 238,162 223,171 C215,179 216,204 224,225 C231,246 236,268 234,290 C231,306 226,322 229,340 C236,352 258,360 280,360 C302,360 324,352 331,340 C334,322 329,306 326,290 C324,268 329,246 336,225 C344,204 345,179 337,171 C322,162 306,158 297,152 L296,132 Z"
          fill="url(#bronzeBodyGrad)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M264,132 L263,152 C254,158 238,162 223,171 C215,179 216,204 224,225 C231,246 236,268 234,290 C231,306 226,322 229,340 C236,352 258,360 280,360 C302,360 324,352 331,340 C334,322 329,306 326,290 C324,268 329,246 336,225 C344,204 345,179 337,171 C322,162 306,158 297,152 L296,132 Z"
          fill="url(#bronzeVertGrad)"
          pointerEvents="none"
        />

        {/* === SCULPTED HEAD & CLASSICAL SONG TOPKNOT (天圣铜人头冠) === */}
        {/* Classical Topknot (束髻) */}
        <path
          d="M269,66 C269,55 273,49 280,49 C287,49 291,55 291,66 Z"
          fill="url(#bronzeHeadGrad)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.15"
        />
        <path d="M268,64 Q280,68 292,64" fill="none" stroke="var(--bronze-detail)" strokeWidth="1" />
        {/* Ears */}
        <path d="M251,91 C246,92 246,109 252,112" fill="url(#bronzeHeadGrad)" stroke="var(--bronze-stroke)" strokeWidth="1.1" />
        <path d="M309,91 C314,92 314,109 308,112" fill="url(#bronzeHeadGrad)" stroke="var(--bronze-stroke)" strokeWidth="1.1" />
        {/* Cranium & Jaw */}
        <path
          d="M280,62 C260,62 251,76 251,95 C251,113 261,132 280,136 C299,132 309,113 309,95 C309,76 300,62 280,62 Z"
          fill="url(#bronzeHeadGrad)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.3"
        />
        {/* Classical Serene Facial Engraving */}
        <g stroke="var(--bronze-detail)" fill="none" strokeLinecap="round" opacity="0.78">
          {/* Hairline */}
          <path d="M256,82 Q280,74 304,82" strokeWidth="0.8" opacity="0.6" />
          {/* Eyebrows */}
          <path d="M261,94 Q269,90 276,94" strokeWidth="1.1" />
          <path d="M284,94 Q291,90 299,94" strokeWidth="1.1" />
          {/* Contemplative Eyes */}
          <path d="M263,99 Q269,97 275,99" strokeWidth="0.9" />
          <path d="M285,99 Q291,97 297,99" strokeWidth="0.9" />
          {/* Nose & Philtrum */}
          <path d="M280,95 L279,109 Q280,111 282,109" strokeWidth="0.9" />
          <line x1="280" y1="112" x2="280" y2="117" strokeWidth="0.7" />
          {/* Lips */}
          <path d="M272,120 Q280,122 288,120" strokeWidth="1" />
          <path d="M275,123 Q280,124.5 285,123" strokeWidth="0.7" opacity="0.7" />
        </g>

        {/* === ANATOMICAL BRONZE ENGRAVING RELIEF LINES === */}
        <g stroke="var(--bronze-detail)" fill="none" strokeLinecap="round" opacity="0.62">
          {/* Neck Sternocleidomastoid V */}
          <path d="M265,137 L277,164 M295,137 L283,164" strokeWidth="0.85" />
          {/* Clavicles (锁骨) */}
          <path d="M276,166 C264,168 248,164 233,170" strokeWidth="1.35" />
          <path d="M284,166 C296,168 312,164 327,170" strokeWidth="1.35" />
          {/* Pectorals (胸大肌下缘) */}
          <path d="M234,218 C245,227 264,228 277,221" strokeWidth="1.15" />
          <path d="M326,218 C315,227 296,228 283,221" strokeWidth="1.15" />
          {/* Nipple Anatomical Benchmarks */}
          <circle cx="248" cy="218" r="1.6" fill="var(--bronze-detail)" />
          <circle cx="312" cy="218" r="1.6" fill="var(--bronze-detail)" />
          {/* Sternum & Costal Arch (胸骨与肋弓) */}
          <line x1="280" y1="170" x2="280" y2="233" strokeWidth="0.85" opacity="0.65" />
          <path d="M242,262 C252,246 268,236 280,234 C292,236 308,246 318,262" strokeWidth="1" strokeDasharray="3 2" />
          {/* Subtle Rectus Abdominis & Linea Alba */}
          <path d="M260,255 Q257,282 262,315" strokeWidth="0.7" opacity="0.5" />
          <path d="M300,255 Q303,282 298,315" strokeWidth="0.7" opacity="0.5" />
          {/* Umbilicus (神阙肚脐) */}
          <circle cx="280" cy="294" r="3.6" fill="var(--plate-bg-inner)" stroke="var(--bronze-stroke)" strokeWidth="1.1" />
          <circle cx="280" cy="294" r="1.1" fill="var(--bronze-detail)" />
          {/* Iliac Crests & Inguinal Fold (腹股沟与耻骨联合) */}
          <path d="M236,326 Q256,348 280,352 Q304,348 324,326" strokeWidth="1" />
          <line x1="270" y1="352" x2="290" y2="352" strokeWidth="1.4" />
          {/* Elbow Creases */}
          <path d="M188,278 Q197,282 206,278" strokeWidth="0.8" />
          <path d="M354,278 Q363,282 372,278" strokeWidth="0.8" />
          {/* Patellae (髌骨) */}
          <path d="M242,438 C242,430 262,430 262,438 C262,447 257,452 252,452 C247,452 242,447 242,438 Z" strokeWidth="1.15" />
          <path d="M298,438 C298,430 318,430 318,438 C318,447 313,452 308,452 C303,452 298,447 298,438 Z" strokeWidth="1.15" />
          {/* Tibial Ridge & Malleoli (胫骨前嵴与内外踝) */}
          <path d="M251,456 L248,554" strokeWidth="0.85" strokeDasharray="4 3" opacity="0.65" />
          <path d="M309,456 L312,554" strokeWidth="0.85" strokeDasharray="4 3" opacity="0.65" />
          <path d="M237,564 Q240,567 238,570 M261,561 Q258,564 260,567" strokeWidth="0.9" />
          <path d="M323,564 Q320,567 322,570 M299,561 Q302,564 300,567" strokeWidth="0.9" />
          {/* Delicate Toe Separations */}
          <path d="M237,594 L238,588 M244,596 L245,589 M251,596 L252,589 M258,595 L258,589" strokeWidth="0.7" />
          <path d="M323,594 L322,588 M316,596 L315,589 M309,596 L308,589 M302,595 L302,589" strokeWidth="0.7" />
        </g>

        {/* === CLASSICAL MERIDIAN PATHWAYS (经脉循行线) === */}
        {showMeridians && (
          <g fill="none" strokeLinecap="round" className="pointer-events-none">
            {/* 任脉 (Ren Mai Midline - Cinnabar) */}
            <path
              d="M280,148 L280,352"
              stroke="var(--meridian-cinnabar)"
              strokeWidth="1.35"
              strokeDasharray="3.5 2.5"
              opacity="0.82"
            />
            {/* 足阳明胃经 (Stomach Meridian - Ochre Gold) */}
            <path
              d="M248,172 L248,218 C248,242 255,268 255,294 C255,326 246,374 242,448 L239,476 C238,510 243,546 248,580"
              stroke="var(--meridian-ochre)"
              strokeWidth="1.15"
              strokeDasharray="3 3"
              opacity="0.76"
            />
            <path
              d="M312,172 L312,218 C312,242 305,268 305,294 C305,326 314,374 318,448 L321,476 C322,510 317,546 312,580"
              stroke="var(--meridian-ochre)"
              strokeWidth="0.9"
              strokeDasharray="3 3"
              opacity="0.38"
            />
            {/* 足太阴脾经 (Spleen Meridian - Celadon Jade) */}
            <path
              d="M296,356 C294,388 294,410 296,424 C296,444 293,456 294,466 C295,492 296,514 295,532 C295,548 297,564 300,582"
              stroke="var(--meridian-jade)"
              strokeWidth="1.2"
              strokeDasharray="3 2.5"
              opacity="0.82"
            />
            {/* 足厥阴肝经 (Liver Meridian Lateral Rib & Foot Branch) */}
            <path
              d="M246,244 C240,256 234,264 232,274"
              stroke="var(--meridian-jade)"
              strokeWidth="1.1"
              strokeDasharray="2.5 2.5"
              opacity="0.72"
            />
          </g>
        )}
      </g>
    );
  }

  if (kind === 'back') {
    return (
      <g filter="url(#bronzeReliefShadow)">
        {/* Museum Octagonal Pedestal Base */}
        <ellipse cx="280" cy="602" rx="78" ry="11" fill="url(#bronzePlinthGrad)" stroke="var(--bronze-stroke)" strokeWidth="0.9" opacity="0.8" />

        {/* Back Arms */}
        <path
          d="M225,172 C210,178 201,196 196,222 C192,246 189,264 185,282 C180,305 174,332 172,350 C168,358 164,369 166,381 C167,388 171,394 174,394 C176,394 177,384 178,376 C179,383 180,396 183,397 C186,397 186,383 187,376 C189,383 190,393 193,393 C196,392 195,378 194,368 C196,363 198,356 194,347 C196,326 203,300 208,280 C214,256 219,232 224,210 Z"
          fill="url(#bronzeLimbLeft)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <path
          d="M335,172 C350,178 359,196 364,222 C368,246 371,264 375,282 C380,305 386,332 388,350 C392,358 396,369 394,381 C393,388 389,394 386,394 C384,394 383,384 382,376 C381,383 380,396 377,397 C374,397 374,383 373,376 C371,383 370,393 367,393 C364,392 365,378 366,368 C364,363 362,356 366,347 C364,326 357,300 352,280 C346,256 341,232 336,210 Z"
          fill="url(#bronzeLimbRight)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />

        {/* Back Legs & Heels */}
        <path
          d="M230,342 C224,372 225,408 232,438 C234,447 233,456 231,466 C227,488 228,512 235,536 C239,550 241,564 239,576 C237,586 240,596 250,597 C260,597 264,588 262,576 C260,564 262,550 266,534 C272,510 273,486 270,464 C269,454 270,444 272,434 C277,406 278,378 279,356 Z"
          fill="url(#bronzeLimbLeft)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M330,342 C336,372 335,408 328,438 C326,447 327,456 329,466 C333,488 332,512 325,536 C321,550 319,564 321,576 C323,586 320,596 310,597 C300,597 296,588 298,576 C300,564 298,550 294,534 C288,510 287,486 290,464 C291,454 290,444 288,434 C283,406 282,378 281,356 Z"
          fill="url(#bronzeLimbRight)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />

        {/* Back Torso & Glutes */}
        <path
          d="M264,128 L263,148 C254,154 238,160 223,170 C215,179 216,204 224,226 C231,248 236,270 234,292 C231,310 225,328 230,350 C237,366 260,368 280,358 C300,368 323,366 330,350 C335,328 329,310 326,292 C324,270 329,248 336,226 C344,204 345,179 337,170 C322,160 306,154 297,148 L296,128 Z"
          fill="url(#bronzeBodyGrad)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />

        {/* Head Back & Song Topknot */}
        <path
          d="M268,66 C268,54 273,48 280,48 C287,48 292,54 292,66 Z"
          fill="url(#bronzeHeadGrad)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.15"
        />
        <path d="M251,91 C246,92 246,109 252,112" fill="url(#bronzeHeadGrad)" stroke="var(--bronze-stroke)" strokeWidth="1.1" />
        <path d="M309,91 C314,92 314,109 308,112" fill="url(#bronzeHeadGrad)" stroke="var(--bronze-stroke)" strokeWidth="1.1" />
        <path
          d="M280,62 C260,62 251,76 251,95 C251,113 261,130 280,132 C299,130 309,113 309,95 C309,76 300,62 280,62 Z"
          fill="url(#bronzeHeadGrad)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.3"
        />

        {/* Dorsal Anatomical Engraving (发际、肩胛、脊柱、腘窝、腓肠肌人字纹) */}
        <g stroke="var(--bronze-detail)" fill="none" strokeLinecap="round" opacity="0.68">
          {/* Occipital Hairline & Nuchal Grooves */}
          <path d="M256,112 Q280,122 304,112" strokeWidth="0.9" />
          <path d="M273,124 L273,146 M287,124 L287,146" strokeWidth="0.8" />
          {/* Scapulae (双侧肩胛骨与肩胛下角平T7) */}
          <path d="M234,182 C244,174 262,178 265,194 C266,214 256,236 244,239 C236,232 230,204 234,182 Z" strokeWidth="1.05" />
          <path d="M326,182 C316,174 298,178 295,194 C294,214 304,236 316,239 C324,232 330,204 326,182 Z" strokeWidth="1.05" />
          {/* Spinal Vertebral Notches C7 -> L5 */}
          {[154, 171, 188, 201, 214, 227, 240, 253, 266, 279, 292, 305, 318, 331, 344].map((vy, i) => (
            <line
              key={i}
              x1={i === 0 ? 275 : 277}
              y1={vy}
              x2={i === 0 ? 285 : 283}
              y2={vy}
              strokeWidth={i === 0 ? 1.8 : 0.9}
              stroke={i === 0 ? 'var(--meridian-cinnabar)' : 'var(--bronze-detail)'}
            />
          ))}
          {/* Sacrum & Gluteal Fold */}
          <path d="M268,348 L280,362 L292,348" strokeWidth="0.9" opacity="0.7" />
          <path d="M235,360 Q256,371 278,362 M282,362 Q304,371 325,360" strokeWidth="1.15" />
          {/* Popliteal Fossa Diamond & Crease (腘横纹) */}
          <path d="M236,448 L266,448 M294,448 L324,448" strokeWidth="1.25" />
          <path d="M250,432 L262,448 L250,464 L238,448 Z" strokeWidth="0.7" opacity="0.45" />
          <path d="M310,432 L322,448 L310,464 L298,448 Z" strokeWidth="0.7" opacity="0.45" />
          {/* Gastrocnemius Inverted-V (腓肠肌人字纹 · 承山) */}
          <path d="M236,492 Q245,498 250,504 Q255,498 264,492" strokeWidth="1.15" />
          <path d="M296,492 Q305,498 310,504 Q315,498 324,492" strokeWidth="1.15" />
          {/* Achilles Tendon */}
          <line x1="250" y1="508" x2="250" y2="578" strokeWidth="1" opacity="0.65" />
          <line x1="310" y1="508" x2="310" y2="578" strokeWidth="1" opacity="0.65" />
        </g>

        {/* === CLASSICAL DORSAL MERIDIANS === */}
        {showMeridians && (
          <g fill="none" strokeLinecap="round" className="pointer-events-none">
            {/* 督脉 (Du Mai Spine Midline - Cinnabar) */}
            <path
              d="M280,122 L280,358"
              stroke="var(--meridian-cinnabar)"
              strokeWidth="1.4"
              strokeDasharray="3.5 2.5"
              opacity="0.85"
            />
            {/* 足太阳膀胱经第一侧线 (旁开1.5寸 - Celadon Jade) */}
            <path
              d="M258,162 L258,354 C258,386 254,418 250,448 L250,502 L250,574"
              stroke="var(--meridian-jade)"
              strokeWidth="1.2"
              strokeDasharray="3 2.5"
              opacity="0.82"
            />
            <path
              d="M302,162 L302,354 C302,386 306,418 310,448 L310,502 L310,574"
              stroke="var(--meridian-jade)"
              strokeWidth="0.95"
              strokeDasharray="3 2.5"
              opacity="0.4"
            />
            {/* 膀胱经第二侧线 (旁开3寸 - Subtle Ochre) */}
            <path
              d="M242,174 L242,336 M318,174 L318,336"
              stroke="var(--meridian-ochre)"
              strokeWidth="0.8"
              strokeDasharray="2 3.5"
              opacity="0.42"
            />
            {/* Subtle Contralateral Reference Dots on Right Bladder Line */}
            {[188, 214, 240, 266, 292, 318].map((sy, idx) => (
              <circle key={idx} cx="302" cy={sy} r="2.2" fill="var(--meridian-jade)" opacity="0.35" />
            ))}
          </g>
        )}
      </g>
    );
  }

  if (kind === 'side') {
    return (
      <g filter="url(#bronzeReliefShadow)">
        {/* Museum Octagonal Pedestal Base (侧人铜像底座) */}
        <ellipse cx="284" cy="602" rx="74" ry="11" fill="url(#bronzePlinthGrad)" stroke="var(--bronze-stroke)" strokeWidth="0.9" opacity="0.82" />
        <ellipse cx="284" cy="599" rx="60" ry="7" fill="none" stroke="var(--bronze-detail)" strokeWidth="0.7" opacity="0.55" />

        {/* === LATERAL PROFILE FULL BODY (面向右侧 · 少阳侧身全览) === */}
        {/* Slight Back-Swept Lateral Arm (后垂侧臂，避免遮挡侧胁期门章门带脉) */}
        <path
          d="M262,174
             C252,182 246,204 244,234
             C242,262 238,292 235,322
             C233,344 233,358 232,372
             C231,384 235,394 240,394
             C245,394 247,382 247,370
             C250,350 253,322 256,290
             C260,254 265,222 269,192 Z"
          fill="url(#bronzeLimbLeft)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Sculpted Lateral Lower Limb & Foot Facing Right (侧身股骨外侧、腓骨与外踝足背) */}
        <path
          d="M250,334
             C244,364 246,404 256,440
             C260,452 257,466 254,484
             C251,508 254,536 260,560
             C259,572 254,582 256,591
             C259,598 276,599 294,598
             C310,598 328,596 332,590
             C334,584 322,578 308,572
             C297,567 290,560 288,548
             C291,524 294,496 293,468
             C292,456 296,444 298,432
             C304,398 306,362 302,332 Z"
          fill="url(#bronzeBodyGrad)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />

        {/* Sculpted Lateral Torso, Chest, Abdomen & Buttock (侧身胸腹与腰骶曲线) */}
        <path
          d="M262,126
             L259,150
             C249,160 245,180 247,208
             C249,234 252,260 250,288
             C246,312 242,330 248,352
             C254,368 278,370 298,358
             C308,342 310,318 308,294
             C307,274 313,254 316,232
             C319,206 315,182 302,166
             C294,157 290,148 290,136
             L288,124 Z"
          fill="url(#bronzeBodyGrad)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M262,126 L259,150 C249,160 245,180 247,208 C249,234 252,260 250,288 C246,312 242,330 248,352 C254,368 278,370 298,358 C308,342 310,318 308,294 C307,274 313,254 316,232 C319,206 315,182 302,166 C294,157 290,148 290,136 L288,124 Z"
          fill="url(#bronzeVertGrad)"
          pointerEvents="none"
        />

        {/* Sculpted Lateral Head, Classical Song Topknot & Facial Profile (侧首束髻与眉鼻颌轮廓) */}
        {/* Classical Topknot Profile */}
        <path
          d="M262,64 C260,53 265,48 272,49 C279,50 282,56 280,66 Z"
          fill="url(#bronzeHeadGrad)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.15"
        />
        <path d="M260,62 Q271,66 282,64" fill="none" stroke="var(--bronze-detail)" strokeWidth="0.95" />
        {/* Cranium + Classical Profile Nose, Lips & Chin */}
        <path
          d="M274,62
             C254,62 245,78 247,98
             C249,114 257,124 263,130
             L288,132
             C296,132 302,127 302,121
             C300,118 304,116 303,112
             C301,109 306,108 309,104
             C310,101 304,96 303,90
             C304,76 294,62 274,62 Z"
          fill="url(#bronzeHeadGrad)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />

        {/* Lateral Anatomical Engraving Details (耳廓、胸锁乳突肌、胁肋、髂嵴、大转子、腓骨小头与外踝) */}
        <g stroke="var(--bronze-detail)" fill="none" strokeLinecap="round" opacity="0.68">
          {/* Profile Eye & Eyebrow */}
          <path d="M294,88 Q299,86 302,89" strokeWidth="1" />
          <path d="M295,93 Q299,92 301,94" strokeWidth="0.9" />
          {/* Classical Ear Helix (耳廓 · 翳风定位基准) */}
          <path d="M276,94 C270,94 268,108 274,114 C278,116 281,111 280,104" strokeWidth="1.2" />
          <path d="M275,99 C272,102 273,108 276,109" strokeWidth="0.8" opacity="0.7" />
          {/* Sternocleidomastoid & Nape (胸锁乳突肌与项后大筋) */}
          <path d="M273,118 L292,158" strokeWidth="1" />
          <path d="M264,122 L262,152" strokeWidth="0.85" opacity="0.65" />
          {/* Lateral Ribcage Arcs (侧胁肋弓 · 期门/章门/京门基准) */}
          <path d="M276,208 C288,216 302,216 312,210" strokeWidth="0.85" opacity="0.6" />
          <path d="M274,226 C288,234 303,234 313,228" strokeWidth="0.9" opacity="0.65" />
          <path d="M272,246 C286,254 300,254 310,246" strokeWidth="0.95" opacity="0.72" />
          <path d="M268,266 C282,276 294,276 304,268" strokeWidth="1" strokeDasharray="3 2" opacity="0.78" />
          {/* Iliac Crest & Waist Belt Line (髂骨嵴与带脉水平线) */}
          <path d="M254,300 C272,305 290,305 306,300" strokeWidth="1.05" strokeDasharray="3.5 2.5" opacity="0.8" />
          <path d="M256,316 C272,310 292,314 302,328" strokeWidth="1.15" />
          {/* Greater Trochanter Contour (股骨大转子 · 环跳) */}
          <circle cx="268" cy="354" r="6" strokeWidth="0.85" strokeDasharray="2.5 2" opacity="0.6" />
          {/* Iliotibial Tract (髂胫束 · 风市) */}
          <path d="M272,364 L278,448" strokeWidth="0.85" strokeDasharray="4 3" opacity="0.6" />
          {/* Lateral Patella & Fibular Head (髌骨侧面与腓骨小头 · 阳陵泉) */}
          <path d="M296,434 C302,442 301,452 294,458" strokeWidth="1.15" />
          <circle cx="276" cy="454" r="4.5" strokeWidth="1.05" opacity="0.75" />
          {/* Fibula Shaft & Lateral Malleolus (腓骨外缘与外踝 · 悬钟) */}
          <line x1="276" y1="462" x2="276" y2="556" strokeWidth="0.9" strokeDasharray="4 3" opacity="0.62" />
          <circle cx="277" cy="563" r="4.5" strokeWidth="1.2" opacity="0.8" />
          {/* Lateral Foot Arch & 4th/5th Metatarsal Ridge (足背外侧 · 足临泣) */}
          <path d="M276,574 C290,578 306,584 324,590" strokeWidth="0.9" opacity="0.65" />
        </g>

        {/* Classical Lateral Shaoyang Meridians (足少阳胆经 + 手少阳三焦经 + 带脉) */}
        {showMeridians && (
          <g fill="none" strokeLinecap="round" className="pointer-events-none">
            {/* 足少阳胆经 (Gallbladder Meridian - Celadon Jade) */}
            <path
              d="M296,96 C284,84 268,94 264,120 C266,138 268,150 270,162 C278,196 290,236 294,274 L292,300 C282,320 272,336 268,354 C272,376 275,392 276,404 C278,426 280,444 279,458 C278,488 277,514 276,536 C278,554 282,566 292,574 L312,584"
              stroke="var(--meridian-jade)"
              strokeWidth="1.35"
              strokeDasharray="3.5 2.5"
              opacity="0.85"
            />
            {/* 手少阳三焦经 (Sanjiao Meridian - Ochre Gold) */}
            <path
              d="M242,368 C246,326 248,284 252,240 C256,204 260,178 266,156 C272,138 274,126 275,116 C276,104 282,94 294,94"
              stroke="var(--meridian-ochre)"
              strokeWidth="1.1"
              strokeDasharray="3 3"
              opacity="0.72"
            />
            {/* 带脉约束环线 (Belt Vessel - Cinnabar) */}
            <path
              d="M248,298 Q278,308 308,298"
              stroke="var(--meridian-cinnabar)"
              strokeWidth="1.25"
              strokeDasharray="3 2"
              opacity="0.76"
            />
          </g>
        )}
      </g>
    );
  }

  if (kind === 'head') {
    return (
      <g filter="url(#bronzeReliefShadow)">
        {/* Sculpted Neck & Classical Collar / Shoulders Base */}
        <path
          d="M156,558 C178,510 212,482 232,462 L236,392 L324,392 L328,462 C348,482 382,510 404,558 Q280,582 156,558 Z"
          fill="url(#bronzeBodyGrad)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Classical Ears (Detailed Helix & Earlobe) */}
        <path
          d="M181,248 C163,246 154,266 157,294 C160,320 168,342 181,346 C187,346 188,334 186,322"
          fill="url(#bronzeHeadGrad)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.35"
        />
        <path
          d="M379,248 C397,246 406,266 403,294 C400,320 392,342 379,346 C373,346 372,334 374,322"
          fill="url(#bronzeHeadGrad)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.35"
        />
        <path d="M174,262 C164,268 164,296 171,316 C175,326 179,322 178,312" fill="none" stroke="var(--bronze-detail)" strokeWidth="1" opacity="0.7" />
        <path d="M386,262 C396,268 396,296 389,316 C385,326 381,322 382,312" fill="none" stroke="var(--bronze-detail)" strokeWidth="1" opacity="0.7" />

        {/* Monumental Cranium & Classical Face Silhouette */}
        <path
          d="M280,96 C214,96 178,148 178,224 C178,288 190,342 216,386 C236,418 258,434 280,434 C302,434 324,418 344,386 C370,342 382,288 382,224 C382,148 346,96 280,96 Z"
          fill="url(#bronzeHeadGrad)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.5"
        />

        {/* Classical Song Mingtang Facial Engraving */}
        <g stroke="var(--bronze-detail)" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Classical Hairline (前发际与鬓角) */}
          <path
            d="M183,210 C190,188 214,174 280,174 C346,174 370,188 377,210"
            strokeWidth="1.1"
            strokeDasharray="4 3"
            opacity="0.72"
          />
          {/* Forehead Subtle Shading Arc */}
          <path d="M220,198 Q280,192 340,198" strokeWidth="0.7" opacity="0.35" />

          {/* Arched Eyebrows (双眉与印堂) */}
          <path d="M206,238 C222,222 246,222 263,234" strokeWidth="2.1" />
          <path d="M354,238 C338,222 314,222 297,234" strokeWidth="2.1" />

          {/* Serene Almond Eyes */}
          <path d="M214,262 C226,251 248,251 260,262 C248,270 226,270 214,262 Z" strokeWidth="1.3" fill="var(--plate-bg-inner)" fillOpacity="0.35" />
          <path d="M346,262 C334,251 312,251 300,262 C312,270 334,270 346,262 Z" strokeWidth="1.3" fill="var(--plate-bg-inner)" fillOpacity="0.35" />
          {/* Upper Eyelid Creases & Pupils */}
          <path d="M216,254 C228,246 248,246 259,255" strokeWidth="0.85" opacity="0.7" />
          <path d="M344,254 C332,246 312,246 301,255" strokeWidth="0.85" opacity="0.7" />
          <circle cx="237" cy="261" r="4.2" fill="var(--bronze-detail)" opacity="0.75" />
          <circle cx="323" cy="261" r="4.2" fill="var(--bronze-detail)" opacity="0.75" />

          {/* Sculpted Nose Bridge, Tip & Alar Wings */}
          <path d="M273,242 C271,274 269,302 262,318 C256,324 260,331 268,330" strokeWidth="1.2" />
          <path d="M287,242 C289,274 291,302 298,318 C304,324 300,331 292,330" strokeWidth="1.2" />
          <path d="M266,327 Q280,336 294,327" strokeWidth="1.25" />

          {/* Carved Philtrum (人中沟) */}
          <path d="M275,334 Q274,348 275,361" strokeWidth="1" opacity="0.8" />
          <path d="M285,334 Q286,348 285,361" strokeWidth="1" opacity="0.8" />

          {/* Classical Lips & Chin */}
          <path d="M244,372 C256,366 269,362 280,367 C291,362 304,366 316,372" strokeWidth="1.35" />
          <path d="M244,372 Q280,378 316,372" strokeWidth="1.1" />
          <path d="M250,374 C264,386 296,386 310,374" strokeWidth="1.15" />
          <path d="M267,406 Q280,411 293,406" strokeWidth="0.9" opacity="0.65" />

          {/* Neck Sternocleidomastoid & Clavicle Hints */}
          <path d="M236,416 L266,522 M324,416 L294,522" strokeWidth="1" opacity="0.55" />
          <path d="M188,530 Q236,518 272,532 M372,530 Q324,518 288,532" strokeWidth="1.2" opacity="0.58" />
        </g>

        {/* Classical Head Meridians */}
        {showMeridians && (
          <g fill="none" strokeLinecap="round" className="pointer-events-none">
            {/* 督脉正中线 */}
            <path
              d="M280,96 L280,365"
              stroke="var(--meridian-cinnabar)"
              strokeWidth="1.3"
              strokeDasharray="3.5 2.5"
              opacity="0.78"
            />
            {/* 两耳尖连线定位百会虚线 */}
            <path
              d="M168,252 Q280,100 392,252"
              stroke="var(--meridian-ochre)"
              strokeWidth="1"
              strokeDasharray="3 3"
              opacity="0.6"
            />
            {/* 胆经颈后风池参考弧 */}
            <path
              d="M196,356 Q204,388 216,408 L224,468"
              stroke="var(--meridian-jade)"
              strokeWidth="1.15"
              strokeDasharray="3 2.5"
              opacity="0.76"
            />
            <circle cx="344" cy="408" r="2.8" fill="var(--meridian-jade)" opacity="0.35" />
          </g>
        )}
      </g>
    );
  }

  if (kind === 'hand') {
    return (
      <g filter="url(#bronzeReliefShadow)">
        {/* Sculpted Upward Classical Hand & Forearm (手掌前臂正观) */}
        <path
          d="M242,570
             L244,394
             C236,374 224,352 214,332
             C198,308 180,290 162,272
             C152,262 152,248 162,243
             C172,238 184,247 196,260
             C208,272 216,282 224,284
             C226,264 224,226 223,186
             C222,154 224,132 232,124
             C240,118 248,128 249,154
             L254,228
             C258,224 264,222 266,222
             L268,142
             C269,112 273,98 281,98
             C289,98 293,112 294,142
             L296,222
             C300,222 305,224 308,228
             L314,154
             C316,126 322,116 329,118
             C337,120 339,134 338,162
             L333,240
             C337,241 341,244 343,248
             L354,186
             C357,164 364,158 370,162
             C377,166 377,180 373,204
             L358,288
             C354,322 346,356 332,394
             L334,570
             Q288,582 242,570 Z"
          fill="url(#bronzeBodyGrad)"
          stroke="var(--bronze-stroke)"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />

        {/* Classical Hand Creases, Finger Joints & Forearm Tendons */}
        <g stroke="var(--bronze-detail)" fill="none" strokeLinecap="round" opacity="0.68">
          {/* Wrist Crease (腕横纹 - 内关骨度基准线) */}
          <path d="M244,392 Q288,399 332,392" strokeWidth="1.6" stroke="var(--meridian-cinnabar)" opacity="0.82" />
          <path d="M245,400 Q288,406 331,400" strokeWidth="0.9" opacity="0.55" />
          {/* Two Flexor Tendons on Forearm (掌长肌腱与桡侧腕屈肌腱) */}
          <line x1="274" y1="398" x2="274" y2="554" strokeWidth="1.1" />
          <line x1="286" y1="398" x2="286" y2="554" strokeWidth="1.1" />
          {/* Palmar Creases (鱼际与掌纹) */}
          <path d="M230,308 C248,324 256,354 252,386" strokeWidth="1.25" />
          <path d="M236,282 C264,292 296,304 334,324" strokeWidth="1.1" />
          <path d="M254,264 C282,268 314,274 348,286" strokeWidth="1.1" />
          {/* Metacarpal Bone Hints for Hegu (第一、二掌骨轮廓) */}
          <path d="M180,264 L224,308 M234,244 L236,302" strokeWidth="0.95" strokeDasharray="3 2.5" opacity="0.7" />
          {/* Finger Joint Creases */}
          <path d="M226,162 L245,162 M228,196 L248,196" strokeWidth="0.85" />
          <path d="M270,138 L291,138 M270,178 L292,178" strokeWidth="0.85" />
          <path d="M316,154 L335,154 M314,192 L334,192" strokeWidth="0.85" />
          <path d="M353,196 L371,200 M348,226 L366,230" strokeWidth="0.85" />
          <path d="M174,266 L186,256" strokeWidth="0.85" />
        </g>

        {/* Classical Hand Meridians & All 5 Fingertip Shixuan Markers */}
        {showMeridians && (
          <g fill="none" strokeLinecap="round" className="pointer-events-none">
            {/* 手厥阴心包经 (Pericardium Meridian - Cinnabar) */}
            <path
              d="M280,558 L280,396 C280,336 280,260 280,106"
              stroke="var(--meridian-cinnabar)"
              strokeWidth="1.25"
              strokeDasharray="3.5 2.5"
              opacity="0.78"
            />
            {/* 手阳明大肠经 (Large Intestine Meridian through Hegu - Ochre) */}
            <path
              d="M233,128 C232,190 226,246 218,286 C216,326 238,366 252,394 L256,554"
              stroke="var(--meridian-ochre)"
              strokeWidth="1.15"
              strokeDasharray="3 2.5"
              opacity="0.76"
            />
            {/* Secondary Shixuan Fingertip Dots */}
            {[
              [162, 248],
              [233, 126],
              [328, 122],
              [368, 166],
            ].map(([fx, fy], idx) => (
              <circle
                key={idx}
                cx={fx}
                cy={fy}
                r="3.2"
                fill="var(--meridian-cinnabar)"
                stroke="var(--plate-pin-ring)"
                strokeWidth="1.2"
                opacity="0.78"
              />
            ))}
          </g>
        )}
      </g>
    );
  }

  // Foot Sole (足底涌泉明堂精雕图)
  return (
    <g filter="url(#bronzeReliefShadow)">
      {/* Five Anatomically Sculpted Individual Toes (五趾分明) */}
      {/* 1. Great Toe (大趾 - Medial Left) */}
      <ellipse cx="228" cy="144" rx="22" ry="32" transform="rotate(-6 228 144)" fill="url(#bronzeHeadGrad)" stroke="var(--bronze-stroke)" strokeWidth="1.35" />
      {/* 2. Second Toe */}
      <ellipse cx="264" cy="142" rx="13" ry="25" transform="rotate(-2 264 142)" fill="url(#bronzeHeadGrad)" stroke="var(--bronze-stroke)" strokeWidth="1.3" />
      {/* 3. Third Toe */}
      <ellipse cx="292" cy="150" rx="12" ry="22" transform="rotate(4 292 150)" fill="url(#bronzeHeadGrad)" stroke="var(--bronze-stroke)" strokeWidth="1.3" />
      {/* 4. Fourth Toe */}
      <ellipse cx="318" cy="166" rx="11" ry="19" transform="rotate(9 318 166)" fill="url(#bronzeHeadGrad)" stroke="var(--bronze-stroke)" strokeWidth="1.25" />
      {/* 5. Little Toe */}
      <ellipse cx="340" cy="190" rx="10" ry="16" transform="rotate(14 340 190)" fill="url(#bronzeHeadGrad)" stroke="var(--bronze-stroke)" strokeWidth="1.25" />

      {/* Sculpted Plantar Sole with Medial Longitudinal Arch (足底掌弓与足跟) */}
      <path
        d="M206,184
           C196,204 196,244 208,284
           C222,328 228,364 222,408
           C216,448 214,488 224,522
           C234,552 256,564 282,564
           C310,564 332,548 338,516
           C345,480 342,434 346,386
           C350,336 360,282 356,236
           C354,212 344,198 326,188
           C304,176 266,170 232,174
           C218,176 211,179 206,184 Z"
        fill="url(#bronzeBodyGrad)"
        stroke="var(--bronze-stroke)"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />

      {/* Plantar Anatomical Contours */}
      <g stroke="var(--bronze-detail)" fill="none" strokeLinecap="round" opacity="0.65">
        {/* Ball of Foot Pad Contour (前脚掌隆起) */}
        <path d="M214,254 Q246,278 278,268 Q316,258 346,274" strokeWidth="1.15" />
        {/* Medial Longitudinal Arch Hollow (足心凹陷) */}
        <path d="M236,300 C252,334 256,384 244,442" strokeWidth="1.1" strokeDasharray="3 3" />
        {/* Heel Pad Contour (足跟垫) */}
        <path d="M236,496 Q282,482 328,498" strokeWidth="1" opacity="0.7" />
        {/* Toe Pad Creases */}
        <path d="M216,154 Q228,160 240,154" strokeWidth="0.85" />
        <path d="M256,150 Q264,154 272,150" strokeWidth="0.8" />
        <path d="M285,158 Q292,162 299,158" strokeWidth="0.8" />
        <path d="M312,173 Q318,176 324,173" strokeWidth="0.8" />
      </g>

      {/* Proportional 1/3 & 2/3 Golden Benchmark Line + Kidney Meridian */}
      {showMeridians && (
        <g fill="none" strokeLinecap="round" className="pointer-events-none">
          {/* 足底前1/3与后2/3折量横线 */}
          <line
            x1="192"
            y1="272"
            x2="368"
            y2="272"
            stroke="var(--meridian-cinnabar)"
            strokeWidth="1.15"
            strokeDasharray="4 3"
            opacity="0.75"
          />
          {/* 足少阴肾经起始循行线 (起于小趾之下，邪走足心涌泉，出于然谷) */}
          <path
            d="M342,202 C332,232 308,256 280,272 C254,286 236,312 226,356"
            stroke="var(--meridian-jade)"
            strokeWidth="1.35"
            strokeDasharray="3.5 2.5"
            opacity="0.84"
          />
          {/* Proportion Labels (前1/3 · 后2/3) */}
          <g stroke="var(--plate-frame)" strokeWidth="0.8" opacity="0.72">
            <line x1="176" y1="176" x2="176" y2="270" />
            <line x1="172" y1="176" x2="180" y2="176" />
            <line x1="172" y1="270" x2="180" y2="270" />
            <line x1="176" y1="274" x2="176" y2="560" />
            <line x1="172" y1="274" x2="180" y2="274" />
            <line x1="172" y1="560" x2="180" y2="560" />
          </g>
          <text x="166" y="226" textAnchor="end" fontSize="8.5" fontFamily="serif" fill="var(--plate-ink-muted)">
            前 1/3
          </text>
          <text x="166" y="420" textAnchor="end" fontSize="8.5" fontFamily="serif" fill="var(--plate-ink-muted)">
            后 2/3
          </text>
        </g>
      )}
    </g>
  );
};
