'use client';

import { useLocale } from '@/contexts/LocaleContext';
import { localeNames, Locale } from '@/lib/i18n';
import { Languages, Check } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLocaleChange = (newLocale: Locale) => {
    setLocale(newLocale);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors"
        aria-label={localeNames[locale]}
      >
        <Languages className="h-4 w-4" />
        <span className="hidden sm:inline">{localeNames[locale]}</span>
      </button>

      {isOpen && (
        <div className="absolute end-0 mt-2 w-40 bg-popover border border-border rounded-lg shadow-lg z-50">
          <div className="p-1">
            {Object.entries(localeNames).map(([code, name]) => (
              <button
                key={code}
                onClick={() => handleLocaleChange(code as Locale)}
                className={`
                  w-full flex items-center justify-between px-3 py-2 text-sm rounded-md
                  transition-colors
                  ${locale === code 
                    ? 'bg-accent text-accent-foreground' 
                    : 'hover:bg-accent/50'
                  }
                `}
              >
                <span>{name}</span>
                {locale === code && <Check className="h-4 w-4" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
