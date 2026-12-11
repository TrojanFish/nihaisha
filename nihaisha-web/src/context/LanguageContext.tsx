import React, { createContext, useContext, useState, useEffect } from 'react';
import { toTraditional, toSimplified, convertDomText } from '../utils/chineseConverter';

export type LanguageMode = 'zh-CN' | 'zh-TW';

interface LanguageContextType {
  lang: LanguageMode;
  toggleLang: () => void;
  setLang: (lang: LanguageMode) => void;
  t: (text: string) => string;
  applyDomTranslation: (targetLang?: LanguageMode) => void;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'zh-CN',
  toggleLang: () => {},
  setLang: () => {},
  t: (text: string) => text,
  applyDomTranslation: () => {}
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<LanguageMode>(() => {
    try {
      const saved = localStorage.getItem('nihaixia_lang');
      return (saved as LanguageMode) || 'zh-CN';
    } catch (e) {
      return 'zh-CN';
    }
  });

  const applyDomTranslation = (targetLang: LanguageMode = lang) => {
    requestAnimationFrame(() => {
      if (typeof document !== 'undefined' && document.body) {
        convertDomText(document.body, targetLang);
      }
    });
  };

  const setLang = (newLang: LanguageMode) => {
    setLangState(newLang);
    try {
      localStorage.setItem('nihaixia_lang', newLang);
    } catch (e) {}
    applyDomTranslation(newLang);
  };

  const toggleLang = () => {
    const next = lang === 'zh-CN' ? 'zh-TW' : 'zh-CN';
    setLang(next);
  };

  const t = (text: string) => {
    if (!text) return text;
    if (lang === 'zh-TW') {
      return toTraditional(text);
    }
    return text;
  };

  // Initial load
  useEffect(() => {
    if (lang === 'zh-TW') {
      const timer = setTimeout(() => {
        applyDomTranslation('zh-TW');
      }, 50);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, setLang, t, applyDomTranslation }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLang = () => useContext(LanguageContext);
