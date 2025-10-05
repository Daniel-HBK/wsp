import {
  formatPrice,
  formatNumber,
  formatPercent,
  formatDuration,
  truncate,
  extractDomain,
  getQualityLabel,
  getQualityColor,
  isValidUrl,
  parseUrls,
} from '@/lib/utils';

describe('Utils Library - Unit Tests', () => {
  /**
   * Unit Test 1: Format price with currency
   */
  describe('formatPrice', () => {
    it('should format price correctly with default currency', () => {
      expect(formatPrice(99.99, 'USD')).toBe('$99.99');
      expect(formatPrice(1234.56, 'USD')).toBe('$1,234.56');
    });

    it('should handle null price', () => {
      expect(formatPrice(null)).toBe('N/A');
      expect(formatPrice(undefined as any)).toBe('N/A');
    });

    it('should format with different currencies', () => {
      expect(formatPrice(100, 'EUR')).toContain('100');
      expect(formatPrice(100, 'GBP')).toContain('100');
    });
  });

  /**
   * Unit Test 2: Format and validate numbers
   */
  describe('formatNumber', () => {
    it('should format numbers with commas', () => {
      expect(formatNumber(1000)).toBe('1,000');
      expect(formatNumber(1000000)).toBe('1,000,000');
      expect(formatNumber(123)).toBe('123');
    });

    it('should handle null values', () => {
      expect(formatNumber(null)).toBe('0');
      expect(formatNumber(undefined as any)).toBe('0');
    });

    it('should handle decimal numbers', () => {
      expect(formatNumber(1234.56)).toBe('1,234.56');
    });
  });

  /**
   * Unit Test 3: Quality score utilities
   */
  describe('Quality Score Utils', () => {
    it('should return correct quality labels', () => {
      expect(getQualityLabel(85)).toBe('High');
      expect(getQualityLabel(70)).toBe('Medium');
      expect(getQualityLabel(45)).toBe('Low');
      expect(getQualityLabel(80)).toBe('High');
      expect(getQualityLabel(60)).toBe('Medium');
      expect(getQualityLabel(59)).toBe('Low');
    });

    it('should return correct quality colors', () => {
      const highQuality = getQualityColor(85);
      const mediumQuality = getQualityColor(70);
      const lowQuality = getQualityColor(45);
      
      expect(highQuality).toContain('green');
      expect(mediumQuality).toContain('yellow');
      expect(lowQuality).toContain('red');
    });
  });

  /**
   * Unit Test 4: URL validation and parsing
   */
  describe('URL Utils', () => {
    it('should validate URLs correctly', () => {
      expect(isValidUrl('https://example.com')).toBe(true);
      expect(isValidUrl('http://test.com/path')).toBe(true);
      expect(isValidUrl('invalid-url')).toBe(false);
      expect(isValidUrl('')).toBe(false);
      expect(isValidUrl('not a url')).toBe(false);
    });

    it('should extract domain from URL', () => {
      expect(extractDomain('https://example.com/path')).toBe('example.com');
      expect(extractDomain('http://www.test.com')).toBe('www.test.com');
      expect(extractDomain('invalid')).toBe('invalid');
    });

    it('should parse multiple URLs from text', () => {
      const text = `https://example.com
https://test.com
# This is a comment
https://another.com
invalid-url
https://valid.com`;

      const urls = parseUrls(text);
      expect(urls).toHaveLength(4);
      expect(urls).toContain('https://example.com');
      expect(urls).toContain('https://test.com');
      expect(urls).toContain('https://another.com');
      expect(urls).toContain('https://valid.com');
      expect(urls).not.toContain('invalid-url');
    });
  });

  /**
   * Unit Test 5: String and formatting utilities
   */
  describe('String and Format Utils', () => {
    it('should truncate strings correctly', () => {
      expect(truncate('Hello World', 5)).toBe('Hello...');
      expect(truncate('Short', 10)).toBe('Short');
      expect(truncate('Exactly Ten', 11)).toBe('Exactly Ten');
    });

    it('should format percentages', () => {
      expect(formatPercent(75.5)).toBe('75.50%');
      expect(formatPercent(100, 0)).toBe('100%');
      expect(formatPercent(null)).toBe('0%');
      expect(formatPercent(33.333, 1)).toBe('33.3%');
    });

    it('should format duration', () => {
      expect(formatDuration(30)).toBe('30s');
      expect(formatDuration(90)).toBe('1m 30s');
      expect(formatDuration(3661)).toBe('1h 1m');
      expect(formatDuration(null)).toBe('N/A');
      expect(formatDuration(undefined as any)).toBe('N/A');
    });
  });
});
