import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import tr from './tr';
import en from './en';

export const LANG_STORAGE_KEY = 'mirko_lang';

const DICTIONARIES = { tr, en };
const LOCALES = { tr: 'tr-TR', en: 'en-US' };

const readSavedLanguage = () => {
  if (typeof window === 'undefined') return 'tr';
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'en' ? 'en' : 'tr';
  } catch {
    return 'tr';
  }
};

const getByPath = (obj, path) => {
  const segments = String(path).split('.');
  let current = obj;
  for (const segment of segments) {
    if (current && typeof current === 'object' && segment in current) {
      current = current[segment];
    } else {
      return undefined;
    }
  }
  return current;
};

const interpolate = (template, params) => {
  if (typeof template !== 'string' || !params) return template;
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    params[key] !== undefined && params[key] !== null ? String(params[key]) : `{${key}}`
  );
};

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(readSavedLanguage);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage write errors
    }
  }, [lang]);

  const setLang = useCallback((nextLang) => {
    setLangState(nextLang === 'en' ? 'en' : 'tr');
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'tr' ? 'en' : 'tr'));
  }, []);

  const t = useCallback(
    (key, params) => {
      const dict = DICTIONARIES[lang] || tr;
      const value = getByPath(dict, key);
      if (value !== undefined) return interpolate(value, params);
      const fallback = getByPath(tr, key);
      if (fallback !== undefined) return interpolate(fallback, params);
      return key;
    },
    [lang]
  );

  const locale = LOCALES[lang] || 'tr-TR';

  const value = useMemo(
    () => ({ lang, setLang, toggleLang, t, locale }),
    [lang, setLang, toggleLang, t, locale]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

/**
 * Access the zero-dependency TR/EN i18n context.
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside <LanguageProvider>.');
  }
  return ctx;
};
