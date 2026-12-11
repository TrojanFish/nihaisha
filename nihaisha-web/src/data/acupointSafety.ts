import { Acupoint } from './acupuncture';
import { PlateKind } from '../components/bronzeFigurePlates';

export interface MeridianFlowSpec {
  id: string;
  name: string;
  shortName: string;
  order: number; // 1..12 子午流注顺序，13=任脉，14=督脉
  shichen: string;
  hours: string;
  yinYang: '阴经' | '阳经' | '奇经';
  colorVar: string;
  flowDirection: string;
  nextMeridian: string;
  classicalVerse: string;
  primaryPlate: PlateKind;
  /** SVG path strings per plate (drawn strictly along true anatomical Qi flow direction) */
  paths: Partial<Record<PlateKind, { main: string; mirror?: string }>>;
}

// 严格依据《灵枢·经脉》与宋版《铜人腧穴针灸图经》十二经脉子午流注及任督周天循行方向校准 (560×660)
export const MERIDIAN_FLOW_REGISTRY: MeridianFlowSpec[] = [
  {
    id: '手太阴肺经',
    name: '手太阴肺经',
    shortName: '肺经',
    order: 1,
    shichen: '寅时',
    hours: '03:00–05:00',
    yinYang: '阴经',
    colorVar: 'var(--meridian-jade)',
    flowDirection: '从胸走手（中府 → 尺泽 → 列缺 → 太渊 → 少商）',
    nextMeridian: '交手阳明大肠经',
    classicalVerse: '肺手太阴之脉，起于中焦……上膈属肺，横出腋下，循臑内，行少阴心主之前，入寸口，出大指之端。',
    primaryPlate: 'front',
    paths: {
      front: {
        main: 'M240,188 C222,196 212,216 206,244 C202,268 197,298 191,334 C188,348 184,362 174,380',
        mirror: 'M320,188 C338,196 348,216 354,244 C358,268 363,298 369,334 C372,348 376,362 386,380',
      },
      hand: {
        main: 'M252,556 L252,434 L252,392 C240,362 214,322 184,276 L162,248',
      },
    },
  },
  {
    id: '手阳明大肠经',
    name: '手阳明大肠经',
    shortName: '大肠经',
    order: 2,
    shichen: '卯时',
    hours: '05:00–07:00',
    yinYang: '阳经',
    colorVar: 'var(--meridian-ochre)',
    flowDirection: '从手走头（商阳 → 合谷 → 曲池 → 肩髃 → 迎香）',
    nextMeridian: '交足阳明胃经',
    classicalVerse: '大肠手阳明之脉，起于大指次指之端，出合谷两骨之间，入肘外廉，上肩出髃骨之前廉，上挟鼻孔。',
    primaryPlate: 'front',
    paths: {
      front: {
        main: 'M176,386 C178,364 182,340 187,308 L194,276 C200,242 208,208 220,178 C236,164 256,154 268,136 C272,124 274,114 276,109',
        mirror: 'M384,386 C382,364 378,340 373,308 L366,276 C360,242 352,208 340,178 C324,164 304,154 292,136 C288,124 286,114 284,109',
      },
      hand: {
        main: 'M233,128 C232,190 226,246 218,286 C216,326 238,366 252,394 L256,554',
      },
      head: {
        main: 'M246,522 C248,464 250,418 256,374 C260,352 262,338 262,326',
        mirror: 'M314,522 C312,464 310,418 304,374 C300,352 298,338 298,326',
      },
    },
  },
  {
    id: '足阳明胃经',
    name: '足阳明胃经',
    shortName: '胃经',
    order: 3,
    shichen: '辰时',
    hours: '07:00–09:00',
    yinYang: '阳经',
    colorVar: 'var(--meridian-ochre)',
    flowDirection: '从头走足（面颊 → 乳中 → 天枢 → 犊鼻 → 足三里 → 厉兑）',
    nextMeridian: '交足太阴脾经',
    classicalVerse: '胃足阳明之脉，起于鼻之交頞中……下膈属胃络脾，挟脐入气街，下膝膑中，下循胫外廉，入中指内间。',
    primaryPlate: 'front',
    paths: {
      front: {
        main: 'M268,112 C264,134 258,154 248,174 L248,218 C248,242 255,268 255,294 C255,326 246,374 242,448 L239,476 C238,512 243,548 248,586',
        mirror: 'M292,112 C296,134 302,154 312,174 L312,218 C312,242 305,268 305,294 C305,326 314,374 318,448 L321,476 C322,512 317,548 312,586',
      },
      head: {
        main: 'M237,274 C236,316 238,354 244,378 C240,410 242,458 246,522',
        mirror: 'M323,274 C324,316 322,354 316,378 C320,410 318,458 314,522',
      },
    },
  },
  {
    id: '足太阴脾经',
    name: '足太阴脾经',
    shortName: '脾经',
    order: 4,
    shichen: '巳时',
    hours: '09:00–11:00',
    yinYang: '阴经',
    colorVar: 'var(--meridian-jade)',
    flowDirection: '从足走腹胸（隐白 → 三阴交 → 阴陵泉 → 血海 → 腹胸）',
    nextMeridian: '交手少阴心经',
    classicalVerse: '脾足太阴之脉，起于大指之端，上内踝前廉，上腨内，循胫骨后，交出厥阴之前，上膝股内前廉，入腹属脾。',
    primaryPlate: 'front',
    paths: {
      front: {
        main: 'M300,590 C298,568 296,550 295,532 C296,508 295,486 294,466 C293,450 296,438 296,424 C294,394 295,368 300,336 C308,298 314,256 322,208',
        mirror: 'M260,590 C262,568 264,550 265,532 C264,508 265,486 266,466 C267,450 264,438 264,424 C266,394 265,368 260,336 C252,298 246,256 238,208',
      },
    },
  },
  {
    id: '手少阴心经',
    name: '手少阴心经',
    shortName: '心经',
    order: 5,
    shichen: '午时',
    hours: '11:00–13:00',
    yinYang: '阴经',
    colorVar: 'var(--meridian-cinnabar)',
    flowDirection: '从胸走手（极泉 → 少海 → 神门 → 少冲）',
    nextMeridian: '交手太阳小肠经',
    classicalVerse: '心手少阴之脉，起于心中……下出腋下，下循臑内后廉，下肘内，循臂内后廉，抵掌后锐骨之端，出小指之端。',
    primaryPlate: 'front',
    paths: {
      front: {
        main: 'M228,204 C220,224 214,252 208,280 C203,306 196,332 192,350 C193,366 193,378 193,392',
        mirror: 'M332,204 C340,224 346,252 352,280 C357,306 364,332 368,350 C367,366 367,378 367,392',
      },
      hand: {
        main: 'M324,556 L322,392 C334,352 346,300 356,248 L368,168',
      },
    },
  },
  {
    id: '手太阳小肠经',
    name: '手太阳小肠经',
    shortName: '小肠经',
    order: 6,
    shichen: '未时',
    hours: '13:00–15:00',
    yinYang: '阳经',
    colorVar: 'var(--meridian-ochre)',
    flowDirection: '从手走头（少泽 → 后溪 → 养老 → 天宗 → 听宫）',
    nextMeridian: '交足太阳膀胱经',
    classicalVerse: '小肠手太阳之脉，起于小指之端，循手外侧上腕，出踝中，循臂骨下廉，出肩解，绕肩胛，交肩上，却入耳中。',
    primaryPlate: 'back',
    paths: {
      back: {
        main: 'M368,392 C368,358 364,324 358,282 C352,246 346,208 338,176 C328,186 318,196 310,206 C306,184 304,162 298,136 L306,104',
        mirror: 'M192,392 C192,358 196,324 202,282 C208,246 214,208 222,176 C232,186 242,196 250,206 C254,184 256,162 262,136 L254,104',
      },
    },
  },
  {
    id: '足太阳膀胱经',
    name: '足太阳膀胱经',
    shortName: '膀胱经',
    order: 7,
    shichen: '申时',
    hours: '15:00–17:00',
    yinYang: '阳经',
    colorVar: 'var(--meridian-jade)',
    flowDirection: '从头走足（风门/肺俞 → 心膈肝脾肾俞 → 委中 → 承山 → 昆仑 → 至阴）',
    nextMeridian: '交足少阴肾经',
    classicalVerse: '膀胱足太阳之脉，起于目内眦，上额交巅……从膊内左右别下贯胛，挟脊内，过髀枢，合腘中，下贯腨内，出外踝之后，至小指外侧。',
    primaryPlate: 'back',
    paths: {
      back: {
        main: 'M264,108 C260,132 258,154 258,188 L258,348 C258,384 254,418 250,448 L250,502 C250,532 246,558 242,588',
        mirror: 'M296,108 C300,132 302,154 302,188 L302,348 C302,384 306,418 310,448 L310,502 C310,532 314,558 318,588',
      },
    },
  },
  {
    id: '足少阴肾经',
    name: '足少阴肾经',
    shortName: '肾经',
    order: 8,
    shichen: '酉时',
    hours: '17:00–19:00',
    yinYang: '阴经',
    colorVar: 'var(--meridian-jade)',
    flowDirection: '从足走腹胸（涌泉 → 太溪 → 复溜 → 阴谷 → 夹任脉上胸）',
    nextMeridian: '交手厥阴心包经',
    classicalVerse: '肾足少阴之脉，起于小指之下，邪走足心，出于然谷之下，循内踝之后，上腨内，出腘内廉，上股内后廉，贯脊属肾。',
    primaryPlate: 'foot',
    paths: {
      foot: {
        main: 'M342,202 C332,232 308,256 280,272 C254,286 236,312 226,356',
      },
      front: {
        main: 'M304,592 C300,572 298,554 298,532 C298,496 296,464 294,432 C290,398 288,368 288,342 L288,200',
        mirror: 'M256,592 C260,572 262,554 262,532 C262,496 264,464 266,432 C270,398 272,368 272,342 L272,200',
      },
    },
  },
  {
    id: '手厥阴心包经',
    name: '手厥阴心包经',
    shortName: '心包经',
    order: 9,
    shichen: '戌时',
    hours: '19:00–21:00',
    yinYang: '阴经',
    colorVar: 'var(--meridian-cinnabar)',
    flowDirection: '从胸走手（天池 → 曲泽 → 内关 → 劳宫 → 中冲）',
    nextMeridian: '交手少阳三焦经',
    classicalVerse: '心主手厥阴心包络之脉，起于胸中……循胸出胁，上抵腋下，循臑内，行太阴少阴之间，入肘中，下臂行两筋之间，入掌中，循中指出其端。',
    primaryPlate: 'hand',
    paths: {
      hand: {
        main: 'M280,558 L280,448 L280,392 C280,348 284,324 284,304 C284,254 281,182 280,104',
      },
      front: {
        main: 'M234,212 C222,226 212,250 202,278 C196,304 188,332 184,352 L183,395',
        mirror: 'M326,212 C338,226 348,250 358,278 C364,304 372,332 376,352 L377,395',
      },
    },
  },
  {
    id: '手少阳三焦经',
    name: '手少阳三焦经',
    shortName: '三焦经',
    order: 10,
    shichen: '亥时',
    hours: '21:00–23:00',
    yinYang: '阳经',
    colorVar: 'var(--meridian-ochre)',
    flowDirection: '从手走头（关冲 → 中渚 → 外关 → 支沟 → 翳风 → 丝竹空）',
    nextMeridian: '交足少阳胆经',
    classicalVerse: '三焦手少阳之脉，起于小指次指之端……循手表腕，出臂外两骨之间，上贯肘，循臑外上肩，上项系耳后，至目锐眦。',
    primaryPlate: 'back',
    paths: {
      back: {
        main: 'M184,394 C184,360 190,324 198,280 C205,244 214,208 224,174 C242,162 256,144 260,124 L252,102',
        mirror: 'M376,394 C376,360 370,324 362,280 C355,244 346,208 336,174 C318,162 304,144 300,124 L308,102',
      },
      head: {
        main: 'M186,338 C178,308 178,274 192,254 L205,240',
        mirror: 'M374,338 C382,308 382,274 368,254 L355,240',
      },
      side: {
        main: 'M242,368 C246,326 248,284 252,240 C256,204 260,178 266,156 C272,138 274,126 275,116 C276,104 282,94 294,94',
      },
    },
  },
  {
    id: '足少阳胆经',
    name: '足少阳胆经',
    shortName: '胆经',
    order: 11,
    shichen: '子时',
    hours: '23:00–01:00',
    yinYang: '阳经',
    colorVar: 'var(--meridian-jade)',
    flowDirection: '从头走足（风池 → 肩井 → 侧胁 → 带脉 → 环跳 → 风市 → 阳陵泉 → 悬钟 → 足临泣）',
    nextMeridian: '交足厥阴肝经',
    classicalVerse: '胆足少阳之脉，起于目锐眦，上抵头角，下耳后……循胁里，绕毛际，横入髀厌中，下循髀阳，出膝外廉，下外辅骨之前，出小指次指之间。',
    primaryPlate: 'side',
    paths: {
      side: {
        main: 'M296,96 C284,84 268,94 264,120 C266,138 268,150 270,162 C278,196 290,236 294,274 L292,300 C282,320 272,336 268,354 C272,376 275,392 276,404 C278,426 280,444 279,458 C278,488 277,514 276,536 C278,554 282,566 292,574 L312,584',
      },
      front: {
        main: 'M256,118 C252,144 242,162 228,176 C224,218 228,266 232,312 C228,364 230,414 235,456 C234,496 234,536 237,566 L236,592',
        mirror: 'M304,118 C308,144 318,162 332,176 C336,218 332,266 328,312 C332,364 330,414 325,456 C326,496 326,536 323,566 L324,592',
      },
      head: {
        main: 'M208,258 C192,232 192,196 206,184 C188,236 190,320 202,374 L216,408 L224,474',
        mirror: 'M352,258 C368,232 368,196 354,184 C372,236 370,320 358,374 L344,408 L336,474',
      },
    },
  },
  {
    id: '足厥阴肝经',
    name: '足厥阴肝经',
    shortName: '肝经',
    order: 12,
    shichen: '丑时',
    hours: '01:00–03:00',
    yinYang: '阴经',
    colorVar: 'var(--meridian-jade)',
    flowDirection: '从足走胸胁（大敦 → 太冲 → 曲泉 → 章门 → 期门）',
    nextMeridian: '复交手太阴肺经',
    classicalVerse: '肝足厥阴之脉，起于大指丛毛之际，上循足跗上廉，上踝八寸，交出太阴之后，上腘内廉，循股阴入毛中，抵小腹，布胁肋。',
    primaryPlate: 'front',
    paths: {
      front: {
        main: 'M252,592 L250,578 C258,546 264,512 266,466 C268,426 268,386 266,352 C252,320 238,298 232,274 L246,244',
        mirror: 'M308,592 L310,578 C302,546 296,512 294,466 C292,426 292,386 294,352 C308,320 322,298 328,274 L314,244',
      },
      side: {
        main: 'M316,586 C300,564 290,536 288,494 C288,452 290,414 292,368 C294,328 296,298 298,276 L306,242',
      },
    },
  },
  {
    id: '任脉',
    name: '任脉',
    shortName: '任脉',
    order: 13,
    shichen: '奇经八脉',
    hours: '阴脉之海',
    yinYang: '奇经',
    colorVar: 'var(--meridian-cinnabar)',
    flowDirection: '从下而上（曲骨 → 中极 → 关元 → 神阙 → 中脘 → 膻中 → 天突）',
    nextMeridian: '与督脉交接承浆/龈交',
    classicalVerse: '任脉者，起于中极之下，以上毛际，循腹里，上关元，至咽喉，上颐循面入目，总任一身之阴经。',
    primaryPlate: 'front',
    paths: {
      front: {
        main: 'M280,354 L280,342 L280,328 L280,312 L280,294 L280,276 L280,260 L280,218 L280,166 L280,136',
      },
    },
  },
  {
    id: '督脉',
    name: '督脉',
    shortName: '督脉',
    order: 14,
    shichen: '奇经八脉',
    hours: '阳脉之海',
    yinYang: '奇经',
    colorVar: 'var(--meridian-cinnabar)',
    flowDirection: '从下而上（长强 → 腰阳关 → 命门 → 至阳 → 大椎 → 百会 → 人中）',
    nextMeridian: '总督一身之阳经',
    classicalVerse: '督脉者，起于下极之俞，并于脊里，上至风府，入属于脑，上巅循额至鼻柱，为诸阳之海。',
    primaryPlate: 'back',
    paths: {
      back: {
        main: 'M280,362 L280,344 L280,318 L280,240 L280,154 L280,118 L280,64',
      },
      head: {
        main: 'M280,98 L280,108 L280,232 L280,348',
      },
    },
  },
];

export type NeedleAngleType =
  | 'moxa-only'
  | 'tiantu-hook'
  | 'oblique-spine'
  | 'oblique-nose'
  | 'horizontal-subcutaneous'
  | 'bleed-prick'
  | 'perpendicular';

export interface AcupointSafetyGuide {
  riskLevel: '高慎' | '慎刺' | '常规';
  cautionTitle: string;
  contraindications: string;
  needleDepthRule: string;
  angleType: NeedleAngleType;
  hazardZoneLabel: string;
}

const SPECIFIC_SAFETY_MAP: Record<string, AcupointSafetyGuide> = {
  神阙: {
    riskLevel: '高慎',
    cautionTitle: '严禁针刺 · 专主隔盐隔姜艾灸',
    contraindications: '脐中皮薄且直通腹膜腔，临床严禁毫针刺入；仅施隔盐灸或隔姜大艾炷灸，施灸时防烫伤起泡感染。',
    needleDepthRule: '禁针；隔盐/隔姜灸 15~50 壮（虚脱急证可灸至手足回温）。',
    angleType: 'moxa-only',
    hazardZoneLabel: '腹膜腔与脐下大血管（严禁针刺）',
  },
  天突: {
    riskLevel: '高慎',
    cautionTitle: '防伤气管与主动脉弓',
    contraindications: '严禁向正后方深刺或左右偏斜刺入！穴下紧邻气管、无名动脉、主动脉弓及肺尖，操作不慎极易引发气胸或大出血。',
    needleDepthRule: '先直刺 0.2 寸，随即将针柄抬起，针尖紧贴胸骨柄后缘向下平刺 0.8~1.2 寸。',
    angleType: 'tiantu-hook',
    hazardZoneLabel: '气管前壁与主动脉弓（禁直刺深刺）',
  },
  膻中: {
    riskLevel: '慎刺',
    cautionTitle: '胸骨薄弱 · 禁直刺深刺',
    contraindications: '严禁垂直深刺！部分人群胸骨体先天有胸骨孔，直刺深刺有误伤心脏与纵隔大血管风险。',
    needleDepthRule: '向下或向两侧沿皮平刺 0.3~0.5 寸；可温和灸。',
    angleType: 'horizontal-subcutaneous',
    hazardZoneLabel: '胸骨体后心脏与纵隔大血管',
  },
  风池: {
    riskLevel: '高慎',
    cautionTitle: '项枕要害 · 严防伤及延髓',
    contraindications: '严禁向内上方深刺！深层为枕骨大孔与延髓生命中枢，方向错误或进针过深可危及生命。',
    needleDepthRule: '针尖微向下，朝对侧鼻尖或对侧眼眶下缘斜刺 0.6~1.0 寸，忌大幅提插。',
    angleType: 'oblique-nose',
    hazardZoneLabel: '枕骨大孔与延髓中枢（禁向内上深刺）',
  },
  风府: {
    riskLevel: '高慎',
    cautionTitle: '延髓门户 · 严控方向深度',
    contraindications: '绝对禁止向上深刺或暴力捻转！直通延髓脊髓，深度失控可致呼吸骤停。',
    needleDepthRule: '正坐微低头，针尖朝向下颌方向缓慢刺入 0.5~0.8 寸。',
    angleType: 'oblique-nose',
    hazardZoneLabel: '延髓与高位颈髓（禁向上深刺）',
  },
  哑门: {
    riskLevel: '高慎',
    cautionTitle: '枕下脊髓禁区 · 严禁深刺',
    contraindications: '严禁向正上方深刺，切忌大幅度提插，须紧守向口/下颌方向缓慢浅进。',
    needleDepthRule: '针尖朝向下颌方向缓慢直刺 0.5~0.8 寸，禁灸。',
    angleType: 'oblique-nose',
    hazardZoneLabel: '椎管内延髓与脊髓（严控浅深）',
  },
  肩井: {
    riskLevel: '高慎',
    cautionTitle: '防气胸 · 孕妇绝对禁针',
    contraindications: '1. 孕妇严禁针刺（下气极猛易致堕胎）；2. 穴下临近肺尖，严禁直刺深刺以防刺破肺脏引发气胸。',
    needleDepthRule: '直刺 0.5~0.8 寸即止，常配足三里引气下行防晕针。',
    angleType: 'oblique-spine',
    hazardZoneLabel: '锁骨上肺尖胸膜顶（防创伤性气胸）',
  },
  中府: {
    riskLevel: '高慎',
    cautionTitle: '肺尖险区 · 禁向内深刺',
    contraindications: '严禁向内侧胸腔方向直刺深刺，防刺伤肺组织诱发创伤性气胸。',
    needleDepthRule: '向外上方沿胸壁斜刺 0.5~0.8 寸。',
    angleType: 'oblique-spine',
    hazardZoneLabel: '肺尖与胸膜腔（须向外上方斜刺）',
  },
  期门: {
    riskLevel: '高慎',
    cautionTitle: '肝肺毗邻 · 禁直刺深刺',
    contraindications: '右侧深层为肝脏、左侧为脾胃、上方近肺下界，严禁垂直深刺防伤实质脏器。',
    needleDepthRule: '沿第 6 肋间隙向外斜刺或平刺 0.5~0.8 寸。',
    angleType: 'oblique-spine',
    hazardZoneLabel: '肝脾实质与肺下界（沿肋间隙斜刺）',
  },
  章门: {
    riskLevel: '慎刺',
    cautionTitle: '侧腹脏器保护',
    contraindications: '左侧深层近脾脏、右侧近肝脏，肝脾肿大患者严禁深刺。',
    needleDepthRule: '斜刺 0.5~0.8 寸，宜温和艾灸。',
    angleType: 'oblique-spine',
    hazardZoneLabel: '肝脾下缘与腹腔脏器',
  },
  京门: {
    riskLevel: '慎刺',
    cautionTitle: '侧腰肾区 · 避深刺伤肾',
    contraindications: '第 12 肋端深层毗邻肾脏与结肠，瘦弱者切忌直刺过深。',
    needleDepthRule: '斜刺 0.5~0.8 寸，温灸扶肾阳尤佳。',
    angleType: 'oblique-spine',
    hazardZoneLabel: '深层肾脏包膜（禁盲目深刺）',
  },
  合谷: {
    riskLevel: '慎刺',
    cautionTitle: '孕妇禁针 · 避开手背血管',
    contraindications: '妇人妊娠期严禁针刺或强刺激（合谷配三阴交有极强催产下胎之力）；避开虎口浅表静脉防血肿。',
    needleDepthRule: '直刺 0.5~1.0 寸，进针时嘱患者半握拳放松肌肉。',
    angleType: 'perpendicular',
    hazardZoneLabel: '手背静脉网（孕妇严禁针刺）',
  },
  三阴交: {
    riskLevel: '慎刺',
    cautionTitle: '孕妇绝对禁针',
    contraindications: '足三阴交会动血调胞宫之力甚强，妇人妊娠期绝对禁针以防动胎气。',
    needleDepthRule: '紧贴胫骨内侧缘后际直刺 1.0~1.5 寸。',
    angleType: 'perpendicular',
    hazardZoneLabel: '胫后动静脉（孕妇绝对禁针）',
  },
  昆仑: {
    riskLevel: '慎刺',
    cautionTitle: '孕妇禁针 · 避跟腱',
    contraindications: '古训「昆仑落胎」，孕妇严禁针刺；进针避开跟腱实质，免剧痛。',
    needleDepthRule: '外踝尖与跟腱间凹陷直刺 0.5~0.8 寸。',
    angleType: 'perpendicular',
    hazardZoneLabel: '跟腱实质与腓肠神经（孕妇禁针）',
  },
  关元: {
    riskLevel: '慎刺',
    cautionTitle: '排空膀胱 · 孕妇禁针',
    contraindications: '下针前必嘱患者排空小便，防刺伤充盈膀胱；孕妇腹部严禁针灸。',
    needleDepthRule: '直刺 1.0~1.5 寸；虚寒阴实重证尤宜隔姜大灸。',
    angleType: 'perpendicular',
    hazardZoneLabel: '充盈膀胱与腹腔小肠（针前必排尿）',
  },
  中极: {
    riskLevel: '慎刺',
    cautionTitle: '排空膀胱 · 孕妇禁针',
    contraindications: '紧邻膀胱顶壁，针前务必排尿；孕妇严禁下针。',
    needleDepthRule: '直刺 0.8~1.2 寸，得气传至前阴即可，忌盲目深探。',
    angleType: 'perpendicular',
    hazardZoneLabel: '膀胱顶壁（针前务必排空小便）',
  },
  气海: {
    riskLevel: '慎刺',
    cautionTitle: '孕妇禁针 · 腹薄慎深',
    contraindications: '孕妇下腹部禁针；极度消瘦腹壁薄弱者控制进针深度，防伤肠管。',
    needleDepthRule: '直刺 0.8~1.2 寸，宜配温灸。',
    angleType: 'perpendicular',
    hazardZoneLabel: '腹腔肠管（孕妇禁针）',
  },
  人中: {
    riskLevel: '慎刺',
    cautionTitle: '强刺激急救 · 醒后即止',
    contraindications: '急救强刺雀啄手法醒神后即减缓手法，勿过度撕裂唇部组织；高危高血压出血性卒中宜慎控痛感强度。',
    needleDepthRule: '向鼻中隔方向向上斜刺 0.3~0.5 寸，或拇指指甲重掐。',
    angleType: 'oblique-nose',
    hazardZoneLabel: '上唇动脉分支与鼻中隔软骨',
  },
  百会: {
    riskLevel: '慎刺',
    cautionTitle: '颅顶浅刺 · 小儿囟门禁针',
    contraindications: '婴幼儿前囟未闭者严禁针刺；颅顶皮下薄弱，仅可沿帽状腱膜平刺，防刺伤骨膜出血。',
    needleDepthRule: '向前或向后沿皮平刺 0.5~0.8 寸；升阳脱垂宜温和艾灸。',
    angleType: 'horizontal-subcutaneous',
    hazardZoneLabel: '颅顶骨膜与小儿前囟（沿皮平刺）',
  },
  印堂: {
    riskLevel: '常规',
    cautionTitle: '提捏沿皮平刺 · 避骨膜',
    contraindications: '眉间皮薄紧贴额骨，须以押手提捏局部皮肤向下沿皮平刺，切忌直撞眉骨。',
    needleDepthRule: '提捏皮肤向下沿皮平刺 0.3~0.5 寸。',
    angleType: 'horizontal-subcutaneous',
    hazardZoneLabel: '额骨骨膜与滑车上静脉（沿皮平刺）',
  },
  大椎: {
    riskLevel: '慎刺',
    cautionTitle: '颈胸交界防伤脊髓 · 放血须无菌',
    contraindications: '严禁直刺过深伤及椎管脊髓；三棱针点刺放血拔罐前严格皮肤消毒，血友病、凝血障碍及极度虚弱者禁用放血。',
    needleDepthRule: '略向上斜刺 0.5~0.8 寸；退高热点刺放血 2~5 滴即可。',
    angleType: 'bleed-prick',
    hazardZoneLabel: 'C7/T1 棘突间椎管与脊髓',
  },
  委中: {
    riskLevel: '慎刺',
    cautionTitle: '避开腘动脉 · 放血禁灸',
    contraindications: '深层有腘动脉与胫神经，直刺切忌暴力深捣；传统「委中禁灸」防瘢痕挛缩；放血仅浅刺表浅青筋，凝血障碍禁用。',
    needleDepthRule: '直刺 0.8~1.2 寸；或三棱针点刺腘窝淤络放血拔罐。',
    angleType: 'bleed-prick',
    hazardZoneLabel: '深层腘动脉与胫神经（点刺表浅青筋）',
  },
  十宣: {
    riskLevel: '慎刺',
    cautionTitle: '指端浅刺放血 · 严防感染',
    contraindications: '仅宜三棱针极浅点刺放血（约 0.1 寸），切忌深扎伤及指骨膜；糖尿病末梢循环极差、凝血功能异常者慎用。',
    needleDepthRule: '常规消毒后点刺 0.1 寸挤血 1~2 滴，无菌棉球按压止血。',
    angleType: 'bleed-prick',
    hazardZoneLabel: '末节指骨膜与指端微循环（极浅点刺）',
  },
  涌泉: {
    riskLevel: '常规',
    cautionTitle: '足底痛敏 · 进针宜快且稳',
    contraindications: '足底角质厚且神经末梢敏锐，进针过慢易剧痛诱发晕针；糖尿病足底溃烂感染者禁针禁灸。',
    needleDepthRule: '直刺 0.5~0.8 寸；引火归元亦可用艾条温和灸或吴茱萸贴敷。',
    angleType: 'perpendicular',
    hazardZoneLabel: '足底神经末梢与足底深动脉弓',
  },
  太渊: {
    riskLevel: '慎刺',
    cautionTitle: '紧邻桡动脉 · 避脉进针',
    contraindications: '穴正居桡动脉搏动处，严禁刺穿动脉引起局部血肿。',
    needleDepthRule: '以指切法推开桡动脉，贴桡骨茎突内侧直刺 0.2~0.4 寸。',
    angleType: 'perpendicular',
    hazardZoneLabel: '桡动脉搏动处（指切推开血管进针）',
  },
  内关: {
    riskLevel: '常规',
    cautionTitle: '避正中神经 · 忌暴力捣刺',
    contraindications: '两筋深层有正中神经干，出现强烈触电样放射痛时应微退针调整方向，切忌反复提插损及神经。',
    needleDepthRule: '直刺 0.5~1.0 寸，可透外关；宜轻柔捻转得气。',
    angleType: 'perpendicular',
    hazardZoneLabel: '正中神经主干（忌反复强提插）',
  },
  太冲: {
    riskLevel: '常规',
    cautionTitle: '避足背动脉 · 极虚慎大泻',
    contraindications: '进针避开第 1、2 跖骨间足背动脉搏动处；气血极度亏虚、低血压晕针体质慎用过强泻法。',
    needleDepthRule: '直刺 0.5~0.8 寸，配伍合谷「开四关」调畅气机。',
    angleType: 'perpendicular',
    hazardZoneLabel: '足背动脉与跖骨间隙血管',
  },
};

export function getAcupointSafetyGuide(acu: Acupoint): AcupointSafetyGuide {
  const cleanName = acu.name.replace(/（.*?）|\(.*?\)/g, '').replace(/穴$/, '').trim();
  if (SPECIFIC_SAFETY_MAP[cleanName]) {
    return SPECIFIC_SAFETY_MAP[cleanName];
  }

  // Intelligent clinical rules by anatomical category & meridian
  if (acu.meridian === '足太阳膀胱经' && cleanName.endsWith('俞') && !['大肠俞', '肾俞'].includes(cleanName)) {
    return {
      riskLevel: '高慎',
      cautionTitle: '胸背俞穴 · 严禁直刺深刺防气胸',
      contraindications: '胸段背俞穴深层毗邻胸膜与肺脏，严禁垂直深刺或向外侧斜刺，防引发创伤性气胸。',
      needleDepthRule: '向脊柱正中方向斜刺 0.5~0.8 寸，可配合温和灸或拔罐。',
      angleType: 'oblique-spine',
      hazardZoneLabel: '胸膜腔与肺实质（须向脊柱斜刺）',
    };
  }

  if (acu.name.includes('肾俞') || acu.name.includes('志室')) {
    return {
      riskLevel: '慎刺',
      cautionTitle: '腰肾毗邻 · 控深护肾',
      contraindications: '穴下深层为肾脏所在，严禁盲目深刺及剧烈提插，瘦弱者须减浅进针深度。',
      needleDepthRule: '直刺 0.8~1.2 寸，或略向脊柱斜刺；极宜隔姜温灸。',
      angleType: 'oblique-spine',
      hazardZoneLabel: '深层肾脏包膜（严控进针深度）',
    };
  }

  if (acu.meridian === '任脉' || acu.location.includes('脐') || acu.location.includes('肋')) {
    return {
      riskLevel: '慎刺',
      cautionTitle: '胸腹内脏保护 · 孕妇慎禁',
      contraindications: '胸腹部穴位禁盲目深刺以防伤及肝脾肠胃；下腹部诸穴孕妇严禁针灸，针前宜排空膀胱。',
      needleDepthRule: '胸部沿肋斜/平刺 0.5 寸；腹部直刺 0.8~1.2 寸。',
      angleType: acu.location.includes('肋') ? 'oblique-spine' : 'perpendicular',
      hazardZoneLabel: '胸腹腔实质脏器与肠管',
    };
  }

  if (acu.meridian === '督脉' && (acu.location.includes('胸椎') || acu.location.includes('颈椎') || acu.location.includes('腰椎'))) {
    return {
      riskLevel: '慎刺',
      cautionTitle: '脊柱中线 · 严防刺入椎管',
      contraindications: '棘突间深层为硬脊膜与脊髓，切忌暴力直刺过深，进针遇韧带阻力后细察针感即止。',
      needleDepthRule: '略向上斜刺 0.5~0.8 寸，温灸尤佳。',
      angleType: 'oblique-spine',
      hazardZoneLabel: '棘突间硬脊膜与椎管脊髓',
    };
  }

  if (acu.category.includes('井穴')) {
    return {
      riskLevel: '常规',
      cautionTitle: '末梢井穴 · 浅刺点血须无菌',
      contraindications: '四肢末端皮薄神经敏锐，仅宜浅刺 0.1 寸或三棱针点刺放血；凝血异常与糖尿病末梢病变慎用放血。',
      needleDepthRule: '浅刺 0.1 寸或点刺微出血 1~2 滴。',
      angleType: 'bleed-prick',
      hazardZoneLabel: '指/趾端骨膜与末梢毛细血管',
    };
  }

  if (acu.location.includes('头') || acu.location.includes('眉') || acu.location.includes('额') || acu.location.includes('鼻')) {
    return {
      riskLevel: '常规',
      cautionTitle: '头面皮薄 · 沿皮平刺或浅斜刺',
      contraindications: '头面部皮下组织薄且血运丰富，多采用沿皮平刺或浅斜刺，出针后宜干棉球按压防青紫血肿。',
      needleDepthRule: '沿皮平刺或浅斜刺 0.3~0.5 寸，出针按压针孔。',
      angleType: 'horizontal-subcutaneous',
      hazardZoneLabel: '面部浅表血管与颅面骨膜',
    };
  }

  return {
    riskLevel: '常规',
    cautionTitle: '常规针灸规范 · 防晕针避血管',
    contraindications: '过饥、过饱、大醉、极度疲劳及惊恐状态暂缓下针；避开浅表动脉与皮肤破溃处，留针期间严防弯针滞针。',
    needleDepthRule: '依《灵枢》骨度同身寸精准取穴，平稳进针得气（酸麻胀重）即可。',
    angleType: 'perpendicular',
    hazardZoneLabel: '肌层深部血管神经束（避脉得气）',
  };
}
