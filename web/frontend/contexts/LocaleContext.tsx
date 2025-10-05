'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Locale, defaultLocale, locales } from '@/lib/i18n';

interface LocaleContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  direction: 'ltr' | 'rtl';
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

const LOCALE_STORAGE_KEY = 'preferred-locale';

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);
  const [direction, setDirection] = useState<'ltr' | 'rtl'>('ltr');

  // Initialize locale from localStorage or browser
  useEffect(() => {
    const storedLocale = localStorage.getItem(LOCALE_STORAGE_KEY) as Locale;
    const browserLocale = navigator.language.split('-')[0] as Locale;
    
    const initialLocale = 
      storedLocale && locales.includes(storedLocale)
        ? storedLocale
        : locales.includes(browserLocale)
        ? browserLocale
        : defaultLocale;

    setLocaleState(initialLocale);
    setDirection(initialLocale === 'ar' ? 'rtl' : 'ltr');
    
    // Set HTML attributes
    document.documentElement.lang = initialLocale;
    document.documentElement.dir = initialLocale === 'ar' ? 'rtl' : 'ltr';
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    setDirection(newLocale === 'ar' ? 'rtl' : 'ltr');
    localStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
    
    // Update HTML attributes
    document.documentElement.lang = newLocale;
    document.documentElement.dir = newLocale === 'ar' ? 'rtl' : 'ltr';
    
    // Reload page to apply translations
    window.location.reload();
  };

  return (
    <LocaleContext.Provider value={{ locale, setLocale, direction }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (context === undefined) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
}
