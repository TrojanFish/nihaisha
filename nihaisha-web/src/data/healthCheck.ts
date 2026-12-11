export interface HealthQuestion {
  id: number;
  title: string;
  category: string;
  standard: string;
  question: string;
  options: {
    label: string;
    score: number; // 0=bad, 2=perfect
    analysis: string;
  }[];
}

export const healthStandardsData: HealthQuestion[] = [
  {
    id: 1,
    title: '睡眠指标：一觉到天亮',
    category: '心肾与肝肺功能',
    standard: '正常人入夜即能安然入睡，不梦不醒，一觉到天明，早晨神清气爽。',
    question: '您最近的日常睡眠状况如何？',
    options: [
      { label: '一觉睡到天亮，中途不醒，不做恶梦，起床精力充沛', score: 2, analysis: '【极佳】：心血充足、心神安宁、心火正常下交小肠。' },
      { label: '经常在凌晨 1:00 ~ 3:00 准时醒来，或多梦易醒', score: 0, analysis: '【肝经警讯】：丑时(1~3点)气血流注肝经，此时醒来提示肝气郁滞、肝阴不足或肝部有积聚。' },
      { label: '经常在凌晨 3:00 ~ 5:00 准时醒来或咳嗽胸闷', score: 0, analysis: '【肺经警讯】：寅时(3~5点)气血流注肺经，此时醒来提示肺气肃降受阻，需警惕肺部隐患。' },
      { label: '入睡极度困难（翻覆超过1小时以上），常年失眠', score: 0, analysis: '【心神不宁】：心火亢盛无法下沉，或胃不和则卧不安。' }
    ]
  },
  {
    id: 2,
    title: '胃口与消化：知饥知饱',
    category: '脾胃中焦气化',
    standard: '早晨起床有正常的饥饿感，食之有味，食后消化顺畅不胀满。',
    question: '您早晨起床及日常的食欲消化如何？',
    options: [
      { label: '早晨起床感到饥饿想吃早餐，饭后舒服不胀气', score: 2, analysis: '【极佳】：胃气旺盛，“有胃气则生”，脾胃运化机能健全。' },
      { label: '早晨完全没有食欲，甚至恶心反胃，到中午才勉强进食', score: 0, analysis: '【脾胃虚寒】：中焦痰饮停聚，胃阳不足无法腐熟水谷。' },
      { label: '暴饮暴食善饥（怎么吃都不饱，但日渐消瘦）', score: 1, analysis: '【胃热消渴】：胃中虚火炽盛（消渴中消之兆），需清胃热滋阴。' },
      { label: '稍微吃一点就腹胀如鼓、泛酸打嗝不止', score: 0, analysis: '【脾虚气滞】：食积停滞，脾不升清胃不降浊。' }
    ]
  },
  {
    id: 3,
    title: '大便排泄：晨起顺畅金黄',
    category: '大肠与肺津气化',
    standard: '每天早晨起床后自然排便一次，成形顺畅（金黄色香蕉便）。',
    question: '您目前的大便规律及性状如何？',
    options: [
      { label: '每天早晨排便1次，成形顺畅，无残便感', score: 2, analysis: '【极佳】：肺与大肠经气相通，大肠津液充盈，排毒机能完美。' },
      { label: '经常便秘（2~3天甚至更久一次，干燥如羊屎）', score: 0, analysis: '【肠腑燥结/津亏】：阳明热结或下焦虚寒无力推动（寒秘/热秘）。' },
      { label: '常年大便稀溏、不成形、甚至完谷不化（夹杂未消化食物）', score: 0, analysis: '【太阴少阴虚寒】：脾肾阳虚，命门火衰无法腐熟水谷。' }
    ]
  },
  {
    id: 4,
    title: '手足温度：手脚温热头面凉',
    category: '心阳与末梢循环',
    standard: '正常人应当手脚终年温热，额头清凉。',
    question: '您日常手脚及额头的温度感觉是？',
    options: [
      { label: '一年四季手脚都是温热的，额头摸起来清凉', score: 2, analysis: '【极佳】：心阳旺盛，气血能顺畅充盈达于四肢末梢。' },
      { label: '手脚经常冰凉（甚至夏天都发凉发麻），晚上脚冷难眠', score: 0, analysis: '【心阳衰微/寒凝血脉】：心脏喷射力量不足，或体内有极重寒湿。' },
      { label: '手心脚心发热出汗，但额头畏风怕冷', score: 1, analysis: '【阴虚内热/虚阳外浮】：阴虚劳热或虚阳格拒之象。' }
    ]
  },
  {
    id: 5,
    title: '口渴与饮水：渴而知饮温水',
    category: '三焦水饮气化',
    standard: '正常人感到口渴时喝温水即能解渴，平时不干燥。',
    question: '您的口渴感及饮水习惯是？',
    options: [
      { label: '正常口渴，喜欢喝温水，喝完能够解渴', score: 2, analysis: '【极佳】：三焦气化正常，津液上承口舌。' },
      { label: '整天口干舌燥、不停喝冰水依然无法解渴', score: 0, analysis: '【消渴上消/胃火】：津液无法被脾肾气化吸收，直走下焦。' },
      { label: '整天几乎毫无口渴感，一天不喝水也不觉得干', score: 0, analysis: '【水饮内停】：体内本有寒湿水饮积聚，故不欲饮。' }
    ]
  },
  {
    id: 6,
    title: '生殖健康：晨间阳反应 / 月经规律',
    category: '肾阳天癸与冲任脉',
    standard: '男子清晨有自然勃起反应；女子月经28天规律、无血块无痛经。',
    question: '您的晨间反应或月经周期表现如何？',
    options: [
      { label: '【男】清晨常有勃起 / 【女】月经按期而至、无痛经无血块', score: 2, analysis: '【极佳】：肾元充足、冲任通畅、天癸气化正常。' },
      { label: '【男】常年无晨起反应 / 【女】严重痛经、量少色黑带大块', score: 0, analysis: '【命门火衰/宫寒血瘀】：下焦真阳衰微或胞宫积寒，需温阳通脉。' },
      { label: '月经提前或推后超过1周以上，伴经前严重乳房胀痛', score: 1, analysis: '【肝郁气滞/奶水逆流】：心阳不振导致乳汁残聚，需调和肝脾疏导心气。' }
    ]
  }
];
