import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  Square,
  SkipBack,
  SkipForward,
  Music,
  Bell,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import {
  playJadeChime,
  playWoodblockBeat,
  AmbientGuqinController,
} from '../utils/classicalAudio';
import { TabId } from '../utils/navigation';

export interface RecitationTrack {
  id: string;
  title: string;
  source: string;
  speakerLabel: string;
  text: string;
  keyPoints: string[];
  bookId?: string;
}

export const CURATED_CLASSIC_RECITATIONS: RecitationTrack[] = [
  {
    id: 'neijing-shanggu',
    title: '上古天真论 · 恬淡虚无',
    source: '《黄帝内经·素问》',
    speakerLabel: '太医署古籍宣读',
    text: '上古之人，其知道者，法于阴阳，和于术数，食饮有节，起居有常，不妄作劳，故能形与神俱，而尽终其天年，度百岁乃去。夫上古圣人之教下也，皆谓之虚邪贼风，避之有时，恬淡虚无，真气从之，精神内守，病安从来。',
    keyPoints: [
      '法于阴阳，和于术数：作息饮食顺应四时昼夜流注',
      '恬淡虚无，真气从之：情志内守则营卫自固，外邪难侵',
    ],
    bookId: 'neijing',
  },
  {
    id: 'shanghan-guizhi',
    title: '太阳中风 · 桂枝汤纲领',
    source: '《伤寒论·太阳病脉证并治》',
    speakerLabel: '经方家沉稳吟诵',
    text: '太阳之为病，脉浮，头项强痛而恶寒。太阳病，发热，汗出，恶风，脉缓者，名为中风。太阳中风，阳浮而阴弱，阳浮者热自发，阴弱者汗自出，啬啬恶寒，淅淅恶风，翕翕发热，鼻鸣干呕者，桂枝汤主之。服已须臾，啜热稀粥一升余，以助药力。',
    keyPoints: [
      '阳浮而阴弱：卫气抗邪于外、营阴不固于内',
      '啜热稀粥助药力：借胃气津液发微似汗，不可令如水流漓',
    ],
    bookId: 'shanghan',
  },
  {
    id: 'jingui-zhishi',
    title: '见肝之病 · 知肝传脾',
    source: '《金匮要略·脏腑经络先后病》',
    speakerLabel: '医经讲席宣读',
    text: '问曰：上工治未病，何也？师曰：夫治未病者，见肝之病，知肝传脾，当先实脾。四季脾旺不受邪，即勿补之。中工不晓相传，见肝之病，不解实脾，惟治肝也。夫人禀五常，因风气而生长，风气虽能生万物，亦能害万物。',
    keyPoints: [
      '上工治未病：木克土相传规律，先实脾土以截病传变之路',
      '四季脾旺不受邪：辨别脾气旺衰，知常达变不可妄补',
    ],
    bookId: 'jingui',
  },
  {
    id: 'bencao-xulu',
    title: '上中下三品 · 君臣佐使',
    source: '《神农本草经·序录》',
    speakerLabel: '本草经堂诵读',
    text: '上药一百二十种为君，主养命以应天，无毒，多服久服不伤人。中药一百二十种为臣，主养性以应人，无毒有毒，斟酌其宜。下药一百二十种为佐使，主治病以应地，多毒，不可久服。药有酸咸甘苦辛五味，又有寒热温凉四气。',
    keyPoints: [
      '三品分纲：养命上药、养性中药、攻邪下药各有法度',
      '四气五味：辨药性寒热升降，方能执简驭繁精准配伍',
    ],
    bookId: 'bencao',
  },
  {
    id: 'zhenjiu-biaoyou',
    title: '标幽赋 · 拯救之法妙用者针',
    source: '《针灸大成·标幽赋》',
    speakerLabel: '针道薪传诵读',
    text: '拯救之法，妙用者针。察岁时于天道，定形气于予心。春夏瘦而刺浅，秋冬肥而刺深。气速至而速效，气迟至而不治。观夫九针之法，毫针最微，七星上应，众穴主持。',
    keyPoints: [
      '春夏浅刺、秋冬深刺：针道须合四时阳气浮沉',
      '气至而有效：得气快慢乃断定针灸预后之核心指针',
    ],
    bookId: 'zhenjiu',
  },
];

const RATE_PRESETS = [
  { label: '沉稳 0.85×', rate: 0.85, pitch: 0.92 },
  { label: '常速 1.0×', rate: 1.0, pitch: 0.98 },
  { label: '温习 1.2×', rate: 1.2, pitch: 1.02 },
];

function splitIntoClauses(rawText: string): string[] {
  const cleaned = rawText
    .replace(/[#*`>_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return [];
  const segments = cleaned
    .split(/(?<=[。！？；\n])/)
    .map(s => s.trim())
    .filter(s => s.length >= 2);

  // Merge ultra-short fragments and cap super-long paragraphs to ~48 chars per clause
  const result: string[] = [];
  for (const seg of segments) {
    if (seg.length <= 52) {
      result.push(seg);
    } else {
      const subParts = seg.split(/(?<=[，、：])/).map(s => s.trim()).filter(Boolean);
      let buf = '';
      for (const sp of subParts) {
        if ((buf + sp).length > 46 && buf.length > 0) {
          result.push(buf);
          buf = sp;
        } else {
          buf += sp;
        }
      }
      if (buf) result.push(buf);
    }
  }
  return result.slice(0, 60);
}

interface ClassicRecitationBarProps {
  variant?: 'desk' | 'reader';
  /** Provided in `reader` mode to recite the active chapter/formula/hexagram directly */
  track?: RecitationTrack;
  onNavigate?: (tab: TabId, itemId?: string) => void;
}

export const ClassicRecitationBar: React.FC<ClassicRecitationBarProps> = ({
  variant = 'reader',
  track,
  onNavigate,
}) => {
  const [selectedDeskIdx, setSelectedDeskIdx] = useState<number>(0);
  const activeTrack: RecitationTrack =
    variant === 'desk' ? CURATED_CLASSIC_RECITATIONS[selectedDeskIdx] : track || CURATED_CLASSIC_RECITATIONS[0];

  const clauses = useMemo(() => splitIntoClauses(activeTrack.text), [activeTrack.text]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentClauseIdx, setCurrentClauseIdx] = useState(0);
  const [rateIdx, setRateIdx] = useState(0); // Default 沉稳 0.85×
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [guqinEnabled, setGuqinEnabled] = useState(false);
  const [voiceReady, setVoiceReady] = useState(false);

  const guqinRef = useRef<AmbientGuqinController | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const playingRef = useRef(false);
  const sfxEnabledRef = useRef(sfxEnabled);
  const rateIdxRef = useRef(rateIdx);

  sfxEnabledRef.current = sfxEnabled;
  rateIdxRef.current = rateIdx;

  const clearFallbackTimer = () => {
    if (fallbackTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  };

  const stopPlayback = useCallback((playClosingChime = false) => {
    playingRef.current = false;
    setIsPlaying(false);
    setIsPaused(false);
    clearFallbackTimer();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    guqinRef.current?.stop();
    if (playClosingChime && sfxEnabledRef.current) {
      playJadeChime('close');
    }
  }, []);

  // Detect Chinese voices availability
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const checkVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setVoiceReady(voices.length > 0);
    };
    checkVoices();
    window.speechSynthesis.onvoiceschanged = checkVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Stop cleanly when track changes or component unmounts
  useEffect(() => {
    stopPlayback(false);
    setCurrentClauseIdx(0);
    return () => {
      stopPlayback(false);
    };
  }, [activeTrack.id, activeTrack.title, stopPlayback]);

  // Sync guqin backdrop toggle while playing
  useEffect(() => {
    if (!guqinRef.current) {
      guqinRef.current = new AmbientGuqinController();
    }
    if (isPlaying && !isPaused && guqinEnabled) {
      guqinRef.current.start();
    } else {
      guqinRef.current.stop();
    }
  }, [isPlaying, isPaused, guqinEnabled]);

  const speakClause = useCallback(
    (idx: number) => {
      if (!playingRef.current) return;
      if (idx >= clauses.length) {
        stopPlayback(true);
        setCurrentClauseIdx(0);
        return;
      }

      setCurrentClauseIdx(idx);
      const sentence = clauses[idx];
      const preset = RATE_PRESETS[rateIdxRef.current];

      if (idx > 0 && sfxEnabledRef.current) {
        playWoodblockBeat();
      }

      clearFallbackTimer();

      const hasSpeech =
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof window.SpeechSynthesisUtterance !== 'undefined';

      if (hasSpeech) {
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(sentence);
          utter.lang = 'zh-CN';
          utter.rate = preset.rate;
          utter.pitch = preset.pitch;

          const voices = window.speechSynthesis.getVoices();
          const preferredVoice =
            voices.find(v => /zh[-_]CN/i.test(v.lang) && /Yunxi|Yunjian|Xiaoxiao|Ting|Sin|Google|Microsoft/i.test(v.name)) ||
            voices.find(v => /zh[-_]CN/i.test(v.lang)) ||
            voices.find(v => /^zh/i.test(v.lang));
          if (preferredVoice) {
            utter.voice = preferredVoice;
          }

          let progressed = false;
          const advance = () => {
            if (progressed || !playingRef.current) return;
            progressed = true;
            clearFallbackTimer();
            fallbackTimerRef.current = window.setTimeout(() => {
              if (playingRef.current) speakClause(idx + 1);
            }, 340);
          };

          utter.onend = advance;
          utter.onerror = () => {
            // Fall back smoothly to timed reading rhythm if browser speech engine errors
            if (!playingRef.current || progressed) return;
            const estimatedMs = Math.max(1800, Math.round((sentence.length * 260) / preset.rate));
            fallbackTimerRef.current = window.setTimeout(advance, estimatedMs);
          };

          // Safety watchdog in case a browser swallows onend
          const maxMs = Math.max(4500, Math.round((sentence.length * 420) / preset.rate));
          fallbackTimerRef.current = window.setTimeout(advance, maxMs);

          window.speechSynthesis.speak(utter);
          return;
        } catch {
          // Fall through to timed simulation
        }
      }

      // Timed clause progression simulation when SpeechSynthesis is unavailable
      const simMs = Math.max(2000, Math.round((sentence.length * 250) / preset.rate));
      fallbackTimerRef.current = window.setTimeout(() => {
        if (playingRef.current) speakClause(idx + 1);
      }, simMs);
    },
    [clauses, stopPlayback]
  );

  const handlePlayPause = () => {
    if (clauses.length === 0) return;

    if (isPlaying && !isPaused) {
      setIsPaused(true);
      playingRef.current = false;
      clearFallbackTimer();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {}
      }
      return;
    }

    const startIdx = currentClauseIdx >= clauses.length ? 0 : currentClauseIdx;
    if (!isPlaying && sfxEnabled) {
      playJadeChime('open');
    }
    playingRef.current = true;
    setIsPlaying(true);
    setIsPaused(false);
    window.setTimeout(() => {
      if (playingRef.current) speakClause(startIdx);
    }, isPaused ? 80 : 280);
  };

  const handleJumpClause = (nextIdx: number) => {
    const bounded = Math.max(0, Math.min(clauses.length - 1, nextIdx));
    setCurrentClauseIdx(bounded);
    if (sfxEnabled) playWoodblockBeat();
    if (isPlaying && !isPaused) {
      playingRef.current = true;
      speakClause(bounded);
    }
  };

  const progressPct = clauses.length > 0 ? Math.round(((currentClauseIdx + 1) / clauses.length) * 100) : 0;

  if (variant === 'reader') {
    return (
      <div className="border border-[#D8C6A8] bg-[#F4EBD9]/55 p-3.5 sm:p-4 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="vermilion-stamp px-1.5 py-0.5 text-[10px] shrink-0">名家诵读</span>
            <span className="text-xs font-serif font-bold text-[#2A2016] truncate">
              {activeTrack.speakerLabel} · {activeTrack.title}
            </span>
            {isPlaying && !isPaused && (
              <span className="inline-flex items-end gap-0.5 h-3 ml-1" aria-hidden="true">
                <span className="w-0.5 bg-[#A6281D] h-2 animate-pulse" />
                <span className="w-0.5 bg-[#A6281D] h-3 animate-pulse" />
                <span className="w-0.5 bg-[#A6281D] h-1.5 animate-pulse" />
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={handlePlayPause}
              className="px-2.5 py-1 bg-[#A6281D] hover:bg-[#8F2016] text-[#FBF6EB] text-xs font-serif font-bold inline-flex items-center gap-1 transition-colors"
            >
              {isPlaying && !isPaused ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>暂歇</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>{isPaused ? '续诵' : '开卷宣读'}</span>
                </>
              )}
            </button>

            {isPlaying && (
              <button
                type="button"
                onClick={() => stopPlayback(true)}
                className="p-1 border border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644] hover:text-[#A6281D] hover:border-[#A6281D] transition-colors"
                title="止诵收卷"
              >
                <Square className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => handleJumpClause(currentClauseIdx - 1)}
              disabled={currentClauseIdx <= 0}
              className="p-1 border border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644] hover:text-[#A6281D] disabled:opacity-40 transition-colors"
              title="上一句"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleJumpClause(currentClauseIdx + 1)}
              disabled={currentClauseIdx >= clauses.length - 1}
              className="p-1 border border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644] hover:text-[#A6281D] disabled:opacity-40 transition-colors"
              title="下一句"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setRateIdx((rateIdx + 1) % RATE_PRESETS.length)}
              className="px-2 py-1 border border-[#D8C6A8] bg-[#FBF6EB] text-[11px] font-mono text-[#2A2016] hover:border-[#A6281D] transition-colors"
              title="切换诵读语速"
            >
              {RATE_PRESETS[rateIdx].label}
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !sfxEnabled;
                setSfxEnabled(next);
                if (next) playJadeChime('open');
              }}
              className={`px-2 py-1 border text-[11px] font-serif inline-flex items-center gap-1 transition-colors ${
                sfxEnabled
                  ? 'border-[#2C6A4F]/50 bg-[#2C6A4F]/[0.08] text-[#2C6A4F] font-bold'
                  : 'border-[#D8C6A8] bg-[#FBF6EB] text-[#8A7662]'
              }`}
              title="开卷玉磬与句读拍板音效"
            >
              <Bell className="w-3 h-3" />
              <span>磬板</span>
            </button>

            <button
              type="button"
              onClick={() => setGuqinEnabled(prev => !prev)}
              className={`px-2 py-1 border text-[11px] font-serif inline-flex items-center gap-1 transition-colors ${
                guqinEnabled
                  ? 'border-[#A6281D]/50 bg-[#A6281D]/[0.08] text-[#A6281D] font-bold'
                  : 'border-[#D8C6A8] bg-[#FBF6EB] text-[#8A7662]'
              }`}
              title="开启五声古琴轻韵伴读"
            >
              <Music className="w-3 h-3" />
              <span>古琴</span>
            </button>
          </div>
        </div>

        {/* Active Clause Caption & Progress */}
        {clauses.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-start justify-between gap-3 text-xs font-serif bg-[#FBF6EB] border border-[#E8DBC5] px-3 py-2">
              <span className="text-[#2A2016] leading-relaxed">
                <strong className="text-[#A6281D] mr-1.5">
                  [{currentClauseIdx + 1}/{clauses.length}]
                </strong>
                {clauses[currentClauseIdx]}
              </span>
              <span className="text-[10px] font-mono text-[#8A7662] shrink-0 mt-0.5">
                {progressPct}%
              </span>
            </div>
            <div className="h-1 w-full bg-[#E8DBC5] overflow-hidden">
              <div
                className="h-full bg-[#A6281D] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // Variant === 'desk' (HomeMonograph Classical Recitation Pavilion)
  return (
    <section className="song-sheet p-6 sm:p-8 space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-3 border-b border-[#D8C6A8] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="vermilion-stamp">古籍声韵</span>
            <span className="text-xs font-serif text-[#6B5644]">
              原声经文宣读 · 玉磬拍板句读 · 古琴五声伴读
            </span>
          </div>
          <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#2A2016] tracking-tight leading-snug">
            中医古籍名家诵读案台
          </h2>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              const next = !sfxEnabled;
              setSfxEnabled(next);
              if (next) playJadeChime('open');
            }}
            className={`px-2.5 py-1 border text-xs font-serif inline-flex items-center gap-1 transition-colors ${
              sfxEnabled
                ? 'border-[#2C6A4F]/50 bg-[#2C6A4F]/[0.08] text-[#2C6A4F] font-bold'
                : 'border-[#D8C6A8] bg-[#FBF6EB] text-[#8A7662]'
            }`}
          >
            {sfxEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>玉磬拍板</span>
          </button>

          <button
            type="button"
            onClick={() => setGuqinEnabled(prev => !prev)}
            className={`px-2.5 py-1 border text-xs font-serif inline-flex items-center gap-1 transition-colors ${
              guqinEnabled
                ? 'border-[#A6281D]/50 bg-[#A6281D]/[0.08] text-[#A6281D] font-bold'
                : 'border-[#D8C6A8] bg-[#FBF6EB] text-[#8A7662]'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span>古琴轻韵</span>
          </button>

          <button
            type="button"
            onClick={() => setRateIdx((rateIdx + 1) % RATE_PRESETS.length)}
            className="px-2.5 py-1 border border-[#D8C6A8] bg-[#FBF6EB] text-xs font-mono text-[#2A2016] hover:border-[#A6281D] transition-colors"
          >
            {RATE_PRESETS[rateIdx].label}
          </button>
        </div>
      </div>

      {/* 5 Curated Classic Treatise Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {CURATED_CLASSIC_RECITATIONS.map((item, idx) => {
          const active = idx === selectedDeskIdx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedDeskIdx(idx)}
              className={`px-3 py-1.5 border text-xs font-serif transition-colors ${
                active
                  ? 'border-[#A6281D] bg-[#A6281D]/[0.08] text-[#A6281D] font-bold'
                  : 'border-[#D8C6A8] bg-[#F4EBD9]/50 text-[#4A3B2C] hover:border-[#A6281D]'
              }`}
            >
              {item.source.replace(/[《》]/g, '').split('·')[0]} · {item.title.split(' · ')[0]}
            </button>
          );
        })}
      </div>

      {/* Main Recitation Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs text-[#6B5644] font-serif">
            <span>
              <strong className="text-[#2A2016]">{activeTrack.source}</strong> · {activeTrack.title}
            </span>
            <span className="font-serif text-[11px] text-[#8A7662]">
              {voiceReady ? '名家原声伴读 · 随句可点' : '韵律句读伴读 · 随句可点'}
            </span>
          </div>

          {/* Interactive Clause-by-Clause Recitation Display */}
          <div className="bg-[#F4EBD9]/55 border border-[#D8C6A8] p-4 font-serif text-sm sm:text-base leading-[2] text-[#2A2016]">
            {clauses.map((clause, idx) => {
              const isActive = idx === currentClauseIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleJumpClause(idx)}
                  className={`inline text-left transition-colors px-0.5 ${
                    isActive
                      ? 'bg-[#A6281D]/[0.13] text-[#A6281D] font-bold underline decoration-[#A6281D]/50 underline-offset-4'
                      : 'hover:text-[#A6281D]'
                  }`}
                >
                  {clause}
                </button>
              );
            })}
          </div>

          {/* Playback Controls Row */}
          <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePlayPause}
                className="px-4 py-2 bg-[#A6281D] hover:bg-[#8F2016] text-[#FBF6EB] text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                {isPlaying && !isPaused ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>暂歇诵读</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>{isPaused ? '续诵经文' : '起磬开卷宣读'}</span>
                  </>
                )}
              </button>

              {isPlaying && (
                <button
                  type="button"
                  onClick={() => stopPlayback(true)}
                  className="px-2.5 py-2 border border-[#D8C6A8] bg-[#FBF6EB] text-xs font-serif text-[#6B5644] hover:text-[#A6281D] hover:border-[#A6281D] inline-flex items-center gap-1 transition-colors"
                >
                  <Square className="w-3 h-3" />
                  <span>收卷</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleJumpClause(currentClauseIdx - 1)}
                disabled={currentClauseIdx <= 0}
                className="p-2 border border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644] hover:text-[#A6281D] disabled:opacity-40 transition-colors"
                aria-label="上一句"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleJumpClause(currentClauseIdx + 1)}
                disabled={currentClauseIdx >= clauses.length - 1}
                className="p-2 border border-[#D8C6A8] bg-[#FBF6EB] text-[#6B5644] hover:text-[#A6281D] disabled:opacity-40 transition-colors"
                aria-label="下一句"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="text-[11px] font-mono text-[#8A7662] tabular-nums">
              第 {currentClauseIdx + 1} / {clauses.length} 句（点击经句可随点随诵）
            </span>
          </div>
        </div>

        {/* Right Column: Key Takeaways & Direct Treatise Jump */}
        <div className="lg:col-span-5 lg:border-l lg:border-[#E8DBC5] lg:pl-6 space-y-3.5">
          <div className="text-xs font-serif font-bold text-[#A6281D] flex items-center gap-1.5 tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>经典原声要点提要</span>
          </div>
          <ul className="space-y-2.5">
            {activeTrack.keyPoints.map((kp, i) => (
              <li key={i} className="song-marginalia-note text-xs text-[#2A2016] font-serif leading-relaxed">
                {kp}
              </li>
            ))}
          </ul>

          <div className="pt-2 border-t border-[#E8DBC5] flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                playJadeChime('open');
              }}
              className="text-[#6B5644] hover:text-[#A6281D] font-serif inline-flex items-center gap-1 transition-colors"
            >
              <Bell className="w-3.5 h-3.5 text-[#A6281D]" />
              <span>试听玉磬起音</span>
            </button>

            {onNavigate && activeTrack.bookId && (
              <button
                type="button"
                onClick={() => onNavigate('reader', activeTrack.bookId)}
                className="text-[#A6281D] font-serif font-bold hover:underline inline-flex items-center gap-1"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>展卷精读全篇</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
