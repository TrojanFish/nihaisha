import React, { useState } from 'react';
import { Acupoint, acupunctureData } from '../data/acupuncture';
import { 
  Activity, 
  ChevronRight, 
  Sparkles,
  Layers,
  Crosshair,
  Zap,
  Ruler,
  Award,
  HelpCircle
} from 'lucide-react';

interface BodyMapProps {
  selectedPoint: Acupoint;
  onSelectPoint: (point: Acupoint) => void;
}

export type ViewMode = 'front' | 'back' | 'head' | 'hand' | 'foot' | 'emergency9';

export interface PrecisionAcupoint {
  id: string;
  name: string;
  meridian: string;
  x: number; // SVG viewBox coordinates (0~400, 0~600)
  y: number;
  view: 'front' | 'back' | 'head' | 'hand' | 'foot';
  isEmergency9?: boolean;
  emergencyOrder?: number;
  emergencyMethod?: string;
  boneBenchmark: string; // 骨度基准解剖标志
  cunFormula: string; // 骨度寸数折算公式
  cunRuler?: {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    label: string;
  };
}

// 严谨依据《灵枢·骨度》与倪师《人纪·针灸》标准骨度数学坐标构建的高精穴位库
export const PRECISION_POINTS: PrecisionAcupoint[] = [
  // ================= 1. 全身正面 (Front) =================
  {
    id: 'tiantu',
    name: '天突穴',
    meridian: '任脉',
    x: 200,
    y: 150,
    view: 'front',
    boneBenchmark: '胸骨柄上窝正中（结喉下2寸）',
    cunFormula: '任脉循行胸骨柄切迹正中凹陷处，先直刺后向下沿胸骨后缘刺入',
    cunRuler: { fromX: 200, fromY: 125, toX: 200, toY: 150, label: '喉结下2寸' }
  },
  {
    id: 'shanzhong',
    name: '膻中穴',
    meridian: '任脉',
    x: 200,
    y: 205,
    view: 'front',
    boneBenchmark: '两乳头连线中点，平第4肋间隙',
    cunFormula: '胸剑联合上1.6寸，气之会穴，平刺或透刺',
    cunRuler: { fromX: 160, fromY: 205, toX: 240, toY: 205, label: '两乳头连线中点 (第4肋间)' }
  },
  {
    id: 'zhongwan',
    name: '中脘穴',
    meridian: '任脉',
    x: 200,
    y: 250,
    view: 'front',
    boneBenchmark: '胸剑联合（鸠尾）与神阙（肚脐）连线中点',
    cunFormula: '胸剑联合至肚脐共8寸，中脘直上神阙4寸（黄金分割中点）',
    cunRuler: { fromX: 200, fromY: 220, toX: 200, toY: 280, label: '胸剑与肚脐8寸之中点 (直上4寸)' }
  },
  {
    id: 'shuifen',
    name: '水分穴',
    meridian: '任脉',
    x: 200,
    y: 265,
    view: 'front',
    boneBenchmark: '神阙直上1寸',
    cunFormula: '肚脐正上方1寸，主治水肿腹胀分利水湿',
    cunRuler: { fromX: 200, fromY: 280, toX: 200, toY: 265, label: '脐上1寸' }
  },
  {
    id: 'tianshu',
    name: '天枢穴',
    meridian: '足阳明胃经',
    x: 175,
    y: 280,
    view: 'front',
    boneBenchmark: '肚脐（神阙）水平旁开2寸',
    cunFormula: '脐中旁开2寸，大肠之募穴，调和肠道燥屎便秘',
    cunRuler: { fromX: 200, fromY: 280, toX: 175, toY: 280, label: '脐旁开2寸' }
  },
  {
    id: 'shenque',
    name: '神阙穴',
    meridian: '任脉',
    x: 200,
    y: 280,
    view: 'front',
    isEmergency9: true,
    emergencyOrder: 8,
    emergencyMethod: '禁针！大艾炷隔盐灸50~100壮，救中风脱证、四肢厥逆虚脱',
    boneBenchmark: '脐窝正中',
    cunFormula: '腹部骨度核心立极点，上至胸剑8寸，下至曲骨5寸',
    cunRuler: { fromX: 200, fromY: 220, toX: 200, toY: 330, label: '腹部骨度基准原点' }
  },
  {
    id: 'qihai',
    name: '气海穴',
    meridian: '任脉',
    x: 200,
    y: 295,
    view: 'front',
    boneBenchmark: '神阙直下1.5寸',
    cunFormula: '脐下1.5寸，肓之原穴，大补先天丹田元气',
    cunRuler: { fromX: 200, fromY: 280, toX: 200, toY: 295, label: '脐下1.5寸' }
  },
  {
    id: 'guanyuan',
    name: '关元穴',
    meridian: '任脉',
    x: 200,
    y: 310,
    view: 'front',
    boneBenchmark: '神阙直下3寸（脐与耻骨联合连线上3/5处）',
    cunFormula: '神阙至耻骨联合共5寸，关元直下3寸，小肠之募穴，真火命门根基',
    cunRuler: { fromX: 200, fromY: 280, toX: 200, toY: 330, label: '脐下3寸 (脐至耻骨5寸中点偏下)' }
  },
  {
    id: 'zhongji',
    name: '中极穴',
    meridian: '任脉',
    x: 200,
    y: 322,
    view: 'front',
    boneBenchmark: '神阙直下4寸（耻骨联合上1寸）',
    cunFormula: '膀胱之募穴，主治小便不利、遗精淋症',
    cunRuler: { fromX: 200, fromY: 330, toX: 200, toY: 322, label: '耻骨上1寸' }
  },
  {
    id: 'qimen',
    name: '期门穴',
    meridian: '足厥阴肝经',
    x: 165,
    y: 235,
    view: 'front',
    boneBenchmark: '乳头直下，第6肋间隙',
    cunFormula: '肝之募穴，斜刺0.5寸，疏肝利胆降逆气',
    cunRuler: { fromX: 160, fromY: 205, toX: 165, toY: 235, label: '乳头直下第6肋间' }
  },
  {
    id: 'zhangmen',
    name: '章门穴',
    meridian: '足厥阴肝经',
    x: 150,
    y: 260,
    view: 'front',
    boneBenchmark: '第11肋游离端下际（腋中线侧腹部）',
    cunFormula: '脾之募穴，脏会章门，调理五脏六腑积聚虚痞',
    cunRuler: { fromX: 135, fromY: 240, toX: 150, toY: 260, label: '第11肋骨游离末端' }
  },

  // 腿部正面骨度
  {
    id: 'xuehai',
    name: '血海穴',
    meridian: '足太阴脾经',
    x: 188,
    y: 405,
    view: 'front',
    boneBenchmark: '屈膝，髌骨内上缘上2寸，股内侧肌隆起处',
    cunFormula: '手掌按膝，大拇指尖所指处即是，活血化瘀通经调血',
    cunRuler: { fromX: 188, fromY: 425, toX: 188, toY: 405, label: '髌骨内上缘直上2寸' }
  },
  {
    id: 'dubi',
    name: '犊鼻穴 (外膝眼)',
    meridian: '足阳明胃经',
    x: 172,
    y: 425,
    view: 'front',
    boneBenchmark: '屈膝，髌骨下缘，髌韧带外侧凹陷中',
    cunFormula: '下肢下段16寸骨度总起点，膝关节通调枢纽',
    cunRuler: { fromX: 172, fromY: 425, toX: 172, toY: 540, label: '下肢膝至外踝16寸基准' }
  },
  {
    id: 'zusanli',
    name: '足三里',
    meridian: '足阳明胃经',
    x: 170,
    y: 450,
    view: 'front',
    isEmergency9: false,
    boneBenchmark: '犊鼻穴直下3寸，胫骨前嵴外开1横指（中指同身寸）',
    cunFormula: '犊鼻至外踝尖共16寸，足三里位于上3/16处，长寿胃气第一要穴',
    cunRuler: { fromX: 172, fromY: 425, toX: 170, toY: 450, label: '犊鼻直下3寸 · 胫骨外1横指' }
  },
  {
    id: 'yinlingquan',
    name: '阴陵泉',
    meridian: '足太阴脾经',
    x: 190,
    y: 445,
    view: 'front',
    boneBenchmark: '胫骨内侧髁后下方凹陷处',
    cunFormula: '脾经合穴，利水渗湿第一大穴，直刺1~1.5寸',
    cunRuler: { fromX: 190, fromY: 425, toX: 190, toY: 445, label: '胫骨内侧髁下凹陷' }
  },
  {
    id: 'sanyinjiao',
    name: '三阴交',
    meridian: '足太阴脾经',
    x: 190,
    y: 510,
    view: 'front',
    boneBenchmark: '内踝尖直上3寸，胫骨内侧缘后际',
    cunFormula: '足三阴经（肝脾肾）交会大穴，四横指骨度法，通调气血妇科总穴',
    cunRuler: { fromX: 192, fromY: 535, toX: 190, toY: 510, label: '内踝尖直上3寸' }
  },
  {
    id: 'taichong',
    name: '太冲穴',
    meridian: '足厥阴肝经',
    x: 178,
    y: 565,
    view: 'front',
    isEmergency9: true,
    emergencyOrder: 7,
    emergencyMethod: '与合谷配合组成【开四关】，强刺激泻法，平肝熄风、急救惊厥癫痫',
    boneBenchmark: '足背第一、二跖骨底结合部前方凹陷中',
    cunFormula: '行间穴上1.5寸，可触及足背动脉搏动，肝经原穴',
    cunRuler: { fromX: 178, fromY: 580, toX: 178, toY: 565, label: '足背第1/2跖骨结合部' }
  },

  // ================= 2. 全身背面 (Back) =================
  {
    id: 'dazhui',
    name: '大椎穴',
    meridian: '督脉',
    x: 200,
    y: 135,
    view: 'back',
    isEmergency9: true,
    emergencyOrder: 9,
    emergencyMethod: '三棱针点刺大椎放血加拔火罐，出黑血数滴，高热39℃以上立退！',
    boneBenchmark: '第7颈椎棘突下凹陷中（低头时颈后最高凸起骨）',
    cunFormula: '督脉与手足三阳经总交会，诸阳之会，退热散风第一神穴',
    cunRuler: { fromX: 200, fromY: 110, toX: 200, toY: 135, label: '第7颈椎棘突下' }
  },
  {
    id: 'feishu',
    name: '肺俞穴',
    meridian: '足太阳膀胱经',
    x: 178,
    y: 170,
    view: 'back',
    boneBenchmark: '第3胸椎棘突下，旁开1.5寸（二指宽）',
    cunFormula: '背俞穴标准骨度：脊柱中线旁开1.5寸，斜刺0.5~0.8寸，禁直刺深刺',
    cunRuler: { fromX: 200, fromY: 170, toX: 178, toY: 170, label: '第3胸椎下旁开1.5寸' }
  },
  {
    id: 'xinshu',
    name: '心俞穴',
    meridian: '足太阳膀胱经',
    x: 178,
    y: 195,
    view: 'back',
    boneBenchmark: '第5胸椎棘突下，旁开1.5寸',
    cunFormula: '心经背俞，通心阳调血脉，主治心绞痛心悸失眠',
    cunRuler: { fromX: 200, fromY: 195, toX: 178, toY: 195, label: '第5胸椎下旁开1.5寸' }
  },
  {
    id: 'geshu',
    name: '膈俞穴',
    meridian: '足太阳膀胱经',
    x: 178,
    y: 220,
    view: 'back',
    boneBenchmark: '第7胸椎棘突下（肩胛骨下角水平连线），旁开1.5寸',
    cunFormula: '血之会穴，活血化瘀养血生血，治一切血症',
    cunRuler: { fromX: 200, fromY: 220, toX: 178, toY: 220, label: '第7胸椎(肩胛下角)旁开1.5寸' }
  },
  {
    id: 'ganshu',
    name: '肝俞穴',
    meridian: '足太阳膀胱经',
    x: 178,
    y: 245,
    view: 'back',
    boneBenchmark: '第9胸椎棘突下，旁开1.5寸',
    cunFormula: '肝脏背俞，疏肝利胆明目降火',
    cunRuler: { fromX: 200, fromY: 245, toX: 178, toY: 245, label: '第9胸椎下旁开1.5寸' }
  },
  {
    id: 'pishu',
    name: '脾俞穴',
    meridian: '足太阳膀胱经',
    x: 178,
    y: 270,
    view: 'back',
    boneBenchmark: '第11胸椎棘突下，旁开1.5寸',
    cunFormula: '脾脏背俞，健脾和胃化湿消食',
    cunRuler: { fromX: 200, fromY: 270, toX: 178, toY: 270, label: '第11胸椎下旁开1.5寸' }
  },
  {
    id: 'mingmen',
    name: '命门穴',
    meridian: '督脉',
    x: 200,
    y: 295,
    view: 'back',
    boneBenchmark: '第2腰椎棘突下（正对肚脐神阙水平线）',
    cunFormula: '生命之门，两肾之间，真火真阳汇聚之地，大补肾阳之根本',
    cunRuler: { fromX: 200, fromY: 270, toX: 200, toY: 295, label: '第2腰椎下 · 正对肚脐' }
  },
  {
    id: 'shenshu',
    name: '肾俞穴',
    meridian: '足太阳膀胱经',
    x: 178,
    y: 295,
    view: 'back',
    boneBenchmark: '第2腰椎棘突下，旁开1.5寸（与命门穴平齐）',
    cunFormula: '肾脏背俞，温肾填精壮骨强腰，下焦水火既济之枢纽',
    cunRuler: { fromX: 200, fromY: 295, toX: 178, toY: 295, label: '第2腰椎(命门)旁开1.5寸' }
  },
  {
    id: 'yaoyangguan',
    name: '腰阳关',
    meridian: '督脉',
    x: 200,
    y: 320,
    view: 'back',
    boneBenchmark: '第4腰椎棘突下（髂骨嵴最高点水平连线）',
    cunFormula: '督脉阳气通行关隘，主治腰骶神经痛、遗尿月经不调',
    cunRuler: { fromX: 160, fromY: 320, toX: 240, toY: 320, label: '髂骨嵴水平连线 (第4腰椎下)' }
  },
  {
    id: 'weizhong',
    name: '委中穴',
    meridian: '足太阳膀胱经',
    x: 175,
    y: 430,
    view: 'back',
    isEmergency9: true,
    emergencyOrder: 4,
    emergencyMethod: '腘窝静脉见青筋青血，三棱针点刺放血拔罐，黑血涌出，急性腰扭伤与脑卒中神效！',
    boneBenchmark: '腘横纹正中点，股二头肌腱与半腱肌腱之间',
    cunFormula: '四总穴之“腰背委中求”，下肢大关节放血通瘀第一大穴',
    cunRuler: { fromX: 155, fromY: 430, toX: 195, toY: 430, label: '腘横纹中点 (委中求)' }
  },
  {
    id: 'chengshan',
    name: '承山穴',
    meridian: '足太阳膀胱经',
    x: 175,
    y: 485,
    view: 'back',
    boneBenchmark: '小腿腓肠肌两肌腹结合部下方凹陷（人字纹尖端）',
    cunFormula: '委中直下承山，治小腿转筋拘急、痔疮便秘、腰腿沉重',
    cunRuler: { fromX: 175, fromY: 430, toX: 175, toY: 485, label: '委中下小腿人字纹中' }
  },

  // ================= 3. 头面部 (Head) =================
  {
    id: 'baihui',
    name: '百会穴',
    meridian: '督脉',
    x: 200,
    y: 80,
    view: 'head',
    isEmergency9: true,
    emergencyOrder: 2,
    emergencyMethod: '百脉之会，提气升阳，直刺0.5寸或三棱针点刺放血，急救中风昏厥脱肛',
    boneBenchmark: '前发际正中直上5寸（两耳尖连线与头部正中线交点）',
    cunFormula: '两耳尖折叠向上连线之中点，头顶旋毛前凹陷处',
    cunRuler: { fromX: 130, fromY: 105, toX: 270, toY: 105, label: '两耳尖向上连线与正中线交点' }
  },
  {
    id: 'yintang',
    name: '印堂穴',
    meridian: '经外奇穴',
    x: 200,
    y: 160,
    view: 'head',
    boneBenchmark: '两眉头连线之中点',
    cunFormula: '提神醒脑，安神定惊，向下沿皮平刺0.3~0.5寸',
    cunRuler: { fromX: 175, fromY: 160, toX: 225, toY: 160, label: '两眉头中点' }
  },
  {
    id: 'renzhong',
    name: '人中穴 (水沟)',
    meridian: '督脉',
    x: 200,
    y: 235,
    view: 'head',
    isEmergency9: true,
    emergencyOrder: 1,
    emergencyMethod: '急救第一神穴！拇指指甲重掐或毫针向上斜刺3~5分，强刺激开窍醒脑救休克！',
    boneBenchmark: '人中沟上1/3与中1/3交点处',
    cunFormula: '鼻唇沟正中偏上，督脉交会，回阳开窍苏厥第一穴',
    cunRuler: { fromX: 200, fromY: 220, toX: 200, toY: 250, label: '人中沟上1/3处' }
  },
  {
    id: 'fengchi',
    name: '风池穴',
    meridian: '足少阳胆经',
    x: 155,
    y: 190,
    view: 'head',
    boneBenchmark: '胸锁乳突肌与斜方肌上端之间凹陷中，平风府穴',
    cunFormula: '枕骨粗隆下方大凹陷，向对侧鼻尖方向斜刺0.8~1寸，治头痛高血压眩晕',
    cunRuler: { fromX: 200, fromY: 190, toX: 155, toY: 190, label: '枕后发际大筋外侧凹陷' }
  },

  // ================= 4. 手部 (Hand) =================
  {
    id: 'hegu',
    name: '合谷穴',
    meridian: '手阳明大肠经',
    x: 215,
    y: 280,
    view: 'hand',
    isEmergency9: true,
    emergencyOrder: 6,
    emergencyMethod: '面口合谷收，强刺激针刺1~1.5寸，镇痛醒脑、急救牙痛头痛及昏厥',
    boneBenchmark: '手背第1、2掌骨间，第2掌骨桡侧中点处',
    cunFormula: '两手虎口交叉，一手拇指指关节横纹对准另一手虎口缘，指尖按下凹陷处',
    cunRuler: { fromX: 180, fromY: 240, toX: 215, toY: 280, label: '第1/2掌骨间 · 虎口交叉法' }
  },
  {
    id: 'neiguan',
    name: '内关穴',
    meridian: '手厥阴心包经',
    x: 200,
    y: 180,
    view: 'hand',
    boneBenchmark: '前臂掌侧，腕掌侧远端横纹上2寸，掌长肌腱与桡侧腕屈肌腱之间',
    cunFormula: '腕横纹上3横指（二寸同身寸），心胸胃脘病症总穴，八脉交会通阴维',
    cunRuler: { fromX: 200, fromY: 230, toX: 200, toY: 180, label: '腕横纹直上2寸 (3横指)' }
  },
  {
    id: 'shixuan',
    name: '十宣穴',
    meridian: '经外奇穴',
    x: 200,
    y: 380,
    view: 'hand',
    isEmergency9: true,
    emergencyOrder: 3,
    emergencyMethod: '十指尖端距指甲游离缘0.1寸，三棱针点刺出血各1滴，急救中风闭证、高热惊厥神效！',
    boneBenchmark: '手十指尖端，距指甲游离缘0.1寸',
    cunFormula: '十指连心，点刺放血泄胸中郁热，开窍醒神',
    cunRuler: { fromX: 120, fromY: 380, toX: 280, toY: 380, label: '双手十指尖端点刺放血' }
  },

  // ================= 5. 足底 (Foot) =================
  {
    id: 'yongquan',
    name: '涌泉穴',
    meridian: '足少阴肾经',
    x: 200,
    y: 220,
    view: 'foot',
    isEmergency9: true,
    emergencyOrder: 5,
    emergencyMethod: '肾经井木穴，真水涌出之源，急救中风神昏、小儿高热惊风，直刺0.5~1寸或艾灸',
    boneBenchmark: '足底前部凹陷处，足底第2、3趾缝纹头端与足跟连线的前1/3与后2/3交点',
    cunFormula: '屈足卷趾时足心最深凹陷处，引火归元、回阳救逆',
    cunRuler: { fromX: 200, fromY: 120, toX: 200, toY: 480, label: '足底前1/3与后2/3黄金交点' }
  }
];

export const HumanBodyMap: React.FC<BodyMapProps> = ({ selectedPoint, onSelectPoint }) => {
  const [activeView, setActiveView] = useState<ViewMode>('front');
  const [hoveredPoint, setHoveredPoint] = useState<PrecisionAcupoint | null>(null);
  const [showRulerGuide, setShowRulerGuide] = useState(true);

  const displayPoints = activeView === 'emergency9'
    ? PRECISION_POINTS.filter(p => p.isEmergency9)
    : PRECISION_POINTS.filter(p => p.view === activeView);

  const activePrecisionPoint = PRECISION_POINTS.find(p => p.name.replace('穴', '') === selectedPoint.name.replace('穴', '')) || displayPoints[0];

  const handlePointClick = (pt: PrecisionAcupoint) => {
    const found = acupunctureData.find(a => a.name.includes(pt.name.replace('穴', '')) || pt.name.includes(a.name.replace('穴', '')));
    if (found) {
      onSelectPoint(found);
    }
  };

  return (
    <div className="bg-[#FBF6EB] rounded-3xl border-2 border-[#D8C6A8] p-5 sm:p-7 shadow-md space-y-5">
      
      {/* View Switcher Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8C6A8] pb-4">
        <div className="flex items-center gap-2">
          <span className="ancient-seal text-xs font-bold">
            <Ruler className="w-3.5 h-3.5 inline mr-1 text-[#A6281D]" />
            宋版天圣铜人 · 骨度同身寸矢量图鉴
          </span>
        </div>

        {/* View Switcher Pills */}
        <div className="flex flex-wrap items-center bg-[#EFE4CE] p-1 rounded-2xl border border-[#D8C6A8] gap-1 text-xs">
          {[
            { id: 'front', label: '全身正面 (胸腹下肢骨标)' },
            { id: 'back', label: '全身背面 (脊椎背俞骨标)' },
            { id: 'head', label: '头面五官 (耳尖鼻中)' },
            { id: 'hand', label: '手臂经穴 (虎口腕横纹)' },
            { id: 'foot', label: '足底涌泉 (足底分寸)' },
            { id: 'emergency9', label: '⚡ 倪师急救九针透视', isSpecial: true },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveView(tab.id as ViewMode)}
              className={`px-3 py-1.5 rounded-xl font-bold font-serif whitespace-nowrap transition-all ${
                activeView === tab.id
                  ? tab.isSpecial
                    ? 'bg-[#A6281D] text-white shadow-md ring-2 ring-[#A6281D]/30'
                    : 'bg-[#A6281D] text-white shadow-xs'
                  : tab.isSpecial
                  ? 'text-[#A6281D] bg-rose-50 border border-rose-200 hover:bg-rose-100'
                  : 'text-[#6B5644] hover:text-[#2A2016]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Vector Anatomical Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        
        {/* Left Interactive SVG Anatomical Canvas (7 cols) */}
        <div className="lg:col-span-7 flex justify-center bg-[#F4EBD9] rounded-2xl border border-[#D8C6A8] p-4 relative overflow-hidden shadow-inner min-h-[460px]">
          
          {/* Ancient Parchment Watermark */}
          <div className="absolute top-4 left-4 text-xs font-serif text-[#6B5644]/40 select-none pointer-events-none">
            《灵枢·骨度》折量标尺
          </div>

          <svg 
            viewBox="0 0 400 600" 
            className="w-full max-w-[380px] h-[480px] select-none filter drop-shadow-sm"
          >
            {/* 1. Anatomical Silhouette (Human Figure with Gold Bronze Tone) */}
            <defs>
              <linearGradient id="bronzeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E6D3B3" />
                <stop offset="50%" stopColor="#D9C29E" />
                <stop offset="100%" stopColor="#C9AF88" />
              </linearGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="glow" />
                <feComposite in="SourceGraphic" in2="glow" operator="over" />
              </filter>
            </defs>

            {/* Render Silhouette based on Active View */}
            {activeView === 'front' || activeView === 'emergency9' ? (
              <g className="opacity-90">
                {/* Head */}
                <ellipse cx="200" cy="80" rx="35" ry="45" fill="url(#bronzeGradient)" stroke="#8C7355" strokeWidth="2" />
                {/* Neck */}
                <path d="M185,120 L185,150 L215,150 L215,120 Z" fill="url(#bronzeGradient)" stroke="#8C7355" strokeWidth="1.5" />
                {/* Torso & Pelvis with Bone Landmarks */}
                <path d="M150,150 Q120,180 140,250 Q130,300 150,340 L250,340 Q270,300 260,250 Q280,180 250,150 Z" fill="url(#bronzeGradient)" stroke="#8C7355" strokeWidth="2" />
                {/* Clavicles (锁骨) */}
                <path d="M155,155 Q200,165 245,155" fill="none" stroke="#70583E" strokeWidth="2" strokeDasharray="3 2" />
                {/* Sternum (胸骨柄与剑突) */}
                <line x1="200" y1="155" x2="200" y2="220" stroke="#70583E" strokeWidth="3" />
                <circle cx="200" cy="220" r="3" fill="#A6281D" />
                {/* Rib Cage Contours (肋弓下缘) */}
                <path d="M165,220 Q200,225 200,220 Q200,225 235,220 Q250,250 230,280" fill="none" stroke="#70583E" strokeWidth="1.5" opacity="0.6" />
                {/* Umbilicus (神阙肚脐) */}
                <circle cx="200" cy="280" r="4.5" fill="#FAF8F5" stroke="#A6281D" strokeWidth="2" />
                {/* Pubic Bone (曲骨耻骨联合) */}
                <line x1="185" y1="330" x2="215" y2="330" stroke="#70583E" strokeWidth="3" />
                
                {/* Arms */}
                <path d="M150,155 L120,240 L100,320" fill="none" stroke="#8C7355" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M250,155 L280,240 L300,320" fill="none" stroke="#8C7355" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
                
                {/* Legs with Knees (髌骨犊鼻) & Tibia (胫骨) */}
                <path d="M170,340 L170,425 L170,540 L165,580" fill="none" stroke="#8C7355" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M230,340 L230,425 L230,540 L235,580" fill="none" stroke="#8C7355" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" />
                {/* Patella (膝眼) */}
                <ellipse cx="170" cy="425" rx="10" ry="8" fill="#FAF8F5" stroke="#70583E" strokeWidth="2" />
                <ellipse cx="230" cy="425" rx="10" ry="8" fill="#FAF8F5" stroke="#70583E" strokeWidth="2" />
                {/* Tibial Crest line */}
                <line x1="170" y1="433" x2="170" y2="530" stroke="#70583E" strokeWidth="2" strokeDasharray="4 2" opacity="0.7" />
              </g>
            ) : activeView === 'back' ? (
              <g className="opacity-90">
                {/* Head Back */}
                <ellipse cx="200" cy="80" rx="35" ry="45" fill="url(#bronzeGradient)" stroke="#8C7355" strokeWidth="2" />
                <path d="M185,120 L185,140 L215,140 L215,120 Z" fill="url(#bronzeGradient)" stroke="#8C7355" strokeWidth="1.5" />
                {/* Back Torso */}
                <path d="M150,140 Q130,220 140,290 Q135,320 150,340 L250,340 Q265,320 260,290 Q270,220 250,140 Z" fill="url(#bronzeGradient)" stroke="#8C7355" strokeWidth="2" />
                
                {/* Vertebral Column (脊柱中轴线与椎骨节节对应) */}
                <line x1="200" y1="135" x2="200" y2="340" stroke="#A6281D" strokeWidth="3" />
                {/* C7 (大椎) */}
                <rect x="195" y="132" width="10" height="6" fill="#A6281D" rx="2" />
                {/* T3, T5, T7, T9, T11, L2, L4 Spine Nodes */}
                {[170, 195, 220, 245, 270, 295, 320].map((vy, i) => (
                  <circle key={i} cx="200" cy={vy} r="3" fill="#70583E" />
                ))}
                {/* Bladder Meridian Lines (旁开1.5寸线) */}
                <line x1="178" y1="150" x2="178" y2="340" stroke="#2563EB" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.8" />
                <line x1="222" y1="150" x2="222" y2="340" stroke="#2563EB" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.8" />
                
                {/* Back Arms & Legs */}
                <path d="M150,145 L120,240 L100,320" fill="none" stroke="#8C7355" strokeWidth="18" strokeLinecap="round" />
                <path d="M250,145 L280,240 L300,320" fill="none" stroke="#8C7355" strokeWidth="18" strokeLinecap="round" />
                <path d="M175,340 L175,430 L175,540" fill="none" stroke="#8C7355" strokeWidth="26" strokeLinecap="round" />
                <path d="M225,340 L225,430 L225,540" fill="none" stroke="#8C7355" strokeWidth="26" strokeLinecap="round" />
                {/* Popliteal Fossa (腘窝横纹) */}
                <line x1="160" y1="430" x2="190" y2="430" stroke="#70583E" strokeWidth="3" />
                <line x1="210" y1="430" x2="240" y2="430" stroke="#70583E" strokeWidth="3" />
              </g>
            ) : activeView === 'head' ? (
              <g className="opacity-95">
                {/* High precision Head & Facial Silhouette */}
                <ellipse cx="200" cy="200" rx="90" ry="120" fill="url(#bronzeGradient)" stroke="#8C7355" strokeWidth="3" />
                {/* Ears */}
                <path d="M110,170 Q95,200 110,230" fill="none" stroke="#8C7355" strokeWidth="5" />
                <path d="M290,170 Q305,200 290,230" fill="none" stroke="#8C7355" strokeWidth="5" />
                {/* Eyes & Eyebrows */}
                <path d="M150,160 Q170,150 185,160" fill="none" stroke="#70583E" strokeWidth="3" />
                <path d="M215,160 Q230,150 250,160" fill="none" stroke="#70583E" strokeWidth="3" />
                {/* Nose (印堂至人中) */}
                <line x1="200" y1="160" x2="200" y2="220" stroke="#70583E" strokeWidth="2.5" />
                {/* Philtrum (人中沟) */}
                <rect x="196" y="225" width="8" height="20" fill="#FAF8F5" stroke="#A6281D" strokeWidth="1.5" rx="2" />
                {/* Mouth */}
                <path d="M175,260 Q200,270 225,260" fill="none" stroke="#70583E" strokeWidth="3" />
              </g>
            ) : activeView === 'hand' ? (
              <g className="opacity-95">
                {/* High precision Hand Palm & Forearm */}
                <rect x="160" y="80" width="80" height="150" fill="url(#bronzeGradient)" stroke="#8C7355" strokeWidth="2" rx="10" />
                {/* Wrist Crease (腕横纹) */}
                <line x1="160" y1="230" x2="240" y2="230" stroke="#A6281D" strokeWidth="3" />
                {/* Palm */}
                <ellipse cx="200" cy="300" rx="60" ry="70" fill="url(#bronzeGradient)" stroke="#8C7355" strokeWidth="3" />
                {/* Thumb & Web (虎口第一二掌骨) */}
                <path d="M140,270 Q100,260 110,210 Q140,240 160,260" fill="url(#bronzeGradient)" stroke="#8C7355" strokeWidth="2" />
                {/* 4 Fingers */}
                {[165, 190, 215, 240].map((fx, fi) => (
                  <path key={fi} d={`M${fx},350 L${fx},430`} fill="none" stroke="#8C7355" strokeWidth="14" strokeLinecap="round" />
                ))}
              </g>
            ) : (
              <g className="opacity-95">
                {/* High precision Foot Sole (涌泉定位) */}
                <path d="M150,150 Q110,200 130,300 Q140,400 160,480 Q200,520 240,480 Q260,400 270,300 Q290,200 250,150 Q200,120 150,150 Z" fill="url(#bronzeGradient)" stroke="#8C7355" strokeWidth="3" />
                {/* Toes */}
                <circle cx="200" cy="110" r="14" fill="#C9AF88" stroke="#8C7355" strokeWidth="2" />
                {/* 1/3 & 2/3 Reference Division Line */}
                <line x1="130" y1="220" x2="270" y2="220" stroke="#A6281D" strokeWidth="2" strokeDasharray="4 2" />
              </g>
            )}

            {/* 2. Dynamic Cun Ruler Guide Overlay */}
            {showRulerGuide && activePrecisionPoint?.cunRuler && (
              <g className="animate-fadeIn">
                <line 
                  x1={activePrecisionPoint.cunRuler.fromX} 
                  y1={activePrecisionPoint.cunRuler.fromY} 
                  x2={activePrecisionPoint.cunRuler.toX} 
                  y2={activePrecisionPoint.cunRuler.toY} 
                  stroke="#A6281D" 
                  strokeWidth="2.5" 
                  strokeDasharray="4 3" 
                />
                <circle cx={activePrecisionPoint.cunRuler.fromX} cy={activePrecisionPoint.cunRuler.fromY} r="4" fill="#A6281D" />
                <circle cx={activePrecisionPoint.cunRuler.toX} cy={activePrecisionPoint.cunRuler.toY} r="4" fill="#A6281D" />
                <rect 
                  x={Math.min(activePrecisionPoint.cunRuler.fromX, activePrecisionPoint.cunRuler.toX) - 10} 
                  y={Math.min(activePrecisionPoint.cunRuler.fromY, activePrecisionPoint.cunRuler.toY) - 20} 
                  width="130" 
                  height="18" 
                  rx="4" 
                  fill="#2A2016" 
                  opacity="0.85" 
                />
                <text 
                  x={Math.min(activePrecisionPoint.cunRuler.fromX, activePrecisionPoint.cunRuler.toX) - 6} 
                  y={Math.min(activePrecisionPoint.cunRuler.fromY, activePrecisionPoint.cunRuler.toY) - 7} 
                  fill="#FFF" 
                  fontSize="9" 
                  fontFamily="serif" 
                  fontWeight="bold"
                >
                  {activePrecisionPoint.cunRuler.label}
                </text>
              </g>
            )}

            {/* 3. Acupoint Pins */}
            {displayPoints.map(pt => {
              const isSelected = activePrecisionPoint?.id === pt.id;
              const isHovered = hoveredPoint?.id === pt.id;

              return (
                <g 
                  key={pt.id} 
                  className="cursor-pointer group transition-all"
                  onClick={() => handlePointClick(pt)}
                  onMouseEnter={() => setHoveredPoint(pt)}
                  onMouseLeave={() => setHoveredPoint(null)}
                >
                  {/* Concentric Pulse Ring for Selected or Emergency (Strictly In-Place Center) */}
                  {(isSelected || pt.isEmergency9) && (
                    <circle 
                      cx={pt.x} 
                      cy={pt.y} 
                      r="7" 
                      fill="none" 
                      stroke={pt.isEmergency9 ? "#DC2626" : "#A6281D"} 
                      strokeWidth="1.5"
                    >
                      <animate attributeName="r" values="7;15;7" dur="2s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.8;0.1;0.8" dur="2s" repeatCount="indefinite" />
                    </circle>
                  )}

                  {/* Pin Node Body */}
                  <circle 
                    cx={pt.x} 
                    cy={pt.y} 
                    r={isSelected ? "7" : pt.isEmergency9 ? "6" : "5"} 
                    fill={isSelected ? "#A6281D" : pt.isEmergency9 ? "#DC2626" : "#2A2016"} 
                    stroke="#FFF" 
                    strokeWidth="2" 
                    filter={isSelected || pt.isEmergency9 ? "url(#glow)" : undefined}
                  />

                  {/* Label Text */}
                  <text 
                    x={pt.x + 8} 
                    y={pt.y + 4} 
                    fontSize={isSelected ? "11" : "9"} 
                    fontFamily="serif" 
                    fontWeight={isSelected ? "bold" : "normal"}
                    fill={isSelected ? "#A6281D" : "#2A2016"}
                    className="select-none pointer-events-none drop-shadow-xs"
                  >
                    {pt.isEmergency9 && pt.emergencyOrder ? `[${pt.emergencyOrder}] ` : ''}{pt.name}
                  </text>
                </g>
              );
            })}
          </svg>

        </div>

        {/* Right Precision Bone Benchmark & Cun Measurement Details (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Active Acupoint Card */}
          <div className="bg-[#FAF8F5] p-5 rounded-2xl border-2 border-[#A6281D]/30 space-y-3 shadow-sm">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#D8C6A8] pb-2.5">
              <div>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-50 text-[#A6281D] font-bold border border-rose-200">
                  {activePrecisionPoint.meridian}
                </span>
                <h3 className="font-serif font-bold text-2xl text-[#2A2016] mt-1">
                  {activePrecisionPoint.name}
                </h3>
              </div>
              {activePrecisionPoint.isEmergency9 && (
                <span className="text-xs px-3 py-1 rounded-xl bg-[#A6281D] text-white font-bold font-serif shadow-xs animate-pulse">
                  ⚡ 倪师急救第 {activePrecisionPoint.emergencyOrder} 穴
                </span>
              )}
            </div>

            {/* Bone Landmark Anchor */}
            <div className="p-3 bg-white rounded-xl border border-[#D8C6A8] space-y-1 text-xs">
              <strong className="text-[#A6281D] flex items-center gap-1 font-serif">
                <Crosshair className="w-3.5 h-3.5" />
                【解剖骨度基准标志】
              </strong>
              <p className="text-[#2A2016] leading-relaxed font-mono">
                {activePrecisionPoint.boneBenchmark}
              </p>
            </div>

            {/* Cun Measurement Formula */}
            <div className="p-3.5 bg-amber-50/80 rounded-xl border border-amber-200 space-y-1 text-xs">
              <strong className="text-amber-900 flex items-center gap-1 font-serif">
                <Ruler className="w-3.5 h-3.5 text-amber-700" />
                【《灵枢》骨度同身寸折算公式】
              </strong>
              <p className="text-amber-950 leading-relaxed font-sans font-medium">
                {activePrecisionPoint.cunFormula}
              </p>
            </div>

            {/* Emergency Method if Applicable */}
            {activePrecisionPoint.isEmergency9 && activePrecisionPoint.emergencyMethod && (
              <div className="p-3.5 bg-rose-50/90 rounded-xl border border-rose-200 space-y-1 text-xs text-rose-950">
                <strong className="text-[#A6281D] flex items-center gap-1 font-serif">
                  <Zap className="w-3.5 h-3.5" />
                  【倪师急救金针刺血拔罐要诀】
                </strong>
                <p className="leading-relaxed font-sans font-medium">
                  {activePrecisionPoint.emergencyMethod}
                </p>
              </div>
            )}

            {/* Quick Action */}
            <div className="pt-2 flex items-center justify-between text-xs text-[#6B5644]">
              <span>点击左侧红点即可联动下方十四经脉全典</span>
              <button
                onClick={() => setShowRulerGuide(!showRulerGuide)}
                className="text-[11px] text-[#A6281D] underline font-bold"
              >
                {showRulerGuide ? '隐藏骨度虚线标尺' : '显示骨度虚线标尺'}
              </button>
            </div>

          </div>

          {/* Emergency 9 Acupoints Quick Navigation List */}
          <div className="p-4 bg-white rounded-2xl border border-[#D8C6A8] space-y-2">
            <div className="text-xs font-bold text-[#2A2016] font-serif flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#A6281D]" />
              <span>倪师《人纪·急救九针》极速索引</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              {PRECISION_POINTS.filter(p => p.isEmergency9).map(ep => (
                <button
                  key={ep.id}
                  onClick={() => handlePointClick(ep)}
                  className={`p-1.5 rounded-lg border text-center transition-all truncate ${
                    activePrecisionPoint.id === ep.id
                      ? 'bg-[#A6281D] text-white border-[#8F2016] font-bold'
                      : 'bg-[#FAF8F5] border-[#D8C6A8] text-[#2A2016] hover:border-[#A6281D]'
                  }`}
                >
                  {ep.emergencyOrder}. {ep.name.replace('穴', '')}
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
