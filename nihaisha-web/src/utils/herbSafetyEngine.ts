// Classical Chinese Herbal Incompatibility Detector:
// 十八反 (18 Incompatibilities) + 十九畏 (19 Antagonisms) with Zhang Zhongjing / Ni Haisha clinical commentary.

export interface HerbConflictAlert {
  id: string;
  category: '十八反' | '十九畏';
  severity: 'danger' | 'warn';
  herbA: string;
  herbB: string;
  ruleLabel: string;
  explanation: string;
  zhongjingException?: string;
}

interface ConflictRule {
  id: string;
  category: '十八反' | '十九畏';
  groupA: RegExp;
  groupB: RegExp;
  ruleLabel: string;
  explanation: string;
  zhongjingException?: string;
}

const CONFLICT_RULES: ConflictRule[] = [
  // 十八反 · 乌头/附子系
  {
    id: 'fan-wutou-banxia',
    category: '十八反',
    groupA: /附子|川乌|草乌|乌头/,
    groupB: /半夏/,
    ruleLabel: '乌头（附子）反半夏',
    explanation: '《本草》十八反「半蒌贝蔹芨攻乌」：生附子/乌头与半夏同用常规列为反药禁忌。',
    zhongjingException:
      '【仲景/倪师破例注】张仲景《金匮要略》附子粳米汤、赤丸即有附子与半夏同用；倪师强调若确属寒饮兼肾阳衰微必须合用，须以炮附子或生附子另包先煎 1~2 小时彻底去毒，且中病即止，初学者切勿轻试。',
  },
  {
    id: 'fan-wutou-gualou',
    category: '十八反',
    groupA: /附子|川乌|草乌|乌头/,
    groupB: /瓜蒌|栝楼|天花粉/,
    ruleLabel: '乌头（附子）反瓜蒌/天花粉',
    explanation: '十八反「半蒌贝蔹芨攻乌」：乌头类与瓜蒌（含瓜蒌皮、瓜蒌仁、天花粉）属配伍禁忌。',
    zhongjingException:
      '【经方辨析】《金匮》栝楼瞿麦丸有炮附子配栝楼根（天花粉），需严格遵古法制用并由医师斟酌。',
  },
  {
    id: 'fan-wutou-beimu',
    category: '十八反',
    groupA: /附子|川乌|草乌|乌头/,
    groupB: /贝母|川贝|浙贝/,
    ruleLabel: '乌头（附子）反贝母',
    explanation: '十八反「半蒌贝蔹芨攻乌」：附子、川乌、草乌不宜与川贝母、浙贝母同方配伍。',
  },
  {
    id: 'fan-wutou-bailian-baiji',
    category: '十八反',
    groupA: /附子|川乌|草乌|乌头/,
    groupB: /白蔹|白及|白芨/,
    ruleLabel: '乌头（附子）反白蔹/白及',
    explanation: '十八反「半蒌贝蔹芨攻乌」：附子、乌头不宜与白蔹、白及同用。',
  },
  // 十八反 · 甘草系
  {
    id: 'fan-gancao-zaojisuiyuan',
    category: '十八反',
    groupA: /甘草/,
    groupB: /海藻|大戟|甘遂|芫花/,
    ruleLabel: '甘草反海藻/大戟/甘遂/芫花',
    explanation: '十八反「藻戟遂芫俱战草」：甘草缓补与逐水峻药性味相悖，常规严格忌同用。',
    zhongjingException:
      '【仲景破例注】《金匮》甘遂半夏汤虽见甘遂配甘草以激荡留饮，然属险峻破格之法，临证非经资深医家亲诊切忌仿用。',
  },
  // 十八反 · 藜芦系
  {
    id: 'fan-lilu-shen',
    category: '十八反',
    groupA: /藜芦/,
    groupB: /人参|党参|沙参|丹参|玄参|苦参|细辛|白芍|赤芍|芍药/,
    ruleLabel: '藜芦反诸参、细辛、芍药',
    explanation: '十八反「诸参辛芍叛藜芦」：藜芦催吐峻毒，严禁与各类参、细辛、芍药配伍。',
  },

  // 十九畏
  {
    id: 'wei-liuhuang-puxiao',
    category: '十九畏',
    groupA: /硫黄|硫磺/,
    groupB: /芒硝|朴硝|玄明粉/,
    ruleLabel: '硫黄畏朴硝（芒硝）',
    explanation: '十九畏「硫黄原是火中精，朴硝一见便相争」：两者性味剧烈相抵，不宜同方。',
  },
  {
    id: 'wei-dingxiang-yujin',
    category: '十九畏',
    groupA: /丁香/,
    groupB: /郁金/,
    ruleLabel: '丁香畏郁金',
    explanation: '十九畏「丁香莫与郁金见」：丁香辛温降逆，与郁金配伍传统列为相畏禁忌。',
  },
  {
    id: 'wei-renshen-wulingzhi',
    category: '十九畏',
    groupA: /人参|红参|高丽参/,
    groupB: /五灵脂/,
    ruleLabel: '人参畏五灵脂',
    explanation: '十九畏「人参最怕五灵脂」：五灵脂破血行滞，恐减损人参大补元气之功。',
  },
  {
    id: 'wei-rougui-chishizhi',
    category: '十九畏',
    groupA: /肉桂|官桂/,
    groupB: /赤石脂|石脂/,
    ruleLabel: '官桂（肉桂）畏赤石脂',
    explanation: '十九畏「官桂善能调冷气，若逢石脂便相欺」：温通与涩肠之性相掣肘。',
  },
  {
    id: 'wei-yaxiao-sanleng',
    category: '十九畏',
    groupA: /芒硝|牙硝|朴硝/,
    groupB: /三棱|京三棱/,
    ruleLabel: '牙硝（芒硝）畏三棱',
    explanation: '十九畏「牙硝难合京三棱」：软坚峻下与破血攻坚同用恐伤正气，传统列为相畏。',
  },
  {
    id: 'wei-badou-qianniu',
    category: '十九畏',
    groupA: /巴豆/,
    groupB: /牵牛子|黑丑|白丑/,
    ruleLabel: '巴豆畏牵牛',
    explanation: '十九畏「巴豆性烈最为上，偏与牵牛不顺情」：两味皆属峻下剧毒药，严禁同用。',
  },
];

export function checkHerbConflicts(herbNames: string[]): HerbConflictAlert[] {
  const alerts: HerbConflictAlert[] = [];
  const seen = new Set<string>();

  for (const rule of CONFLICT_RULES) {
    const matchA = herbNames.find(h => rule.groupA.test(h));
    const matchB = herbNames.find(h => rule.groupB.test(h));
    if (matchA && matchB && matchA !== matchB) {
      const key = `${rule.id}:${matchA}:${matchB}`;
      if (seen.has(key)) continue;
      seen.add(key);
      alerts.push({
        id: key,
        category: rule.category,
        severity: rule.zhongjingException ? 'warn' : 'danger',
        herbA: matchA,
        herbB: matchB,
        ruleLabel: rule.ruleLabel,
        explanation: rule.explanation,
        zhongjingException: rule.zhongjingException,
      });
    }
  }

  return alerts;
}
