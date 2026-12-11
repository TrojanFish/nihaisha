// Lightweight Chinese Pinyin dictionary for TCM terminology
const PINYIN_DICT: { [key: string]: { pinyin: string; initial: string } } = {
  '桂': { pinyin: 'gui', initial: 'g' },
  '枝': { pinyin: 'zhi', initial: 'z' },
  '汤': { pinyin: 'tang', initial: 't' },
  '麻': { pinyin: 'ma', initial: 'm' },
  '黄': { pinyin: 'huang', initial: 'h' },
  '葛': { pinyin: 'ge', initial: 'g' },
  '根': { pinyin: 'gen', initial: 'g' },
  '白': { pinyin: 'bai', initial: 'b' },
  '虎': { pinyin: 'hu', initial: 'h' },
  '柴': { pinyin: 'chai', initial: 'c' },
  '胡': { pinyin: 'hu', initial: 'h' },
  '承': { pinyin: 'cheng', initial: 'c' },
  '气': { pinyin: 'qi', initial: 'q' },
  '四': { pinyin: 'si', initial: 's' },
  '逆': { pinyin: 'ni', initial: 'n' },
  '理': { pinyin: 'li', initial: 'l' },
  '中': { pinyin: 'zhong', initial: 'z' },
  '真': { pinyin: 'zhen', initial: 'z' },
  '武': { pinyin: 'wu', initial: 'w' },
  '乌': { pinyin: 'wu', initial: 'w' },
  '梅': { pinyin: 'mei', initial: 'm' },
  '丸': { pinyin: 'wan', initial: 'w' },
  '散': { pinyin: 'san', initial: 's' },
  '丹': { pinyin: 'dan', initial: 'd' },
  '小': { pinyin: 'xiao', initial: 'x' },
  '大': { pinyin: 'da', initial: 'd' },
  '青': { pinyin: 'qing', initial: 'q' },
  '龙': { pinyin: 'long', initial: 'l' },
  '苓': { pinyin: 'ling', initial: 'l' },
  '术': { pinyin: 'zhu', initial: 'z' },
  '甘': { pinyin: 'gan', initial: 'g' },
  '草': { pinyin: 'cao', initial: 'c' },
  '半': { pinyin: 'ban', initial: 'b' },
  '夏': { pinyin: 'xia', initial: 'x' },
  '泻': { pinyin: 'xie', initial: 'x' },
  '心': { pinyin: 'xin', initial: 'x' },
  '温': { pinyin: 'wen', initial: 'w' },
  '经': { pinyin: 'jing', initial: 'j' },
  '五': { pinyin: 'wu', initial: 'w' },
  '猪': { pinyin: 'zhu', initial: 'z' },
  '芍': { pinyin: 'shao', initial: 's' },
  '药': { pinyin: 'yao', initial: 'y' },
  '附': { pinyin: 'fu', initial: 'f' },
  '子': { pinyin: 'zi', initial: 'z' },
  '人': { pinyin: 'ren', initial: 'r' },
  '参': { pinyin: 'shen', initial: 's' },
  '控': { pinyin: 'kong', initial: 'k' },
  '涎': { pinyin: 'xian', initial: 'x' },
  '瘤': { pinyin: 'liu', initial: 'l' },
  '脑': { pinyin: 'nao', initial: 'n' },
  '胃': { pinyin: 'wei', initial: 'w' },
  '肠': { pinyin: 'chang', initial: 'c' },
  '癌': { pinyin: 'ai', initial: 'a' },
  '消': { pinyin: 'xiao', initial: 'x' },
  '渴': { pinyin: 'ke', initial: 'k' },
  '痛': { pinyin: 'tong', initial: 't' },
  '风': { pinyin: 'feng', initial: 'f' },
  '冠': { pinyin: 'guan', initial: 'g' },
  '梗': { pinyin: 'geng', initial: 'g' },
  '通': { pinyin: 'tong', initial: 't' },
  '脉': { pinyin: 'mai', initial: 'm' },
  '穴': { pinyin: 'xue', initial: 'x' },
  '足': { pinyin: 'zu', initial: 'z' },
  '三': { pinyin: 'san', initial: 's' },
  '百': { pinyin: 'bai', initial: 'b' },
  '会': { pinyin: 'hui', initial: 'h' },
  '合': { pinyin: 'he', initial: 'h' },
  '谷': { pinyin: 'gu', initial: 'g' },
  '内': { pinyin: 'nei', initial: 'n' },
  '关': { pinyin: 'guan', initial: 'g' },
  '太': { pinyin: 'tai', initial: 't' },
  '冲': { pinyin: 'chong', initial: 'c' },
  '涌': { pinyin: 'yong', initial: 'y' },
  '泉': { pinyin: 'quan', initial: 'q' },
  '阳': { pinyin: 'yang', initial: 'y' },
  '陵': { pinyin: 'ling', initial: 'l' },
  '阴': { pinyin: 'yin', initial: 'y' },
  '交': { pinyin: 'jiao', initial: 'j' },
  '椎': { pinyin: 'zhui', initial: 'z' },
  '门': { pinyin: 'men', initial: 'm' },
  '命': { pinyin: 'ming', initial: 'm' },
  '膻': { pinyin: 'dan', initial: 'd' },
  '脘': { pinyin: 'wan', initial: 'w' },
  '枢': { pinyin: 'shu', initial: 's' },
  '海': { pinyin: 'hai', initial: 'h' },
  '阙': { pinyin: 'que', initial: 'q' }
};

export function getPinyinAndInitials(text: string): { pinyin: string; initials: string } {
  let fullPinyin = '';
  let initials = '';

  for (const char of text) {
    if (PINYIN_DICT[char]) {
      fullPinyin += PINYIN_DICT[char].pinyin;
      initials += PINYIN_DICT[char].initial;
    } else if (/[a-zA-Z0-9]/.test(char)) {
      fullPinyin += char.toLowerCase();
      initials += char.toLowerCase();
    }
  }

  return { pinyin: fullPinyin, initials };
}

export function matchPinyinQuery(targetText: string, query: string): boolean {
  if (!query) return true;
  const q = query.trim().toLowerCase();
  if (!q) return true;

  // 1. Direct Hanzi / English match
  if (targetText.toLowerCase().includes(q)) return true;

  // 2. Direct HT code match (e.g. 'ht48' matches 'HT-48')
  const cleanTarget = targetText.toLowerCase().replace(/[^a-z0-9]/g, '');
  const cleanQuery = q.replace(/[^a-z0-9]/g, '');
  if (cleanQuery && cleanTarget.includes(cleanQuery)) return true;

  // 3. Pinyin full / initial match
  const { pinyin, initials } = getPinyinAndInitials(targetText);
  if (pinyin.includes(q)) return true;
  if (initials.includes(q)) return true;

  return false;
}
