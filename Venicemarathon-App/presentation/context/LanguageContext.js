import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { fr } from '../i18n/fr';
import { en } from '../i18n/en';
import { es } from '../i18n/es';
import { it } from '../i18n/it';
import { pt } from '../i18n/pt';
import { de } from '../i18n/de';

const translations = { fr, en, es, it, pt, de };
const LOCALE_KEY = 'venice_locale';
const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [locale, setLocaleState] = useState('fr');

  useEffect(() => {
    SecureStore.getItemAsync(LOCALE_KEY).then((val) => {
      if (val && translations[val]) {
        setLocaleState(val);
      }
    }).catch(() => {});
  }, []);

  const setLocale = (newLocale) => {
    if (translations[newLocale]) {
      setLocaleState(newLocale);
      SecureStore.setItemAsync(LOCALE_KEY, newLocale).catch(() => {});
    }
  };

  const t = (key) => {
    const keys = key.split('.');
    let value = translations[locale] || translations.fr;
    for (const k of keys) {
      value = value?.[k];
      if (value === undefined) break;
    }
    if (value === undefined) {
      let fallback = translations.fr;
      for (const k of keys) {
        fallback = fallback?.[k];
        if (fallback === undefined) break;
      }
      return fallback !== undefined ? fallback : key;
    }
    return value;
  };

  return (
      <LanguageContext.Provider value={{ locale, setLocale, t }}>
        {children}
      </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  const currentTranslations = translations[context?.locale] || translations.fr;

  const t = (key) => {
    if (context && typeof context.t === 'function') {
      return context.t(key);
    }
    const keys = key.split('.');
    let value = currentTranslations;
    for (const k of keys) {
      value = value?.[k];
      if (value === undefined) break;
    }
    if (value === undefined) {
      let fallback = translations.fr;
      for (const k of keys) {
        fallback = fallback?.[k];
        if (fallback === undefined) break;
      }
      return fallback !== undefined ? fallback : key;
    }
    return value;
  };

  return {
    locale: context?.locale || 'fr',
    setLocale: context?.setLocale || (() => {}),
    t,
  };
}
