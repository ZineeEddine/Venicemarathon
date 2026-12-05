import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

const THEME_KEY = 'venice_is_dark';

const lightColors = {
  background: '#F4F6FA',
  card: '#FFFFFF',
  text: '#333333',
  subText: '#888888',
  border: '#E8ECF2',
  primary: '#7A2175',
  cardHeaderBg: '#FFFFFF',
  inputBg: '#FFFFFF',
  inputBorder: '#E8ECF2',
};

const darkColors = {
  background: '#121212',
  card: '#1E1E1E',
  text: '#FFFFFF',
  subText: '#AAAAAA',
  border: '#2C2C2C',
  primary: '#7A2175',
  cardHeaderBg: '#1E1E1E',
  inputBg: '#2A2A2A',
  inputBorder: '#3A3A3A',
};

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [isDark, setIsDarkState] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync(THEME_KEY).then((val) => {
      if (val === 'true') {
        setIsDarkState(true);
      }
    }).catch(() => {});
  }, []);

  const toggleTheme = () => {
    setIsDarkState((prev) => {
      const next = !prev;
      SecureStore.setItemAsync(THEME_KEY, String(next)).catch(() => {});
      return next;
    });
  };

  const colors = isDark ? darkColors : lightColors;

  return (
      <ThemeContext.Provider value={{ isDark, toggleTheme, colors }}>
        {children}
      </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    return {
      isDark: false,
      toggleTheme: () => {},
      colors: lightColors,
    };
  }
  return context;
}
