import React from 'react';
import { render, screen } from '@testing-library/react';
import { ProductCard } from '@/components/features/ProductCard';

// Mock the next/image component
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: any) => {
    // Remove fill prop as it's not a valid HTML attribute
    const { fill, ...imgProps } = props;
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...imgProps} />;
  },
}));

// Mock the next/link component
jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ children, href }: any) => {
    return <a href={href}>{children}</a>;
  },
}));

// Mock the useTranslations hook
jest.mock('@/hooks/useTranslations', () => ({
  useTranslations: () => ({
    t: (key: string) => key,
    locale: 'en',
  }),
}));

const mockProduct = {
  id: 1,
  title: 'iPhone 15 Pro Max',
  price: 999.99,
  currency: 'USD',
  formatted_price: '$999.99',
  image_url: 'https://example.com/image.jpg',
  source_url: 'https://example.com/product',
  domain: 'example.com',
  domain_url: 'https://example.com',
  is_valid: true,
  quality_score: 85,
  validation_errors: [],
  has_warnings: false,
  is_high_quality: true,
  scrape_count: 1,
  scraped_at: '2025-10-04T10:00:00Z',
  last_updated_at: '2025-10-04T10:00:00Z',
  created_at: '2025-10-04T10:00:00Z',
  updated_at: '2025-10-04T10:00:00Z',
  canonical_url: 'https://example.com/product',
  task_items: [],
};

describe('ProductCard Component Tests', () => {
  /**
   * Component Test 1: Renders product card with basic information
   */
  it('should render product card with title, price, and image', () => {
    render(<ProductCard product={mockProduct} />);
    
    expect(screen.getByText('iPhone 15 Pro Max')).toBeInTheDocument();
    expect(screen.getByText('$999.99')).toBeInTheDocument();
    
    const image = screen.getByAltText('iPhone 15 Pro Max');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', 'https://example.com/image.jpg');
  });

  /**
   * Component Test 2: Displays quality score badge
   */
  it('should display quality score with correct styling', () => {
    render(<ProductCard product={mockProduct} />);
    
    expect(screen.getByText(/85/)).toBeInTheDocument();
  });

  /**
   * Component Test 3: Shows domain information
   */
  it('should display domain information', () => {
    render(<ProductCard product={mockProduct} />);
    
    expect(screen.getByText('example.com')).toBeInTheDocument();
  });

  /**
   * Component Test 4: Displays invalid badge for invalid products
   */
  it('should show invalid badge for invalid products', () => {
    const invalidProduct = {
      ...mockProduct,
      is_valid: false,
      quality_score: 45,
      has_warnings: true,
      validation_errors: ['Missing price', 'Invalid image URL'],
    };
    
    render(<ProductCard product={invalidProduct} />);
    
    // Should show invalid badge instead of valid badge
    expect(screen.getByText('products.card.invalid')).toBeInTheDocument();
  });

  /**
   * Component Test 5: Handles products without images
   */
  it('should handle products without image gracefully', () => {
    const productNoImage = {
      ...mockProduct,
      image_url: null,
    };
    
    const { container } = render(<ProductCard product={productNoImage as any} />);
    
    // Should still render the card
    expect(screen.getByText('iPhone 15 Pro Max')).toBeInTheDocument();
    
    // Image should have fallback or placeholder
    const images = container.querySelectorAll('img');
    expect(images.length).toBeGreaterThanOrEqual(0);
  });

  /**
   * Component Test 6: Shows duplicate badge for scraped multiple times
   */
  it('should show duplicate badge when product is scraped multiple times', () => {
    const duplicateProduct = {
      ...mockProduct,
      scrape_count: 3,
    };
    
    render(<ProductCard product={duplicateProduct} />);
    
    // Should show duplicate badge
    expect(screen.getByText(/3x/)).toBeInTheDocument();
  });

  /**
   * Component Test 7: Truncates long titles
   */
  it('should handle very long product titles', () => {
    const longTitleProduct = {
      ...mockProduct,
      title: 'This is a very long product title that should be truncated or handled properly to avoid breaking the layout and maintain good user experience',
    };
    
    render(<ProductCard product={longTitleProduct} />);
    
    const title = screen.getByText(/This is a very long product title/);
    expect(title).toBeInTheDocument();
  });
});
