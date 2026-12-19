import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Acupoint, acupunctureData } from '../data/acupuncture';
import {
  MERIDIAN_FLOW_REGISTRY,
  MeridianFlowSpec,
  getAcupointSafetyGuide,
} from '../data/acupointSafety';
import { ReferenceTarget } from './ReferenceDrawer';
import {
  Crosshair,
  Zap,
  Ruler,
  Award,
  Eye,
  Compass,
  ArrowUpRight,
  Play,
  Pause,
  BookOpen,
  ShieldAlert,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Target,
} from 'lucide-react';
import {
  BronzePlateDefs,
  SongPlateFrame,
  BronzePlateArtwork,
  MeridianFlowOverlay,
  PlateKind,
} from './bronzeFigurePlates';

interface BodyMapProps {
  selectedPoint: Acupoint;
  onSelectPoint: (point: Acupoint) => void;
  onOpenReference?: (target: ReferenceTarget) => void;
  activeAtlasMeridian?: string;
  activePairName?: string | null;
  onSelectPairName?: (name: string | null) => void;
}

export type ViewMode = 'front' | 'back' | 'side' | 'head' | 'hand' | 'foot' | 'emergency9';
type StudyMode = 'atlas' | 'exam';
type ExamDifficulty = 'standard' | 'clinical';

export interface ClassicPairDemo {
  name: string;
  plate: PlateKind;
  pointA: { name: string; label: string; x: number; y: number };
  pointB: { name: string; label: string; x: number; y: number };
  ctrlX: number;
  ctrlY: number;
  formulaNote: string;
}

export const CLASSIC_PAIR_DEMOS: ClassicPairDemo[] = [
  {
    name: '开四关',
    plate: 'front',
    pointA: { name: '合谷穴', label: '合谷（气主）', x: 176, y: 372 },
    pointB: { name: '太冲穴', label: '太冲（血主）', x: 250, y: 578 },
    ctrlX: 142,
    ctrlY: 486,
    formulaNote: '手阳明合谷配足厥阴太冲，一气一血、一阳一阴，大开周身四关郁滞，止剧痛、平肝风、解惊厥。',
  },
  {
    name: '八脉交会',
    plate: 'front',
    pointA: { name: '内关穴', label: '内关（阴维）', x: 184, y: 332 },
    pointB: { name: '公孙穴', label: '公孙（冲脉）', x: 300, y: 584 },
    ctrlX: 258,
    ctrlY: 454,
    formulaNote: '「公孙冲脉胃心胸，内关阴维下总同。」上下呼应，专治心胸痞闷、胃脘剧痛、恶心呃逆与心悸。',
  },
  {
    name: '后天之本',
    plate: 'front',
    pointA: { name: '足三里', label: '足三里（胃合）', x: 239, y: 476 },
    pointB: { name: '三阴交', label: '三阴交（三阴会）', x: 295, y: 532 },
    ctrlX: 286,
    ctrlY: 470,
    formulaNote: '阳明燥土配太阴湿土，脾胃同调、气血双补，凡虚劳调养、妇科经带与消化沉疴皆为首务。',
  },
  {
    name: '阴阳跷脉',
    plate: 'back',
    pointA: { name: '申脉穴', label: '申脉（阳跷）', x: 238, y: 572 },
    pointB: { name: '照海穴', label: '照海（阴跷）', x: 298, y: 572 },
    ctrlX: 268,
    ctrlY: 518,
    formulaNote: '「照海阴跷膈喉咙，申脉阳跷目内眦。」调和昼夜阴阳卫气开阖，治顽固失眠、嗜睡及癫痫昼夜发作。',
  },
  {
    name: '通督脉阳维',
    plate: 'back',
    pointA: { name: '后溪穴', label: '后溪（通督）', x: 192, y: 374 },
    pointB: { name: '申脉穴', label: '申脉（阳跷）', x: 238, y: 572 },
    ctrlX: 158,
    ctrlY: 474,
    formulaNote: '手足太阳同名经上下共振，通督脉而利阳跷，专克项强落枕、脊柱督脉痛与肩背拘急。',
  },
  {
    name: '腰背四总穴',
    plate: 'back',
    pointA: { name: '委中穴', label: '委中（血郄）', x: 250, y: 448 },
    pointB: { name: '承山穴', label: '承山（舒筋）', x: 250, y: 502 },
    ctrlX: 204,
    ctrlY: 475,
    formulaNote: '「腰背委中求」合承山舒筋解痉，专治急性腰扭伤、坐骨神经沿膀胱经放射痛与腓肠肌转筋。',
  },
  {
    name: '金水相生',
    plate: 'back',
    pointA: { name: '复溜穴', label: '复溜（母穴）', x: 304, y: 546 },
    pointB: { name: '太溪穴', label: '太溪（原穴）', x: 300, y: 568 },
    ctrlX: 344,
    ctrlY: 556,
    formulaNote: '复溜属金为肾水之母，太溪为肾经原穴，母子相配大补肾阳肾精，治水肿、汗证及肾虚腰冷。',
  },
];

export interface PrecisionAcupoint {
  id: string;
  name: string;
  shortLabel?: string;
  meridian: string;
  x: number; // SVG viewBox coordinates (0~560, 0~660)
  y: number;
  view: PlateKind;
  calloutSide: 'left' | 'right';
  labelY: number;
  isEmergency9?: boolean;
  emergencyOrder?: number;
  emergencyMethod?: string;
  emergencyFullBody?: {
    x: number;
    y: number;
    calloutSide: 'left' | 'right';
    labelY: number;
    isPosterior?: boolean;
    sideTag?: string;
  };
  boneBenchmark: string;
  cunFormula: string;
  cunRuler?: {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    label: string;
  };
}

const VIEW_LABELS: Record<PlateKind, string> = {
  front: '全身正面',
  back: '全身背面',
  side: '侧身少阳',
  head: '头面五官',
  hand: '手臂经穴',
  foot: '足底涌泉',
};

// 严谨依据《灵枢·骨度》《铜人腧穴针灸图经》与倪师《人纪·针灸》标准骨度校准 (560×660)
export const PRECISION_POINTS: PrecisionAcupoint[] = [
  // ================= 1. 全身正面 (Front) =================
  {
    id: 'zhongfu',
    name: '中府穴',
    shortLabel: '中府',
    meridian: '手太阴肺经',
    x: 236,
    y: 186,
    view: 'front',
    calloutSide: 'left',
    labelY: 162,
    boneBenchmark: '胸前壁外上方，平第1肋间隙，距前正中线旁开6寸',
    cunFormula: '云门穴直下1寸，肺之募穴，手足太阴交会，向外斜刺防气胸',
    cunRuler: { fromX: 280, fromY: 186, toX: 236, toY: 186, label: '前正中线旁开6寸 · 第1肋间' },
  },
  {
    id: 'tiantu',
    name: '天突穴',
    shortLabel: '天突',
    meridian: '任脉',
    x: 280,
    y: 166,
    view: 'front',
    calloutSide: 'right',
    labelY: 146,
    boneBenchmark: '胸骨柄上窝正中（结喉下2寸）',
    cunFormula: '任脉循行胸骨柄切迹正中凹陷处，先直刺0.2寸后贴胸骨后缘向下平刺',
    cunRuler: { fromX: 280, fromY: 140, toX: 280, toY: 166, label: '喉结下2寸 · 胸骨柄上窝' },
  },
  {
    id: 'shanzhong',
    name: '膻中穴',
    shortLabel: '膻中',
    meridian: '任脉',
    x: 280,
    y: 218,
    view: 'front',
    calloutSide: 'right',
    labelY: 182,
    boneBenchmark: '两乳头连线中点，平第4肋间隙',
    cunFormula: '胸剑联合上1.6寸，气之会穴，沿皮平刺或温和艾灸',
    cunRuler: { fromX: 248, fromY: 218, toX: 312, toY: 218, label: '两乳头连线中点 (第4肋间)' },
  },
  {
    id: 'zhongwan',
    name: '中脘穴',
    shortLabel: '中脘',
    meridian: '任脉',
    x: 280,
    y: 260,
    view: 'front',
    calloutSide: 'right',
    labelY: 218,
    boneBenchmark: '胸剑联合（鸠尾）与神阙（肚脐）连线中点',
    cunFormula: '胸剑联合至肚脐共8寸，中脘直上神阙4寸（腑会、胃之募穴）',
    cunRuler: { fromX: 280, fromY: 234, toX: 280, toY: 294, label: '胸剑与肚脐8寸之中点 (直上4寸)' },
  },
  {
    id: 'shuifen',
    name: '水分穴',
    shortLabel: '水分',
    meridian: '任脉',
    x: 280,
    y: 276,
    view: 'front',
    calloutSide: 'right',
    labelY: 252,
    boneBenchmark: '神阙直上1寸',
    cunFormula: '肚脐正上方1寸，主司全身水液分流，水肿腹胀常施艾灸',
    cunRuler: { fromX: 280, fromY: 294, toX: 280, toY: 276, label: '神阙直上1寸' },
  },
  {
    id: 'shenque',
    name: '神阙穴',
    shortLabel: '神阙',
    meridian: '任脉',
    x: 280,
    y: 294,
    view: 'front',
    calloutSide: 'right',
    labelY: 286,
    isEmergency9: true,
    emergencyOrder: 8,
    emergencyMethod: '禁针！大艾炷隔盐灸50~100壮，救中风脱证、四肢厥逆虚脱',
    emergencyFullBody: { x: 280, y: 294, calloutSide: 'right', labelY: 294 },
    boneBenchmark: '脐窝正中',
    cunFormula: '腹部骨度核心立极点，上至胸剑8寸，下至曲骨5寸',
    cunRuler: { fromX: 280, fromY: 234, toX: 280, toY: 352, label: '腹部骨度原点 · 上8寸下5寸' },
  },
  {
    id: 'qihai',
    name: '气海穴',
    shortLabel: '气海',
    meridian: '任脉',
    x: 280,
    y: 312,
    view: 'front',
    calloutSide: 'right',
    labelY: 320,
    boneBenchmark: '神阙直下1.5寸',
    cunFormula: '脐下1.5寸，肓之原穴，大补先天丹田元气',
    cunRuler: { fromX: 280, fromY: 294, toX: 280, toY: 312, label: '脐下1.5寸 · 先天丹田' },
  },
  {
    id: 'guanyuan',
    name: '关元穴',
    shortLabel: '关元',
    meridian: '任脉',
    x: 280,
    y: 328,
    view: 'front',
    calloutSide: 'right',
    labelY: 354,
    boneBenchmark: '神阙直下3寸（脐与耻骨联合连线上3/5处）',
    cunFormula: '神阙至耻骨联合共5寸，关元直下3寸，小肠之募穴，真火命门根基',
    cunRuler: { fromX: 280, fromY: 294, toX: 280, toY: 352, label: '脐下3寸 (脐至耻骨5寸之3/5)' },
  },
  {
    id: 'zhongji',
    name: '中极穴',
    shortLabel: '中极',
    meridian: '任脉',
    x: 280,
    y: 342,
    view: 'front',
    calloutSide: 'right',
    labelY: 388,
    boneBenchmark: '神阙直下4寸（耻骨联合上1寸）',
    cunFormula: '膀胱之募穴，主治小便不利、遗精淋症',
    cunRuler: { fromX: 280, fromY: 352, toX: 280, toY: 342, label: '耻骨联合上1寸' },
  },
  {
    id: 'qimen',
    name: '期门穴',
    shortLabel: '期门',
    meridian: '足厥阴肝经',
    x: 246,
    y: 244,
    view: 'front',
    calloutSide: 'left',
    labelY: 204,
    boneBenchmark: '乳头直下，第6肋间隙',
    cunFormula: '肝之募穴，沿肋斜刺0.5寸，疏肝利胆、治热入血室',
    cunRuler: { fromX: 248, fromY: 218, toX: 246, toY: 244, label: '乳头直下第6肋间' },
  },
  {
    id: 'zhangmen',
    name: '章门穴',
    shortLabel: '章门',
    meridian: '足厥阴肝经',
    x: 232,
    y: 274,
    view: 'front',
    calloutSide: 'left',
    labelY: 244,
    boneBenchmark: '第11肋游离端下际（腋中线侧腹部）',
    cunFormula: '脾之募穴，脏会章门，调理五脏六腑积聚虚痞',
    cunRuler: { fromX: 224, fromY: 246, toX: 232, toY: 274, label: '第11肋游离末端下际' },
  },
  {
    id: 'quchi',
    name: '曲池穴',
    shortLabel: '曲池',
    meridian: '手阳明大肠经',
    x: 194,
    y: 276,
    view: 'front',
    calloutSide: 'left',
    labelY: 282,
    boneBenchmark: '屈肘成直角，肘横纹外侧端与肱骨外上髁连线中点',
    cunFormula: '大肠经合穴，清热解表、降压化湿通络之王，直刺1~1.5寸',
    cunRuler: { fromX: 186, fromY: 276, toX: 208, toY: 276, label: '肘横纹外侧端凹陷中' },
  },
  {
    id: 'tianshu',
    name: '天枢穴',
    shortLabel: '天枢',
    meridian: '足阳明胃经',
    x: 255,
    y: 294,
    view: 'front',
    calloutSide: 'left',
    labelY: 320,
    boneBenchmark: '肚脐（神阙）水平旁开2寸',
    cunFormula: '脐中旁开2寸，大肠之募穴，调和肠道升降枢纽',
    cunRuler: { fromX: 280, fromY: 294, toX: 255, toY: 294, label: '神阙水平旁开2寸' },
  },
  {
    id: 'shenmen_front',
    name: '神门穴',
    shortLabel: '神门',
    meridian: '手少阴心经',
    x: 188,
    y: 350,
    view: 'front',
    calloutSide: 'left',
    labelY: 364,
    boneBenchmark: '腕掌侧横纹尺侧端，尺侧腕屈肌腱桡侧凹陷处',
    cunFormula: '心经原穴，养心安神第一大穴，直刺0.3~0.5寸',
    cunRuler: { fromX: 173, fromY: 350, toX: 195, toY: 350, label: '腕横纹尺侧端凹陷' },
  },
  {
    id: 'xuehai',
    name: '血海穴',
    shortLabel: '血海',
    meridian: '足太阴脾经',
    x: 296,
    y: 424,
    view: 'front',
    calloutSide: 'right',
    labelY: 432,
    boneBenchmark: '屈膝，髌骨内上缘上2寸，股内侧肌隆起处',
    cunFormula: '手掌按膝，大拇指尖所指处即是，活血化瘀通经调血',
    cunRuler: { fromX: 298, fromY: 440, toX: 296, toY: 424, label: '髌骨内上缘直上2寸' },
  },
  {
    id: 'dubi',
    name: '犊鼻穴 (外膝眼)',
    shortLabel: '犊鼻',
    meridian: '足阳明胃经',
    x: 242,
    y: 448,
    view: 'front',
    calloutSide: 'left',
    labelY: 432,
    boneBenchmark: '屈膝，髌骨下缘，髌韧带外侧凹陷中',
    cunFormula: '下肢下段16寸骨度总起点，膝关节通调枢纽',
    cunRuler: { fromX: 242, fromY: 448, toX: 238, toY: 562, label: '犊鼻至外踝尖16寸总起点' },
  },
  {
    id: 'zusanli',
    name: '足三里',
    shortLabel: '足三里',
    meridian: '足阳明胃经',
    x: 239,
    y: 476,
    view: 'front',
    calloutSide: 'left',
    labelY: 472,
    boneBenchmark: '犊鼻穴直下3寸，胫骨前嵴外开1横指（中指同身寸）',
    cunFormula: '犊鼻至外踝尖共16寸，足三里位于上3/16处，长寿胃气第一要穴',
    cunRuler: { fromX: 242, fromY: 448, toX: 239, toY: 476, label: '犊鼻直下3寸 · 胫骨外一横指' },
  },
  {
    id: 'yanglingquan',
    name: '阳陵泉',
    shortLabel: '阳陵泉',
    meridian: '足少阳胆经',
    x: 233,
    y: 458,
    view: 'front',
    calloutSide: 'left',
    labelY: 512,
    boneBenchmark: '小腿外侧，腓骨小头前下方凹陷中',
    cunFormula: '八会穴之筋会，一切抽筋韧带挛缩必取，直刺1~1.5寸透阴陵泉',
    cunRuler: { fromX: 242, fromY: 448, toX: 233, toY: 458, label: '腓骨小头前下方凹陷 · 筋会' },
  },
  {
    id: 'yinlingquan',
    name: '阴陵泉',
    shortLabel: '阴陵泉',
    meridian: '足太阴脾经',
    x: 294,
    y: 466,
    view: 'front',
    calloutSide: 'right',
    labelY: 472,
    boneBenchmark: '胫骨内侧髁后下方凹陷处',
    cunFormula: '脾经合穴，利水渗湿第一大穴，直刺1~1.5寸',
    cunRuler: { fromX: 298, fromY: 448, toX: 294, toY: 466, label: '胫骨内侧髁下缘凹陷' },
  },
  {
    id: 'sanyinjiao',
    name: '三阴交',
    shortLabel: '三阴交',
    meridian: '足太阴脾经',
    x: 295,
    y: 532,
    view: 'front',
    calloutSide: 'right',
    labelY: 532,
    boneBenchmark: '内踝尖直上3寸，胫骨内侧缘后际',
    cunFormula: '足三阴经（肝脾肾）交会大穴，四横指骨度法，妇科气血总穴',
    cunRuler: { fromX: 298, fromY: 562, toX: 295, toY: 532, label: '内踝尖直上3寸 (四横指)' },
  },
  {
    id: 'taichong',
    name: '太冲穴',
    shortLabel: '太冲',
    meridian: '足厥阴肝经',
    x: 250,
    y: 578,
    view: 'front',
    calloutSide: 'left',
    labelY: 570,
    isEmergency9: true,
    emergencyOrder: 7,
    emergencyMethod: '与合谷配合组成【开四关】，强刺激泻法，平肝熄风、急救惊厥癫痫',
    emergencyFullBody: { x: 250, y: 578, calloutSide: 'left', labelY: 572 },
    boneBenchmark: '足背第一、二跖骨底结合部前方凹陷中',
    cunFormula: '行间穴上1.5寸，可触及足背动脉搏动，肝经原穴',
    cunRuler: { fromX: 250, fromY: 594, toX: 250, toY: 578, label: '足背第1/2跖骨结合部前凹陷' },
  },

  // ================= 2. 全身背面 (Back) =================
  {
    id: 'dazhui',
    name: '大椎穴',
    shortLabel: '大椎',
    meridian: '督脉',
    x: 280,
    y: 154,
    view: 'back',
    calloutSide: 'right',
    labelY: 154,
    isEmergency9: true,
    emergencyOrder: 9,
    emergencyMethod: '三棱针点刺大椎放血加拔火罐，出黑血数滴，高热39℃以上立退！',
    emergencyFullBody: { x: 280, y: 152, calloutSide: 'right', labelY: 154, isPosterior: true, sideTag: '背' },
    boneBenchmark: '第7颈椎棘突下凹陷中（低头时颈后最高凸起骨）',
    cunFormula: '督脉与手足三阳经总交会，诸阳之会，退热散风第一神穴',
    cunRuler: { fromX: 280, fromY: 124, toX: 280, toY: 154, label: '第7颈椎棘突下凹陷 (C7)' },
  },
  {
    id: 'tianzong',
    name: '天宗穴',
    shortLabel: '天宗',
    meridian: '手太阳小肠经',
    x: 310,
    y: 206,
    view: 'back',
    calloutSide: 'right',
    labelY: 206,
    boneBenchmark: '肩胛骨冈下窝中央凹陷处，约平第4胸椎',
    cunFormula: '肩胛正中倒三角顶点，治肩周炎、气喘及乳腺增生必查压痛',
    cunRuler: { fromX: 294, fromY: 206, toX: 326, toY: 206, label: '肩胛冈下窝中央 · 平第4胸椎' },
  },
  {
    id: 'zhiyang',
    name: '至阳穴',
    shortLabel: '至阳',
    meridian: '督脉',
    x: 280,
    y: 240,
    view: 'back',
    calloutSide: 'right',
    labelY: 254,
    boneBenchmark: '第7胸椎棘突下凹陷中，平双侧肩胛骨下角连线',
    cunFormula: '阳气极盛之穴，胆绞痛与心绞痛发作时必有剧烈压痛，向上斜刺解剧痛',
    cunRuler: { fromX: 244, fromY: 240, toX: 316, toY: 240, label: '双肩胛骨下角连线中点 (T7下)' },
  },
  {
    id: 'feishu',
    name: '肺俞穴',
    shortLabel: '肺俞',
    meridian: '足太阳膀胱经',
    x: 258,
    y: 188,
    view: 'back',
    calloutSide: 'left',
    labelY: 174,
    boneBenchmark: '第3胸椎棘突下，旁开1.5寸（二指宽）',
    cunFormula: '背俞穴标准骨度：脊柱中线旁开1.5寸，斜刺0.5~0.8寸，禁直刺深刺',
    cunRuler: { fromX: 280, fromY: 188, toX: 258, toY: 188, label: '第3胸椎棘突下旁开1.5寸' },
  },
  {
    id: 'xinshu',
    name: '心俞穴',
    shortLabel: '心俞',
    meridian: '足太阳膀胱经',
    x: 258,
    y: 214,
    view: 'back',
    calloutSide: 'left',
    labelY: 208,
    boneBenchmark: '第5胸椎棘突下，旁开1.5寸',
    cunFormula: '心经背俞，通心阳调血脉，主治心绞痛心悸失眠',
    cunRuler: { fromX: 280, fromY: 214, toX: 258, toY: 214, label: '第5胸椎棘突下旁开1.5寸' },
  },
  {
    id: 'geshu',
    name: '膈俞穴',
    shortLabel: '膈俞',
    meridian: '足太阳膀胱经',
    x: 258,
    y: 240,
    view: 'back',
    calloutSide: 'left',
    labelY: 242,
    boneBenchmark: '第7胸椎棘突下（肩胛骨下角水平连线），旁开1.5寸',
    cunFormula: '血之会穴，活血化瘀养血生血，治一切血症',
    cunRuler: { fromX: 280, fromY: 240, toX: 244, toY: 240, label: '肩胛下角平第7胸椎 · 旁开1.5寸' },
  },
  {
    id: 'ganshu',
    name: '肝俞穴',
    shortLabel: '肝俞',
    meridian: '足太阳膀胱经',
    x: 258,
    y: 266,
    view: 'back',
    calloutSide: 'left',
    labelY: 276,
    boneBenchmark: '第9胸椎棘突下，旁开1.5寸',
    cunFormula: '肝脏背俞，疏肝利胆明目降火',
    cunRuler: { fromX: 280, fromY: 266, toX: 258, toY: 266, label: '第9胸椎棘突下旁开1.5寸' },
  },
  {
    id: 'pishu',
    name: '脾俞穴',
    shortLabel: '脾俞',
    meridian: '足太阳膀胱经',
    x: 258,
    y: 292,
    view: 'back',
    calloutSide: 'left',
    labelY: 310,
    boneBenchmark: '第11胸椎棘突下，旁开1.5寸',
    cunFormula: '脾脏背俞，健脾和胃化湿消食',
    cunRuler: { fromX: 280, fromY: 292, toX: 258, toY: 292, label: '第11胸椎棘突下旁开1.5寸' },
  },
  {
    id: 'mingmen',
    name: '命门穴',
    shortLabel: '命门',
    meridian: '督脉',
    x: 280,
    y: 318,
    view: 'back',
    calloutSide: 'right',
    labelY: 314,
    boneBenchmark: '第2腰椎棘突下（正对肚脐神阙水平线）',
    cunFormula: '生命之门，两肾之间，真火真阳汇聚之地，大补肾阳之根本',
    cunRuler: { fromX: 280, fromY: 292, toX: 280, toY: 318, label: '第2腰椎下 · 正对神阙水平线' },
  },
  {
    id: 'shenshu',
    name: '肾俞穴',
    shortLabel: '肾俞',
    meridian: '足太阳膀胱经',
    x: 258,
    y: 318,
    view: 'back',
    calloutSide: 'left',
    labelY: 344,
    boneBenchmark: '第2腰椎棘突下，旁开1.5寸（与命门穴平齐）',
    cunFormula: '肾脏背俞，温肾填精壮骨强腰，下焦水火既济之枢纽',
    cunRuler: { fromX: 280, fromY: 318, toX: 258, toY: 318, label: '命门旁开1.5寸 (第2腰椎下)' },
  },
  {
    id: 'yaoyangguan',
    name: '腰阳关',
    shortLabel: '腰阳关',
    meridian: '督脉',
    x: 280,
    y: 344,
    view: 'back',
    calloutSide: 'right',
    labelY: 356,
    boneBenchmark: '第4腰椎棘突下（髂骨嵴最高点水平连线）',
    cunFormula: '督脉阳气通行关隘，主治腰骶神经痛、遗尿月经不调',
    cunRuler: { fromX: 234, fromY: 344, toX: 326, toY: 344, label: '双髂骨嵴最高点水平连线 (L4下)' },
  },
  {
    id: 'weizhong',
    name: '委中穴',
    shortLabel: '委中',
    meridian: '足太阳膀胱经',
    x: 250,
    y: 448,
    view: 'back',
    calloutSide: 'left',
    labelY: 448,
    isEmergency9: true,
    emergencyOrder: 4,
    emergencyMethod: '腘窝静脉见青筋青血，三棱针点刺放血拔罐，黑血涌出，急性腰扭伤与脑卒中神效！',
    emergencyFullBody: { x: 310, y: 448, calloutSide: 'right', labelY: 452, isPosterior: true, sideTag: '背' },
    boneBenchmark: '腘横纹正中点，股二头肌腱与半腱肌腱之间',
    cunFormula: '四总穴之“腰背委中求”，下肢大关节放血通瘀第一大穴',
    cunRuler: { fromX: 236, fromY: 448, toX: 266, toY: 448, label: '腘横纹正中点 · 腰背委中求' },
  },
  {
    id: 'chengshan',
    name: '承山穴',
    shortLabel: '承山',
    meridian: '足太阳膀胱经',
    x: 250,
    y: 502,
    view: 'back',
    calloutSide: 'left',
    labelY: 502,
    boneBenchmark: '小腿腓肠肌两肌腹结合部下方凹陷（人字纹尖端）',
    cunFormula: '委中直下承山，治小腿转筋拘急、痔疮便秘、腰腿沉重',
    cunRuler: { fromX: 250, fromY: 448, toX: 250, toY: 502, label: '委中直下 · 腓肠肌人字纹尖端' },
  },
  {
    id: 'kunlun',
    name: '昆仑穴',
    shortLabel: '昆仑',
    meridian: '足太阳膀胱经',
    x: 318,
    y: 566,
    view: 'back',
    calloutSide: 'right',
    labelY: 566,
    boneBenchmark: '外踝后方，外踝尖与跟腱之间的凹陷处',
    cunFormula: '膀胱经经火穴，引气下行治项强腰骶痛、足跟痛，孕妇禁针',
    cunRuler: { fromX: 310, fromY: 566, toX: 324, toY: 566, label: '外踝尖与跟腱间凹陷' },
  },

  // ================= 2.5 侧身少阳 (Side) =================
  {
    id: 'fengchi_side',
    name: '风池穴',
    shortLabel: '风池',
    meridian: '足少阳胆经',
    x: 264,
    y: 120,
    view: 'side',
    calloutSide: 'left',
    labelY: 112,
    boneBenchmark: '枕骨之下，胸锁乳突肌与斜方肌上端之间凹陷中',
    cunFormula: '针尖微向下朝对侧鼻尖斜刺 0.6~1.0 寸，严禁向内上深刺防伤延髓',
    cunRuler: { fromX: 264, fromY: 120, toX: 294, toY: 108, label: '枕下凹陷 · 朝对侧鼻尖斜刺' },
  },
  {
    id: 'yifeng_side',
    name: '翳风穴',
    shortLabel: '翳风',
    meridian: '手少阳三焦经',
    x: 275,
    y: 116,
    view: 'side',
    calloutSide: 'left',
    labelY: 148,
    boneBenchmark: '耳垂后方，乳突与下颌角之间的凹陷中',
    cunFormula: '手足少阳交会，开窍聪耳、治面瘫口眼喎斜与耳鸣耳聋要穴',
    cunRuler: { fromX: 275, fromY: 100, toX: 275, toY: 116, label: '耳垂后乳突前凹陷中' },
  },
  {
    id: 'jianjing_side',
    name: '肩井穴',
    shortLabel: '肩井',
    meridian: '足少阳胆经',
    x: 270,
    y: 162,
    view: 'side',
    calloutSide: 'left',
    labelY: 186,
    boneBenchmark: '大椎与肩峰端连线的中点，斜方肌隆起处',
    cunFormula: '强力降气通乳、解肩背僵硬，孕妇绝对禁针，严禁深刺防气胸',
    cunRuler: { fromX: 256, fromY: 162, toX: 286, toY: 162, label: '大椎与肩峰连线中点' },
  },
  {
    id: 'qimen_side',
    name: '期门穴',
    shortLabel: '期门',
    meridian: '足厥阴肝经',
    x: 306,
    y: 242,
    view: 'side',
    calloutSide: 'right',
    labelY: 224,
    boneBenchmark: '乳头直下，第6肋间隙，前正中线旁开4寸',
    cunFormula: '肝之募穴，沿肋间隙斜刺 0.5 寸，疏肝解郁、治胸胁苦满与热入血室',
    cunRuler: { fromX: 286, fromY: 242, toX: 308, toY: 242, label: '第6肋间隙 · 肝之募穴' },
  },
  {
    id: 'zhangmen_side',
    name: '章门穴',
    shortLabel: '章门',
    meridian: '足厥阴肝经',
    x: 298,
    y: 276,
    view: 'side',
    calloutSide: 'right',
    labelY: 264,
    boneBenchmark: '侧腹部，第11肋游离端下际（屈肘合腋时肘尖尽处）',
    cunFormula: '脾之募穴、八会穴之脏会，主调五脏积聚痞块与胁痛腹胀',
    cunRuler: { fromX: 280, fromY: 276, toX: 300, toY: 276, label: '第11肋游离端下际 · 脏会' },
  },
  {
    id: 'jingmen_side',
    name: '京门穴',
    shortLabel: '京门',
    meridian: '足少阳胆经',
    x: 266,
    y: 286,
    view: 'side',
    calloutSide: 'left',
    labelY: 286,
    boneBenchmark: '侧腰部，第12肋骨游离端下际',
    cunFormula: '肾之募穴，温肾利水、治腰胁痛与小便不利，斜刺护肾勿深',
    cunRuler: { fromX: 266, fromY: 286, toX: 298, toY: 276, label: '第12肋游离端下际 · 肾募' },
  },
  {
    id: 'daimai_side',
    name: '带脉穴',
    shortLabel: '带脉',
    meridian: '足少阳胆经',
    x: 292,
    y: 300,
    view: 'side',
    calloutSide: 'right',
    labelY: 306,
    boneBenchmark: '侧腹部，章门直下，平脐（神阙）水平线交点',
    cunFormula: '约束周身纵行诸经，主治妇人赤白带下、月经不调及侧腰酸胀',
    cunRuler: { fromX: 254, fromY: 300, toX: 306, toY: 300, label: '章门直下平神阙水平线' },
  },
  {
    id: 'huantiao_side',
    name: '环跳穴',
    shortLabel: '环跳',
    meridian: '足少阳胆经',
    x: 268,
    y: 354,
    view: 'side',
    calloutSide: 'left',
    labelY: 354,
    boneBenchmark: '侧卧屈股，股骨大转子最凸点与骶管裂孔连线的外1/3与中1/3交点',
    cunFormula: '长针直刺 2~3 寸引电感下传足趾，治坐骨神经痛与半身不遂神穴',
    cunRuler: { fromX: 250, fromY: 354, toX: 292, toY: 354, label: '大转子与骶裂孔外1/3交点' },
  },
  {
    id: 'fengshi_side',
    name: '风市穴',
    shortLabel: '风市',
    meridian: '足少阳胆经',
    x: 276,
    y: 404,
    view: 'side',
    calloutSide: 'left',
    labelY: 412,
    boneBenchmark: '直立垂手时中指尖所指大腿外侧中线处（腘横纹上7寸）',
    cunFormula: '风邪聚会之市，祛风通络止瘙痒，治中风偏枯与股外侧痹痛',
    cunRuler: { fromX: 276, fromY: 448, toX: 276, toY: 404, label: '直立垂手中指尖 · 腘横纹上7寸' },
  },
  {
    id: 'yanglingquan_side',
    name: '阳陵泉',
    shortLabel: '阳陵泉',
    meridian: '足少阳胆经',
    x: 279,
    y: 458,
    view: 'side',
    calloutSide: 'right',
    labelY: 456,
    boneBenchmark: '小腿外侧，腓骨小头前下方凹陷中',
    cunFormula: '胆经合穴、八会穴之筋会，一切筋挛抽筋、胆绞痛与膝外侧痛主穴',
    cunRuler: { fromX: 276, fromY: 454, toX: 279, toY: 458, label: '腓骨小头前下方凹陷 · 筋会' },
  },
  {
    id: 'xuanzhong_side',
    name: '悬钟穴 (绝骨)',
    shortLabel: '悬钟',
    meridian: '足少阳胆经',
    x: 276,
    y: 536,
    view: 'side',
    calloutSide: 'right',
    labelY: 528,
    boneBenchmark: '外踝尖直上3寸，腓骨前缘（或后缘）凹陷中',
    cunFormula: '八会穴之髓会，主治落枕颈强、中风髓海不足与下肢痿痹',
    cunRuler: { fromX: 277, fromY: 563, toX: 276, toY: 536, label: '外踝尖直上3寸 · 髓会绝骨' },
  },
  {
    id: 'zulinqi_side',
    name: '足临泣',
    shortLabel: '足临泣',
    meridian: '足少阳胆经',
    x: 312,
    y: 584,
    view: 'side',
    calloutSide: 'right',
    labelY: 582,
    boneBenchmark: '足背外侧，第4、5跖骨底结合部前方凹陷，趾长伸肌腱外侧',
    cunFormula: '胆经输木穴、八脉交会通带脉，治偏头痛、乳痈胀痛与胁肋抽痛',
    cunRuler: { fromX: 277, fromY: 563, toX: 312, toY: 584, label: '第4/5跖骨结合部前凹陷' },
  },

  // ================= 3. 头面部 (Head) =================
  {
    id: 'baihui',
    name: '百会穴',
    shortLabel: '百会',
    meridian: '督脉',
    x: 280,
    y: 108,
    view: 'head',
    calloutSide: 'right',
    labelY: 108,
    isEmergency9: true,
    emergencyOrder: 2,
    emergencyMethod: '百脉之会，提气升阳，沿皮平刺0.5寸或点刺放血，急救中风昏厥脱肛',
    emergencyFullBody: { x: 280, y: 62, calloutSide: 'right', labelY: 74 },
    boneBenchmark: '前发际正中直上5寸（两耳尖连线与头部正中线交点）',
    cunFormula: '两耳尖折叠向上连线之中点，头顶旋毛前凹陷处',
    cunRuler: { fromX: 280, fromY: 174, toX: 280, toY: 108, label: '前发际直上5寸 · 两耳尖连线交点' },
  },
  {
    id: 'yintang',
    name: '印堂穴',
    shortLabel: '印堂',
    meridian: '经外奇穴',
    x: 280,
    y: 232,
    view: 'head',
    calloutSide: 'right',
    labelY: 232,
    boneBenchmark: '两眉头连线之中点',
    cunFormula: '提神醒脑，安神定惊，捏起皮肤向下沿皮平刺0.3~0.5寸',
    cunRuler: { fromX: 244, fromY: 232, toX: 316, toY: 232, label: '两眉头连线正中点' },
  },
  {
    id: 'sizhukong',
    name: '丝竹空',
    shortLabel: '丝竹空',
    meridian: '手少阳三焦经',
    x: 205,
    y: 240,
    view: 'head',
    calloutSide: 'left',
    labelY: 240,
    boneBenchmark: '面部眉梢外端凹陷中',
    cunFormula: '手少阳三焦经终点，向后沿皮平刺0.5寸，治偏头痛目赤面肌抽搐',
    cunRuler: { fromX: 205, fromY: 240, toX: 260, toY: 235, label: '眉梢外端骨陷中' },
  },
  {
    id: 'yingxiang',
    name: '迎香穴',
    shortLabel: '迎香',
    meridian: '手阳明大肠经',
    x: 262,
    y: 326,
    view: 'head',
    calloutSide: 'left',
    labelY: 326,
    boneBenchmark: '鼻翼外缘中点旁，鼻唇沟中',
    cunFormula: '鼻科第一神穴，向内上方沿皮平刺0.3~0.5寸，鼻塞鼻渊立通',
    cunRuler: { fromX: 262, fromY: 326, toX: 298, toY: 326, label: '鼻翼外缘中点旁鼻唇沟' },
  },
  {
    id: 'renzhong',
    name: '人中穴 (水沟)',
    shortLabel: '人中',
    meridian: '督脉',
    x: 280,
    y: 348,
    view: 'head',
    calloutSide: 'right',
    labelY: 348,
    isEmergency9: true,
    emergencyOrder: 1,
    emergencyMethod: '急救第一神穴！拇指指甲重掐或毫针向上斜刺3~5分，强刺激开窍醒脑救休克！',
    emergencyFullBody: { x: 280, y: 114, calloutSide: 'left', labelY: 114 },
    boneBenchmark: '人中沟上1/3与中1/3交点处',
    cunFormula: '鼻唇沟正中偏上，督脉交会，回阳开窍苏厥第一穴',
    cunRuler: { fromX: 280, fromY: 334, toX: 280, toY: 364, label: '人中沟上1/3与中1/3交界' },
  },
  {
    id: 'fengchi',
    name: '风池穴',
    shortLabel: '风池',
    meridian: '足少阳胆经',
    x: 216,
    y: 408,
    view: 'head',
    calloutSide: 'left',
    labelY: 408,
    boneBenchmark: '胸锁乳突肌与斜方肌上端之间凹陷中，平风府穴',
    cunFormula: '枕骨粗隆下方大凹陷，向对侧鼻尖方向斜刺0.8~1寸，治头痛高血压眩晕',
    cunRuler: { fromX: 280, fromY: 408, toX: 216, toY: 408, label: '枕后发际大筋外侧凹陷 (平风府)' },
  },

  // ================= 4. 手部 (Hand) =================
  {
    id: 'shixuan',
    name: '十宣穴',
    shortLabel: '十宣',
    meridian: '经外奇穴',
    x: 280,
    y: 104,
    view: 'hand',
    calloutSide: 'right',
    labelY: 108,
    isEmergency9: true,
    emergencyOrder: 3,
    emergencyMethod: '十指尖端距指甲游离缘0.1寸，三棱针点刺出血各1滴，急救中风闭证、高热惊厥神效！',
    emergencyFullBody: { x: 388, y: 390, calloutSide: 'right', labelY: 386 },
    boneBenchmark: '手十指尖端，距指甲游离缘0.1寸',
    cunFormula: '十指连心，点刺放血泄胸中郁热，开窍醒神',
    cunRuler: { fromX: 233, fromY: 126, toX: 328, toY: 122, label: '双手十指尖端距甲缘0.1寸' },
  },
  {
    id: 'hegu',
    name: '合谷穴',
    shortLabel: '合谷',
    meridian: '手阳明大肠经',
    x: 218,
    y: 286,
    view: 'hand',
    calloutSide: 'left',
    labelY: 286,
    isEmergency9: true,
    emergencyOrder: 6,
    emergencyMethod: '面口合谷收，强刺激针刺0.5~1寸，镇痛醒脑、急救牙痛头痛及昏厥',
    emergencyFullBody: { x: 176, y: 370, calloutSide: 'left', labelY: 370 },
    boneBenchmark: '手背第1、2掌骨间，第2掌骨桡侧中点处',
    cunFormula: '两手虎口交叉，一手拇指指关节横纹对准另一手虎口缘，指尖按下凹陷处',
    cunRuler: { fromX: 184, fromY: 264, toX: 235, toY: 298, label: '第1、2掌骨间 · 虎口交叉取穴' },
  },
  {
    id: 'laogong',
    name: '劳宫穴',
    shortLabel: '劳宫',
    meridian: '手厥阴心包经',
    x: 284,
    y: 304,
    view: 'hand',
    calloutSide: 'right',
    labelY: 304,
    boneBenchmark: '掌心横纹中，第2、3掌骨之间偏于第3掌骨，握拳中指尖所指处',
    cunFormula: '心包经荥火穴，直刺0.3~0.5寸，清泻心火治口疮心悸与手心灼热',
    cunRuler: { fromX: 280, fromY: 392, toX: 284, toY: 304, label: '掌心横纹中 · 握拳中指尖下' },
  },
  {
    id: 'taiyuan',
    name: '太渊穴',
    shortLabel: '太渊',
    meridian: '手太阴肺经',
    x: 252,
    y: 392,
    view: 'hand',
    calloutSide: 'left',
    labelY: 392,
    boneBenchmark: '腕掌侧横纹桡侧，桡动脉搏动处',
    cunFormula: '八会穴之脉会、肺经原穴，避开桡动脉直刺0.2~0.4寸',
    cunRuler: { fromX: 244, fromY: 392, toX: 266, toY: 392, label: '腕横纹桡侧端 · 脉会太渊' },
  },
  {
    id: 'shenmen_hand',
    name: '神门穴',
    shortLabel: '神门',
    meridian: '手少阴心经',
    x: 322,
    y: 392,
    view: 'hand',
    calloutSide: 'right',
    labelY: 392,
    boneBenchmark: '腕掌侧横纹尺侧端，尺侧腕屈肌腱桡侧凹陷处',
    cunFormula: '心经原穴，养心安神第一要穴，直刺0.3~0.5寸',
    cunRuler: { fromX: 308, fromY: 392, toX: 332, toY: 392, label: '腕横纹尺侧端 · 心之门户' },
  },
  {
    id: 'lieque',
    name: '列缺穴',
    shortLabel: '列缺',
    meridian: '手太阴肺经',
    x: 248,
    y: 434,
    view: 'hand',
    calloutSide: 'left',
    labelY: 448,
    boneBenchmark: '桡骨茎突上方，腕横纹上1.5寸（两手虎口交叉食指尽处）',
    cunFormula: '四总穴之“头项寻列缺”，八脉交会通任脉，向上斜刺0.5~0.8寸',
    cunRuler: { fromX: 248, fromY: 392, toX: 248, toY: 434, label: '腕横纹上1.5寸 · 虎口交叉法' },
  },
  {
    id: 'neiguan',
    name: '内关穴',
    shortLabel: '内关',
    meridian: '手厥阴心包经',
    x: 280,
    y: 448,
    view: 'hand',
    calloutSide: 'right',
    labelY: 448,
    boneBenchmark: '前臂掌侧，腕掌侧远端横纹上2寸，掌长肌腱与桡侧腕屈肌腱之间',
    cunFormula: '腕横纹上3横指（二寸同身寸），心胸胃脘病症总穴，八脉交会通阴维',
    cunRuler: { fromX: 280, fromY: 392, toX: 280, toY: 448, label: '腕横纹直上2寸 (两筋之间)' },
  },

  // ================= 5. 足底 (Foot) =================
  {
    id: 'yongquan',
    name: '涌泉穴',
    shortLabel: '涌泉',
    meridian: '足少阴肾经',
    x: 280,
    y: 272,
    view: 'foot',
    calloutSide: 'right',
    labelY: 272,
    isEmergency9: true,
    emergencyOrder: 5,
    emergencyMethod: '肾经井木穴，真水涌出之源，急救中风神昏、小儿高热惊风，直刺0.5~0.8寸或艾灸',
    emergencyFullBody: { x: 310, y: 594, calloutSide: 'right', labelY: 582, isPosterior: true, sideTag: '底' },
    boneBenchmark: '足底前部凹陷处，足底第2、3趾缝纹头端与足跟连线的前1/3与后2/3交点',
    cunFormula: '屈足卷趾时足心最深凹陷处，引火归元、回阳救逆',
    cunRuler: { fromX: 280, fromY: 176, toX: 280, toY: 560, label: '足底前1/3与后2/3黄金交点' },
  },
];

const normalizeAcupointName = (name: string) =>
  name.replace(/（.*?）|\(.*?\)/g, '').replace(/穴$/, '').trim();

const findAcupointRecord = (ptName: string): Acupoint | undefined => {
  const norm = normalizeAcupointName(ptName);
  return acupunctureData.find((a) => {
    const aNorm = normalizeAcupointName(a.name);
    return aNorm === norm || aNorm.includes(norm) || norm.includes(aNorm);
  });
};

const renderCaliperTicks = (x1: number, y1: number, x2: number, y2: number) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * 5.5;
  const ny = (dx / len) * 5.5;
  return {
    startTick: `M${x1 - nx},${y1 - ny} L${x1 + nx},${y1 + ny}`,
    endTick: `M${x2 - nx},${y2 - ny} L${x2 + nx},${y2 + ny}`,
  };
};

interface StrikeRippleState {
  x: number;
  y: number;
  tone: 'cinnabar' | 'jade';
  seq: number;
}

interface PersistedExamStats {
  hits: number;
  attempts: number;
  streak: number;
  bestStreak: number;
  missedCounts: Record<string, number>;
}

const BRONZE_EXAM_STORAGE_KEY = 'nihaisha_bronze_exam_v1';

const loadPersistedExamStats = (): PersistedExamStats => {
  try {
    const raw = window.localStorage.getItem(BRONZE_EXAM_STORAGE_KEY);
    if (!raw) {
      return { hits: 0, attempts: 0, streak: 0, bestStreak: 0, missedCounts: {} };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedExamStats>;
    return {
      hits: Number(parsed.hits) || 0,
      attempts: Number(parsed.attempts) || 0,
      streak: Number(parsed.streak) || 0,
      bestStreak: Number(parsed.bestStreak) || 0,
      missedCounts: parsed.missedCounts && typeof parsed.missedCounts === 'object' ? parsed.missedCounts : {},
    };
  } catch {
    return { hits: 0, attempts: 0, streak: 0, bestStreak: 0, missedCounts: {} };
  }
};

export const HumanBodyMap: React.FC<BodyMapProps> = ({
  selectedPoint,
  onSelectPoint,
  onOpenReference,
  activeAtlasMeridian,
  activePairName,
  onSelectPairName,
}) => {
  const [activeView, setActiveView] = useState<ViewMode>('front');
  const [studyMode, setStudyMode] = useState<StudyMode>('atlas');
  const [hoveredPoint, setHoveredPoint] = useState<PrecisionAcupoint | null>(null);
  const [showRulerGuide, setShowRulerGuide] = useState(true);
  const [showMeridians, setShowMeridians] = useState(true);
  const [autoOpenDrawer, setAutoOpenDrawer] = useState(true);
  const [activeMeridianId, setActiveMeridianId] = useState<string>('任脉');
  const [isTourPlaying, setIsTourPlaying] = useState(false);
  const [strikeRipple, setStrikeRipple] = useState<StrikeRippleState | null>(null);

  // Song Imperial Medical Exam (涂蜡试针考校) State with localStorage persistence & clinical difficulty
  const [examTargetId, setExamTargetId] = useState<string>('zusanli');
  const [examStatus, setExamStatus] = useState<'pending' | 'correct' | 'wrong'>('pending');
  const [examLastGuess, setExamLastGuess] = useState<PrecisionAcupoint | null>(null);
  const [examShowHint, setExamShowHint] = useState(false);
  const [examDifficulty, setExamDifficulty] = useState<ExamDifficulty>('standard');
  const [onlyWeakMode, setOnlyWeakMode] = useState(false);
  const [examStats, setExamStats] = useState<PersistedExamStats>(() => loadPersistedExamStats());

  const lastExternalNameRef = useRef<string>(selectedPoint.name);
  const lastAtlasMeridianRef = useRef<string | undefined>(activeAtlasMeridian);

  useEffect(() => {
    try {
      window.localStorage.setItem(BRONZE_EXAM_STORAGE_KEY, JSON.stringify(examStats));
    } catch {
      // Ignore storage quota issues cleanly
    }
  }, [examStats]);

  const activePairDemo = useMemo(
    () => (activePairName ? CLASSIC_PAIR_DEMOS.find((p) => p.name === activePairName) || null : null),
    [activePairName]
  );

  // Auto-switch bronze figure plate when user activates a classic pair demo
  useEffect(() => {
    if (!activePairDemo) return;
    setStudyMode('atlas');
    setIsTourPlaying(false);
    setActiveView(activePairDemo.plate);
  }, [activePairDemo]);

  // Sync plate view & active meridian when user picks a point from the lower atlas list
  useEffect(() => {
    if (selectedPoint.name === lastExternalNameRef.current) return;
    lastExternalNameRef.current = selectedPoint.name;
    const norm = normalizeAcupointName(selectedPoint.name);
    const matchedInCurrent = PRECISION_POINTS.find(
      (p) => p.view === activeView && normalizeAcupointName(p.name) === norm
    );
    const matched =
      matchedInCurrent || PRECISION_POINTS.find((p) => normalizeAcupointName(p.name) === norm);
    if (matched) {
      setIsTourPlaying(false);
      if (MERIDIAN_FLOW_REGISTRY.some((m) => m.id === matched.meridian)) {
        setActiveMeridianId(matched.meridian);
      }
      if (activePairDemo) return;
      if (activeView === 'emergency9' && matched.isEmergency9) return;
      if (matched.view !== activeView) {
        setActiveView(matched.view);
      }
    } else if (MERIDIAN_FLOW_REGISTRY.some((m) => m.id === selectedPoint.meridian)) {
      setActiveMeridianId(selectedPoint.meridian);
    }
  }, [selectedPoint.name, selectedPoint.meridian, activeView, activePairDemo]);

  // Sync meridian flow when user clicks a meridian tab in AcupunctureAtlas
  useEffect(() => {
    if (activeAtlasMeridian === lastAtlasMeridianRef.current) return;
    lastAtlasMeridianRef.current = activeAtlasMeridian;
    if (!activeAtlasMeridian || activeAtlasMeridian === 'all') return;
    const spec = MERIDIAN_FLOW_REGISTRY.find((m) => m.id === activeAtlasMeridian);
    if (spec) {
      setIsTourPlaying(false);
      setActiveMeridianId(spec.id);
      if (!spec.paths[activeView === 'emergency9' ? 'front' : activeView]) {
        setActiveView(spec.primaryPlate);
      }
    }
  }, [activeAtlasMeridian, activeView]);

  // Auto-tour through the 12 Regular Meridians in classical 子午流注 sequence
  useEffect(() => {
    if (!isTourPlaying || studyMode === 'exam') return;
    const regular12 = MERIDIAN_FLOW_REGISTRY.filter((m) => m.order <= 12);
    const timer = window.setInterval(() => {
      setActiveMeridianId((prevId) => {
        const idx = regular12.findIndex((m) => m.id === prevId);
        const next = regular12[(idx + 1) % regular12.length];
        setActiveView(next.primaryPlate);
        return next.id;
      });
    }, 4200);
    return () => window.clearInterval(timer);
  }, [isTourPlaying, studyMode]);

  const plateKind: PlateKind = activeView === 'emergency9' ? 'front' : activeView;

  const displayPoints = useMemo(() => {
    if (activeView === 'emergency9') {
      return PRECISION_POINTS.filter((p) => p.isEmergency9).sort(
        (a, b) => (a.emergencyOrder || 0) - (b.emergencyOrder || 0)
      );
    }
    return PRECISION_POINTS.filter((p) => p.view === activeView);
  }, [activeView]);

  const weakPointsInView = useMemo(
    () => displayPoints.filter((p) => (examStats.missedCounts[p.id] || 0) > 0),
    [displayPoints, examStats.missedCounts]
  );

  // Ensure exam target always belongs to the current view when entering or switching views in exam mode
  useEffect(() => {
    if (studyMode !== 'exam') return;
    const activePool = onlyWeakMode && weakPointsInView.length > 0 ? weakPointsInView : displayPoints;
    if (activePool.length === 0) return;
    if (!activePool.some((p) => p.id === examTargetId)) {
      setExamTargetId(activePool[0].id);
      setExamStatus('pending');
      setExamLastGuess(null);
      setExamShowHint(false);
    }
  }, [studyMode, displayPoints, weakPointsInView, onlyWeakMode, examTargetId]);

  const selectedNorm = normalizeAcupointName(selectedPoint.name);
  const matchedInCurrentView = displayPoints.find(
    (p) => normalizeAcupointName(p.name) === selectedNorm
  );
  const activePrecisionPoint =
    matchedInCurrentView ||
    PRECISION_POINTS.find((p) => normalizeAcupointName(p.name) === selectedNorm) ||
    displayPoints[0];

  const activeMeridianSpec: MeridianFlowSpec | undefined = useMemo(
    () => MERIDIAN_FLOW_REGISTRY.find((m) => m.id === activeMeridianId),
    [activeMeridianId]
  );

  const activeMeridianPathForPlate =
    showMeridians && studyMode === 'atlas' && activeMeridianSpec
      ? activeMeridianSpec.paths[plateKind]
      : undefined;

  const examTargetPoint = useMemo(
    () => displayPoints.find((p) => p.id === examTargetId) || displayPoints[0],
    [displayPoints, examTargetId]
  );

  const examTargetRecord = useMemo(
    () => (examTargetPoint ? findAcupointRecord(examTargetPoint.name) : undefined),
    [examTargetPoint]
  );

  const activeAcupointRecord = useMemo(
    () => findAcupointRecord(activePrecisionPoint.name) || selectedPoint,
    [activePrecisionPoint.name, selectedPoint]
  );

  const activeSafetyGuide = useMemo(
    () => getAcupointSafetyGuide(activeAcupointRecord),
    [activeAcupointRecord]
  );

  const triggerStrikeRipple = (x: number, y: number, tone: 'cinnabar' | 'jade' = 'cinnabar') => {
    setStrikeRipple((prev) => ({ x, y, tone, seq: (prev?.seq || 0) + 1 }));
  };

  const handleSelectMeridian = (spec: MeridianFlowSpec) => {
    setIsTourPlaying(false);
    setActiveMeridianId(spec.id);
    if (!spec.paths[plateKind]) {
      setActiveView(spec.primaryPlate);
    }
  };

  const handleToggleTour = () => {
    if (!isTourPlaying) {
      setStudyMode('atlas');
      setShowMeridians(true);
      const currentSpec = MERIDIAN_FLOW_REGISTRY.find((m) => m.id === activeMeridianId && m.order <= 12);
      const startSpec = currentSpec || MERIDIAN_FLOW_REGISTRY[0];
      setActiveMeridianId(startSpec.id);
      setActiveView(startSpec.primaryPlate);
      setIsTourPlaying(true);
    } else {
      setIsTourPlaying(false);
    }
  };

  const pickNextExamTarget = (excludeId?: string) => {
    const basePool = onlyWeakMode && weakPointsInView.length > 0 ? weakPointsInView : displayPoints;
    const pool = basePool.filter((p) => p.id !== excludeId);
    const candidates = pool.length > 0 ? pool : basePool;
    if (candidates.length === 0) return;
    const next = candidates[Math.floor(Math.random() * candidates.length)];
    setExamTargetId(next.id);
    setExamStatus('pending');
    setExamLastGuess(null);
    setExamShowHint(false);
  };

  const handlePointClick = (
    pt: PrecisionAcupoint,
    coord: { x: number; y: number },
    options?: { openDrawer?: boolean; switchToNativeView?: boolean }
  ) => {
    setIsTourPlaying(false);

    // Song Imperial Wax-Coated Bronze Figure Exam Mode
    if (studyMode === 'exam') {
      const targetId = examTargetPoint?.id;
      const isHit = pt.id === targetId;
      triggerStrikeRipple(coord.x, coord.y, isHit ? 'jade' : 'cinnabar');
      setExamLastGuess(pt);
      setExamStats((s) => {
        const nextStreak = isHit ? s.streak + 1 : 0;
        const nextMissed = { ...s.missedCounts };
        if (targetId) {
          if (isHit) {
            if (nextMissed[targetId]) {
              nextMissed[targetId] = Math.max(0, nextMissed[targetId] - 1);
              if (nextMissed[targetId] === 0) delete nextMissed[targetId];
            }
          } else {
            nextMissed[targetId] = (nextMissed[targetId] || 0) + 1;
          }
        }
        return {
          hits: s.hits + (isHit ? 1 : 0),
          attempts: s.attempts + 1,
          streak: nextStreak,
          bestStreak: Math.max(s.bestStreak, nextStreak),
          missedCounts: nextMissed,
        };
      });
      setExamStatus(isHit ? 'correct' : 'wrong');
      if (isHit) {
        const rec = findAcupointRecord(pt.name);
        if (rec) {
          lastExternalNameRef.current = rec.name;
          onSelectPoint(rec);
        }
      }
      return;
    }

    // Atlas Verification Mode: fire Deqi ripple + activate meridian flow + sync & open ReferenceDrawer
    triggerStrikeRipple(coord.x, coord.y, 'cinnabar');

    if (MERIDIAN_FLOW_REGISTRY.some((m) => m.id === pt.meridian)) {
      setActiveMeridianId(pt.meridian);
    }

    if (options?.switchToNativeView) {
      setActiveView(pt.view);
    } else if (activeView !== 'emergency9' && pt.view !== activeView) {
      setActiveView(pt.view);
    }

    const found = findAcupointRecord(pt.name);
    if (found) {
      lastExternalNameRef.current = found.name;
      onSelectPoint(found);
      const shouldOpen = options?.openDrawer ?? autoOpenDrawer;
      if (shouldOpen && onOpenReference) {
        onOpenReference({ type: 'acupoint', id: found.name });
      }
    }
  };

  const emergencyPointsSorted = useMemo(
    () =>
      PRECISION_POINTS.filter((p) => p.isEmergency9).sort(
        (a, b) => (a.emergencyOrder || 0) - (b.emergencyOrder || 0)
      ),
    []
  );

  const activeRuler =
    studyMode === 'atlas' &&
    showRulerGuide &&
    activeView !== 'emergency9' &&
    activePrecisionPoint &&
    activePrecisionPoint.view === activeView &&
    activePrecisionPoint.cunRuler
      ? activePrecisionPoint.cunRuler
      : null;

  return (
    <div className="song-sheet p-5 sm:p-6 space-y-4">
      {/* Top Plate Masthead + Mode Switcher + Perspective Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--card-border)]">
        <div className="flex flex-wrap items-center gap-2.5 pb-3">
          <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">天圣铜人</span>
          <span className="text-xs sm:text-sm font-serif font-bold text-[var(--text-main)]">
            《铜人腧穴针灸图经》明堂流注图鉴
          </span>
          {/* Atlas vs Exam Mode Segmented Hairline Control */}
          <div className="inline-flex items-center border border-[var(--card-border)] bg-[var(--bg-surface-soft)] text-[11px] font-serif ml-1">
            <button
              type="button"
              onClick={() => setStudyMode('atlas')}
              className={`px-2.5 py-1 transition-colors whitespace-nowrap ${
                studyMode === 'atlas'
                  ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              明堂考证
            </button>
            <button
              type="button"
              onClick={() => {
                setIsTourPlaying(false);
                if (activeView === 'foot' || activeView === 'emergency9') {
                  setActiveView('front');
                }
                setStudyMode('exam');
              }}
              className={`px-2.5 py-1 transition-colors whitespace-nowrap ${
                studyMode === 'exam'
                  ? 'bg-[var(--jade-solid)] text-[var(--accent-on-solid)] font-bold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              铜人试针自测
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3.5 text-xs">
          {(
            [
              { id: 'front', label: '全身正面' },
              { id: 'back', label: '全身背面' },
              { id: 'side', label: '侧身少阳' },
              { id: 'head', label: '头面五官' },
              { id: 'hand', label: '手臂经穴' },
              { id: 'foot', label: '足底涌泉' },
              { id: 'emergency9', label: '倪师急救九针', isSpecial: true },
            ] as { id: ViewMode; label: string; isSpecial?: boolean }[]
          ).map((tab) => {
            const active = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setIsTourPlaying(false);
                  if (activePairDemo && activePairDemo.plate !== tab.id && onSelectPairName) {
                    onSelectPairName(null);
                  }
                  setActiveView(tab.id);
                }}
                className={`pb-3 pt-1 font-serif whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[var(--accent)] font-bold border-b-2 border-[var(--accent)] -mb-[1px]'
                    : tab.isSpecial
                    ? 'text-[var(--accent)] opacity-80 hover:text-[var(--accent)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 12-Meridian + Ren/Du Dynamic Qi-Flow Ribbon (十二经脉子午流注动效栏) */}
      {studyMode === 'atlas' && (
        <div className="border-b border-[var(--card-border-subtle)] pb-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] font-serif text-[var(--text-muted)]">
              <span className="font-bold text-[var(--text-main)]">十二经脉流注动效：</span>
              {activeMeridianSpec && (
                <span className="text-[var(--jade)] font-semibold">
                  {activeMeridianSpec.name}（{activeMeridianSpec.shichen} · {activeMeridianSpec.hours}）
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleToggleTour}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 border text-[11px] font-serif font-bold transition-colors whitespace-nowrap shrink-0 ${
                isTourPlaying
                  ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--accent)]'
                  : 'bg-[var(--card-bg)] text-[var(--accent)] border-[var(--card-border)] hover:border-[var(--accent)]'
              }`}
            >
              {isTourPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{isTourPlaying ? '暂停子午流注巡演' : '播映十二经流注'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {MERIDIAN_FLOW_REGISTRY.map((m) => {
              const isSelected = activeMeridianId === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelectMeridian(m)}
                  className={`px-2 py-1 text-[11px] font-serif border whitespace-nowrap shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--accent-hover)] font-bold'
                      : 'bg-[var(--bg-surface-soft)] text-[var(--text-muted)] border-[var(--card-border)] hover:border-[var(--accent)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {m.order <= 12 && (
                    <span className="opacity-75 mr-0.5 text-[10px]">{m.shichen[0]}·</span>
                  )}
                  {m.shortName}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Museum Plate + Acupoint Monograph / Exam Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Interactive Museum Bronze Plate (7 cols) */}
        <div className="lg:col-span-7 bronze-plate border border-[var(--card-border)] bg-[var(--bg-surface-soft)] flex flex-col">
          {/* Plate Display Viewport */}
          <div className="relative flex justify-center items-center p-2 sm:p-3">
            <svg
              viewBox="0 0 560 660"
              role="img"
              aria-label={`宋版天圣铜人图谱 - ${
                studyMode === 'exam'
                  ? '涂蜡试针考校'
                  : activeView === 'emergency9'
                  ? '倪师急救九针全览'
                  : VIEW_LABELS[plateKind]
              }`}
              className="w-full max-w-[540px] h-auto select-none"
            >
              <BronzePlateDefs />
              <SongPlateFrame
                kind={plateKind}
                isEmergencyOverview={activeView === 'emergency9'}
                isExamMode={studyMode === 'exam'}
                activeMeridianTitle={
                  studyMode === 'atlas' && activeMeridianPathForPlate && activeMeridianSpec
                    ? `${activeMeridianSpec.name} (${activeMeridianSpec.shichen})`
                    : undefined
                }
              />
              <BronzePlateArtwork
                kind={plateKind}
                showMeridians={showMeridians && studyMode === 'atlas'}
                isEmergencyOverview={activeView === 'emergency9'}
              />

              {/* Dynamic Animated 12-Meridian Qi-Flow Layer (精细十二经脉气血流注动效) */}
              {activeMeridianPathForPlate && activeMeridianSpec && (
                <MeridianFlowOverlay
                  meridianKey={`${activeMeridianSpec.id}-${plateKind}`}
                  mainPath={activeMeridianPathForPlate.main}
                  mirrorPath={activeMeridianPathForPlate.mirror}
                  colorVar={activeMeridianSpec.colorVar}
                />
              )}

              {/* Precision Bone-Measurement Caliper Overlay (无遮挡卡尺线) */}
              {activeRuler && (() => {
                const ticks = renderCaliperTicks(
                  activeRuler.fromX,
                  activeRuler.fromY,
                  activeRuler.toX,
                  activeRuler.toY
                );
                return (
                  <g className="pointer-events-none">
                    <line
                      x1={activeRuler.fromX}
                      y1={activeRuler.fromY}
                      x2={activeRuler.toX}
                      y2={activeRuler.toY}
                      stroke="var(--meridian-cinnabar)"
                      strokeWidth="1.6"
                      strokeDasharray="3.5 2.5"
                      opacity="0.92"
                    />
                    <path d={ticks.startTick} stroke="var(--meridian-cinnabar)" strokeWidth="1.4" />
                    <path d={ticks.endTick} stroke="var(--meridian-cinnabar)" strokeWidth="1.4" />
                    <circle cx={activeRuler.fromX} cy={activeRuler.fromY} r="2.6" fill="var(--meridian-cinnabar)" />
                    <circle cx={activeRuler.toX} cy={activeRuler.toY} r="2.6" fill="var(--meridian-cinnabar)" />
                  </g>
                );
              })()}

              {/* Classic Acupoint Pairing Bezier Resonance Arc (经典对穴双穴气机连线) */}
              {studyMode === 'atlas' && activePairDemo && activePairDemo.plate === plateKind && (() => {
                const { pointA, pointB, ctrlX, ctrlY, name } = activePairDemo;
                const arcD = `M${pointA.x},${pointA.y} Q${ctrlX},${ctrlY} ${pointB.x},${pointB.y}`;
                const midX = 0.25 * pointA.x + 0.5 * ctrlX + 0.25 * pointB.x;
                const midY = 0.25 * pointA.y + 0.5 * ctrlY + 0.25 * pointB.y;
                return (
                  <g className="pointer-events-none">
                    {/* Soft glow under-arc */}
                    <path d={arcD} fill="none" stroke="var(--meridian-cinnabar)" strokeWidth="5.5" opacity="0.16" strokeLinecap="round" />
                    {/* Flowing pairing arc */}
                    <path
                      d={arcD}
                      fill="none"
                      stroke="var(--meridian-cinnabar)"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      className="meridian-flow-active"
                    />
                    {/* Traveling Qi spark from A to B */}
                    <circle r="3.4" fill="var(--plate-pin-ring)" stroke="var(--meridian-cinnabar)" strokeWidth="1.8">
                      <animateMotion dur="2.8s" repeatCount="indefinite" path={arcD} />
                    </circle>
                    {/* Dual Target Reticles */}
                    {[pointA, pointB].map((pt, idx) => (
                      <g key={idx}>
                        <circle cx={pt.x} cy={pt.y} r="13" fill="none" stroke="var(--meridian-cinnabar)" strokeWidth="1.1" strokeDasharray="2.5 2" opacity="0.88" />
                        <circle cx={pt.x} cy={pt.y} r="8" fill="none" stroke="var(--meridian-cinnabar)" strokeWidth="1.4" opacity="0.95" />
                        <circle cx={pt.x} cy={pt.y} r="4.6" fill="var(--meridian-cinnabar)" stroke="var(--plate-pin-ring)" strokeWidth="1.6" />
                      </g>
                    ))}
                    {/* Center Seal Badge */}
                    <g transform={`translate(${midX}, ${midY})`}>
                      <rect
                        x="-36"
                        y="-11"
                        width="72"
                        height="22"
                        rx="2"
                        fill="var(--plate-bg-inner)"
                        stroke="var(--meridian-cinnabar)"
                        strokeWidth="1.2"
                      />
                      <text
                        x="0"
                        y="3.5"
                        textAnchor="middle"
                        fontSize="10"
                        fontFamily="serif"
                        fontWeight="700"
                        fill="var(--meridian-cinnabar)"
                      >
                        对穴 · {name}
                      </text>
                    </g>
                  </g>
                );
              })()}

              {/* Deqi Point-Strike Concentric Ripple Animation (点穴得气双层涟漪) */}
              {strikeRipple && (
                <g key={`ripple-${strikeRipple.seq}`} className="pointer-events-none">
                  <circle
                    cx={strikeRipple.x}
                    cy={strikeRipple.y}
                    r="5"
                    fill="none"
                    stroke={
                      strikeRipple.tone === 'jade'
                        ? 'var(--meridian-jade)'
                        : 'var(--meridian-cinnabar)'
                    }
                    className="deqi-ripple-ring"
                  />
                  <circle
                    cx={strikeRipple.x}
                    cy={strikeRipple.y}
                    r="5"
                    fill="none"
                    stroke={
                      strikeRipple.tone === 'jade'
                        ? 'var(--meridian-jade)'
                        : 'var(--meridian-ochre)'
                    }
                    className="deqi-ripple-ring-delayed"
                  />
                </g>
              )}

              {/* Acupoint Pins + Collision-Free Woodblock Leader-Line Callouts */}
              {displayPoints.map((pt) => {
                const isEmergencyMode = activeView === 'emergency9';
                const coord =
                  isEmergencyMode && pt.emergencyFullBody
                    ? pt.emergencyFullBody
                    : {
                        x: pt.x,
                        y: pt.y,
                        calloutSide: pt.calloutSide,
                        labelY: pt.labelY,
                        isPosterior: false,
                        sideTag: undefined,
                      };

                const isExam = studyMode === 'exam';
                const isExamRevealed =
                  isExam && examStatus === 'correct' && pt.id === examTargetPoint?.id;
                const isExamWrongPin =
                  isExam && examStatus === 'wrong' && examLastGuess?.id === pt.id;

                const isSelected = !isExam && activePrecisionPoint?.id === pt.id;
                const isOnActiveMeridian =
                  !isExam && showMeridians && pt.meridian === activeMeridianId;
                const isHovered = hoveredPoint?.id === pt.id;
                const isHighlighted = isSelected || isHovered || isExamRevealed;

                const elbowX = coord.calloutSide === 'left' ? 162 : 398;
                const anchorX = coord.calloutSide === 'left' ? 148 : 412;
                const textX = coord.calloutSide === 'left' ? 142 : 418;
                const textAnchor = coord.calloutSide === 'left' ? 'end' : 'start';

                const pinColor = isExamRevealed
                  ? 'var(--meridian-jade)'
                  : isExamWrongPin
                  ? 'var(--meridian-cinnabar)'
                  : isExam
                  ? 'var(--bronze-stroke)'
                  : isSelected
                  ? 'var(--meridian-cinnabar)'
                  : isOnActiveMeridian
                  ? 'var(--meridian-cinnabar)'
                  : pt.isEmergency9
                  ? 'var(--meridian-cinnabar)'
                  : isHovered
                  ? 'var(--meridian-ochre)'
                  : 'var(--plate-ink)';

                const displayLabel = pt.shortLabel || pt.name.replace(/穴$/, '');
                const emergencyPrefix =
                  isEmergencyMode && pt.emergencyOrder ? `${pt.emergencyOrder}. ` : '';
                const posteriorSuffix = coord.sideTag ? `(${coord.sideTag})` : '';

                const showCallout = !isExam || isExamRevealed || isExamWrongPin;

                return (
                  <g
                    key={pt.id}
                    className="cursor-pointer"
                    onClick={() => handlePointClick(pt, { x: coord.x, y: coord.y })}
                    onMouseEnter={() => setHoveredPoint(pt)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  >
                    {/* Leader Line & Margin Callout (Hidden under Wax in Exam Mode until revealed) */}
                    {showCallout && (
                      <>
                        <polyline
                          points={`${coord.x},${coord.y} ${elbowX},${coord.labelY} ${anchorX},${coord.labelY}`}
                          fill="none"
                          stroke={
                            isExamRevealed
                              ? 'var(--meridian-jade)'
                              : isHighlighted || isOnActiveMeridian
                              ? 'var(--meridian-cinnabar)'
                              : 'var(--plate-leader)'
                          }
                          strokeWidth={isHighlighted ? 1.4 : isOnActiveMeridian ? 1 : 0.72}
                          strokeDasharray={coord.isPosterior ? '2.5 2' : undefined}
                          opacity={isHighlighted ? 0.96 : isOnActiveMeridian ? 0.82 : 0.52}
                        />
                        <circle
                          cx={anchorX}
                          cy={coord.labelY}
                          r={isHighlighted ? 2.3 : 1.5}
                          fill={
                            isExamRevealed
                              ? 'var(--meridian-jade)'
                              : isHighlighted || isOnActiveMeridian
                              ? 'var(--meridian-cinnabar)'
                              : 'var(--plate-leader)'
                          }
                        />
                        <rect
                          x={coord.calloutSide === 'left' ? 70 : 412}
                          y={coord.labelY - 11}
                          width="78"
                          height="22"
                          fill="transparent"
                        />
                        <text
                          x={textX}
                          y={coord.labelY + 3.5}
                          textAnchor={textAnchor}
                          fontSize={isSelected || isExamRevealed ? '11.5' : isHovered ? '11' : '10.2'}
                          fontFamily="serif"
                          fontWeight={
                            isSelected || isExamRevealed || isOnActiveMeridian
                              ? '700'
                              : pt.isEmergency9
                              ? '600'
                              : '500'
                          }
                          fill={
                            isExamRevealed
                              ? 'var(--meridian-jade)'
                              : isSelected || isHovered || isExamWrongPin
                              ? 'var(--meridian-cinnabar)'
                              : isOnActiveMeridian
                              ? 'var(--plate-ink)'
                              : 'var(--plate-ink-muted)'
                          }
                          className="select-none transition-colors"
                        >
                          {emergencyPrefix}
                          {displayLabel}
                          {posteriorSuffix}
                        </text>
                      </>
                    )}

                    {/* Architectural Reticle for Selected / Exam Hit Point */}
                    {(isSelected || isExamRevealed) && (
                      <g className="pointer-events-none">
                        <circle
                          cx={coord.x}
                          cy={coord.y}
                          r="11.5"
                          fill="none"
                          stroke={isExamRevealed ? 'var(--meridian-jade)' : 'var(--meridian-cinnabar)'}
                          strokeWidth="1"
                          strokeDasharray="2 2"
                          opacity="0.78"
                        />
                        <circle
                          cx={coord.x}
                          cy={coord.y}
                          r="7.5"
                          fill="none"
                          stroke={isExamRevealed ? 'var(--meridian-jade)' : 'var(--meridian-cinnabar)'}
                          strokeWidth="1.25"
                          opacity="0.92"
                        />
                      </g>
                    )}

                    {/* Larger Hit Area on Pin */}
                    <circle cx={coord.x} cy={coord.y} r="11" fill="transparent" />

                    {/* Acupoint Pin Socket */}
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r={
                        isSelected || isExamRevealed
                          ? 4.9
                          : isHovered
                          ? 4.6
                          : isOnActiveMeridian || pt.isEmergency9
                          ? 4.1
                          : 3.4
                      }
                      fill={
                        coord.isPosterior || (isExam && !isExamRevealed && !isExamWrongPin)
                          ? 'var(--plate-pin-ring)'
                          : pinColor
                      }
                      stroke={
                        coord.isPosterior
                          ? 'var(--meridian-cinnabar)'
                          : isExam && !isExamRevealed && !isExamWrongPin
                          ? isHovered
                            ? 'var(--meridian-cinnabar)'
                            : 'var(--bronze-stroke)'
                          : 'var(--plate-pin-ring)'
                      }
                      strokeWidth={coord.isPosterior ? 1.8 : 1.5}
                      strokeDasharray={coord.isPosterior ? '2 1.2' : undefined}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Active Meridian Flow & Bone-Measurement Footer Bar */}
          <div className="border-t border-[var(--card-border)] bg-[var(--card-bg)] px-4 py-2.5 space-y-2 text-[11px] font-serif">
            {/* Row 1: Meridian Flow Direction OR Caliper Benchmark */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Ruler className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                <span className="text-[var(--text-muted)] truncate">
                  {studyMode === 'exam' ? (
                    <>
                      <strong className="text-[var(--text-main)]">涂蜡试针：</strong>
                      直接点击铜人躯干上的穴孔完成考校
                    </>
                  ) : activeRuler ? (
                    <>
                      <strong className="text-[var(--text-main)]">骨度尺：</strong>
                      {activeRuler.label}
                    </>
                  ) : activeView === 'emergency9' ? (
                    <>
                      <strong className="text-[var(--text-main)]">九针全览：</strong>
                      实心为正面穴，空心虚圈为背侧/足底透视定位
                    </>
                  ) : (
                    '点击图版穴点或榜题，平滑展开朱批浮笺'
                  )}
                </span>
              </div>

              {studyMode === 'atlas' && (
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowMeridians((v) => !v)}
                    className={`inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                      showMeridians ? 'text-[var(--jade)] font-bold' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <Compass className="w-3 h-3" />
                    <span>{showMeridians ? '经脉流注：开' : '经脉流注：关'}</span>
                  </button>
                  {activeView !== 'emergency9' && (
                    <button
                      type="button"
                      onClick={() => setShowRulerGuide((v) => !v)}
                      className={`inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                        showRulerGuide ? 'text-[var(--accent)] font-bold' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      <Eye className="w-3 h-3" />
                      <span>{showRulerGuide ? '骨度尺：开' : '骨度尺：关'}</span>
                    </button>
                  )}
                  {onOpenReference && (
                    <button
                      type="button"
                      onClick={() => setAutoOpenDrawer((v) => !v)}
                      className={`inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                        autoOpenDrawer ? 'text-[var(--accent)] font-bold' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      <BookOpen className="w-3 h-3" />
                      <span>{autoOpenDrawer ? '点穴弹浮笺：开' : '点穴弹浮笺：关'}</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Row 2: Active Meridian Classical Flow Strip */}
            {studyMode === 'atlas' && showMeridians && activeMeridianSpec && (
              <div className="pt-2 border-t border-[var(--card-border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                <span className="truncate">
                  <strong className="text-[var(--jade)]">{activeMeridianSpec.name}循行：</strong>
                  {activeMeridianSpec.flowDirection}
                </span>
                <span className="text-[var(--text-subtle)] whitespace-nowrap shrink-0">
                  {activeMeridianSpec.nextMeridian}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Atlas Monograph Dossier OR Song Imperial Exam Slip (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {studyMode === 'exam' && examTargetPoint ? (
            /* ================= 宋太医局 · 铜人试针考校面板 ================= */
            <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-5 space-y-4">
              {/* Exam Difficulty & Weak-Point Mode Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--card-border-subtle)] pb-3">
                <div className="inline-flex items-center border border-[var(--card-border)] bg-[var(--card-bg)] text-[11px] font-serif">
                  <button
                    type="button"
                    onClick={() => setExamDifficulty('standard')}
                    className={`px-2 py-1 transition-colors whitespace-nowrap ${
                      examDifficulty === 'standard'
                        ? 'bg-[var(--jade-solid)] text-[var(--accent-on-solid)] font-bold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    常规骨度题
                  </button>
                  <button
                    type="button"
                    onClick={() => setExamDifficulty('clinical')}
                    className={`px-2 py-1 transition-colors whitespace-nowrap ${
                      examDifficulty === 'clinical'
                        ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-bold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    高阶辨证题(隐穴名)
                  </button>
                </div>

                {weakPointsInView.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setOnlyWeakMode((v) => !v)}
                    className={`px-2 py-1 border text-[11px] font-serif font-bold transition-colors whitespace-nowrap ${
                      onlyWeakMode
                        ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--accent)]'
                        : 'bg-[var(--card-bg)] text-[var(--accent)] border-[var(--card-border)] hover:border-[var(--accent)]'
                    }`}
                  >
                    专攻错穴 ({weakPointsInView.length})
                  </button>
                )}
              </div>

              <div className="flex items-start justify-between gap-2 border-b border-[var(--card-border-subtle)] pb-3.5">
                <div>
                  <div className="flex items-center gap-2 text-xs font-serif">
                    <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">
                      {examDifficulty === 'clinical' ? '临证辨穴' : '太医局试针'}
                    </span>
                    <span className="text-[var(--text-muted)]">{VIEW_LABELS[plateKind]}图版考校</span>
                  </div>
                  <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] mt-1.5 tracking-tight leading-snug">
                    {examDifficulty === 'clinical' && examStatus !== 'correct'
                      ? '请依下述证候辨穴并点刺'
                      : `请点刺：${examTargetPoint.name}`}
                  </h3>
                  <p className="text-xs font-serif text-[var(--jade)] mt-0.5">
                    {examDifficulty === 'clinical' && examStatus !== 'correct'
                      ? '已隐去穴名与骨度，请凭临证主治直击铜人穴孔'
                      : `归经：${examTargetPoint.meridian}`}
                  </p>
                </div>

                <div className="text-right font-mono tabular-nums text-xs shrink-0 space-y-0.5">
                  <div className="text-[var(--jade)] font-bold">
                    中穴 {examStats.hits} / {examStats.attempts}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    连中 {examStats.streak} · 最佳 {examStats.bestStreak}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOnlyWeakMode(false);
                      setExamStats({ hits: 0, attempts: 0, streak: 0, bestStreak: 0, missedCounts: {} });
                    }}
                    className="text-[11px] font-serif text-[var(--text-subtle)] hover:text-[var(--accent)] inline-flex items-center gap-1 mt-0.5"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>重置战绩</span>
                  </button>
                </div>
              </div>

              {/* Exam Clues */}
              <div className="space-y-3 text-xs">
                {(examDifficulty === 'standard' || examStatus === 'correct' || examShowHint) && (
                  <div className="pb-3 border-b border-[var(--card-border-subtle)] space-y-1">
                    <div className="font-serif font-bold text-[var(--accent)] flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5" />
                      <span>《灵枢·骨度》定位考题线索</span>
                    </div>
                    <p className="text-[var(--text-main)] leading-relaxed font-serif">
                      {examTargetPoint.boneBenchmark}
                    </p>
                  </div>
                )}

                {examTargetRecord && (
                  <div className="pb-3 border-b border-[var(--card-border-subtle)] space-y-1">
                    <div className="font-serif font-bold text-[var(--text-muted)]">
                      {examDifficulty === 'clinical' ? '【辨证考题】患者主诉与临床主治证候' : '临床主治证候'}
                    </div>
                    <p className="text-[var(--text-main)] leading-relaxed font-serif">
                      {examTargetRecord.indications}
                    </p>
                  </div>
                )}

                {examShowHint || examStatus === 'correct' ? (
                  <div className="song-marginalia-note space-y-1">
                    <div className="font-serif font-bold text-[var(--accent)]">倪师讲课口诀提示</div>
                    <p className="text-[var(--text-main)] leading-relaxed font-serif">
                      {examTargetRecord?.niNeedleMethod || examTargetPoint.cunFormula}
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setExamShowHint(true)}
                    className="text-xs font-serif text-[var(--gold)] hover:underline font-semibold"
                  >
                    {examDifficulty === 'clinical'
                      ? '显示《灵枢》骨度与倪师口诀提示 →'
                      : '查看倪师针灸口诀提示 →'}
                  </button>
                )}
              </div>

              {/* Exam Result Banner */}
              {examStatus === 'correct' && (
                <div className="border border-[var(--jade-border)] bg-[var(--card-bg)] p-3.5 space-y-2 text-xs font-serif">
                  <div className="flex items-center gap-1.5 text-[var(--jade)] font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>中穴出水！准确命中「{examTargetPoint.name}」</span>
                  </div>
                  <p className="text-[var(--text-muted)] leading-relaxed">
                    {examTargetPoint.cunFormula}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {onOpenReference && examTargetRecord && (
                      <button
                        type="button"
                        onClick={() => onOpenReference({ type: 'acupoint', id: examTargetRecord.name })}
                        className="text-[var(--accent)] font-bold hover:underline inline-flex items-center gap-1"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>展开朱批浮笺看禁忌</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => pickNextExamTarget(examTargetPoint.id)}
                      className="px-3 py-1 bg-[var(--jade-solid)] text-[var(--accent-on-solid)] font-bold hover:opacity-90 transition-opacity ml-auto"
                    >
                      下一考签 →
                    </button>
                  </div>
                </div>
              )}

              {examStatus === 'wrong' && examLastGuess && (
                <div className="border border-[var(--accent-border)] bg-[var(--card-bg)] p-3.5 space-y-2 text-xs font-serif">
                  <div className="flex items-center gap-1.5 text-[var(--accent)] font-bold">
                    <XCircle className="w-4 h-4" />
                    <span>
                      未中目标 · 方才误点「{examLastGuess.name}」（{examLastGuess.meridian}）
                    </span>
                  </div>
                  <p className="text-[var(--text-muted)]">
                    已自动计入薄弱错穴榜，请于左侧铜人重刺，或直接揭晓本穴定位。
                  </p>
                </div>
              )}

              {/* Exam Controls */}
              <div className="pt-2 border-t border-[var(--card-border-subtle)] flex items-center justify-between gap-2 text-xs font-serif">
                <button
                  type="button"
                  onClick={() => {
                    setExamStatus('correct');
                    triggerStrikeRipple(examTargetPoint.x, examTargetPoint.y, 'jade');
                  }}
                  className="text-[var(--text-muted)] hover:text-[var(--accent)] hover:underline"
                >
                  揭晓此穴位置
                </button>
                <button
                  type="button"
                  onClick={() => pickNextExamTarget(examTargetPoint.id)}
                  className="px-3 py-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)] font-bold transition-colors"
                >
                  换一考签
                </button>
              </div>
            </div>
          ) : (
            /* ================= 明堂考证 · 穴位详档面板 ================= */
            <div className="space-y-4">
              {/* Active Classic Pairing Banner when demonstrating a pair on the bronze statue */}
              {activePairDemo && (
                <div className="border border-[var(--accent-border)] bg-[var(--card-bg)] p-4 space-y-2.5 text-xs font-serif">
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--card-border-subtle)] pb-2">
                    <div className="flex items-center gap-2">
                      <span className="vermilion-stamp px-1.5 py-0.5 text-[10px]">对穴连线</span>
                      <strong className="text-sm text-[var(--accent)]">{activePairDemo.name}</strong>
                    </div>
                    {onSelectPairName && (
                      <button
                        type="button"
                        onClick={() => onSelectPairName(null)}
                        className="text-[11px] text-[var(--text-muted)] hover:text-[var(--accent)] underline"
                      >
                        退出连线
                      </button>
                    )}
                  </div>
                  <p className="text-[var(--text-main)] leading-relaxed">{activePairDemo.formulaNote}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {[activePairDemo.pointA, activePairDemo.pointB].map((pt) => {
                      const rec = findAcupointRecord(pt.name);
                      return rec ? (
                        <button
                          key={pt.name}
                          type="button"
                          onClick={() => {
                            lastExternalNameRef.current = rec.name;
                            onSelectPoint(rec);
                            onOpenReference?.({ type: 'acupoint', id: rec.name });
                          }}
                          className="px-2.5 py-1 border border-[var(--accent-border)] text-[var(--accent)] hover:bg-[var(--accent-solid)] hover:text-[var(--accent-on-solid)] font-bold transition-colors"
                        >
                          查看「{pt.label}」浮笺
                        </button>
                      ) : null;
                    })}
                  </div>
                </div>
              )}

              <div className="border border-[var(--card-border)] bg-[var(--bg-surface-soft)] p-5 space-y-4">
              <div className="flex items-start justify-between flex-wrap gap-2 border-b border-[var(--card-border-subtle)] pb-3.5">
                <div>
                  <div className="flex items-center gap-2 text-xs font-serif">
                    <span className="text-[var(--jade)] font-semibold">
                      {activePrecisionPoint.meridian}
                    </span>
                    <span className="text-[var(--text-subtle)]" aria-hidden="true">·</span>
                    <span className="text-[var(--text-muted)]">{VIEW_LABELS[activePrecisionPoint.view]}图版</span>
                  </div>
                  <h3 className="font-serif font-bold text-xl sm:text-2xl text-[var(--text-main)] mt-1 tracking-tight leading-snug">
                    {activePrecisionPoint.name}
                  </h3>
                </div>
                {activePrecisionPoint.isEmergency9 && (
                  <span className="vermilion-stamp px-2 py-0.5 text-[11px]">
                    急救第 {activePrecisionPoint.emergencyOrder} 穴
                  </span>
                )}
              </div>

              {/* Anatomical Benchmark */}
              <div className="space-y-1 text-xs pb-3 border-b border-[var(--card-border-subtle)]">
                <div className="text-[var(--accent)] flex items-center gap-1.5 font-serif font-bold">
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>解剖骨度基准标志</span>
                </div>
                <p className="text-[var(--text-main)] leading-relaxed font-serif">
                  {activePrecisionPoint.boneBenchmark}
                </p>
              </div>

              {/* Cun Formula */}
              <div className="space-y-1 text-xs pb-3 border-b border-[var(--card-border-subtle)]">
                <div className="text-[var(--gold)] flex items-center gap-1.5 font-serif font-bold">
                  <Ruler className="w-3.5 h-3.5" />
                  <span>《灵枢》同身寸折算心法</span>
                </div>
                <p className="text-[var(--text-main)] leading-relaxed font-serif">
                  {activePrecisionPoint.cunFormula}
                </p>
              </div>

              {/* Safety / Contraindication Quick Preview */}
              <div className="space-y-1 text-xs pb-3 border-b border-[var(--card-border-subtle)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--accent)] flex items-center gap-1.5 font-serif font-bold">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>针灸操作禁忌 · {activeSafetyGuide.cautionTitle}</span>
                  </span>
                </div>
                <p className="text-[var(--text-muted)] leading-relaxed font-serif">
                  {activeSafetyGuide.contraindications}
                </p>
              </div>

              {/* Emergency Method (Song Marginalia Note) */}
              {activePrecisionPoint.isEmergency9 && activePrecisionPoint.emergencyMethod && (
                <div className="song-marginalia-note space-y-1 text-xs">
                  <div className="text-[var(--accent)] flex items-center gap-1.5 font-serif font-bold">
                    <Zap className="w-3.5 h-3.5" />
                    <span>倪师急救刺血灸法要诀</span>
                  </div>
                  <p className="text-[var(--text-main)] leading-relaxed font-serif">
                    {activePrecisionPoint.emergencyMethod}
                  </p>
                </div>
              )}

              {/* Primary Action: Open Targeted ReferenceDrawer */}
              <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                {onOpenReference && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenReference({ type: 'acupoint', id: activeAcupointRecord.name })
                    }
                    className="flex-1 py-2 px-3.5 bg-[var(--accent-solid)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-solid)] text-xs font-serif font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>展开朱批浮笺 · 讲课要点与禁忌</span>
                  </button>
                )}
                {activeView === 'emergency9' && activePrecisionPoint.view !== 'front' && (
                  <button
                    type="button"
                    onClick={() => setActiveView(activePrecisionPoint.view)}
                    className="px-2.5 py-2 border border-[var(--card-border)] bg-[var(--card-bg)] text-[11px] text-[var(--accent)] hover:border-[var(--accent)] font-serif font-bold inline-flex items-center gap-0.5 whitespace-nowrap shrink-0"
                  >
                    <span>局部精图</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
            </div>
          )}

          {/* Emergency 9 Acupoints Quick Index Ledger */}
          <div className="border border-[var(--card-border)] bg-[var(--card-bg)] p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--card-border-subtle)]">
              <div className="text-xs font-bold text-[var(--text-main)] font-serif flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>倪师《人纪·急救九针》极速索引</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStudyMode('atlas');
                  setIsTourPlaying(false);
                  setActiveView('emergency9');
                }}
                className="text-[11px] font-serif text-[var(--accent)] hover:underline whitespace-nowrap"
              >
                全图总览
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              {emergencyPointsSorted.map((ep) => {
                const isSelected = activePrecisionPoint.id === ep.id;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => {
                      setStudyMode('atlas');
                      const coord =
                        activeView === 'emergency9' && ep.emergencyFullBody
                          ? { x: ep.emergencyFullBody.x, y: ep.emergencyFullBody.y }
                          : { x: ep.x, y: ep.y };
                      handlePointClick(ep, coord, { openDrawer: autoOpenDrawer });
                    }}
                    className={`px-2 py-1.5 border text-center transition-colors truncate font-serif ${
                      isSelected
                        ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--accent-hover)] font-bold'
                        : 'bg-[var(--bg-surface-soft)] border-[var(--card-border)] text-[var(--text-main)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <span className="font-mono tabular-nums mr-0.5">{ep.emergencyOrder}.</span>
                    {ep.shortLabel || ep.name.replace(/穴$/, '')}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Classical Meridian Legend & Classical Verse */}
          {activeMeridianSpec && (
            <div className="border border-[var(--card-border-subtle)] bg-[var(--card-bg)] px-4 py-3 space-y-2 text-[11px] font-serif">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[var(--text-muted)]">
                <span className="font-bold text-[var(--text-main)]">经色图例：</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-[1.5px] bg-[var(--accent-solid)] inline-block" />
                  <span>任督 / 心 / 心包</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-[1.5px] bg-[var(--jade-solid)] inline-block" />
                  <span>肺脾膀胱肾胆肝</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-[1.5px] bg-[var(--gold-solid)] inline-block" />
                  <span>大肠 / 胃 / 小肠 / 三焦</span>
                </span>
              </div>
              <p className="text-[var(--text-muted)] leading-relaxed border-t border-[var(--card-border-subtle)] pt-2">
                <strong className="text-[var(--text-main)]">《灵枢·经脉》：</strong>
                {activeMeridianSpec.classicalVerse}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
