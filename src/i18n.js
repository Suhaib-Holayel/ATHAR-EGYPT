import { createContext, useContext } from 'react';

export const LangContext = createContext({ lang: 'ar', setLang: () => {} });

// t({ar, en}) picks the active language; plain strings pass through.
// tx('عربي', 'English') is a shorthand for inline UI labels.
export function useLang() {
  const { lang, setLang } = useContext(LangContext);
  const t = (value) => (value && typeof value === 'object' ? value[lang] : value);
  const tx = (ar, en) => (lang === 'ar' ? ar : en);
  return { lang, setLang, t, tx, isAr: lang === 'ar' };
}
