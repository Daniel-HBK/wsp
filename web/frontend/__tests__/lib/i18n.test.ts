// Mock next-intl before importing
jest.mock('next-intl/server', () => ({
  getRequestConfig: jest.fn(),
}));

import { locales, defaultLocale, localeNames, localeDirections, type Locale } from '@/lib/i18n';

describe('i18n Configuration - Unit Tests', () => {
  /**
   * Test 1: Locale configuration is correct
   */
  it('should have correct locale configuration', () => {
    expect(locales).toEqual(['en', 'ar']);
    expect(defaultLocale).toBe('en');
  });

  /**
   * Test 2: Locale names are properly defined
   */
  it('should have locale names for all supported locales', () => {
    expect(localeNames).toHaveProperty('en');
    expect(localeNames).toHaveProperty('ar');
    expect(localeNames.en).toBe('English');
    expect(localeNames.ar).toBe('العربية');
  });

  /**
   * Test 3: Locale directions are correct
   */
  it('should have correct text directions for locales', () => {
    expect(localeDirections.en).toBe('ltr');
    expect(localeDirections.ar).toBe('rtl');
  });

  /**
   * Test 4: All locales have names
   */
  it('should have names for all supported locales', () => {
    locales.forEach((locale) => {
      expect(localeNames).toHaveProperty(locale);
      expect(localeNames[locale]).toBeTruthy();
    });
  });

  /**
   * Test 5: All locales have directions
   */
  it('should have directions for all supported locales', () => {
    locales.forEach((locale) => {
      expect(localeDirections).toHaveProperty(locale);
      expect(['ltr', 'rtl']).toContain(localeDirections[locale]);
    });
  });
});
