import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';

// Mock next-intl before any imports
jest.mock('next-intl/server', () => ({
  getRequestConfig: jest.fn(),
}));

// Mock the i18n module
jest.mock('@/lib/i18n', () => ({
  locales: ['en', 'ar'],
  defaultLocale: 'en',
  localeNames: {
    en: 'English',
    ar: 'العربية',
  },
  localeDirections: {
    en: 'ltr',
    ar: 'rtl',
  },
}));

// Mock the LocaleContext
const mockSetLocale = jest.fn();
jest.mock('@/contexts/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    setLocale: mockSetLocale,
    direction: 'ltr',
  }),
}));

describe('LanguageSwitcher Component Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Component Test 1: Renders language switcher button
   */
  it('should render language switcher button with current locale', () => {
    render(<LanguageSwitcher />);
    
    const button = screen.getByRole('button', { name: /english/i });
    expect(button).toBeInTheDocument();
  });

  /**
   * Component Test 2: Opens dropdown on click
   */
  it('should open dropdown menu when button is clicked', () => {
    render(<LanguageSwitcher />);
    
    const button = screen.getByRole('button');
    
    // Dropdown should not be visible initially
    expect(screen.queryByText('العربية')).not.toBeInTheDocument();
    
    // Click to open dropdown
    fireEvent.click(button);
    
    // Dropdown should now be visible with both language options
    expect(screen.getByText('العربية')).toBeInTheDocument();
    expect(screen.getAllByText('English').length).toBeGreaterThan(0);
  });

  /**
   * Component Test 3: Closes dropdown when clicking outside
   */
  it('should close dropdown when clicking outside', async () => {
    render(
      <div>
        <LanguageSwitcher />
        <div data-testid="outside">Outside element</div>
      </div>
    );
    
    const button = screen.getByRole('button');
    
    // Open dropdown
    fireEvent.click(button);
    expect(screen.getByText('العربية')).toBeInTheDocument();
    
    // Click outside
    const outside = screen.getByTestId('outside');
    fireEvent.mouseDown(outside);
    
    await waitFor(() => {
      expect(screen.queryByText('العربية')).not.toBeInTheDocument();
    });
  });

  /**
   * Component Test 4: Changes locale when option is selected
   */
  it('should call setLocale when a language option is clicked', () => {
    render(<LanguageSwitcher />);
    
    // Open dropdown
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    // Click on Arabic option
    const arabicOption = screen.getByText('العربية');
    fireEvent.click(arabicOption);
    
    // Verify setLocale was called with 'ar'
    expect(mockSetLocale).toHaveBeenCalledWith('ar');
  });

  /**
   * Component Test 5: Shows checkmark for current locale
   */
  it('should display checkmark for the currently selected locale', () => {
    render(<LanguageSwitcher />);
    
    // Open dropdown
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    // The current locale (English) should have a checkmark icon
    const checkIcon = document.querySelector('.lucide-check');
    expect(checkIcon).toBeInTheDocument();
    
    // Arabic should not have a checkmark
    const arabicButton = screen.getByText('العربية').closest('button');
    expect(arabicButton).not.toContainHTML('lucide-check');
  });
});
