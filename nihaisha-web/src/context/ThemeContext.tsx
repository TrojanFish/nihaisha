import React, { createContext, useContext } from 'react';

interface ThemeContextType {
  theme: 'parchment';
  setTheme: (theme: string) => void;
  cycleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'parchment',
  setTheme: () => {},
  cycleTheme: () => {}
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ThemeContext.Provider value={{ theme: 'parchment', setTheme: () => {}, cycleTheme: () => {} }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
