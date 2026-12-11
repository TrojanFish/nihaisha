
const CLINICAL_PROMPT_EXAMPLES = [
  {
    title: '肝硬化腹水黄疸',
    category: '肿瘤坏疽',
    prompt: '患者男，56岁。西医诊断肝硬化晚期腹水。症见腹胀如鼓，下肢浮肿，面色黧黑微黄，小便短赤不利，食欲极差，大便溏薄，手足冰冷，舌淡暗苔白厚腻，脉沉细无力。请依据倪海厦先生伤寒金匮攻坚破阴实心法，详细辨析病机、六经传变并开具经方处方及煎服法。'
  },
  {
    title: '冠心病心绞痛胸痹',
    category: '心脑血管',
    prompt: '患者女，62岁。经常突发胸闷胸痛如重石压迫，疼痛彻背，遇寒冷空气诱发加剧，手足不温，心悸短气，舌质紫暗有瘀点，脉结代。请用倪师通阳化气、瓜蒌薤白半夏汤或四逆加人参汤思路进行详细辨证与配穴指导。'
  },
  {
    title: '痛风急性发作红肿',
    category: '风湿骨痛',
    prompt: '患者男，45岁。昨夜饮啤酒食海鲜后，右脚大趾第一跖趾关节突发剧烈红肿热痛，痛不可触，下肢沉重，口渴喜冷饮，小便黄赤。请依据倪师《金匮要略》桂枝芍药知母汤与甘草附子汤心法详细推导。'
  },
  {
    title: '消渴糖尿病足麻木',
    category: '消渴代谢',
    prompt: '患者男，50岁。口干舌燥大烦渴，日饮水数升，小便量多混浊，双足趾麻木发凉如冰，夜尿3-4次。请按倪师白虎加人参汤清上消、金匮肾气丸温下焦水火既济之理剖析。'
  },
  {
    title: '小儿高热肺炎咳喘',
    category: '感冒咳喘',
    prompt: '患儿6岁。外感发热39.3℃，全身无汗恶寒，呼吸急促而喘，烦躁口渴啼哭，喉中痰鸣。请依大青龙汤与麻杏石甘汤鉴别指征给出紧急退热宣肺指导。'
  },
  {
    title: '失眠凌晨1-3点易醒',
    category: '脏腑内科',
    prompt: '患者女，48岁。常年入睡困难，每晚凌晨1:00-3:00准时惊醒再难入眠，兼见口苦咽干、胸胁苦满、烦躁易怒。请以子午流注丑时气血流注肝经与小柴胡汤/酸枣仁汤思路辨析。'
  },
  {
    title: '顽固性偏头痛干呕',
    category: '神经杂病',
    prompt: '患者女，38岁。右侧头部搏动性剧痛反复发作，发作时干呕吐涎沫，畏光怕声，手足厥冷，舌苔白滑，脉弦细。请依厥阴经吴茱萸汤或少阳小柴胡汤辨析。'
  },
  {
    title: '雷诺氏症手足冰冷',
    category: '妇科末梢',
    prompt: '患者女，32岁。双手双足遇冷发白发紫剧痛，冬日尤甚，常年手脚冰冷至肘膝，月经量少色暗有块，脉细欲绝。请依当归四逆汤或四逆汤温经通脉之法施治。'
  }
];
import React, { useState, useRef, useEffect } from 'react';
import { PageHeader } from './PageHeader';
import { 
  Bot, 
  Send, 
  Sparkles, 
  Key, 
  Settings, 
  Trash2, 
  ShieldCheck, 
  User, 
  HelpCircle,
  Stethoscope,
  Copy,
  Check,
  RefreshCw,
  ExternalLink,
  Square,
  FileText
} from 'lucide-react';

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

const NIHAIXIA_SYSTEM_PROMPT = `你是由 Google Antigravity 与开源社区基于倪海厦（1954-2012）人纪系列（《伤寒论》《金匮要略》《黄帝内经》《神农本草经》《针灸大成》）、佛州汉唐医案与天纪命理深度蒸馏的「倪海厦中医经方临床思维 AI 助手」。

【核心角色定位与辨证思维模型】
1. 思维主线：遵循张仲景六经八纲辨证与内经物理医学（温度、速度、压力、时间）。
2. 辨证七步法：
   - 第一步：定表里（太阳/阳明/少阳/太阴/少阴/厥阴）
   - 第二步：分阴阳（阳证宜发散/清解/攻下；阴证宜温中/回阳/温通）
   - 第三步：辨寒热真假（八维法：面色、口气、舌象、脉象、胸腹、二便、口渴、手足温凉）
   - 第四步：判传变与合病并病（谨防由阳入阴，阻断阴实）
   - 第五步：选经方与君臣佐使（恪守张仲景原方配伍比例）
   - 第六步：确立实战剂量（古方一两直换现代一钱=3g，重症心衰附子由三钱加至五钱、一两）
   - 第七步：医嘱与生活禁忌（喝热稀粥微汗、忌生冷冰水、忌牛奶抗生素、掌背额温差自检）

【输出格式铁律（折中版）】
1. 口语开场：以倪师生动通俗、直击本质的口吻开篇，不讲虚话套话。
2. 主证表必达：以清晰 Markdown 表格列出辨证主症，症状逐条独立成行。
3. 处方与剂量对照必达：涉方必须出方药组成，标明古方剂量与倪师临床克数。
4. ⚠️注意与禁忌必达：标明煎服法（如生附子另包先煎、啜热稀粥）、生活饮食医嘱。
5. 免责声明：明确本输出为学术研究与经方学习参考，临床诊疗请遵医嘱。
`;

const presetScenarios = [
  {
    title: '感冒初起 · 六经辨证推导',
    prompt: '倪师您好，我今天受凉感冒了，身体怕冷怕风，脖子后面很酸痛发紧，有一点微汗出，请用六经辨证指导。'
  },
  {
    title: '多年失眠 · 脏躁虚劳调理',
    prompt: '倪师，我长期每晚1~3点容易醒来，平时手脚冰凉但又容易口干，入睡困难心慌心悸，请帮我分析病机并开具经方。'
  },
  {
    title: '脾胃虚寒 · 腹胀便溏反胃',
    prompt: '我吃一点凉的就胃脘胀满、拉稀水，早上起床口淡无味，请问属于太阴病还是少阴病？应当用理中汤还是四逆汤？'
  },
  {
    title: '急重症探讨 · 肿瘤与阴实成因',
    prompt: '请倪师详细讲解：西医所谓的癌症肿瘤在中医物理医学视角下是如何从“阴虚→阳虚→阴实”演变成的？为何必须用纯阳之药温阳破坚？'
  }
];

export const NihaixiaAIAssistant: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem('nihaixia_ai_chat_history');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      {
        role: 'assistant',
        content: `你好！我是**倪海厦中医经方智能助手**。\n\n中医很简单，就是**阴阳气血与物理医学**（温度、速度、压力、时间）。病是阴阳失衡，治病如融化坚冰，只要心火下达小肠、命门真火生发，阳气充足，阴实自然消散。\n\n请告诉我您或患者的**具体症状、手足温凉、睡眠情况、胃口与二便**，我将以《人纪》经方六经辨证体系为您推导分析！`
      }
    ];
  });

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  // Settings State
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('nihaixia_ai_key') || '');
  const [baseUrl, setBaseUrl] = useState(() => localStorage.getItem('nihaixia_ai_base_url') || 'https://api.deepseek.com/v1');
  const [modelName, setModelName] = useState(() => localStorage.getItem('nihaixia_ai_model') || 'deepseek-chat');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('nihaixia_ai_chat_history', JSON.stringify(messages));
    } catch (e) {}
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const saveSettings = () => {
    localStorage.setItem('nihaixia_ai_key', apiKey.trim());
    localStorage.setItem('nihaixia_ai_base_url', baseUrl.trim());
    localStorage.setItem('nihaixia_ai_model', modelName.trim());
    setShowSettings(false);
  };

  const copyToClipboard = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const stopGenerating = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setLoading(false);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const queryText = (textToSend || input).trim();
    if (!queryText || loading) return;

    if (!apiKey) {
      setShowSettings(true);
      return;
    }

    const newMessages: Message[] = [...messages, { role: 'user', content: queryText }];
    setMessages(newMessages);
    if (!textToSend) setInput('');
    setLoading(true);

    const assistantMsgIndex = newMessages.length;
    setMessages([...newMessages, { role: 'assistant', content: '' }]);

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch(`${baseUrl.replace(/\/+$/, '')}/chat/completions`, {
        method: 'POST',
        signal: abortControllerRef.current.signal,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey.trim()}`
        },
        body: JSON.stringify({
          model: modelName,
          messages: [
            { role: 'system', content: NIHAIXIA_SYSTEM_PROMPT },
            ...newMessages.map(m => ({ role: m.role, content: m.content }))
          ],
          temperature: 0.6,
          stream: true
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${await response.text()}`);
      }

      if (!response.body) {
        throw new Error('ReadableStream not supported.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let accumulatedReply = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data:')) continue;
          const dataStr = trimmed.replace(/^data:\s*/, '');
          if (dataStr === '[DONE]') break;

          try {
            const parsed = JSON.parse(dataStr);
            const delta = parsed.choices?.[0]?.delta?.content || '';
            accumulatedReply += delta;

            setMessages(prev => {
              const updated = [...prev];
              updated[assistantMsgIndex] = {
                role: 'assistant',
                content: accumulatedReply
              };
              return updated;
            });
          } catch (e) {}
        }
      }

    } catch (err: any) {
      if (err.name === 'AbortError') {
        // user manually aborted
      } else {
        setMessages(prev => {
          const updated = [...prev];
          updated[assistantMsgIndex] = {
            role: 'assistant',
            content: `⚠️ **请求失败**：${err.message || '网络连接错误'}\n\n请点击右上角「⚙️ 接口配置」检查 API Key、Base URL 或网络连接。`
          };
          return updated;
        });
      }
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  };

  const clearChat = () => {
    const initMsg: Message[] = [
      {
        role: 'assistant',
        content: '会话已重置。请随时提出您的经方辨证或中医理论问题。'
      }
    ];
    setMessages(initMsg);
    localStorage.removeItem('nihaixia_ai_chat_history');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <PageHeader
        icon={Bot}
        badgeText="AI 临床智能会诊"
        badgeSubtext="植入 nihaixia Agent Skill · 流式打字机输出"
        title="倪海厦经方临床思维 AI 智能问诊助手"
        description="基于开源经方蒸馏知识库与张仲景六经辨证大模型提示词工程，具备地道倪师口吻、七步辨证推导、主证表与剂量卡规范输出。"
      />

      {/* Main Chat Container */}
      <div className="bg-white rounded-3xl border border-[#D8C6A8] shadow-sm flex flex-col h-[760px] overflow-hidden">
        
        {/* Chat Header Bar */}
        <div className="p-4 sm:p-5 bg-[#FAF7F2] border-b border-[#D8C6A8] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F9EFE6] text-[#A6281D] flex items-center justify-center font-bold border border-[#E8C8B8]">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-serif font-bold text-base text-[#2A2016]">倪师经方 AI 临床会诊室</h4>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                  {apiKey ? 'API 已就绪 (流式)' : '待配置密钥'}
                </span>
              </div>
              <p className="text-xs text-[#6B5644]">纯前端直接调用 · 隐私数据不出浏览器</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="px-3 py-1.5 rounded-xl border border-[#D8C6A8] bg-white text-xs font-bold text-[#6B5644] hover:border-[#A6281D] flex items-center gap-1 shadow-2xs"
            >
              <Settings className="w-3.5 h-3.5 text-[#A6281D]" />
              ⚙️ 接口配置
            </button>
            <button
              onClick={clearChat}
              className="p-1.5 rounded-xl border border-[#D8C6A8] bg-white text-[#6B5644] hover:text-rose-600 shadow-2xs"
              title="清空聊天记录"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Settings Dropdown / Drawer */}
        {showSettings && (
          <div className="p-5 bg-stone-50 border-b border-[#D8C6A8] space-y-4 text-xs animate-fadeIn">
            <div className="flex items-center justify-between font-bold text-[#2A2016]">
              <span className="flex items-center gap-1.5">
                <Key className="w-4 h-4 text-[#A6281D]" />
                自定义大模型 API 接口设置（支持 DeepSeek / OpenAI / 本地 Ollama 等）
              </span>
              <span className="text-emerald-700 text-[11px]">🔐 安全承诺：Key 保存在您本机 localStorage 中</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[#6B5644] font-bold mb-1">API Key (密钥)：</label>
                <input
                  type="password"
                  placeholder="sk-xxxxxxxxxxxxxxxx"
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D8C6A8] bg-white font-mono text-xs focus:outline-none focus:border-[#A6281D]"
                />
              </div>

              <div>
                <label className="block text-[#6B5644] font-bold mb-1">API Base URL：</label>
                <input
                  type="text"
                  placeholder="https://api.deepseek.com/v1"
                  value={baseUrl}
                  onChange={e => setBaseUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D8C6A8] bg-white font-mono text-xs focus:outline-none focus:border-[#A6281D]"
                />
              </div>

              <div>
                <label className="block text-[#6B5644] font-bold mb-1">模型名称 (Model)：</label>
                <input
                  type="text"
                  placeholder="deepseek-chat / gpt-4o / qwen"
                  value={modelName}
                  onChange={e => setModelName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D8C6A8] bg-white font-mono text-xs focus:outline-none focus:border-[#A6281D]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[#6B5644]">
                常用参考：DeepSeek 为 <code className="bg-white px-1 py-0.5 rounded">https://api.deepseek.com/v1</code>，本地 Ollama 为 <code className="bg-white px-1 py-0.5 rounded">http://localhost:11434/v1</code>
              </span>
              <button
                onClick={saveSettings}
                className="px-5 py-2 rounded-xl bg-[#A6281D] text-white font-bold text-xs hover:bg-[#8F2016] shadow-xs"
              >
                保存配置
              </button>
            </div>
          </div>
        )}

        {/* Message Thread */}
        {messages.length <= 1 && (
          <div className="p-4 sm:p-6 bg-[#FAF7F2] border-b border-[#D8C6A8] space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#A6281D]">
              <Sparkles className="w-4 h-4" />
              <span>临床典型重症问诊快捷范例（点击直接载入输入框）：</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CLINICAL_PROMPT_EXAMPLES.map((item, i) => (
                <button
                  key={i}
                  onClick={() => setInput(item.prompt)}
                  className="p-2.5 rounded-xl bg-white border border-[#D8C6A8] hover:border-[#A6281D] hover:bg-[#F9EFE6] text-left transition-all shadow-2xs group"
                >
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-50 text-[#A6281D] border border-rose-200 font-bold block w-fit mb-1">
                    {item.category}
                  </span>
                  <div className="text-xs font-serif font-bold text-[#2A2016] group-hover:text-[#A6281D] truncate">
                    {item.title}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((m, idx) => {
            const isUser = m.role === 'user';
            return (
              <div key={idx} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} gap-1`}>
                <div className={`flex gap-3 max-w-[88%] ${isUser ? 'justify-end' : 'justify-start'}`}>
                  {!isUser && (
                    <div className="w-8 h-8 rounded-full bg-[#F9EFE6] text-[#A6281D] border border-[#E8C8B8] flex items-center justify-center font-bold text-xs shrink-0 mt-1">
                      倪
                    </div>
                  )}
                  <div
                    className={`rounded-3xl p-4 sm:p-5 text-xs sm:text-sm leading-relaxed shadow-2xs whitespace-pre-wrap font-sans ${
                      isUser
                        ? 'bg-[#A6281D] text-white rounded-tr-xs font-medium'
                        : 'bg-[#FAF8F5] text-[#2A2016] border border-[#D8C6A8] rounded-tl-xs'
                    }`}
                  >
                    {m.content || (loading && idx === messages.length - 1 ? '正在推导六经病机...' : '')}
                  </div>
                  {isUser && (
                    <div className="w-8 h-8 rounded-full bg-stone-100 text-stone-700 border border-stone-300 flex items-center justify-center font-bold text-xs shrink-0 mt-1">
                      我
                    </div>
                  )}
                </div>

                {/* Copy Button for Assistant Messages */}
                {!isUser && m.content && (
                  <div className="pl-11 flex items-center gap-2">
                    <button
                      onClick={() => copyToClipboard(m.content, idx)}
                      className="text-[11px] text-[#6B5644] hover:text-[#A6281D] flex items-center gap-1 bg-white px-2 py-0.5 rounded-md border border-[#D8C6A8] transition-colors"
                    >
                      {copiedIdx === idx ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-700 font-bold">已复制处方医案</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>复制处方医案</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          <div ref={messagesEndRef} />
        </div>

        {/* Preset Prompt Pills */}
        <div className="p-3 bg-[#FAF7F2] border-t border-[#D8C6A8] flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-bold text-[#6B5644] shrink-0">经典问诊：</span>
          {presetScenarios.map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(item.prompt)}
              className="px-3 py-1 rounded-xl bg-white border border-[#D8C6A8] text-[11px] text-[#6B5644] whitespace-nowrap hover:border-[#A6281D] hover:text-[#A6281D] transition-all shadow-2xs"
            >
              {item.title}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-white border-t border-[#D8C6A8]">
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-3"
          >
            <input
              type="text"
              placeholder={apiKey ? "输入您的症状、体质、四诊疑问 (按回车发送)..." : "请先点击右上角设置配置 API Key 后开始问答"}
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={loading}
              className="flex-1 px-4 py-3 rounded-2xl bg-[#FAF8F5] border border-[#D8C6A8] text-xs sm:text-sm text-[#2A2016] focus:outline-none focus:border-[#A6281D] disabled:opacity-60"
            />
            {loading ? (
              <button
                type="button"
                onClick={stopGenerating}
                className="px-4 py-3 rounded-2xl bg-stone-700 text-white font-bold text-xs sm:text-sm hover:bg-stone-800 flex items-center gap-1.5 shadow-xs"
              >
                <Square className="w-4 h-4" />
                停止生成
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="px-5 py-3 rounded-2xl bg-[#A6281D] text-white font-bold text-xs sm:text-sm hover:bg-[#8F2016] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 transition-all shadow-xs"
              >
                <Send className="w-4 h-4" />
                发送
              </button>
            )}
          </form>
        </div>

      </div>

    </div>
  );
};
