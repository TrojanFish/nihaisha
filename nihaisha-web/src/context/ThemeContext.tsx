import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type ThemeMode = 'parchment' | 'ink';

interface ThemeContextType {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  cycleTheme: () => void;
}

const THEME_STORAGE_KEY = 'nihaixia_theme_v1';

const ThemeContext = createContext<ThemeContextType>({
  theme: 'parchment',
  setTheme: () => {},
  cycleTheme: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'ink' ? 'ink' : 'parchment';
    } catch {
      return 'parchment';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'ink') {
      root.classList.add('theme-ink');
    } else {
      root.classList.remove('theme-ink');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
  }, []);

  const cycleTheme = useCallback(() => {
    setThemeState(prev => (prev === 'parchment' ? 'ink' : 'parchment'));
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, cycleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
