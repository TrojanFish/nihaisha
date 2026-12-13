import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { toTraditional, convertDomText } from '../utils/chineseConverter';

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
  applyDomTranslation: () => {},
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<LanguageMode>(() => {
    try {
      const saved = localStorage.getItem('nihaixia_lang');
      return (saved as LanguageMode) || 'zh-CN';
    } catch {
      return 'zh-CN';
    }
  });

  const isMutatingRef = useRef(false);

  const applyDomTranslation = useCallback(
    (targetLang: LanguageMode = lang) => {
      requestAnimationFrame(() => {
        if (typeof document === 'undefined' || !document.body) return;
        isMutatingRef.current = true;
        try {
          convertDomText(document.body, targetLang);
        } finally {
          isMutatingRef.current = false;
        }
      });
    },
    [lang]
  );

  const setLang = useCallback(
    (newLang: LanguageMode) => {
      setLangState(newLang);
      try {
        localStorage.setItem('nihaixia_lang', newLang);
      } catch {}
      applyDomTranslation(newLang);
    },
    [applyDomTranslation]
  );

  const toggleLang = useCallback(() => {
    setLang(lang === 'zh-CN' ? 'zh-TW' : 'zh-CN');
  }, [lang, setLang]);

  const t = useCallback(
    (text: string) => {
      if (!text) return text;
      if (lang === 'zh-TW') {
        return toTraditional(text);
      }
      return text;
    },
    [lang]
  );

  // Use a loop-guarded MutationObserver in Traditional Chinese mode so lazy-loaded modules,
  // modals, drawers, and paginated lists always convert seamlessly without flicker or missed nodes.
  useEffect(() => {
    if (typeof document === 'undefined' || !document.body) return;
    document.documentElement.lang = lang;

    if (lang !== 'zh-TW') {
      return;
    }

    // Immediate full pass when entering zh-TW
    applyDomTranslation('zh-TW');

    let rafId: number | null = null;
    const pendingRoots = new Set<Node>();

    const flush = () => {
      rafId = null;
      if (pendingRoots.size === 0) return;
      isMutatingRef.current = true;
      try {
        pendingRoots.forEach(node => {
          if (node.isConnected) {
            convertDomText(node, 'zh-TW');
          }
        });
      } finally {
        pendingRoots.clear();
        isMutatingRef.current = false;
      }
    };

    const observer = new MutationObserver(mutations => {
      if (isMutatingRef.current) return;
      for (const m of mutations) {
        if (m.type === 'childList') {
          m.addedNodes.forEach(n => pendingRoots.add(n));
        } else if (m.type === 'characterData' && m.target) {
          pendingRoots.add(m.target);
        }
      }
      if (pendingRoots.size > 0 && rafId === null) {
        rafId = requestAnimationFrame(flush);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [lang, applyDomTranslation]);

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, setLang, t, applyDomTranslation }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLang = () => useContext(LanguageContext);
