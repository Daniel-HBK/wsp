import React from 'react';
import { render, screen } from '@testing-library/react';
import { StatCard } from '@/components/features/StatCard';
import { TrendingUp } from 'lucide-react';

describe('StatCard Component Tests', () => {
  /**
   * Component Test 1: Renders basic stat card
   */
  it('should render stat card with title and value', () => {
    render(<StatCard title="Total Products" value={1234} />);
    
    expect(screen.getByText('Total Products')).toBeInTheDocument();
    expect(screen.getByText('1234')).toBeInTheDocument();
  });

  /**
   * Component Test 2: Renders with description
   */
  it('should display description when provided', () => {
    render(
      <StatCard
        title="Total Products"
        value={500}
        description="Active products in database"
      />
    );
    
    expect(screen.getByText('Active products in database')).toBeInTheDocument();
  });

  /**
   * Component Test 3: Renders with icon
   */
  it('should render icon when provided', () => {
    const { container } = render(
      <StatCard
        title="Total Products"
        value={500}
        icon={TrendingUp}
      />
    );
    
    // Check if icon container exists
    const iconContainer = container.querySelector('.rounded-lg.p-1\\.5');
    expect(iconContainer).toBeInTheDocument();
  });

  /**
   * Component Test 4: Renders trend information
   */
  it('should display trend information correctly', () => {
    render(
      <StatCard
        title="Total Products"
        value={500}
        trend={{ value: 12, label: 'from last week' }}
      />
    );
    
    expect(screen.getByText('+12')).toBeInTheDocument();
    expect(screen.getByText('from last week')).toBeInTheDocument();
  });

  /**
   * Component Test 5: Renders different variants with correct styles
   */
  it('should apply correct styles for different variants', () => {
    const { container, rerender } = render(
      <StatCard title="Test" value={100} variant="success" icon={TrendingUp} />
    );
    
    let iconContainer = container.querySelector('.rounded-lg.p-1\\.5');
    expect(iconContainer).toHaveClass('bg-green-100');
    
    rerender(<StatCard title="Test" value={100} variant="warning" icon={TrendingUp} />);
    iconContainer = container.querySelector('.rounded-lg.p-1\\.5');
    expect(iconContainer).toHaveClass('bg-yellow-100');
    
    rerender(<StatCard title="Test" value={100} variant="error" icon={TrendingUp} />);
    iconContainer = container.querySelector('.rounded-lg.p-1\\.5');
    expect(iconContainer).toHaveClass('bg-red-100');
    
    rerender(<StatCard title="Test" value={100} variant="info" icon={TrendingUp} />);
    iconContainer = container.querySelector('.rounded-lg.p-1\\.5');
    expect(iconContainer).toHaveClass('bg-blue-100');
  });

  /**
   * Component Test 6: Handles string and number values
   */
  it('should accept both string and number values', () => {
    const { rerender } = render(<StatCard title="Test" value={1234} />);
    expect(screen.getByText('1234')).toBeInTheDocument();
    
    rerender(<StatCard title="Test" value="$1,234.56" />);
    expect(screen.getByText('$1,234.56')).toBeInTheDocument();
  });

  /**
   * Component Test 7: Handles negative trends
   */
  it('should display negative trend without plus sign', () => {
    render(
      <StatCard
        title="Total Products"
        value={500}
        trend={{ value: -5, label: 'from yesterday' }}
      />
    );
    
    expect(screen.getByText('-5')).toBeInTheDocument();
    expect(screen.queryByText('+-5')).not.toBeInTheDocument();
  });
});
