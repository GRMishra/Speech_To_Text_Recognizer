import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();
export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('stt-dark');
    return saved ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    localStorage.setItem('stt-dark', JSON.stringify(darkMode));
  }, [darkMode]);

  const toggle = () => setDarkMode(d => !d);
  return (
    <ThemeContext.Provider value={{ darkMode, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
