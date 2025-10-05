'use client';

import { useEffect, useState } from 'react';
import { useLocale } from '@/contexts/LocaleContext';
import enMessages from '@/messages/en.json';
import arMessages from '@/messages/ar.json';

type Messages = typeof enMessages;
type DeepKeys<T> = T extends object
  ? {
      [K in keyof T]: K extends string
        ? T[K] extends object
          ? `${K}.${DeepKeys<T[K]>}`
          : K
        : never;
    }[keyof T]
  : never;

type TranslationKey = DeepKeys<Messages>;

const messages: Record<string, Messages> = {
  en: enMessages,
  ar: arMessages,
};

export function useTranslations() {
  const { locale } = useLocale();
  const [translations, setTranslations] = useState<Messages>(messages[locale]);

  useEffect(() => {
    setTranslations(messages[locale]);
  }, [locale]);

  const t = (key: TranslationKey, params?: Record<string, string | number>): string => {
    const keys = key.split('.');
    let value: any = translations;

    for (const k of keys) {
      value = value?.[k];
      if (value === undefined) {
        console.warn(`Translation key not found: ${key}`);
        return key;
      }
    }

    if (typeof value !== 'string') {
      console.warn(`Translation key is not a string: ${key}`);
      return key;
    }

    // Replace parameters
    if (params) {
      return Object.entries(params).reduce(
        (str, [paramKey, paramValue]) =>
          str.replace(new RegExp(`{${paramKey}}`, 'g'), String(paramValue)),
        value
      );
    }

    return value;
  };

  return { t, locale };
}
