import React, { createContext, useContext, useEffect, useState } from 'react';
import { LanguageCode } from '../types';
import { AppTranslation, translations } from './translations';

const STORAGE_KEY = 'haq_track_lang';

interface LocaleContextValue {
  lang: LanguageCode;
  setLang: (next: LanguageCode) => void;
  t: AppTranslation;
  format: (template: string, vars: Record<string, string | number>) => string;
}

const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);

function getInitialLanguage(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'hi' || saved === 'mr') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage access errors
    }
  }, [lang]);

  const setLang = (next: LanguageCode) => {
    setLangState(next);
  };

  const format = (template: string, vars: Record<string, string | number>) => {
    return Object.entries(vars).reduce((acc, [key, value]) => {
      return acc.replaceAll(`{${key}}`, String(value));
    }, template);
  };

  const value: LocaleContextValue = {
    lang,
    setLang,
    t: translations[lang] as AppTranslation,
    format,
  };

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used inside a LocaleProvider');
  }
  return ctx;
}
