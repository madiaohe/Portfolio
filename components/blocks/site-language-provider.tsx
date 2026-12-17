'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { SiteLanguageContext } from '@/lib/site-language-context';
import type { HomeLanguage } from '@/lib/home-copy';

const languageKey = 'xianyu-language';

export function SiteLanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<HomeLanguage>('en');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(languageKey);
        if (saved === 'zh' || saved === 'en') setLanguage(saved);
      } catch {
        // Language switching still works without storage.
      }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const previous = document.documentElement.lang;
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
    return () => {
      document.documentElement.lang = previous;
    };
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      ready,
      changeLanguage: (next: HomeLanguage) => {
        setLanguage(next);
        setReady(true);
        try {
          localStorage.setItem(languageKey, next);
        } catch {
          // Persistence is optional.
        }
      },
    }),
    [language, ready],
  );

  return (
    <SiteLanguageContext.Provider value={value}>
      {children}
    </SiteLanguageContext.Provider>
  );
}
